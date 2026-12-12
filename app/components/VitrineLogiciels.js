'use client';

import { useState } from 'react';

const FILTRES = [
  { id: 'tous', label: 'Tout voir' },
  { id: 'desktop', label: 'Logiciels Desktop' },
  { id: 'web-mobile', label: 'Web & Mobile App' },
  { id: 'web', label: 'Plateformes Web' }
];

function etiquettePlateforme(l) {
  if (l.plateforme) return l.plateforme;
  if (l.typePlateforme === 'desktop') return 'Logiciel Desktop';
  if (l.typePlateforme === 'web-mobile') return 'Web App & Mobile App';
  return 'Plateforme Web';
}

function demanderDemo(nomComplet, plateforme) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('lk:demander-demo', {
      detail: { nom: nomComplet, plateforme: plateforme || '' }
    })
  );
  const cible = document.getElementById('contact');
  if (cible) {
    cible.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export default function VitrineLogiciels({
  items = [],
  texteBouton = 'Demander une démo'
}) {
  const [filtre, setFiltre] = useState('tous');

  const elementsFiltres =
    filtre === 'tous'
      ? items
      : items.filter((l) => (l.typePlateforme || 'web') === filtre);

  const vedettes = elementsFiltres.filter((l) => l.vedette);
  const standards = elementsFiltres.filter((l) => !l.vedette);

  const compter = (id) =>
    id === 'tous'
      ? items.length
      : items.filter((l) => (l.typePlateforme || 'web') === id).length;

  return (
    <div className="vitrine-logiciels">
      {/* Filtres sobres et alignés */}
      <div
        className="log-filtres"
        role="tablist"
        aria-label="Filtrer les logiciels par plateforme"
      >
        {FILTRES.map((f) => {
          const nb = compter(f.id);
          if (f.id !== 'tous' && nb === 0) return null;
          const actif = filtre === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={actif}
              className={`log-filtre ${actif ? 'actif' : ''}`}
              onClick={() => setFiltre(f.id)}
            >
              {f.label} <span className="log-filtre__nb">({nb})</span>
            </button>
          );
        })}
      </div>

      {/* Logiciel phare Desktop : Stricto (MEGASTRUCTURE) */}
      {vedettes.map((l) => {
        const nomComplet = l.surnom ? `${l.nom} (${l.surnom})` : l.nom;
        const aPrixExplicite =
          l.prix !== null &&
          l.prix !== undefined &&
          String(l.prix).trim() !== '';
        const specs = Array.isArray(l.specifications) ? l.specifications : [];
        const modules = Array.isArray(l.modulesDetailles)
          ? l.modulesDetailles
          : [];
        const fonc = Array.isArray(l.fonctionnalites) ? l.fonctionnalites : [];

        return (
          <article key={l.id} className="log-phare">
            <div className="log-phare__meta">
              <span className="log-phare__kicker">
                {l.badge || 'Logiciel Phare'} · {etiquettePlateforme(l)}
              </span>
              <span className="log-phare__statut">
                Exécution locale · 100 % Hors-ligne
              </span>
            </div>

            <div className="log-phare__corps">
              <div className="log-phare__infos">
                <div className="log-phare__titres">
                  <h3 className="log-phare__nom">{l.nom}</h3>
                  {l.surnom && (
                    <span className="log-phare__alias">
                      appelé aussi <strong>{l.surnom}</strong>
                    </span>
                  )}
                </div>

                {l.pitch && <p className="log-phare__pitch">{l.pitch}</p>}

                {l.explication && (
                  <p className="log-phare__texte">{l.explication}</p>
                )}

                {l.publicCible && (
                  <p className="log-phare__cible">
                    <strong>Destiné aux :</strong> {l.publicCible}
                  </p>
                )}
              </div>

              {modules.length > 0 && (
                <div className="log-phare__modules">
                  {modules.map((m, idx) => (
                    <div key={idx} className="log-phare__module">
                      <span className="log-phare__num">0{idx + 1}</span>
                      <h4>{m.titre}</h4>
                      <p>{m.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {(specs.length > 0 || fonc.length > 0) && (
              <details className="log-phare__details">
                <summary>
                  Fiche technique complète — Spécifications Desktop &amp;
                  capacités incluses
                </summary>
                <div className="log-phare__details-corps">
                  {specs.length > 0 && (
                    <div className="log-phare__specs">
                      {specs.map((s, idx) => (
                        <div key={idx} className="log-phare__spec">
                          <span>{s.label}</span>
                          <strong>{s.valeur}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                  {fonc.length > 0 && (
                    <ul className="log-liste log-liste--clair">
                      {fonc.map((f, idx) => (
                        <li key={idx}>{f}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </details>
            )}

            <div className="log-phare__pied">
              <div className="log-phare__tarif">
                {aPrixExplicite ? (
                  <>
                    <strong>
                      {Number(l.prix).toLocaleString('fr-FR')}{' '}
                      {l.devise || 'USD'}
                    </strong>
                    {l.typePrix && <span>/ {l.typePrix}</span>}
                  </>
                ) : (
                  <strong>Sur devis</strong>
                )}
              </div>

              <div className="log-phare__actions">
                <a
                  href="#contact"
                  className="btn btn--accent"
                  onClick={() => demanderDemo(nomComplet, l.plateforme)}
                >
                  {texteBouton} · {l.nom} ↗
                </a>
                <a
                  href="#contact"
                  className="btn btn--contour-clair"
                  onClick={() =>
                    demanderDemo(
                      `${nomComplet} — Devis bureau d'études`,
                      l.plateforme
                    )
                  }
                >
                  Devis bureau d&apos;études
                </a>
              </div>
            </div>
          </article>
        );
      })}

      {/* Grille structurée 3 colonnes (Smart Booking, Klaso, SAFISAHA, LITO FINANCE, Youpendimmoselect + Sur mesure) */}
      {(standards.length > 0 || filtre === 'tous') && (
        <div className="log-grille">
          {standards.map((l) => {
            const nomComplet = l.surnom ? `${l.nom} (${l.surnom})` : l.nom;
            const aPrixExplicite =
              l.prix !== null &&
              l.prix !== undefined &&
              String(l.prix).trim() !== '';
            const toutesFonc = Array.isArray(l.fonctionnalites)
              ? l.fonctionnalites
              : [];
            const foncCourtes = toutesFonc.slice(0, 3);
            const foncReste = toutesFonc.slice(3);
            const modules = Array.isArray(l.modulesDetailles)
              ? l.modulesDetailles
              : [];

            return (
              <article key={l.id} className="log-carte">
                <div className="log-carte__meta">
                  <span className="log-carte__plat">
                    {etiquettePlateforme(l)}
                  </span>
                  {l.categorie && (
                    <span className="log-carte__cat">{l.categorie}</span>
                  )}
                </div>

                <div className="log-carte__entete">
                  <h3>{l.nom}</h3>
                  {l.surnom && (
                    <span className="log-carte__alias">{l.surnom}</span>
                  )}
                </div>

                {l.pitch && <p className="log-carte__pitch">{l.pitch}</p>}

                {l.explication && (
                  <p className="log-carte__texte">{l.explication}</p>
                )}

                {foncCourtes.length > 0 && (
                  <ul className="log-liste">
                    {foncCourtes.map((f, idx) => (
                      <li key={idx}>{f}</li>
                    ))}
                  </ul>
                )}

                {(modules.length > 0 || foncReste.length > 0) && (
                  <details className="log-details">
                    <summary>
                      {modules.length > 0
                        ? `Détail des ${modules.length} modules`
                        : 'Voir plus de détails'}
                    </summary>
                    <div className="log-details__corps">
                      {modules.map((m, idx) => (
                        <div key={idx} className="log-details__mod">
                          <strong>{m.titre}</strong>
                          <span>{m.description}</span>
                        </div>
                      ))}
                      {foncReste.length > 0 && (
                        <ul className="log-liste">
                          {foncReste.map((f, idx) => (
                            <li key={idx}>{f}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </details>
                )}

                <div className="log-carte__pied">
                  <div className="log-carte__prix">
                    {aPrixExplicite ? (
                      <>
                        <strong>
                          {Number(l.prix).toLocaleString('fr-FR')}{' '}
                          {l.devise || 'USD'}
                        </strong>
                        {l.typePrix && <span>{l.typePrix}</span>}
                      </>
                    ) : (
                      <>
                        <strong>Sur devis</strong>
                        <span>Licence &amp; déploiement</span>
                      </>
                    )}
                  </div>
                  <a
                    href="#contact"
                    className="btn btn--accent btn--petit"
                    onClick={() => demanderDemo(nomComplet, l.plateforme)}
                  >
                    {texteBouton} ↗
                  </a>
                </div>
              </article>
            );
          })}

          {/* 6e carte : Développement sur mesure (équilibre parfait 3x2) */}
          {filtre === 'tous' && (
            <article className="log-carte log-carte--mesure">
              <div className="log-carte__meta">
                <span className="log-carte__plat">Sur mesure · LK-TECH</span>
                <span className="log-carte__cat">Desktop · Web · Mobile</span>
              </div>

              <div className="log-carte__entete">
                <h3>Logiciel sur mesure</h3>
              </div>

              <p className="log-carte__pitch">
                Conception d&apos;applications propriétaires adaptées à vos
                opérations
              </p>

              <p className="log-carte__texte">
                Un cahier des charges spécifique ? Nos ingénieurs conçoivent et
                déploient votre solution Desktop, Web App, Mobile App (Android
                &amp; iOS) ou ERP interne clé en main.
              </p>

              <ul className="log-liste">
                <li>Analyse métier, maquettage et architecture dédiée</li>
                <li>Mode hors-ligne, Mobile Money &amp; intégrations API</li>
                <li>Formation de vos équipes et support technique local</li>
              </ul>

              <div className="log-carte__pied">
                <div className="log-carte__prix">
                  <strong>Sur étude</strong>
                  <span>Devis personnalisé</span>
                </div>
                <a
                  href="#contact"
                  className="btn btn--petit"
                  onClick={() =>
                    demanderDemo(
                      'Conception de logiciel sur mesure (Desktop / Web App / Mobile App)',
                      'Sur mesure'
                    )
                  }
                >
                  Nous contacter →
                </a>
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
