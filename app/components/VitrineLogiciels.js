'use client';

import { useState } from 'react';

const FILTRES = [
  { id: 'tous', label: 'Tout le catalogue', icone: '✦' },
  { id: 'desktop', label: 'Logiciels Desktop', icone: '🖥️' },
  { id: 'web-mobile', label: 'Web App & Mobile App', icone: '📱' },
  { id: 'web', label: 'Plateformes Web & Cloud', icone: '🌐' }
];

function libellePlateformeCourt(type) {
  if (type === 'desktop') return '🖥️ Desktop';
  if (type === 'web-mobile') return '📱 Web + Mobile App';
  return '🌐 Application Web';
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
      {/* Barre de filtres centrée par plateforme */}
      <div
        className="logiciels-filtres"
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
              className={`logiciels-filtre-btn ${actif ? 'actif' : ''}`}
              onClick={() => setFiltre(f.id)}
            >
              <span className="logiciels-filtre-icone" aria-hidden="true">
                {f.icone}
              </span>
              <span>{f.label}</span>
              <span className="logiciels-filtre-compteur">{nb}</span>
            </button>
          );
        })}
      </div>

      {/* Fiche Phare ultra-détaillée (ex. Stricto · MEGASTRUCTURE) */}
      {vedettes.map((l) => {
        const nomComplet = l.surnom ? `${l.nom} (${l.surnom})` : l.nom;
        const aPrixExplicite =
          l.prix !== null &&
          l.prix !== undefined &&
          String(l.prix).trim() !== '';

        return (
          <article key={l.id} className="logiciel-vedette">
            <div className="logiciel-vedette-ruban">
              <div className="logiciel-vedette-badges">
                <span className="logiciel-tag logiciel-tag-desktop">
                  🖥️ {l.plateforme || 'Logiciel Desktop'}
                </span>
                {l.categorie && (
                  <span className="logiciel-tag logiciel-tag-cat">
                    {l.categorie}
                  </span>
                )}
                {l.badge && (
                  <span className="logiciel-tag logiciel-tag-or">
                    ★ {l.badge}
                  </span>
                )}
              </div>
              <span className="logiciel-vedette-dispo">
                ● Exécution locale haute performance · 100 % Hors-ligne
              </span>
            </div>

            <div className="logiciel-vedette-corps">
              <div className="logiciel-vedette-presentation">
                <div className="logiciel-vedette-identite">
                  <span className="logiciel-vedette-icone" aria-hidden="true">
                    {l.icone || '🏛️'}
                  </span>
                  <div>
                    <div className="logiciel-vedette-titres">
                      <h3 className="logiciel-vedette-nom">{l.nom}</h3>
                      {l.surnom && (
                        <span className="logiciel-alias-pill">
                          appelé aussi <strong>{l.surnom}</strong>
                        </span>
                      )}
                    </div>
                    {l.pitch && (
                      <p className="logiciel-vedette-pitch">{l.pitch}</p>
                    )}
                  </div>
                </div>

                {l.explication && (
                  <p className="logiciel-vedette-explication">{l.explication}</p>
                )}

                {l.publicCible && (
                  <div className="logiciel-vedette-cible">
                    <strong>Conçu pour :</strong> {l.publicCible}
                  </div>
                )}

                {Array.isArray(l.specifications) &&
                  l.specifications.length > 0 && (
                    <div className="logiciel-specs-grille">
                      {l.specifications.map((s, idx) => (
                        <div key={idx} className="logiciel-spec-item">
                          <span className="logiciel-spec-label">{s.label}</span>
                          <strong className="logiciel-spec-valeur">
                            {s.valeur}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
              </div>

              {/* Modules d'ingénierie détaillés */}
              {Array.isArray(l.modulesDetailles) &&
                l.modulesDetailles.length > 0 && (
                  <div className="logiciel-vedette-modules-bloc">
                    <div className="logiciel-sous-entete">
                      Architecture &amp; 4 modules intégrés au poste Desktop
                    </div>
                    <div className="logiciel-vedette-modules">
                      {l.modulesDetailles.map((m, idx) => (
                        <div key={idx} className="logiciel-module-carte">
                          <div className="logiciel-module-num">
                            MODULE 0{idx + 1}
                          </div>
                          <h4>{m.titre}</h4>
                          <p>{m.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </div>

            {/* Liste synthétique des capacités techniques */}
            {Array.isArray(l.fonctionnalites) &&
              l.fonctionnalites.length > 0 && (
                <div className="logiciel-vedette-fonc-wrap">
                  <div className="logiciel-sous-entete">
                    Capacités clés incluses dans la licence
                  </div>
                  <ul className="logiciel-vedette-fonc">
                    {l.fonctionnalites.map((f, idx) => (
                      <li key={idx}>
                        <span className="logiciel-check" aria-hidden="true">
                          ✓
                        </span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            {/* Pied d'action & licence */}
            <div className="logiciel-vedette-pied">
              <div className="logiciel-vedette-tarif">
                <span className="logiciel-tarif-etiquette">
                  Acquisition &amp; déploiement
                </span>
                <div className="logiciel-tarif-ligne">
                  {aPrixExplicite ? (
                    <>
                      <strong className="logiciel-vedette-montant">
                        {Number(l.prix).toLocaleString('fr-FR')}{' '}
                        {l.devise || 'USD'}
                      </strong>
                      {l.typePrix && (
                        <span className="logiciel-vedette-typeprix">
                          / {l.typePrix}
                        </span>
                      )}
                    </>
                  ) : (
                    <strong className="logiciel-vedette-montant">
                      Sur devis
                    </strong>
                  )}
                </div>
              </div>

              <div className="logiciel-vedette-actions">
                <a
                  href="#contact"
                  className="btn btn--accent"
                  onClick={() => demanderDemo(nomComplet, l.plateforme)}
                >
                  {texteBouton} · {l.nom}
                  {l.surnom ? ` (${l.surnom})` : ''} ↗
                </a>
                <a
                  href="#contact"
                  className="btn btn--contour-clair"
                  onClick={() =>
                    demanderDemo(
                      `${nomComplet} — Licence multi-postes / Bureau d'études`,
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

      {/* Grille harmonisée des autres logiciels (Smart Booking, Klaso, SAFISAHA, LITO FINANCE, Youpendimmoselect…) */}
      {standards.length > 0 && (
        <div className="logiciels-grille">
          {standards.map((l) => {
            const nomComplet = l.surnom ? `${l.nom} (${l.surnom})` : l.nom;
            const typePlat = l.typePlateforme || 'web';
            const aPrixExplicite =
              l.prix !== null &&
              l.prix !== undefined &&
              String(l.prix).trim() !== '';
            const toutesFonc = Array.isArray(l.fonctionnalites)
              ? l.fonctionnalites
              : [];
            const foncPrincipales = toutesFonc.slice(0, 4);
            const foncSupplementaires = toutesFonc.slice(4);
            const modules = Array.isArray(l.modulesDetailles)
              ? l.modulesDetailles
              : [];
            const aDetails = modules.length > 0 || foncSupplementaires.length > 0;

            return (
              <article
                key={l.id}
                className={`logiciel-carte logiciel-plat-${typePlat}`}
              >
                <div className="logiciel-carte-meta">
                  <span className={`logiciel-plat-badge plat-${typePlat}`}>
                    {l.plateforme || libellePlateformeCourt(typePlat)}
                  </span>
                  {l.categorie && (
                    <span className="logiciel-cat-texte">{l.categorie}</span>
                  )}
                </div>

                <div className="logiciel-entete">
                  <span className="logiciel-icone" aria-hidden="true">
                    {l.icone || '💾'}
                  </span>
                  <div className="logiciel-titres">
                    <div className="logiciel-nom-ligne">
                      <h3>{l.nom}</h3>
                      {l.surnom && (
                        <span className="logiciel-surnom-badge">
                          {l.surnom}
                        </span>
                      )}
                    </div>
                    {l.pitch && <p className="logiciel-pitch">{l.pitch}</p>}
                  </div>
                </div>

                {l.explication && (
                  <p className="logiciel-explication">{l.explication}</p>
                )}

                {foncPrincipales.length > 0 && (
                  <ul className="logiciel-fonc">
                    {foncPrincipales.map((f, idx) => (
                      <li key={idx}>{f}</li>
                    ))}
                  </ul>
                )}

                {aDetails && (
                  <details className="logiciel-accordeon">
                    <summary>
                      {modules.length > 0
                        ? `Voir les ${modules.length} modules détaillés`
                        : 'Plus de fonctionnalités'}
                    </summary>
                    <div className="logiciel-accordeon-corps">
                      {modules.length > 0 && (
                        <div className="logiciel-mini-modules">
                          {modules.map((m, idx) => (
                            <div key={idx} className="logiciel-mini-module">
                              <strong>{m.titre}</strong>
                              <span>{m.description}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {foncSupplementaires.length > 0 && (
                        <ul className="logiciel-fonc logiciel-fonc-plus">
                          {foncSupplementaires.map((f, idx) => (
                            <li key={idx}>{f}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </details>
                )}

                <div className="logiciel-pied">
                  <div className="logiciel-prix">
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
                        <span>Démo &amp; licence adaptée</span>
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
        </div>
      )}

      {/* Bannière Logiciel sur mesure */}
      <div className="logiciels-sur-mesure">
        <div className="logiciels-sur-mesure-texte">
          <span className="logiciels-sur-mesure-kicker">
            INGÉNIERIE LOGICIELLE SUR MESURE
          </span>
          <h3>
            Besoin d&apos;un logiciel propriétaire adapté à vos processus
            internes ?
          </h3>
          <p>
            Notre équipe conçoit et déploie vos{' '}
            <strong>applications Desktop</strong>, <strong>Web Apps</strong>,{' '}
            <strong>Mobile Apps (Android &amp; iOS)</strong> et ERP métiers avec
            formation des équipes et support technique local.
          </p>
        </div>
        <a
          href="#contact"
          className="btn btn--accent"
          onClick={() =>
            demanderDemo(
              'Conception de logiciel sur mesure (Desktop / Web App / Mobile App)',
              'Sur mesure'
            )
          }
        >
          Parler à un ingénieur logiciel →
        </a>
      </div>
    </div>
  );
}
