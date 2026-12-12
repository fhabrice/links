// Test HTTP du build de production : exécuter npm run build avant ce test.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lk-next-candidatures-'));
process.env.LK_DATA_DIR=dir;
process.env.SESSION_SECRET='test-only-session-secret';
const {creerJeton}=require('../lib/auth');
const cookie='lk_session='+encodeURIComponent(creerJeton({identifiant:'test',role:'proprietaire'}));
const env={...process.env,NEXT_PUBLIC_SUPABASE_URL:'',SUPABASE_SERVICE_ROLE_KEY:'',SMTP_HOST:'',SMTP_USER:'',SMTP_PASS:'',GMAIL_APP_USER:'',GMAIL_APP_PASS:'',EMAIL_USER:'',EMAIL_PASS:''};
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','0.0.0.0','--port','0'],{env,stdio:['ignore','pipe','pipe']});
let logs='';let base;
try {
 await new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>reject(new Error('Démarrage Next expiré : '+logs)),30000);
  child.once('exit',code=>{clearTimeout(timeout);reject(new Error('Next arrêté : '+code+' '+logs));});
  function lire(chunk){logs+=chunk;const port=logs.match(/Local:\s+http:\/\/localhost:(\d+)/);if(port)base='http://127.0.0.1:'+port[1];if(base && logs.includes('Ready in')){clearTimeout(timeout);resolve();}}
  child.stdout.on('data',lire);child.stderr.on('data',lire);
 });
 async function api(method,url,body,auth=false){return fetch(base+url,{method,headers:{'Content-Type':'application/json',...(auth?{cookie}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});}
 const pdf=Buffer.from('%PDF-1.4\n1 0 obj <</Type /Catalog>> endobj\n%%EOF');
 const body={nom:'Test',prenom:'CV',email:'test@example.invalid',message:'Motivation de candidature de test',consentement:true,cv:{nom:'Mon CV.pdf',base64:pdf.toString('base64')}};
 let response=await api('POST','/api/candidature',body);assert.equal(response.status,201,await response.clone().text());
 const result=await response.json();assert.deepEqual(result.email,{ok:false});const id=result.id;
 assert.equal((await api('GET','/api/admin/candidatures')).status,401);
 for(const [method,suffix,data] of [['GET','/cv'],['PATCH','',{lu:true}],['DELETE',''],['POST','/renvoyer']])assert.equal((await api(method,'/api/admin/candidatures/'+id+suffix,data)).status,401);
 response=await api('GET','/api/admin/candidatures',undefined,true);assert.equal(response.status,200);
 const list=await response.json();assert.equal(list.candidatures[0].id,id);assert.equal(list.email.configure,false);assert.equal(list.notifications[id].ok,false);
 const reference=list.candidatures[0].lienCv;const file=path.join(dir,'cv',reference.split(':')[2]+'.pdf');
 response=await api('GET',`/api/admin/candidatures/${id}/cv`,undefined,true);assert.equal(response.status,200);assert.match(response.headers.get('content-disposition'),/^attachment/);assert.match(response.headers.get('cache-control'),/no-store/);assert.deepEqual(Buffer.from(await response.arrayBuffer()),pdf);
 response=await api('PATCH',`/api/admin/candidatures/${id}`,{lu:true},true);assert.equal((await response.json()).candidature.lu,true);
 response=await api('POST',`/api/admin/candidatures/${id}/renvoyer`,{},true);assert.equal((await response.json()).ok,false);
 assert.equal((await api('POST','/api/travailler-avec-nous',{...body,cv:{nom:'cv.pdf',base64:Buffer.from('pas un PDF').toString('base64')}})).status,400);
 assert.equal((await api('POST','/api/candidature',{...body,cv:{nom:'cv.pdf',base64:Buffer.alloc(2097153).toString('base64')}})).status,413);
 assert.equal((await api('POST','/api/candidature',{...body,message:'x'.repeat(3000001)})).status,413);
 const site=await (await api('GET','/api/site')).text();assert.ok(!site.includes(reference));assert.ok(!site.includes('emailDestination'));
 response=await api('DELETE',`/api/admin/candidatures/${id}`,undefined,true);assert.equal(response.status,200);assert.equal(fs.existsSync(file),false);
 assert.equal((await api('GET',`/api/admin/candidatures/${id}/cv`,undefined,true)).status,404);
 // Ancien dossier sans fichier joint, ainsi que l'alias historique.
 response=await api('POST','/api/travailler-avec-nous',{...body,cv:undefined,lienCv:'https://example.invalid/portfolio'});assert.equal(response.status,201);
 assert.equal((await api('POST','/api/candidature',body)).status,201);
 assert.equal((await api('POST','/api/candidature',body)).status,429);
 console.log('OK : Next HTTP production, dépôt/alias, PDF et limites, auth de toutes les actions, téléchargement privé, état e-mail, dossier ancien, suppression et anti-abus.');
} finally {
 const exited=once(child,'exit');child.kill('SIGTERM');if(child.exitCode===null)await exited;
 fs.rmSync(dir,{recursive:true,force:true});
}
