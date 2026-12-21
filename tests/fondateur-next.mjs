// Test HTTP du build de production : exécuter npm run build avant ce test.
// Vérifie le parcours admin du portfolio : refus sans session, enregistrement
// nettoyé, puis pages FR/EN mises à jour.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lk-next-fondateur-'));
process.env.LK_DATA_DIR = dir;
process.env.SESSION_SECRET = 'test-only-session-secret';
const { creerJeton } = require('../lib/auth');
const cookie = 'lk_session=' + encodeURIComponent(creerJeton({ identifiant: 'test', role: 'proprietaire' }));
const defauts = require('../app/defaults.json');

const env = {
  ...process.env,
  NEXT_PUBLIC_SUPABASE_URL: '',
  SUPABASE_SERVICE_ROLE_KEY: '',
  SMTP_HOST: '', SMTP_USER: '', SMTP_PASS: '',
  GMAIL_APP_USER: '', GMAIL_APP_PASS: '', EMAIL_USER: '', EMAIL_PASS: ''
};
const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '0.0.0.0', '--port', '0'], { env, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = '';
let base;

try {
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Démarrage Next expiré : ' + logs)), 30000);
    child.once('exit', (code) => { clearTimeout(timeout); reject(new Error('Next arrêté : ' + code + ' ' + logs)); });
    function lire(chunk) {
      logs += chunk;
      const port = logs.match(/Local:\s+http:\/\/localhost:(\d+)/);
      if (port) base = 'http://127.0.0.1:' + port[1];
      if (base && logs.includes('Ready in')) { clearTimeout(timeout); resolve(); }
    }
    child.stdout.on('data', lire);
    child.stderr.on('data', lire);
  });

  async function api(method, url, body, auth = false) {
    return fetch(base + url, {
      method,
      headers: { 'Content-Type': 'application/json', ...(auth ? { cookie } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
  }

  // Sans session : refus.
  let response = await api('PUT', '/api/admin/fondateur', { fondateur: defauts.contenu.fondateur });
  assert.equal(response.status, 401, 'PUT fondateur sans session refusé');

  // Nom requis.
  response = await api('PUT', '/api/admin/fondateur', { fondateur: { ...defauts.contenu.fondateur, nom: '  ' } }, true);
  assert.equal(response.status, 400, 'nom vide refusé');

  // Enregistrement authentifié, avec une photo piégée (doit être nettoyée).
  const modifie = structuredClone(defauts.contenu.fondateur);
  modifie.accroche = { fr: 'Accroche FR de test unique', en: 'UNIQUE ENGLISH HEADLINE' };
  modifie.photo = 'javascript:alert(1)';
  response = await api('PUT', '/api/admin/fondateur', { fondateur: modifie }, true);
  assert.equal(response.status, 200, await response.clone().text());
  const enregistre = (await response.json()).fondateur;
  assert.equal(enregistre.accroche.en, 'UNIQUE ENGLISH HEADLINE');
  assert.equal(enregistre.photo, '', 'photo javascript: nettoyée par le serveur');
  assert.equal(enregistre.experiences.length, defauts.contenu.fondateur.experiences.length, 'parcours conservé');

  // Pages publiques mises à jour dans les deux langues.
  const pageFr = await (await fetch(base + '/fondateur')).text();
  assert.ok(pageFr.includes('Accroche FR de test unique'), 'FR : nouvelle accroche affichée');
  assert.ok(pageFr.includes('Qui je suis'), 'FR : section À propos');
  const pageEn = await (await fetch(base + '/fondateur?lang=en')).text();
  assert.ok(pageEn.includes('UNIQUE ENGLISH HEADLINE'), 'EN : nouvelle accroche affichée');
  assert.ok(pageEn.includes('My professional experience'), 'EN : parcours traduit');
  assert.ok(pageEn.includes(defauts.contenu.fondateur.email), 'EN : e-mail public conservé');

  // API publique : le fondateur y figure, sans la destination de recrutement.
  const site = await (await api('GET', '/api/site')).json();
  assert.equal(site.contenu.fondateur.nom, defauts.contenu.fondateur.nom);
  assert.equal(site.contenu.fondateur.accroche.en, 'UNIQUE ENGLISH HEADLINE');
  assert.equal(site.contenu.travaillerAvecNous.emailDestination, undefined);

  console.log('OK : admin fondateur Next (401 sans session, nettoyage, enregistrement) et pages FR/EN à jour.');
} finally {
  const exited = once(child, 'exit');
  child.kill('SIGTERM');
  if (child.exitCode === null) await exited;
  fs.rmSync(dir, { recursive: true, force: true });
}
