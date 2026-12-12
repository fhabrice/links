'use client';

import { useState } from 'react';

const VIDE = {
  id: '',
  nom: '',
  surnom: '',
  icone: '💾',
  plateforme: 'Application Web & Mobile',
  typePlateforme: 'web-mobile',
  categorie: 'Solution Métier',
  badge: 'Conçu par LK-TECH',
  vedette: false,
  pitch: '',
  explication: '',
  publicCible: '',
  modulesDetailles: [],
  specifications: [],
  fonctionnalites: [],
  prix: 0,
  devise: 'USD',
  typePrix: 'licence annuelle',
  actif: true
};

/**
 * Onglet d'administration de la vitrine « Nos logiciels » :
 * permet d'ajouter, modifier, masquer ou supprimer les logiciels vendus
 * par l'entreprise (nom, alias ex. MEGASTRUCTURE, plateforme Desktop/Web/Mobile,
 * explication détaillée, fonctionnalités, prix, devise).
 */
export default function OngletLogiciels({ initial, notifier, surMaj }) {
  const init = initial || {};
  const [titre, setTitre] = useState(init.titre || 'Nos solutions logicielles');
  const [sousTitre, setSousTitre] = useState(init.sousTitre || '');
  const [texteBouton, setTexteBouton] = useState(
    init.texteBouton || 'Demander une démo'
  );
  const [items, setItems] = useState(
    Array.isArray(init.items) ? init.items : []
  );
  const [supprimes, setSupprimes] = useState(
    Array.isArray(init.supprimes) ? init.supprimes : []
  );
  const [edition, setEdition] = useState(null);
  const [texteFonc, setTexteFonc] = useState('');
  const [enCours, setEnCours] = useState(false);

  async function enregistrer(prochainsItems = items, prochainsSupprimes = supprimes) {
    setEnCours(true);
    try {
      const payload = {
        logiciels: {
          titre,
          sousTitre,
          texteBouton,
          items: prochainsItems,
          supprimes: prochainsSupprimes
        }
      };
      const r = await fetch('/api/admin/logiciels', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const d = await r.json();
      if (!r.ok) {
        notifier(d.erreur || 'Enregistrement impossible.', 'err');
      } else {
        setItems(d.logiciels.items);
        setSupprimes(d.logiciels.supprimes || []);
        surMaj?.(d.logiciels);
        notifier('Vitrine de logiciels mise à jour.');
      }
    } catch {
      notifier('Erreur réseau.', 'err');
    } finally {
      setEnCours(false);
    }
  }

  function nouveau() {
    setEdition({ ...VIDE, id: `log-${Date.now()}` });
    setTexteFonc('');
  }

  function ouvrir(l) {
    setEdition({
      ...VIDE,
      ...l,
      fonctionnalites: [...(l.fonctionnalites || [])]
    });
    setTexteFonc((l.fonctionnalites || []).join('\n'));
  }

  function validerFiche(e) {
    e.preventDefault();
    if (!edition.nom.trim()) {
      notifier('Indiquez le nom du logiciel.', 'err');
      return;
    }
    const fiche = {
      ...edition,
      nom: edition.nom.trim(),
      surnom: (edition.surnom || '').trim(),
      prix: Number(edition.prix) || 0,
      fonctionnalites: texteFonc
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
    };
    const existe = items.some((x) => x.id === fiche.id);
    const prochains = existe
      ? items.map((x) => (x.id === fiche.id ? fiche : x))
      : [...items, fiche];
    setItems(prochains);
    setEdition(null);
    enregistrer(prochains, supprimes);
  }

  function basculerActif(l) {
    const prochains = items.map((x) =>
      x.id === l.id ? { ...x, actif: !x.actif } : x
    );
    setItems(prochains);
    enregistrer(prochains, supprimes);
  }

  function supprimer(l) {
    if (!confirm(`Supprimer le logiciel « ${l.nom} » de la vitrine ?`)) return;
    const prochains = items.filter((x) => x.id !== l.id);
    const prochainsSupprimes = supprimes.includes(l.id)
      ? supprimes
      : [...supprimes, l.id];
    setItems(prochains);
    setSupprimes(prochainsSupprimes);
    enregistrer(prochains, prochainsSupprimes);
  }

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      {/* En-tête de la section publique */}
      <div className="panneau-admin">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '1rem'
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.15rem', marginBottom: 2 }}>
              En-tête de la section « Nos logiciels »
            </h2>
            <p className="texte-discret" style={{ fontSize: '0.86rem' }}>
              Titre et texte d&apos;introduction affichés au-dessus de la vitrine sur
              le site public.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primaire btn-petit"
            disabled={enCours}
            onClick={() => enregistrer()}
          >
            {enCours ? 'Enregistrement…' : 'Enregistrer l’en-tête'}
          </button>
        </div>

        <div className="grille-2">
          <div className="champ">
            <label>Titre de la section</label>
            <input
              value={titre}
              onChange={(e) => setTitre(e.target.value)}
              placeholder="Nos solutions logicielles"
            />
          </div>
          <div className="champ">
            <label>Texte du bouton sur chaque carte</label>
            <input
              value={texteBouton}
              onChange={(e) => setTexteBouton(e.target.value)}
              placeholder="Demander une démo"
            />
          </div>
        </div>
        <div className="champ" style={{ marginTop: '0.85rem' }}>
          <label>Sous-titre d&apos;introduction</label>
          <textarea
            rows={2}
            value={sousTitre}
            onChange={(e) => setSousTitre(e.target.value)}
          />
        </div>
      </div>

      {/* Formulaire d'ajout / modification d'un logiciel */}
      {edition && (
        <form onSubmit={validerFiche} className="panneau-admin">
          <h3 style={{ fontSize: '1.05rem', marginBottom: '1rem' }}>
            {items.some((x) => x.id === edition.id)
              ? `Modifier « ${edition.nom} »`
              : 'Nouveau logiciel à vendre'}
          </h3>

          <div className="grille-2">
            <div className="champ">
              <label>Nom du logiciel *</label>
              <input
                required
                value={edition.nom}
                onChange={(e) =>
                  setEdition({ ...edition, nom: e.target.value })
                }
                placeholder="Ex. Stricto, Smart Booking, Klaso…"
              />
            </div>
            <div className="champ">
              <label>Alias / Second nom (facultatif)</label>
              <input
                value={edition.surnom || ''}
                onChange={(e) =>
                  setEdition({ ...edition, surnom: e.target.value })
                }
                placeholder="Ex. MEGASTRUCTURE"
              />
            </div>
          </div>

          <div className="grille-2" style={{ marginTop: '0.85rem' }}>
            <div className="champ">
              <label>Icône (emoji)</label>
              <input
                value={edition.icone}
                onChange={(e) =>
                  setEdition({ ...edition, icone: e.target.value })
                }
                placeholder="🏛️"
              />
            </div>
            <div className="champ">
              <label>Catégorie métier</label>
              <input
                value={edition.categorie || ''}
                onChange={(e) =>
                  setEdition({ ...edition, categorie: e.target.value })
                }
                placeholder="Ex. Ingénierie & Génie Civil, Événementiel…"
              />
            </div>
          </div>

          <div className="grille-2" style={{ marginTop: '0.85rem' }}>
            <div className="champ">
              <label>Plateforme affichée</label>
              <input
                value={edition.plateforme || ''}
                onChange={(e) =>
                  setEdition({ ...edition, plateforme: e.target.value })
                }
                placeholder="Ex. Logiciel Desktop (Windows), Web App & Mobile App…"
              />
            </div>
            <div className="champ">
              <label>Famille de plateforme (filtre vitrine)</label>
              <select
                value={edition.typePlateforme || 'web'}
                onChange={(e) =>
                  setEdition({ ...edition, typePlateforme: e.target.value })
                }
              >
                <option value="desktop">Desktop (Poste de travail)</option>
                <option value="web-mobile">Web App &amp; Mobile App</option>
                <option value="web">Application Web / Cloud</option>
              </select>
            </div>
          </div>

          <div className="grille-2" style={{ marginTop: '0.85rem' }}>
            <div className="champ">
              <label>Accroche courte (pitch)</label>
              <input
                value={edition.pitch}
                onChange={(e) =>
                  setEdition({ ...edition, pitch: e.target.value })
                }
                placeholder="Ex. Suite Desktop d'ingénierie structurelle & métrés BTP"
              />
            </div>
            <div className="champ">
              <label>Badge</label>
              <input
                value={edition.badge}
                onChange={(e) =>
                  setEdition({ ...edition, badge: e.target.value })
                }
                placeholder="Ex. Logiciel Phare · Desktop, Web App + Mobile App…"
              />
            </div>
          </div>

          <div className="champ" style={{ marginTop: '0.85rem' }}>
            <label>Explication détaillée (ce que fait le logiciel)</label>
            <textarea
              rows={5}
              value={edition.explication}
              onChange={(e) =>
                setEdition({ ...edition, explication: e.target.value })
              }
              placeholder="Décrivez clairement à qui s'adresse le logiciel, quel problème il résout et comment il fonctionne…"
            />
          </div>

          <div className="champ" style={{ marginTop: '0.85rem' }}>
            <label>Fonctionnalités clés (une par ligne)</label>
            <textarea
              rows={5}
              value={texteFonc}
              onChange={(e) => setTexteFonc(e.target.value)}
              placeholder={
                'Moteur de calcul structurel Desktop hors-ligne\nNotes de calcul PDF et métrés Excel\n…'
              }
            />
          </div>

          <div className="grille-2" style={{ marginTop: '0.85rem' }}>
            <div className="champ">
              <label>Prix (0 = « Sur devis »)</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={edition.prix}
                  onChange={(e) =>
                    setEdition({ ...edition, prix: e.target.value })
                  }
                />
                <select
                  style={{ maxWidth: 110 }}
                  value={edition.devise}
                  onChange={(e) =>
                    setEdition({ ...edition, devise: e.target.value })
                  }
                >
                  <option value="USD">USD</option>
                  <option value="CDF">CDF</option>
                </select>
              </div>
            </div>
            <div className="champ">
              <label>Précision sur le tarif</label>
              <input
                value={edition.typePrix}
                onChange={(e) =>
                  setEdition({ ...edition, typePrix: e.target.value })
                }
                placeholder="Ex. licence Desktop, abonnement annuel Web + Mobile…"
              />
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '1.5rem',
              flexWrap: 'wrap',
              marginTop: '0.85rem'
            }}
          >
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                cursor: 'pointer'
              }}
            >
              <input
                type="checkbox"
                checked={Boolean(edition.vedette)}
                onChange={(e) =>
                  setEdition({ ...edition, vedette: e.target.checked })
                }
                style={{ width: 'auto' }}
              />
              Mettre en avant en fiche phare détaillée (ex. Stricto · MEGASTRUCTURE)
            </label>

            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                cursor: 'pointer'
              }}
            >
              <input
                type="checkbox"
                checked={edition.actif !== false}
                onChange={(e) =>
                  setEdition({ ...edition, actif: e.target.checked })
                }
                style={{ width: 'auto' }}
              />
              Afficher ce logiciel sur le site public
            </label>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '0.6rem',
              justifyContent: 'flex-end',
              marginTop: '1.1rem'
            }}
          >
            <button
              type="button"
              className="btn btn-contour btn-petit"
              onClick={() => setEdition(null)}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn btn-primaire btn-petit"
              disabled={enCours}
            >
              Enregistrer ce logiciel
            </button>
          </div>
        </form>
      )}

      {/* Liste des logiciels */}
      <div className="panneau-admin">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '1rem'
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.15rem', marginBottom: 2 }}>
              Logiciels en vitrine ({items.length})
            </h2>
            <p className="texte-discret" style={{ fontSize: '0.86rem' }}>
              Stricto (MEGASTRUCTURE), Smart Booking, Klaso et vos solutions métiers.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primaire btn-petit"
            onClick={nouveau}
          >
            + Ajouter un logiciel
          </button>
        </div>

        {items.length === 0 ? (
          <p className="texte-discret">
            Aucun logiciel pour le moment. Cliquez sur « Ajouter un logiciel ».
          </p>
        ) : (
          <div className="tableau-wrap">
            <table className="tableau">
              <thead>
                <tr>
                  <th>Logiciel</th>
                  <th>Plateforme</th>
                  <th>Tarif</th>
                  <th>Statut</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <strong>
                        {l.icone} {l.nom}
                        {l.surnom ? ` · ${l.surnom}` : ''}
                      </strong>
                      {l.vedette && (
                        <span
                          className="statut statut-confirme"
                          style={{ marginLeft: '0.45rem', fontSize: '0.7rem' }}
                        >
                          Phare
                        </span>
                      )}
                      {l.pitch && (
                        <div
                          className="texte-discret"
                          style={{ fontSize: '0.82rem' }}
                        >
                          {l.pitch}
                        </div>
                      )}
                    </td>
                    <td style={{ fontSize: '0.85rem' }}>
                      {l.plateforme || l.badge || '—'}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {Number(l.prix) > 0 ? (
                        <>
                          <strong>
                            {Number(l.prix).toLocaleString('fr-FR')} {l.devise}
                          </strong>
                          {l.typePrix && (
                            <div
                              className="texte-discret"
                              style={{ fontSize: '0.78rem' }}
                            >
                              {l.typePrix}
                            </div>
                          )}
                        </>
                      ) : (
                        <span className="texte-discret">Sur devis</span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`statut ${
                          l.actif !== false ? 'statut-confirme' : 'statut-annule'
                        }`}
                      >
                        {l.actif !== false ? 'Publié' : 'Masqué'}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button
                          type="button"
                          className="btn btn-contour btn-petit"
                          onClick={() => ouvrir(l)}
                        >
                          Modifier
                        </button>
                        <button
                          type="button"
                          className="btn btn-contour btn-petit"
                          onClick={() => basculerActif(l)}
                        >
                          {l.actif !== false ? 'Masquer' : 'Publier'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-petit"
                          onClick={() => supprimer(l)}
                        >
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
