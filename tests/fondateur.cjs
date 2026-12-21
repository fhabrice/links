'use strict';

/**
 * Tests du portfolio du fondateur (page bilingue FR/EN) :
 *  - les trois sources de défauts sont synchronisées ;
 *  - chaque texte éditorial existe en français ET en anglais ;
 *  - le nettoyage serveur bloque les URL dangereuses et borne les listes ;
 *  - l'e-mail public du fondateur survit à la projection publique,
 *    sans réexposer la destination privée de recrutement.
 */

const assert = require('node:assert/strict');

const defauts = require('../app/defaults.json');
const fallback = require('../lib/defaults-fallback.json');
const secours = require('../assets/data/site.json');
const { contenuPublic } = require('../lib/contenu-public');
const {
  assainirFondateur, enLangue, lignesEnLangue, initiales, normaliserLangue
} = require('../lib/fondateur');

const f = defauts.contenu.fondateur;
assert.ok(f, 'contenu.fondateur présent dans les défauts');
assert.deepEqual(fallback.contenu.fondateur, f, 'lib/defaults-fallback.json synchronisé');
assert.deepEqual(secours.contenu.fondateur, f, 'assets/data/site.json synchronisé');

/* ------------------------- couverture FR/EN ------------------------- */

function bilingueComplet(valeur, libelle) {
  assert.ok(valeur && typeof valeur === 'object', `${libelle} : objet bilingue`);
  assert.ok(String(valeur.fr || '').trim(), `${libelle} : FR non vide`);
  assert.ok(String(valeur.en || '').trim(), `${libelle} : EN non vide`);
}
function lignesCompletes(valeur, libelle) {
  for (const langue of ['fr', 'en']) {
    assert.ok(Array.isArray(valeur[langue]) && valeur[langue].length > 0, `${libelle} : liste ${langue.toUpperCase()} non vide`);
    for (const item of valeur[langue]) assert.ok(String(item).trim(), `${libelle} : élément ${langue} non vide`);
  }
}

assert.equal(f.actif, true);
assert.equal(f.photo, '/assets/img/fondateur-portrait.jpg', 'portrait par défaut du fondateur');
const { completerPhotoFondateur } = require('../lib/store');
const photoVide = structuredClone(defauts.contenu);
photoVide.fondateur.photo = '';
assert.equal(
  completerPhotoFondateur(photoVide).fondateur.photo,
  '/assets/img/fondateur-portrait.jpg',
  'contenu déjà enregistré sans photo : portrait par défaut appliqué'
);
const photoPerso = structuredClone(defauts.contenu);
photoPerso.fondateur.photo = '/uploads/ma-photo.jpg';
assert.equal(completerPhotoFondateur(photoPerso).fondateur.photo, '/uploads/ma-photo.jpg', 'photo personnalisée conservée');
bilingueComplet(f.role, 'role');
bilingueComplet(f.accroche, 'accroche');
bilingueComplet(f.citation, 'citation');
lignesCompletes(f.bio, 'bio');
assert.ok(f.expertises.length >= 4, 'au moins 4 expertises');
for (const [i, e] of f.expertises.entries()) {
  bilingueComplet(e.titre, `expertises[${i}].titre`);
  bilingueComplet(e.texte, `expertises[${i}].texte`);
  lignesCompletes(e.competences, `expertises[${i}].competences`);
}
assert.ok(f.experiences.length >= 7, 'au moins 7 expériences du CV');
for (const [i, e] of f.experiences.entries()) {
  bilingueComplet(e.poste, `experiences[${i}].poste`);
  bilingueComplet(e.periode, `experiences[${i}].periode`);
  bilingueComplet(e.lieu, `experiences[${i}].lieu`);
  lignesCompletes(e.points, `experiences[${i}].points`);
  assert.ok(e.entreprise.trim(), `experiences[${i}].entreprise`);
}
assert.ok(f.chiffres.length >= 4, 'au moins 4 chiffres');
for (const [i, c] of f.chiffres.entries()) bilingueComplet(c.libelle, `chiffres[${i}].libelle`);
assert.ok(f.projets.length >= 3, 'au moins 3 projets');
for (const [i, p] of f.projets.entries()) bilingueComplet(p.description, `projets[${i}].description`);
for (const [i, x] of f.formations.entries()) {
  bilingueComplet(x.titre, `formations[${i}].titre`);
  bilingueComplet(x.periode, `formations[${i}].periode`);
}
for (const [i, x] of f.certifications.entries()) bilingueComplet(x.titre, `certifications[${i}].titre`);
for (const [i, x] of f.langues.entries()) {
  bilingueComplet(x.langue, `langues[${i}].langue`);
  bilingueComplet(x.niveau, `langues[${i}].niveau`);
}
for (const [i, x] of f.references.entries()) bilingueComplet(x.poste, `references[${i}].poste`);

