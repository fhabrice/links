'use strict';

/**
 * Portfolio du fondateur — helpers bilingues (FR/EN) et nettoyage des
 * données saisies dans l'espace d'administration.
 *
 * La source de vérité reste `contenu.fondateur` (même mécanisme que le
 * reste du site : app/defaults.json partagé avec la version PHP).
 * Chaque texte éditorial est stocké sous la forme { fr, en } ; les
 * listes de paragraphes/puces sous { fr: [...], en: [...] }.
 */

function texte(valeur, max) {
  return String(valeur ?? '').trim().slice(0, max);
}

/** 'en' uniquement si demandé explicitement ; 'fr' sinon. */
function normaliserLangue(valeur) {
  return String(valeur || '').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'fr';
}

/** Lit un champ bilingue : valeur[langue], puis français, puis anglais. */
function enLangue(valeur, langue) {
  if (typeof valeur === 'string') return valeur;
  if (valeur && typeof valeur === 'object') {
    return String(valeur[langue] || valeur.fr || valeur.en || '');
  }
  return '';
}

/** Lit une liste bilingue (paragraphes, puces) dans la langue demandée. */
function lignesEnLangue(valeur, langue) {
  if (Array.isArray(valeur)) return valeur.map((v) => String(v ?? '')).filter(Boolean);
  if (valeur && typeof valeur === 'object') {
    // Liste vide dans la langue demandée → repli sur l'autre langue
    // (un tableau vide est « truthy » en JS : ne pas s'y fier).
    let liste = valeur[langue];
    if (!Array.isArray(liste) || liste.length === 0) liste = valeur.fr;
    if (!Array.isArray(liste) || liste.length === 0) liste = valeur.en;
    return Array.isArray(liste) ? liste.map((v) => String(v ?? '')).filter(Boolean) : [];
  }
  return [];
}

/** Initiales pour l'avatar de repli (quand aucune photo n'est publiée). */
function initiales(nom) {
  const mots = String(nom || '').trim().split(/\s+/).filter(Boolean);
  if (!mots.length) return 'F';
  if (mots.length === 1) return mots[0].slice(0, 2).toUpperCase();
  return (mots[0][0] + mots[mots.length - 1][0]).toUpperCase();
}

/* ------------------------------------------------------------------ */
/* Nettoyage (utilisé par l'API admin : jamais d'HTML/JS injecté)      */
/* ------------------------------------------------------------------ */

function bilingue(valeur, max) {
  if (typeof valeur === 'string') return { fr: texte(valeur, max), en: '' };
  const objet = valeur && typeof valeur === 'object' ? valeur : {};
  return { fr: texte(objet.fr, max), en: texte(objet.en, max) };
}

function lignesBilingues(valeur, maxItems, maxLen) {
  function lignes(liste) {
    if (!Array.isArray(liste)) return [];
    return liste.map((v) => texte(v, maxLen)).filter(Boolean).slice(0, maxItems);
  }
  if (Array.isArray(valeur)) return { fr: lignes(valeur), en: [] };
  const objet = valeur && typeof valeur === 'object' ? valeur : {};
  return { fr: lignes(objet.fr), en: lignes(objet.en) };
}

/** URL publique uniquement : https://… ou chemin du site commençant par « / ». */
function urlPublique(valeur, max = 500) {
  const url = texte(valeur, max);
  if (!url) return '';
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  if (/^https?:\/\/[^\s]+$/i.test(url)) return url;
  return '';
}

function courriel(valeur) {
  const adresse = texte(valeur, 160).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(adresse) ? adresse : '';
}

/**
 * Ramène un objet fondateur envoyé par l'admin à la forme canonique,
 * avec des longueurs bornées (même principe que la vitrine logiciels).
 */
function assainirFondateur(brut) {
  const f = brut && typeof brut === 'object' && !Array.isArray(brut) ? brut : {};
  const liste = (valeur) => (Array.isArray(valeur) ? valeur : []);

  return {
    actif: f.actif !== false,
    nom: texte(f.nom, 120),
    role: bilingue(f.role, 220),
    accroche: bilingue(f.accroche, 180),
    photo: urlPublique(f.photo),
    localisation: texte(f.localisation, 160),
    email: courriel(f.email),
    telephone: texte(f.telephone, 40),
    whatsapp: urlPublique(f.whatsapp, 300),
    linkedin: urlPublique(f.linkedin, 400),
    github: urlPublique(f.github, 400),
    cvLien: urlPublique(f.cvLien),
    bio: lignesBilingues(f.bio, 6, 1500),
    citation: bilingue(f.citation, 600),
    chiffres: liste(f.chiffres)
      .slice(0, 8)
      .map((c) => ({ valeur: texte(c?.valeur, 24), libelle: bilingue(c?.libelle, 140) }))
      .filter((c) => c.valeur || c.libelle.fr || c.libelle.en),
    expertises: liste(f.expertises)
      .slice(0, 8)
      .map((e) => ({
        icone: texte(e?.icone, 8) || '★',
        titre: bilingue(e?.titre, 120),
        texte: bilingue(e?.texte, 700),
        competences: lignesBilingues(e?.competences, 12, 90)
      }))
      .filter((e) => e.titre.fr || e.titre.en),
    experiences: liste(f.experiences)
      .slice(0, 12)
      .map((e) => ({
        periode: bilingue(e?.periode, 60),
        poste: bilingue(e?.poste, 180),
        entreprise: texte(e?.entreprise, 180),
        lieu: bilingue(e?.lieu, 180),
        points: lignesBilingues(e?.points, 8, 700)
      }))
      .filter((e) => e.poste.fr || e.poste.en || e.entreprise),
    projets: liste(f.projets)
      .slice(0, 12)
      .map((p) => ({
        nom: texte(p?.nom, 120),
        lien: urlPublique(p?.lien, 400),
        description: bilingue(p?.description, 500)
      }))
      .filter((p) => p.nom),
    formations: liste(f.formations)
      .slice(0, 10)
      .map((fo) => ({
        periode: bilingue(fo?.periode, 60),
        titre: bilingue(fo?.titre, 260),
        etablissement: texte(fo?.etablissement, 180)
      }))
      .filter((fo) => fo.titre.fr || fo.titre.en),
    certifications: liste(f.certifications)
      .slice(0, 10)
      .map((c) => ({
        titre: bilingue(c?.titre, 260),
        organisation: texte(c?.organisation, 140)
      }))
      .filter((c) => c.titre.fr || c.titre.en),
    langues: liste(f.langues)
      .slice(0, 8)
      .map((l) => ({
        langue: bilingue(l?.langue, 80),
        niveau: bilingue(l?.niveau, 100)
      }))
      .filter((l) => l.langue.fr || l.langue.en),
    references: liste(f.references)
      .slice(0, 8)
      .map((r) => ({
        nom: texte(r?.nom, 120),
        poste: bilingue(r?.poste, 180),
        organisation: texte(r?.organisation, 180)
      }))
      .filter((r) => r.nom)
  };
}

module.exports = {
  texte,
  normaliserLangue,
  enLangue,
  lignesEnLangue,
  initiales,
  assainirFondateur,
  urlPublique
};
