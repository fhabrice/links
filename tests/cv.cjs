const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
process.env.NEXT_PUBLIC_SUPABASE_URL='';process.env.SUPABASE_SERVICE_ROLE_KEY='';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lk-cv-'));process.env.LK_DATA_DIR=dir;
const cv=require('../lib/cv');
const store=require('../lib/store');
const pdf=Buffer.from('%PDF-1.4\n1 0 obj <</Type /Catalog>> endobj\ntrailer <</Root 1 0 R>>\n%%EOF');
(async()=>{
 try{
  const input={nom:'Mon CV.pdf',base64:pdf.toString('base64')};
  assert.throws(()=>cv.validerCv({nom:'cv.exe',base64:input.base64}));
  assert.throws(()=>cv.validerCv({nom:'cv.pdf',base64:Buffer.from('<html>non PDF').toString('base64')}));
  assert.throws(()=>cv.validerCv({nom:'cv.pdf',base64:'!!!'}));
  const max=Buffer.alloc(cv.MAX_CV,32);pdf.copy(max);assert.equal(cv.validerCv({nom:'cv.pdf',base64:max.toString('base64')}).contenu.length,cv.MAX_CV);
  assert.throws(()=>cv.validerCv({nom:'cv.pdf',base64:Buffer.alloc(cv.MAX_CV+1).toString('base64')}));
  const ref=await cv.enregistrerCv(input);assert.ok(cv.lireReference(ref));
  assert.deepEqual((await cv.lireCv(ref)).contenu,pdf);
  assert.equal(cv.lireReference('cv:local:../../etc/passwd:x.pdf'),null);
  const record=await store.ajouterCandidature({nom:'Test',prenom:'CV',email:'candidat@example.invalid',message:'Motivation de test',consentement:true,lienCv:ref});
  assert.equal((await store.listerCandidatures())[0].lienCv,ref);
  for(const key of ['SMTP_USER','SMTP_PASS','SMTP_HOST','GMAIL_APP_USER','GMAIL_APP_PASS','EMAIL_USER','EMAIL_PASS'])process.env[key]='';
  assert.equal(store.configurationEmail().configure,false);
  assert.equal((await store.envoyerCandidatureParEmail(record,await store.lireContenu())).ok,false);
  assert.equal((await store.notificationsCandidatures())[record.id].ok,false);
  const mailer=require('nodemailer');const original=mailer.createTransport;let options,mail;
  process.env.SMTP_HOST='smtp.example.invalid';process.env.SMTP_PORT='465';process.env.SMTP_USER='test@example.invalid';process.env.SMTP_PASS='test-only';
  mailer.createTransport=o=>{options=o;return {sendMail:async m=>{mail=m;return {accepted:['rh@example.invalid']};}};};
  try{
   assert.equal((await store.envoyerCandidatureParEmail(record,await store.lireContenu())).ok,true);
   assert.equal(options.secure,true);assert.deepEqual(mail.attachments[0].content,pdf);
   assert.equal((await store.notificationsCandidatures())[record.id].ok,true);
   process.env.SMTP_PORT='587';
   await store.envoyerCandidatureParEmail(record,await store.lireContenu());
   assert.equal(options.secure,false);assert.equal(options.requireTLS,true);
   mailer.createTransport=()=>({sendMail:async()=>{throw new Error('Refus SMTP simulé');}});
   assert.equal((await store.envoyerCandidatureParEmail(record,await store.lireContenu())).ok,false);
   assert.equal((await store.listerCandidatures()).length,1,'un échec SMTP ne perd pas le dossier');
  }finally{mailer.createTransport=original;}
  await cv.supprimerCv(ref);await assert.rejects(cv.lireCv(ref));
  console.log('OK : PDF 2 Mo, validation, stockage privé, pièce jointe SMTP simulée, TLS 465/587, erreurs e-mail sans perte de dossier, suppression.');
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1});
