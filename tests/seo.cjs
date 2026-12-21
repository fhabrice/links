'use strict';

/**
 * Garde-fous référencement (Google, Bing, IA) :
 *  - robots.txt autorise les moteurs de recherche et les robots des IA,
 *    tout en fermant l'admin, les uploads et l'API ;
 *  - llms.txt (racine PHP + miroir Next.js) présente l'entreprise et le
 *    fondateur avec les bons liens ;
 *  - le sitemap liste les pages publiques, dont le portfolio FR/EN.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const racine = path.join(__dirname, '..');
const lire = (rel) => fs.readFileSync(path.join(racine, rel), 'utf8');

/* ------------------------------- robots ------------------------------- */

const robots = lire('robots.txt');
assert.equal(lire('public/robots.txt'), robots, 'public/robots.txt identique (Next.js sert public/)');
for (const robot of ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot']) {
  assert.ok(robots.includes(`User-agent: ${robot}`), `robots.txt autorise ${robot}`);
}
for (const interdit of ['Disallow: /admin', 'Disallow: /uploads', 'Disallow: /api/']) {
  assert.ok(robots.includes(interdit), `robots.txt ferme ${interdit}`);
}
assert.ok(robots.includes('Sitemap: https://www.linksmartec.com/sitemap.xml'), 'robots pointe le sitemap');

/* ------------------------------- llms.txt ------------------------------- */

const llms = lire('llms.txt');
assert.equal(lire('public/llms.txt'), llms, 'public/llms.txt identique à llms.txt');
assert.ok(llms.startsWith('# LK-TECH'), 'llms.txt commence par le titre LK-TECH');
assert.ok(llms.includes('Fabrice Habimana Nzarubara'), 'llms.txt nomme le fondateur');
assert.ok(llms.includes('https://www.linksmartec.com/fondateur'), 'llms.txt lie le portfolio FR');
assert.ok(llms.includes('https://www.linksmartec.com/fondateur?lang=en'), 'llms.txt lie le portfolio EN');
assert.ok(llms.includes('+243 976 459 970'), 'llms.txt donne le téléphone');
assert.ok(llms.includes('contact@linksmartec.com'), 'llms.txt donne l e-mail public');

/* ------------------------------- sitemap ------------------------------- */

const sitemap = lire('sitemap.xml');
assert.equal(lire('public/sitemap.xml'), sitemap, 'public/sitemap.xml identique (Next.js sert public/)');
assert.ok(sitemap.startsWith('<?xml'), 'sitemap est un XML');
for (const page of [
  'https://www.linksmartec.com/',
  'https://www.linksmartec.com/fondateur.php',
  'https://www.linksmartec.com/fondateur.php?lang=en',
  'https://www.linksmartec.com/a-propos.php',
  'https://www.linksmartec.com/travailler-avec-nous.php',
  'https://www.linksmartec.com/opportunites.php'
]) {
  assert.ok(sitemap.includes(`<loc>${page}</loc>`), `sitemap contient ${page}`);
}
assert.ok(sitemap.includes('hreflang="en"'), 'sitemap declare la version anglaise');
assert.ok(!sitemap.includes('/admin'), 'sitemap expose jamais l admin');

console.log('OK : robots (recherche + IA), llms.txt synchronisé et sitemap complet.');
