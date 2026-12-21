'use client';

import { useEffect, useState } from 'react';
import { api } from './api-client';

/**
 * Onglet « Fondateur » — gestion du portfolio public (/fondateur?lang=fr|en).
 * Les textes éditables existent en français et en anglais : un sélecteur
 * FR/EN choisit la version affichée dans le formulaire ; les coordonnées
 * (nom, e-mail, photo, liens…) sont communes aux deux langues.
 */

function bil(valeur) {
  if (typeof valeur === 'string') return { fr: valeur, en: '' };
  const o = valeur && typeof valeur === 'object' ? valeur : {};
  return { fr: String(o.fr ?? ''), en: String(o.en ?? '') };
}

function lignes(valeur) {
  if (Array.isArray(valeur)) return { fr: valeur.map(String), en: [] };
  const o = valeur && typeof valeur === 'object' ? valeur : {};
  return {
    fr: Array.isArray(o.fr) ? o.fr.map(String) : [],
    en: Array.isArray(o.en) ? o.en.map(String) : []
  };
}

function normaliser(b) {
  const f = b && typeof b === 'object' ? b : {};
  return {
    actif: f.actif !== false,
    nom: String(f.nom ?? ''),
    role: bil(f.role),
    accroche: bil(f.accroche),
    photo: String(f.photo ?? ''),
    localisation: String(f.localisation ?? ''),
    email: String(f.email ?? ''),
    telephone: String(f.telephone ?? ''),
    whatsapp: String(f.whatsapp ?? ''),
    linkedin: String(f.linkedin ?? ''),
    github: String(f.github ?? ''),
    cvLien: String(f.cvLien ?? ''),
    bio: lignes(f.bio),
    citation: bil(f.citation),
    chiffres: (Array.isArray(f.chiffres) ? f.chiffres : []).map((c) => ({
      valeur: String(c?.valeur ?? ''),
      libelle: bil(c?.libelle)
    })),
    expertises: (Array.isArray(f.expertises) ? f.expertises : []).map((e) => ({
      icone: String(e?.icone ?? '★'),
      titre: bil(e?.titre),
      texte: bil(e?.texte),
      competences: lignes(e?.competences)
    })),
    experiences: (Array.isArray(f.experiences) ? f.experiences : []).map((e) => ({
      periode: bil(e?.periode),
      poste: bil(e?.poste),
      entreprise: String(e?.entreprise ?? ''),
      lieu: bil(e?.lieu),
      points: lignes(e?.points)
    })),
    projets: (Array.isArray(f.projets) ? f.projets : []).map((p) => ({
      nom: String(p?.nom ?? ''),
      lien: String(p?.lien ?? ''),
      description: bil(p?.description)
    })),
    formations: (Array.isArray(f.formations) ? f.formations : []).map((x) => ({
      periode: bil(x?.periode),
      titre: bil(x?.titre),
      etablissement: String(x?.etablissement ?? '')
    })),
    certifications: (Array.isArray(f.certifications) ? f.certifications : []).map((x) => ({
      titre: bil(x?.titre),
      organisation: String(x?.organisation ?? '')
    })),
    langues: (Array.isArray(f.langues) ? f.langues : []).map((x) => ({
      langue: bil(x?.langue),
      niveau: bil(x?.niveau)
    })),
    references: (Array.isArray(f.references) ? f.references : []).map((x) => ({
      nom: String(x?.nom ?? ''),
      poste: bil(x?.poste),
      organisation: String(x?.organisation ?? '')
    }))
  };
}

const MODELES = {
  chiffres: () => ({ valeur: '', libelle: { fr: '', en: '' } }),
  expertises: () => ({ icone: '★', titre: { fr: '', en: '' }, texte: { fr: '', en: '' }, competences: { fr: [], en: [] } }),
  experiences: () => ({ periode: { fr: '', en: '' }, poste: { fr: '', en: '' }, entreprise: '', lieu: { fr: '', en: '' }, points: { fr: [], en: [] } }),
  projets: () => ({ nom: '', lien: '', description: { fr: '', en: '' } }),
  formations: () => ({ periode: { fr: '', en: '' }, titre: { fr: '', en: '' }, etablissement: '' }),
  certifications: () => ({ titre: { fr: '', en: '' }, organisation: '' }),
  langues: () => ({ langue: { fr: '', en: '' }, niveau: { fr: '', en: '' } }),
  references: () => ({ nom: '', poste: { fr: '', en: '' }, organisation: '' })
};

