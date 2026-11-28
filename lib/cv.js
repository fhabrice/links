'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { dossierData } = require('./auth');
const { sb } = require('./supabase');
const { supabaseConfigure } = require('./config');
const MAX_CV = 2 * 1024 * 1024;
const BUCKET = 'candidatures-cv';
function erreur(message, status = 400) { return Object.assign(new Error(message), {status}); }
function lireReference(ref) {
  const m = /^cv:(local|sb):([a-f0-9]{32}):([A-Za-z0-9._ -]{1,100}\.pdf)$/.exec(ref || '');
  return m ? {pilote:m[1], id:m[2], nom:m[3]} : null;
}
function validerCv(cv) {
  if (!cv || typeof cv !== 'object' || typeof cv.nom !== 'string' || !/\.pdf$/i.test(cv.nom) || typeof cv.base64 !== 'string') throw erreur('Le CV doit être un fichier PDF de 2 Mo maximum.');
  if (cv.base64.length > Math.ceil(MAX_CV / 3) * 4) throw erreur('Le CV dépasse 2 Mo.', 413);
  if (cv.base64.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(cv.base64)) throw erreur('Fichier CV invalide.');
  const contenu = Buffer.from(cv.base64, 'base64');
  if (!contenu.length || contenu.length > MAX_CV) throw erreur('Le CV dépasse 2 Mo ou est vide.', 413);
  if (contenu.subarray(0, 5).toString() !== '%PDF-') throw erreur('Le fichier fourni n’est pas un PDF valide.');
  const nom = (path.basename(cv.nom.replace(/\\/g,'/')).replace(/[^A-Za-z0-9._ -]/g,'_').slice(0,96).replace(/\.pdf$/i,'') || 'cv') + '.pdf';
  return {contenu, nom};
}
async function enregistrerCv(cv) {
  const {contenu,nom} = validerCv(cv);
  const id = crypto.randomBytes(16).toString('hex');
  if (supabaseConfigure()) {
    const client = sb();
    let {data:bucket,error} = await client.storage.getBucket(BUCKET);
    if (error && (String(error.status || error.statusCode) === '404' || /bucket.*not found/i.test(error.message || ''))) {
      await client.storage.createBucket(BUCKET, {public:false,fileSizeLimit:MAX_CV,allowedMimeTypes:['application/pdf']});
      ({data:bucket,error} = await client.storage.getBucket(BUCKET));
    }
    if (error || !bucket || bucket.public) throw erreur('Le stockage privé des CV est indisponible. Réessayez plus tard.',503);
    const uploaded = await client.storage.from(BUCKET).upload(`${id}.pdf`,contenu,{contentType:'application/pdf',upsert:false});
    if (uploaded.error) throw erreur('Impossible de sauvegarder le CV. Réessayez plus tard.',503);
    return `cv:sb:${id}:${nom}`;
  }
  const dir = path.join(dossierData(),'cv');
  await fs.mkdir(dir,{recursive:true,mode:0o700});
  await fs.writeFile(path.join(dir,`${id}.pdf`),contenu,{flag:'wx',mode:0o600});
  return `cv:local:${id}:${nom}`;
}
async function lireCv(ref) {
  const r=lireReference(ref); if(!r) throw erreur('CV introuvable.',404);
  let contenu;
  if(r.pilote==='sb') {
    if(!sb()) throw erreur('Stockage du CV indisponible.',503);
    const {data,error}=await sb().storage.from(BUCKET).download(`${r.id}.pdf`);
    if(error) throw erreur('CV introuvable.',404);
    contenu=Buffer.from(await data.arrayBuffer());
  } else {
    try {contenu=await fs.readFile(path.join(dossierData(),'cv',`${r.id}.pdf`));}
    catch {throw erreur('CV introuvable.',404);}
  }
  return {contenu,nom:r.nom};
}
async function supprimerCv(ref) {
  const r=lireReference(ref);if(!r)return;
  if(r.pilote==='sb') {
    if(!sb())throw erreur('Stockage du CV indisponible.',503);
    const {error}=await sb().storage.from(BUCKET).remove([`${r.id}.pdf`]);if(error)throw error;
  } else await fs.rm(path.join(dossierData(),'cv',`${r.id}.pdf`),{force:true});
}
module.exports={MAX_CV,validerCv,lireReference,enregistrerCv,lireCv,supprimerCv};