/* --------------------------- helpers --------------------------- */

assert.equal(normaliserLangue('en'), 'en');
assert.equal(normaliserLangue('EN'), 'en');
assert.equal(normaliserLangue('fr'), 'fr');
assert.equal(normaliserLangue(undefined), 'fr');
assert.equal(enLangue({ fr: 'Bonjour', en: '' }, 'en'), 'Bonjour', 'repli sur le FR si EN vide');
assert.equal(enLangue('Texte', 'en'), 'Texte');
assert.deepEqual(lignesEnLangue({ fr: ['a'], en: [] }, 'en'), ['a']);
assert.equal(initiales('Fabrice Habimana Nzarubara'), 'FN');

/* ------------------------- nettoyage serveur ------------------------- */

const propre = assainirFondateur({
  actif: true,
  nom: '  ' + 'x'.repeat(200) + '  ',
  role: 'Titre simple (chaîne)',
  photo: 'javascript:alert(1)',
  whatsapp: '//evil.example/wa',
  linkedin: 'https://www.linkedin.com/in/exemple',
  email: 'Pas Un Email',
  bio: { fr: ['Para 1', '', 'Para 2'], en: ['Para 1 EN'] },
  experiences: [
    { poste: { fr: 'Poste', en: 'Position' }, entreprise: 'Boîte', points: { fr: ['Point'], en: ['Point EN'] } },
    { poste: { fr: '', en: '' }, entreprise: '', points: { fr: [], en: [] } }
  ],
  projets: [{ nom: 'Projet X', lien: 'data:text/html,evil', description: { fr: 'Desc', en: '' } }],
  chiffres: 'pas une liste'
});
assert.equal(propre.nom.length, 120, 'nom borné à 120 caractères');
assert.deepEqual(propre.role, { fr: 'Titre simple (chaîne)', en: '' }, 'chaîne simple = FR');
assert.equal(propre.photo, '', 'photo javascript: rejetée');
assert.equal(propre.whatsapp, '', 'URL protocol-relative rejetée');
assert.equal(propre.linkedin, 'https://www.linkedin.com/in/exemple');
assert.equal(propre.email, '', 'e-mail invalide rejeté');
assert.deepEqual(propre.bio, { fr: ['Para 1', 'Para 2'], en: ['Para 1 EN'] });
assert.equal(propre.experiences.length, 1, 'expérience vide retirée');
assert.equal(propre.experiences[0].entreprise, 'Boîte');
assert.equal(propre.projets[0].lien, '', 'lien data: rejeté');
assert.deepEqual(propre.chiffres, [], 'chiffres non-liste ignoré');

/* ------------------- projection publique (confidentialité) ------------------- */

const contenuComplet = structuredClone(defauts.contenu);
const publicContenu = contenuPublic(contenuComplet);
assert.equal(publicContenu.fondateur.email, f.email, 'e-mail public du fondateur conservé');
assert.equal(publicContenu.fondateur.nom, f.nom);
assert.equal(publicContenu.travaillerAvecNous.emailDestination, undefined, 'destination recrutement toujours masquée');
assert.ok(
  !JSON.stringify(publicContenu.travaillerAvecNous).includes(contenuComplet.travaillerAvecNous.emailDestination),
  'adresse de recrutement absente de la section recrutement'
);

console.log('OK : portfolio fondateur bilingue complet, sources synchronisées, nettoyage sûr et confidentialité recrutement préservée.');