export default function OngletFondateur({ fondateur, rafraichir }) {
  const [f, setF] = useState(() => normaliser(fondateur));
  const [langue, setLangue] = useState('fr');
  const [envoi, setEnvoi] = useState(false);
  const [retour, setRetour] = useState(null);
  const [origine, setOrigine] = useState('');

  useEffect(() => {
    if (fondateur) setF(normaliser(fondateur));
  }, [fondateur]);

  useEffect(() => {
    setOrigine(window.location.origin);
  }, []);

  /* ---------- modification générique d'un chemin imbriqué ---------- */
  function maj(chemin, valeur) {
    setF((prec) => {
      const copie = structuredClone(prec);
      let cible = copie;
      for (let i = 0; i < chemin.length - 1; i++) cible = cible[chemin[i]];
      cible[chemin[chemin.length - 1]] = valeur;
      return copie;
    });
    setRetour(null);
  }

  function ajouter(cle) {
    setF((prec) => ({ ...prec, [cle]: [...prec[cle], MODELES[cle]()] }));
  }
  function retirer(cle, index) {
    setF((prec) => ({ ...prec, [cle]: prec[cle].filter((_, i) => i !== index) }));
  }
  function deplacer(cle, index, sens) {
    setF((prec) => {
      const copie = [...prec[cle]];
      const autre = index + sens;
      if (autre < 0 || autre >= copie.length) return prec;
      [copie[index], copie[autre]] = [copie[autre], copie[index]];
      return { ...prec, [cle]: copie };
    });
  }

  async function enregistrer(evenement) {
    evenement.preventDefault();
    if (!f.nom.trim()) {
      setRetour({ statut: 'erreur', texte: 'Le nom du fondateur est requis.' });
      return;
    }
    setEnvoi(true);
    setRetour(null);
    try {
      const { ok, donnees } = await api('/api/admin/fondateur', {
        method: 'PUT',
        body: JSON.stringify({ fondateur: f })
      });
      if (!ok) {
        setRetour({ statut: 'erreur', texte: donnees.erreur || 'Enregistrement impossible.' });
        return;
      }
      setRetour({
        statut: 'ok',
        texte: `✅ Portfolio enregistré — page publique : ${origine || ''}/fondateur?lang=fr (FR) et ?lang=en (EN).`
      });
      rafraichir?.();
    } catch {
      setRetour({ statut: 'erreur', texte: 'Connexion impossible. Réessayez : vos modifications sont conservées.' });
    } finally {
      setEnvoi(false);
    }
  }

  /* ---------- petits composants de formulaire ---------- */
  const L = langue.toUpperCase();

  function champScalaire(cle, libelle, options = {}) {
    return (
      <div className="champ" key={cle}>
        <label>{libelle}</label>
        <input
          value={f[cle] ?? ''}
          type={options.type || 'text'}
          placeholder={options.placeholder || ''}
          maxLength={options.maxLength}
          onChange={(e) => maj([cle], e.target.value)}
        />
      </div>
    );
  }

  function champBilingue(cle, libelle, options = {}) {
    return (
      <div className="champ" key={cle}>
        <label>
          {libelle} ({L})
        </label>
        {options.rows ? (
          <textarea
            rows={options.rows}
            value={f[cle]?.[langue] ?? ''}
            placeholder={options.placeholder || ''}
            maxLength={options.maxLength}
            onChange={(e) => maj([cle, langue], e.target.value)}
          />
        ) : (
          <input
            value={f[cle]?.[langue] ?? ''}
            placeholder={options.placeholder || ''}
            maxLength={options.maxLength}
            onChange={(e) => maj([cle, langue], e.target.value)}
          />
        )}
      </div>
    );
  }

  function champBilingueItem(cleListe, index, cle, libelle, options = {}) {
    return (
      <div className="champ" key={`${cleListe}-${index}-${cle}`}>
        <label>
          {libelle} ({L})
        </label>
        {options.rows ? (
          <textarea
            rows={options.rows}
            value={f[cleListe][index]?.[cle]?.[langue] ?? ''}
            placeholder={options.placeholder || ''}
            maxLength={options.maxLength}
            onChange={(e) => maj([cleListe, index, cle, langue], e.target.value)}
          />
        ) : (
          <input
            value={f[cleListe][index]?.[cle]?.[langue] ?? ''}
            placeholder={options.placeholder || ''}
            maxLength={options.maxLength}
            onChange={(e) => maj([cleListe, index, cle, langue], e.target.value)}
          />
        )}
      </div>
    );
  }

  function champScalaireItem(cleListe, index, cle, libelle, options = {}) {
    return (
      <div className="champ" key={`${cleListe}-${index}-${cle}`}>
        <label>{libelle}</label>
        <input
          value={f[cleListe][index]?.[cle] ?? ''}
          placeholder={options.placeholder || ''}
          maxLength={options.maxLength}
          onChange={(e) => maj([cleListe, index, cle], e.target.value)}
        />
      </div>
    );
  }

  function champLignes(cle, libelle, aide, options = {}) {
    return (
      <div className="champ" key={cle}>
        <label>
          {libelle} ({L}) — {aide}
        </label>
        <textarea
          rows={options.rows || 4}
          value={(f[cle]?.[langue] || []).join('\n')}
          placeholder={options.placeholder || ''}
          onChange={(e) =>
            maj([cle, langue], e.target.value.split('\n').map((v) => v.trimEnd()).filter((v) => v.trim() !== ''))
          }
        />
      </div>
    );
  }

  function champLignesItem(cleListe, index, cle, libelle, aide, options = {}) {
    return (
      <div className="champ" key={`${cleListe}-${index}-${cle}`}>
        <label>
          {libelle} ({L}) — {aide}
        </label>
        <textarea
          rows={options.rows || 3}
          value={(f[cleListe][index]?.[cle]?.[langue] || []).join('\n')}
          placeholder={options.placeholder || ''}
          onChange={(e) =>
            maj(
              [cleListe, index, cle, langue],
              e.target.value.split('\n').map((v) => v.trimEnd()).filter((v) => v.trim() !== '')
            )
          }
        />
      </div>
    );
  }

  function enteteItem(cleListe, index, titre) {
    return (
      <div className="entete-item">
        <strong>
          {titre} {index + 1}
        </strong>
        <span className="actions">
          <button type="button" className="mini-bouton" onClick={() => deplacer(cleListe, index, -1)} aria-label="Monter">
            ↑
          </button>
          <button type="button" className="mini-bouton" onClick={() => deplacer(cleListe, index, 1)} aria-label="Descendre">
            ↓
          </button>
          <button type="button" className="mini-bouton danger" onClick={() => retirer(cleListe, index)}>
            Supprimer
          </button>
        </span>
      </div>
    );
  }

  return (
    <form onSubmit={enregistrer}>
      {/* ------------------------- Langue d'édition ------------------------- */}
      <div className="admin-section">
        <h3>👤 Portfolio du fondateur — page publique bilingue</h3>
        <p className="aide-section">
          Cette page vit à <strong>{origine}/fondateur?lang=fr</strong> (français) et{' '}
          <strong>{origine}/fondateur?lang=en</strong> (anglais) : copiez le lien voulu pour le partager
          (WhatsApp, LinkedIn, e-mail, CV…). Choisissez la langue à modifier ci-dessous ; le nom, la photo,
          les coordonnées et les liens sont communs aux deux versions.
        </p>
        <div className="onglets" role="tablist" aria-label="Langue d'édition">
          <button
            type="button"
            className={`onglet${langue === 'fr' ? ' actif' : ''}`}
            onClick={() => setLangue('fr')}
            aria-selected={langue === 'fr'}
          >
            🇫🇷 Français
          </button>
          <button
            type="button"
            className={`onglet${langue === 'en' ? ' actif' : ''}`}
            onClick={() => setLangue('en')}
            aria-selected={langue === 'en'}
          >
            🇬🇧 English
          </button>
        </div>
        <div className="champ" style={{ marginTop: '1rem' }}>
          <label className="logiciel-check">
            <input
              type="checkbox"
              checked={Boolean(f.actif)}
              onChange={(e) => maj(['actif'], e.target.checked)}
            />{' '}
            Publier la page portfolio (visible par les visiteurs)
          </label>
        </div>
        <div className="actions" style={{ marginTop: '.6rem' }}>
          <a className="mini-bouton" href="/fondateur?lang=fr" target="_blank" rel="noreferrer">
            👁 Voir la page FR
          </a>
          <a className="mini-bouton" href="/fondateur?lang=en" target="_blank" rel="noreferrer">
            👁 View the EN page
          </a>
        </div>
      </div>

      {/* --------------------------- Identité --------------------------- */}
      <div className="admin-section">
        <h3>Identité & coordonnées</h3>
        <div className="grille-2">
          {champScalaire('nom', 'Nom complet *', { maxLength: 120 })}
          {champScalaire('localisation', 'Localisation', { maxLength: 160, placeholder: 'Goma, Nord-Kivu, RDC' })}
          {champBilingue('role', 'Titre / rôle', { maxLength: 220, placeholder: 'Fondateur de LK-TECH · Ingénieur…' })}
          {champBilingue('accroche', 'Accroche (grande phrase du haut)', { maxLength: 180 })}
          {champScalaire('photo', 'Photo (URL — laisser vide pour les initiales)', {
            placeholder: 'https://… ou /assets/img/…',
            maxLength: 500
          })}
          {champScalaire('cvLien', 'Lien vers mon CV (PDF) — bouton « Mon CV »', {
            placeholder: 'https://… (Drive, Dropbox…) ou /uploads/…',
            maxLength: 500
          })}
          {champScalaire('email', 'E-mail public', { type: 'email', maxLength: 160 })}
          {champScalaire('telephone', 'Téléphone public', { maxLength: 40 })}
          {champScalaire('whatsapp', 'WhatsApp (lien)', { placeholder: 'https://wa.me/243…', maxLength: 300 })}
          {champScalaire('linkedin', 'LinkedIn (URL)', { maxLength: 400 })}
          {champScalaire('github', 'GitHub (URL)', { maxLength: 400 })}
        </div>
      </div>

      {/* --------------------------- Présentation --------------------------- */}
      <div className="admin-section">
        <h3>Présentation</h3>
        {champLignes('bio', 'Biographie', 'un paragraphe par ligne', { rows: 6 })}
        {champBilingue('citation', 'Phrase signature (encadré vert)', { rows: 2, maxLength: 600 })}
        <p className="aide-section">Chiffres clés affichés sous le haut de page :</p>
        {f.chiffres.map((c, i) => (
          <div className="item-bloc" key={i}>
            {enteteItem('chiffres', i, 'Chiffre')}
            <div className="grille-2">
              {champScalaireItem('chiffres', i, 'valeur', 'Valeur', { maxLength: 24, placeholder: '10+, 70 km+…' })}
              {champBilingueItem('chiffres', i, 'libelle', 'Libellé', { maxLength: 140 })}
            </div>
          </div>
        ))}
        <button type="button" className="mini-bouton" onClick={() => ajouter('chiffres')}>
          + Ajouter un chiffre
        </button>
      </div>

      {/* --------------------------- Expertises --------------------------- */}
      <div className="admin-section">
        <h3>Expertises</h3>
        {f.expertises.map((e, i) => (
          <div className="item-bloc" key={i}>
            {enteteItem('expertises', i, 'Expertise')}
            <div className="grille-2">
              {champScalaireItem('expertises', i, 'icone', 'Icône (emoji)', { maxLength: 8 })}
              {champBilingueItem('expertises', i, 'titre', 'Titre', { maxLength: 120 })}
            </div>
            {champBilingueItem('expertises', i, 'texte', 'Texte', { rows: 3, maxLength: 700 })}
            {champLignesItem('expertises', i, 'competences', 'Compétences clés', 'une par ligne (pastilles)', { rows: 3 })}
          </div>
        ))}
        <button type="button" className="mini-bouton" onClick={() => ajouter('expertises')}>
          + Ajouter une expertise
        </button>
      </div>

      {/* ---------------------------- Parcours ---------------------------- */}
      <div className="admin-section">
        <h3>Parcours professionnel</h3>
        {f.experiences.map((e, i) => (
          <div className="item-bloc" key={i}>
            {enteteItem('experiences', i, 'Expérience')}
            <div className="grille-2">
              {champBilingueItem('experiences', i, 'poste', 'Poste', { maxLength: 180 })}
              {champScalaireItem('experiences', i, 'entreprise', 'Entreprise / organisation', { maxLength: 180 })}
              {champBilingueItem('experiences', i, 'lieu', 'Lieu', { maxLength: 180 })}
              {champBilingueItem('experiences', i, 'periode', 'Période', { maxLength: 60, placeholder: '2023 – 2024…' })}
            </div>
            {champLignesItem('experiences', i, 'points', 'Réalisations', 'une puce par ligne', { rows: 4 })}
          </div>
        ))}
        <button type="button" className="mini-bouton" onClick={() => ajouter('experiences')}>
          + Ajouter une expérience
        </button>
      </div>

      {/* ----------------------------- Projets ----------------------------- */}
      <div className="admin-section">
        <h3>Projets & plateformes</h3>
        {f.projets.map((p, i) => (
          <div className="item-bloc" key={i}>
            {enteteItem('projets', i, 'Projet')}
            <div className="grille-2">
              {champScalaireItem('projets', i, 'nom', 'Nom', { maxLength: 120 })}
              {champScalaireItem('projets', i, 'lien', 'Lien (optionnel)', { maxLength: 400, placeholder: 'https://…' })}
            </div>
            {champBilingueItem('projets', i, 'description', 'Description', { rows: 2, maxLength: 500 })}
          </div>
        ))}
        <button type="button" className="mini-bouton" onClick={() => ajouter('projets')}>
          + Ajouter un projet
        </button>
      </div>

      {/* ------------------ Formation · certifs · langues · refs ------------------ */}
      <div className="admin-section">
        <h3>Formation</h3>
        {f.formations.map((x, i) => (
          <div className="item-bloc" key={i}>
            {enteteItem('formations', i, 'Formation')}
            <div className="grille-2">
              {champBilingueItem('formations', i, 'titre', 'Diplôme', { maxLength: 260 })}
              {champScalaireItem('formations', i, 'etablissement', 'Établissement', { maxLength: 180 })}
              {champBilingueItem('formations', i, 'periode', 'Période', { maxLength: 60 })}
            </div>
          </div>
        ))}
        <button type="button" className="mini-bouton" onClick={() => ajouter('formations')}>
          + Ajouter une formation
        </button>

        <h3 style={{ marginTop: '1.6rem' }}>Certifications</h3>
        {f.certifications.map((x, i) => (
          <div className="item-bloc" key={i}>
            {enteteItem('certifications', i, 'Certification')}
            <div className="grille-2">
              {champBilingueItem('certifications', i, 'titre', 'Titre', { maxLength: 260 })}
              {champScalaireItem('certifications', i, 'organisation', 'Organisation', { maxLength: 140 })}
            </div>
          </div>
        ))}
        <button type="button" className="mini-bouton" onClick={() => ajouter('certifications')}>
          + Ajouter une certification
        </button>

        <h3 style={{ marginTop: '1.6rem' }}>Langues</h3>
        {f.langues.map((x, i) => (
          <div className="item-bloc" key={i}>
            {enteteItem('langues', i, 'Langue')}
            <div className="grille-2">
              {champBilingueItem('langues', i, 'langue', 'Langue', { maxLength: 80 })}
              {champBilingueItem('langues', i, 'niveau', 'Niveau', { maxLength: 100 })}
            </div>
          </div>
        ))}
        <button type="button" className="mini-bouton" onClick={() => ajouter('langues')}>
          + Ajouter une langue
        </button>

        <h3 style={{ marginTop: '1.6rem' }}>Références</h3>
        {f.references.map((x, i) => (
          <div className="item-bloc" key={i}>
            {enteteItem('references', i, 'Référence')}
            <div className="grille-2">
              {champScalaireItem('references', i, 'nom', 'Nom', { maxLength: 120 })}
              {champBilingueItem('references', i, 'poste', 'Poste', { maxLength: 180 })}
              {champScalaireItem('references', i, 'organisation', 'Organisation', { maxLength: 180 })}
            </div>
          </div>
        ))}
        <button type="button" className="mini-bouton" onClick={() => ajouter('references')}>
          + Ajouter une référence
        </button>
      </div>

      {/* ---------------------------- Enregistrement ---------------------------- */}
      <div className="barre-actions">
        <button className="bouton bouton-vert" type="submit" disabled={envoi}>
          {envoi ? 'Enregistrement…' : '💾 Enregistrer le portfolio'}
        </button>
        {retour && (
          <span className={retour.statut === 'erreur' ? 'retour-admin erreur' : 'retour-admin ok'} role="status">
            {retour.texte}
          </span>
        )}
      </div>
    </form>
  );
}
