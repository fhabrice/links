import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {PHP} from '@php-wasm/universal';
import {loadNodeRuntime} from '@php-wasm/node';
const root=path.resolve(import.meta.dirname,'..');
const php=new PHP(await loadNodeRuntime('8.3',{emscriptenOptions:{processId:process.pid}}));
const pdf='%PDF-1.4\n1 0 obj <</Type /Catalog>> endobj\ntrailer <</Root 1 0 R>>\n%%EOF';
try{
 php.mkdir('/site');
 function copy(rel){const p=path.join(root,rel),v='/site/'+rel;if(fs.statSync(p).isDirectory()){php.mkdir(v);for(const f of fs.readdirSync(p))copy(path.join(rel,f));}else if(/\.(php|json)$/.test(rel))php.writeFile(v,fs.readFileSync(p));}
 copy('app');copy('lib');php.mkdir('/site/config');php.writeFile('/site/config/database.php','<?php return ["enabled"=>false];');
 let token='';let ip=0;
 async function api(method,url,body={},auth=false){
  const out=await php.run({code:`<?php require '/site/app/bootstrap.php'; ${auth?`$_COOKIE['lm_session']=${JSON.stringify(token)};`:''} $api=new Api(lk_store(),lk_auth(),LK_RACINE); echo json_encode($api->traiter('${method}','${url}',json_decode(${JSON.stringify(JSON.stringify(body))},true)));`,$_SERVER:{REMOTE_ADDR:`127.0.0.${++ip}`}});
  assert.equal(out.exitCode,0,out.errors);return JSON.parse(out.text);
 }
 const body={nom:'Test',prenom:'CV',email:'candidat@example.invalid',message:'Motivation de test pour LK-TECH',consentement:true,cv:{nom:'Mon CV.pdf',base64:Buffer.from(pdf).toString('base64')}};
 const sent=await api('POST','/api/candidature',body);assert.equal(sent.code,201);
 assert.deepEqual(Object.keys(sent.corps.email),['ok']);
 const id=sent.corps.id;
 let stored=JSON.parse(php.readFileAsText('/site/data/candidatures.json'));assert.equal(stored.length,1);const ref=stored[0].lienCv;
 assert.match(ref,/^cv:local:/);const file='/site/data/cv/'+ref.split(':')[2]+'.pdf';assert.equal(php.readFileAsText(file),pdf);
 assert.equal((await api('GET',`/api/admin/candidatures/${id}/cv`)).code,401);
 assert.equal((await api('GET','/api/admin/candidatures')).code,401);
 const login=await php.run({code:`<?php require '/site/app/bootstrap.php'; lk_store()->ecrireSecurite(['utilisateurs'=>[['id'=>'test','identifiant'=>'test','motDePasse'=>password_hash('test-only-password',PASSWORD_DEFAULT),'role'=>'proprietaire']]]); $r=lk_auth()->connecter('test','test-only-password'); echo $r['jeton'];`});
 assert.equal(login.exitCode,0,login.errors);token=login.text;
 const list=await api('GET','/api/admin/candidatures',{},true);assert.equal(list.corps.candidatures[0].id,id);assert.ok(list.corps.email.info);assert.equal(typeof list.corps.notifications[id].ok,'boolean');
 const download=await api('GET',`/api/admin/candidatures/${id}/cv`,{},true);assert.equal(download.corps,pdf);assert.equal(download.binaire,true);assert.match(download.entetes['Content-Disposition'],/^attachment/);
 assert.equal((await api('PATCH',`/api/admin/candidatures/${id}`,{lu:true},true)).corps.candidature.lu,true);
 assert.equal((await api('POST',`/api/admin/candidatures/${id}/renvoyer`,{},true)).code,200);
 assert.equal((await api('POST','/api/candidature',{...body,cv:{nom:'cv.pdf',base64:Buffer.from('<script>test</script>').toString('base64')}})).code,400);
 assert.equal(JSON.parse(php.readFileAsText('/site/data/candidatures.json')).length,1);
 assert.equal((await api('DELETE',`/api/admin/candidatures/${id}`,{},true)).code,200);
 assert.equal(php.fileExists(file),false);assert.equal(JSON.parse(php.readFileAsText('/site/data/candidatures.json')).length,0);
 assert.equal((await api('GET',`/api/admin/candidatures/${id}/cv`,{},true)).code,404);
 console.log('OK : PHP dépôt PDF, dossiers en admin, authentification, téléchargement privé, notification, lu, rejet de faux PDF et suppression du CV.');
}finally{php.exit();}
