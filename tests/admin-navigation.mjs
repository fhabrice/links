import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {PHP, PHPRequestHandler} from '@php-wasm/universal';
import {loadNodeRuntime} from '@php-wasm/node';
import {chromium} from 'playwright';

// Vrai PHP et vraies API/cookies, mais fichiers en mémoire et compte temporaire.
// Aucun secret, service SMTP ou compte de production n'est utilisé.
const root=path.resolve(import.meta.dirname,'..');
const php=new PHP(await loadNodeRuntime('8.3',{emscriptenOptions:{processId:process.pid}}));
let browser;
let server;
let handler;
try {
  function copy(rel) {
    const from=path.join(root,rel), to='/site/'+rel;
    if(fs.statSync(from).isDirectory()) {
      php.mkdir(to);for(const name of fs.readdirSync(from))copy(path.join(rel,name));
    } else php.writeFile(to,fs.readFileSync(from));
  }
  php.mkdir('/site');
  for(const dir of ['app','lib','admin','api','assets'])copy(dir);
  php.mkdir('/site/config');
  php.writeFile('/site/config/database.php','<?php return ["enabled"=>false];');
  const seed=await php.run({code:`<?php require '/site/app/bootstrap.php'; lk_store()->ecrireSecurite(['utilisateurs'=>[['id'=>'test','identifiant'=>'test','motDePasse'=>password_hash('test-only-password',PASSWORD_DEFAULT),'role'=>'proprietaire']]]);`});
  assert.equal(seed.exitCode,0,seed.errors);
  browser=await chromium.launch({headless:true,
    ...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),
    args:['--no-sandbox','--disable-dev-shm-usage']});
  server=http.createServer(async (req,res)=>{
    try {
      const chunks=[];for await(const chunk of req)chunks.push(chunk);
      const result=await handler.request({url:origin+req.url,method:req.method,headers:req.headers,body:Buffer.concat(chunks)});
      assert.equal(result.errors,'',result.errors);
      res.writeHead(result.httpStatusCode,result.headers);res.end(Buffer.from(result.bytes));
    } catch(e) {res.writeHead(500);res.end(String(e));}
  });
  await new Promise(resolve=>server.listen(0,'0.0.0.0',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  for(const prefix of ['', '/sous-dossier']) {
    handler=new PHPRequestHandler({php,documentRoot:'/site',absoluteUrl:origin+prefix+'/',cookieStore:false,
      rewriteRules:[{match:/^\/api\/.*/,replacement:'/api/index.php'}]});
    const context=await browser.newContext({locale:'fr-FR',reducedMotion:'reduce'});
    const errors=[];
    const page=await context.newPage();
    page.on('pageerror',e=>errors.push(e.message));
    // Actual HTTP redirect, even without any client-side session check.
    for(const width of [375,1440]) {
      await context.clearCookies();
      await page.setViewportSize({width,height:900});
      await page.goto(origin+prefix+'/admin/index.php');
      await page.waitForURL('**/admin/connexion.php');
      assert.equal(await page.locator('#vue-admin').count(),0);
      assert.equal(await page.locator('#motDePasse').inputValue(),'');
      assert.ok(await page.locator('#vue-connexion').isVisible());
      await page.locator('#identifiant').fill('test');
      await page.locator('#motDePasse').fill('incorrect-test-password');
      await page.getByRole('button',{name:'Se connecter',exact:true}).click();
      await page.locator('#connexion-erreur').waitFor({state:'visible'});
      assert.ok(page.url().endsWith('/admin/connexion.php'));
      assert.equal(await page.locator('#vue-admin').count(),0);
      // No viewport overlap is possible: successful login replaces the document.
      await page.locator('#motDePasse').fill('test-only-password');
      await page.getByRole('button',{name:'Se connecter',exact:true}).click();
      await page.waitForURL('**/admin/');
      await page.locator('#badge-pilote').filter({hasText:'local automatique'}).waitFor();
      assert.equal(await page.locator('#formulaire-connexion').count(),0);
      assert.equal(await page.locator('#vue-connexion').count(),0);
      assert.equal(await page.locator('#vue-tableau').isVisible(),true);
      assert.equal(await page.evaluate(()=>scrollY),0);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await page.locator('[data-vue="messages"]').click();
      assert.ok(await page.locator('#vue-messages').isVisible());
      await page.reload();
      assert.equal(await page.locator('#formulaire-connexion').count(),0);
      // An authenticated user cannot return to the login form.
      await page.goto(origin+prefix+'/admin/connexion.php');
      await page.waitForURL('**/admin/');
      assert.equal(await page.locator('#formulaire-connexion').count(),0);
      // Failure to load data must not show the login screen below the dashboard.
      await page.route('**/api/admin/state',route=>route.fulfill({status:503,json:{erreur:'Indisponibilité simulée'}}));
      await page.reload();
      await page.locator('#admin-chargement-erreur').waitFor({state:'visible'});
      assert.equal(await page.locator('#formulaire-connexion').count(),0);
      await page.unroute('**/api/admin/state');
      await page.locator('#admin-reessayer').click();
      await page.locator('#admin-chargement-erreur').waitFor({state:'hidden'});
      // An expired/missing cookie during API use redirects to the login document.
      await context.clearCookies();
      await page.locator('[data-vue="candidatures"]').click();
      await page.locator('#actualiser-candidatures').click();
      await page.waitForURL('**/admin/connexion.php');
      assert.equal(await page.locator('#vue-admin').count(),0);
      // Log in again and test logout via the actual endpoint.
      await page.locator('#identifiant').fill('test');
      await page.locator('#motDePasse').fill('test-only-password');
      await page.getByRole('button',{name:'Se connecter',exact:true}).click();
      await page.waitForURL('**/admin/');
      await page.locator('#bouton-deconnexion').click();
      await page.waitForURL('**/admin/connexion.php');
      assert.equal(await page.locator('#motDePasse').inputValue(),'');
      assert.equal(await page.locator('#vue-admin').count(),0);
      console.log(`OK : navigation admin PHP ${prefix||'/'} à ${width}px (connexion séparée, erreurs, session, rechargement et déconnexion).`);
    }
    assert.deepEqual(errors,[],'aucune erreur JavaScript');
    await context.close();
  }
} finally {
  if(browser)await browser.close();
  if(server)await new Promise(resolve=>server.close(resolve));
  php.exit();
}
