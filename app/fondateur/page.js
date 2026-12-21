import { contenuPublic } from '../../lib/contenu-public';
import { enLangue, lignesEnLangue, initiales, normaliserLangue } from '../../lib/fondateur';
import Link from 'next/link';
import { headers } from 'next/headers';
import { lireContenu } from '../../lib/store';
import MenuNavigation from '../components/MenuNavigation';
import PiedDePage from '../components/PiedDePage';
import PartageFondateur from '../components/PartageFondateur';
import '../../assets/css/fondateur.css';

export const dynamic = 'force-dynamic';

/* Libellés d'interface de la page (le contenu, lui, vient de l'admin). */
const TEXTES = {
  fr: {
    surtitre: 'Fondateur · LK-TECH',
    localisation: 'Goma, Nord-Kivu, RDC',
    aProposSur: 'Qui je suis',
    aProposTitre: 'Du terrain au code, <em>et je transmets.</em>',
    expertiseSur: 'Ce que je sais faire',
    expertiseTitre: 'Quatre expertises, <em>une même exigence.</em>',
    parcoursSur: 'Mon expérience professionnelle',
    parcoursTitre: 'Un parcours <em>du chantier au serveur.</em>',
    projetsSur: 'Réalisations',
    projetsTitre: 'Des plateformes <em>concrètes.</em>',
    formationSur: 'Formation & langues',
    formationTitre: 'Diplômes, certifications <em>& langues.</em>',
    formation: 'Formation',
    certifications: 'Certifications',
    langues: 'Langues',
    referencesSur: 'Références',
    referencesTitre: 'Ils ont travaillé <em>avec moi.</em>',
    contactSur: 'Travaillons ensemble',
    contactTitre: 'Un projet, un partenariat, <em>une question ?</em>',
    contactTexte:
      'Écrivez-moi ou appelez-moi : je réponds personnellement, depuis Goma. Pour un projet d\'entreprise, retrouvez aussi toute l\'équipe LK-TECH.',
    ecrire: '✉️ Écrire un e-mail',
    appeler: '📞 Appeler',
    whatsapp: '💬 WhatsApp',
    linkedin: 'Partager sur LinkedIn',
    whatsappPartage: 'Partager sur WhatsApp',
    emailPartage: 'Partager par e-mail',
    partagerTitre: 'Partager ce portfolio :',
    cv: '📄 Mon CV (PDF)',
    voirProjet: 'Voir le projet ↗',
    retourAccueil: '← Retour à l’accueil LK-TECH',
    indisponibleTitre: 'Portfolio bientôt disponible',
    indisponibleTexte:
      'La page du fondateur est en cours de préparation. Retrouvez toute l\'équipe LK-TECH sur la page d\'accueil.',
    coordsSur: 'Coordonnées directes'
  },
  en: {
    surtitre: 'Founder · LK-TECH',
    localisation: 'Goma, North Kivu, DRC',
    aProposSur: 'Who I am',
    aProposTitre: 'From the field to code, <em>and I pass it on.</em>',
    expertiseSur: 'What I do',
    expertiseTitre: 'Four areas of expertise, <em>one standard of excellence.</em>',
    parcoursSur: 'My professional experience',
    parcoursTitre: 'A career <em>from site to server.</em>',
    projetsSur: 'Achievements',
    projetsTitre: 'Tangible <em>platforms.</em>',
    formationSur: 'Education & languages',
    formationTitre: 'Degrees, certifications <em>& languages.</em>',
    formation: 'Education',
    certifications: 'Certifications',
    langues: 'Languages',
    referencesSur: 'References',
    referencesTitre: 'They have worked <em>with me.</em>',
    contactSur: 'Let’s work together',
    contactTitre: 'A project, a partnership, <em>a question?</em>',
    contactTexte:
      'Email me or call me: I reply personally, from Goma. For a company project, you can also reach the whole LK-TECH team.',
    ecrire: '✉️ Send an email',
    appeler: '📞 Call',
    whatsapp: '💬 WhatsApp',
    linkedin: 'Share on LinkedIn',
    whatsappPartage: 'Share on WhatsApp',
    emailPartage: 'Share by email',
    partagerTitre: 'Share this portfolio:',
    cv: '📄 My resume (PDF)',
    voirProjet: 'View the project ↗',
    retourAccueil: '← Back to the LK-TECH home page',
    indisponibleTitre: 'Portfolio coming soon',
    indisponibleTexte:
      'The founder’s page is being prepared. You can find the whole LK-TECH team on the home page.',
    coordsSur: 'Direct contact details'
  }
};

async function charger(langueParam) {
  const langue = normaliserLangue(langueParam);
  const contenu = contenuPublic(await lireContenu());
  return { langue, contenu, fondateur: contenu.fondateur || {}, t: TEXTES[langue] };
}

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const { langue, fondateur, t } = await charger(params?.lang);
  const nom = fondateur.nom || 'Fabrice Habimana Nzarubara';
  const role = enLangue(fondateur.role, langue);
  const description = enLangue(fondateur.accroche, langue) || role;
  return {
    title: `${nom} — ${t.surtitre} | LK-TECH`,
    description:
      description ||
      (langue === 'en'
        ? 'Portfolio of the founder of LK-TECH (Linksmartech), Goma — civil engineering, hydraulics/WASH, telecoms, software development and training.'
        : 'Portfolio du fondateur de LK-TECH (Linksmartech), Goma — génie civil, hydraulique/WASH, télécoms, développement logiciel et formation.'),
    alternates: {
      canonical: `/fondateur?lang=${langue}`,
      languages: { fr: '/fondateur?lang=fr', en: '/fondateur?lang=en' }
    },
    openGraph: {
      type: 'profile',
      title: `${nom} — ${role}`,
      description,
      url: `/fondateur?lang=${langue}`,
      images: fondateur.photo ? [fondateur.photo] : undefined
    }
  };
}

export default async function Fondateur({ searchParams }) {
  const params = await searchParams;
  const { langue, contenu, fondateur: f, t } = await charger(params?.lang);
  const identite = contenu.identite || {};
  const en = langue === 'en';

  const entetes = await headers();
  const hote = entetes.get('x-forwarded-host') || entetes.get('host') || '';
  const proto = entetes.get('x-forwarded-proto') || 'https';
  const urlPage = hote ? `${proto}://${hote}/fondateur?lang=${langue}` : `/fondateur?lang=${langue}`;
  const nom = f.nom || 'Fabrice Habimana Nzarubara';
  const role = enLangue(f.role, langue);
  const accroche = enLangue(f.accroche, langue);
  const bio = lignesEnLangue(f.bio, langue);
  const citation = enLangue(f.citation, langue);
  const chiffres = f.chiffres || [];
  const expertises = f.expertises || [];
  const experiences = f.experiences || [];
  const projets = f.projets || [];
  const formations = f.formations || [];
  const certifications = f.certifications || [];
  const langues = f.langues || [];
  const references = f.references || [];
  const telephoneBrut = f.telephone || '';
  const telephoneLien = telephoneBrut.replace(/\s+/g, '');

  const textePartage = `${nom} — ${role}`;
  const liensPartage = [
    {
      label: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(`${textePartage} ${urlPage}`)}`,
      titre: t.whatsappPartage
    },
    {
      label: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(urlPage)}`,
      titre: t.linkedin
    },
    {
      label: en ? 'Email' : 'E-mail',
      href: `mailto:?subject=${encodeURIComponent(textePartage)}&body=${encodeURIComponent(urlPage)}`,
      titre: t.emailPartage
    }
  ];

  const donneesStructurees = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: nom,
    jobTitle: role,
    email: f.email || undefined,
    telephone: telephoneBrut || undefined,
    address: f.localisation || undefined,
    url: urlPage,
    sameAs: [f.linkedin, f.github].filter(Boolean),
    worksFor: { '@type': 'Organization', name: identite.nomLong || 'LK-TECH (Linksmartech)' }
  };

  return (
    <>
      <header className="entete">
        <div className="conteneur">
          <Link href="/" className="logo" aria-label="Accueil LK-TECH">
            <img
              className="logo-marque"
              src={identite.logoClair || '/assets/img/logo-clair.svg'}
              alt=""
              width="34"
              height="39"
            />
            <span className="logo-texte">
              LK<span>-TECH</span>
            </span>
          </Link>
          <div className="entete-actions">
            <MenuNavigation />
            <span className="fo-langues" data-sans-traduction="1" aria-label={en ? 'Language' : 'Langue'}>
              <Link href="/fondateur?lang=fr" lang="fr" className={en ? '' : 'actif'} aria-current={!en ? 'true' : undefined}>
                FR
              </Link>
              <Link href="/fondateur?lang=en" lang="en" className={en ? 'actif' : ''} aria-current={en ? 'true' : undefined}>
                EN
              </Link>
            </span>
            <a className="btn btn--accent btn--petit" href="#contact-fondateur">
              {t.ecrire} ↓
            </a>
          </div>
        </div>
      </header>

      <main className="fondateur-page" lang={langue}>
        {f.actif === false ? (
          <section className="fo-indisponible conteneur">
            <h1>{t.indisponibleTitre}</h1>
            <p>{t.indisponibleTexte}</p>
            <Link className="fo-btn fo-btn--vert" href="/">
              {t.retourAccueil}
            </Link>
          </section>
        ) : (
          <>
            {/* ------------------------------ HERO ------------------------------ */}
            <section className="fo-hero">
              <div className="conteneur">
                <div className="fo-hero__barre">
                  <Link className="fo-retour" href="/">
                    {t.retourAccueil}
                  </Link>
                  <span className="fo-langues" data-sans-traduction="1" aria-label={en ? 'Language' : 'Langue'}>
                    <Link href="/fondateur?lang=fr" lang="fr" className={en ? '' : 'actif'}>
                      🇫🇷 Français
                    </Link>
                    <Link href="/fondateur?lang=en" lang="en" className={en ? 'actif' : ''}>
                      🇬🇧 English
                    </Link>
                  </span>
                </div>
                <div className="fo-hero__grille">
                  {f.photo ? (
                    <div className="fo-avatar">
                      <img src={f.photo} alt={nom} width="190" height="190" />
                    </div>
                  ) : (
                    <div className="fo-avatar" aria-hidden="true">
                      {initiales(nom)}
                    </div>
                  )}
                  <div>
                    <p className="fo-surtitre">{t.surtitre}</p>
                    <h1 className="fo-nom">{nom}</h1>
                    {role && <p className="fo-role">{role}</p>}
                    {accroche && <p className="fo-accroche">{accroche}</p>}
                    <p className="fo-hero__lieu">📍 {f.localisation || t.localisation}</p>
                    <div className="fo-hero__actions">
                      {f.email && (
                        <a className="fo-btn fo-btn--vert" href={`mailto:${f.email}`}>
                          {t.ecrire}
                        </a>
                      )}
                      {telephoneBrut && (
                        <a className="fo-btn fo-btn--clair" href={`tel:${telephoneLien}`}>
                          {t.appeler}
                        </a>
                      )}
                      {f.whatsapp && (
                        <a className="fo-btn fo-btn--clair" href={f.whatsapp} target="_blank" rel="noreferrer">
                          💬 WhatsApp
                        </a>
                      )}
                      {f.linkedin && (
                        <a className="fo-btn fo-btn--clair" href={f.linkedin} target="_blank" rel="noreferrer">
                          in LinkedIn
                        </a>
                      )}
                      {f.github && (
                        <a className="fo-btn fo-btn--clair" href={f.github} target="_blank" rel="noreferrer">
                          ⌥ GitHub
                        </a>
                      )}
                      {f.cvLien && (
                        <a className="fo-btn fo-btn--clair" href={f.cvLien} target="_blank" rel="noreferrer">
                          {t.cv}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ----------------------------- PARTAGE ----------------------------- */}
            <div className="fo-partage" role="region" aria-label={t.partagerTitre}>
              <span className="fo-partage__titre">{t.partagerTitre}</span>
              <span className="fo-partage__lien">{urlPage}</span>
              <PartageFondateur titre={textePartage} />
              {liensPartage.map((lien) => (
                <a
                  key={lien.label}
                  className="fo-partage__btn"
                  href={lien.href}
                  target={lien.label === 'E-mail' || lien.label === 'Email' ? undefined : '_blank'}
                  rel={lien.href.startsWith('http') ? 'noreferrer' : undefined}
                  title={lien.titre}
                  aria-label={lien.titre}
                >
                  {lien.label === 'WhatsApp' ? '💬' : lien.label === 'LinkedIn' ? 'in' : '✉️'} {lien.label}
                </a>
              ))}
            </div>

            {/* ----------------------------- CHIFFRES ----------------------------- */}
            {chiffres.length > 0 && (
              <div className="fo-chiffres">
                {chiffres.map((c, i) => (
                  <div className="fo-chiffre" key={i}>
                    <span className="fo-chiffre__valeur">{c.valeur}</span>
                    <span className="fo-chiffre__libelle">{enLangue(c.libelle, langue)}</span>
                  </div>
                ))}
              </div>
            )}

            {/* ------------------------------ À PROPOS ------------------------------ */}
            {(bio.length > 0 || citation) && (
              <section className="fo-section" aria-labelledby="fo-apropos-titre">
                <div className="conteneur fo-bio">
                  <p className="fo-section__sur">{t.aProposSur}</p>
                  <h2 className="fo-section__titre" id="fo-apropos-titre" dangerouslySetInnerHTML={{ __html: t.aProposTitre }} />
                  {bio.map((paragraphe, i) => (
                    <p key={i}>{paragraphe}</p>
                  ))}
                  {citation && (
                    <blockquote className="fo-citation">
                      <p>« {citation} »</p>
                    </blockquote>
                  )}
                </div>
              </section>
            )}

            {/* ----------------------------- EXPERTISES ----------------------------- */}
            {expertises.length > 0 && (
              <section className="fo-section fo-section--gris" aria-labelledby="fo-expertises-titre">
                <div className="conteneur">
                  <p className="fo-section__sur">{t.expertiseSur}</p>
                  <h2 className="fo-section__titre" id="fo-expertises-titre" dangerouslySetInnerHTML={{ __html: t.expertiseTitre }} />
                  <div className="fo-cartes">
                    {expertises.map((e, i) => (
                      <article className="fo-carte" key={i}>
                        <span className="fo-carte__icone" aria-hidden="true">
                          {e.icone || '★'}
                        </span>
                        <h3>{enLangue(e.titre, langue)}</h3>
                        <p>{enLangue(e.texte, langue)}</p>
                        {lignesEnLangue(e.competences, langue).length > 0 && (
                          <ul className="fo-competences">
                            {lignesEnLangue(e.competences, langue).map((competence, j) => (
                              <li key={j}>{competence}</li>
                            ))}
                          </ul>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* ------------------------------ PARCOURS ------------------------------ */}
            {experiences.length > 0 && (
              <section className="fo-section" aria-labelledby="fo-parcours-titre">
                <div className="conteneur">
                  <p className="fo-section__sur">{t.parcoursSur}</p>
                  <h2 className="fo-section__titre" id="fo-parcours-titre" dangerouslySetInnerHTML={{ __html: t.parcoursTitre }} />
                  <div className="fo-timeline">
                    {experiences.map((e, i) => (
                      <article className="fo-exp" key={i}>
                        <div className="fo-exp__entete">
                          <h3>{enLangue(e.poste, langue)}</h3>
                          {enLangue(e.periode, langue) && (
                            <span className="fo-exp__periode">{enLangue(e.periode, langue)}</span>
                          )}
                        </div>
                        {(e.entreprise || enLangue(e.lieu, langue)) && (
                          <p className="fo-exp__lieu">
                            {[e.entreprise, enLangue(e.lieu, langue)].filter(Boolean).join(' · ')}
                          </p>
                        )}
                        {lignesEnLangue(e.points, langue).length > 0 && (
                          <ul>
                            {lignesEnLangue(e.points, langue).map((point, j) => (
                              <li key={j}>{point}</li>
                            ))}
                          </ul>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* ------------------------------- PROJETS ------------------------------- */}
            {projets.length > 0 && (
              <section className="fo-section fo-section--gris" aria-labelledby="fo-projets-titre">
                <div className="conteneur">
                  <p className="fo-section__sur">{t.projetsSur}</p>
                  <h2 className="fo-section__titre" id="fo-projets-titre" dangerouslySetInnerHTML={{ __html: t.projetsTitre }} />
                  <div className="fo-projets">
                    {projets.map((p, i) => (
                      <article className="fo-projet" key={i}>
                        <h3>{p.nom}</h3>
                        <p>{enLangue(p.description, langue)}</p>
                        {p.lien && (
                          <a className="fo-projet__lien" href={p.lien} target="_blank" rel="noreferrer">
                            {t.voirProjet}
                          </a>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* ---------------------- FORMATION · CERTIFS · LANGUES ---------------------- */}
            {(formations.length > 0 || certifications.length > 0 || langues.length > 0) && (
              <section className="fo-section" aria-labelledby="fo-formation-titre">
                <div className="conteneur">
                  <p className="fo-section__sur">{t.formationSur}</p>
                  <h2 className="fo-section__titre" id="fo-formation-titre" dangerouslySetInnerHTML={{ __html: t.formationTitre }} />
                  <div className="fo-colonnes">
                    {formations.length > 0 && (
                      <article className="fo-panneau">
                        <h3>🎓 {t.formation}</h3>
                        <ul className="fo-liste">
                          {formations.map((fo, i) => (
                            <li key={i}>
                              {enLangue(fo.periode, langue) && (
                                <span className="fo-liste__periode">{enLangue(fo.periode, langue)}</span>
                              )}
                              <span className="fo-liste__titre">{enLangue(fo.titre, langue)}</span>
                              {fo.etablissement && <span className="fo-liste__detail">{fo.etablissement}</span>}
                            </li>
                          ))}
                        </ul>
                      </article>
                    )}
                    {certifications.length > 0 && (
                      <article className="fo-panneau">
                        <h3>🏅 {t.certifications}</h3>
                        <ul className="fo-liste">
                          {certifications.map((c, i) => (
                            <li key={i}>
                              <span className="fo-liste__titre">{enLangue(c.titre, langue)}</span>
                              {c.organisation && <span className="fo-liste__detail">{c.organisation}</span>}
                            </li>
                          ))}
                        </ul>
                      </article>
                    )}
                    {langues.length > 0 && (
                      <article className="fo-panneau">
                        <h3>🌍 {t.langues}</h3>
                        <ul className="fo-liste">
                          {langues.map((l, i) => (
                            <li key={i}>
                              <span className="fo-liste__titre">{enLangue(l.langue, langue)}</span>
                              {enLangue(l.niveau, langue) && (
                                <span className="fo-niveau">{enLangue(l.niveau, langue)}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </article>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* ------------------------------ RÉFÉRENCES ------------------------------ */}
            {references.length > 0 && (
              <section className="fo-section fo-section--gris" aria-labelledby="fo-references-titre">
                <div className="conteneur">
                  <p className="fo-section__sur">{t.referencesSur}</p>
                  <h2 className="fo-section__titre" id="fo-references-titre" dangerouslySetInnerHTML={{ __html: t.referencesTitre }} />
                  <div className="fo-colonnes">
                    {references.map((r, i) => (
                      <article className="fo-panneau" key={i}>
                        <h3>{r.nom}</h3>
                        <p style={{ margin: 0 }}>
                          <span className="fo-liste__titre">{enLangue(r.poste, langue)}</span>
                          {r.organisation && <span className="fo-liste__detail">{r.organisation}</span>}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* -------------------------------- CONTACT -------------------------------- */}
            <section className="fo-section" id="contact-fondateur" aria-labelledby="fo-contact-titre">
              <div className="conteneur">
                <div className="fo-contact">
                  <p className="fo-section__sur" style={{ color: '#7fd6a4' }}>
                    {t.contactSur}
                  </p>
                  <h2 id="fo-contact-titre" dangerouslySetInnerHTML={{ __html: t.contactTitre }} />
                  <p>{t.contactTexte}</p>
                  <div className="fo-contact__actions">
                    {f.email && (
                      <a className="fo-btn fo-btn--vert" href={`mailto:${f.email}`}>
                        {t.ecrire}
                      </a>
                    )}
                    {telephoneBrut && (
                      <a className="fo-btn fo-btn--clair" href={`tel:${telephoneLien}`}>
                        {t.appeler} {telephoneBrut}
                      </a>
                    )}
                    {f.whatsapp && (
                      <a className="fo-btn fo-btn--clair" href={f.whatsapp} target="_blank" rel="noreferrer">
                        {t.whatsapp}
                      </a>
                    )}
                    <Link className="fo-btn fo-btn--clair" href="/#contact">
                      LK-TECH ↗
                    </Link>
                  </div>
                  <div className="fo-coordonnees" aria-label={t.coordsSur}>
                    {f.email && <a href={`mailto:${f.email}`}>{f.email}</a>}
                    {telephoneBrut && <span>{telephoneBrut}</span>}
                    <span>📍 {f.localisation || t.localisation}</span>
                    {f.linkedin && (
                      <a href={f.linkedin} target="_blank" rel="noreferrer">
                        LinkedIn
                      </a>
                    )}
                    {f.github && (
                      <a href={f.github} target="_blank" rel="noreferrer">
                        GitHub
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <PiedDePage contenu={contenu} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(donneesStructurees) }}
      />
    </>
  );
}
