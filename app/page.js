import { contenuPublic } from '../lib/contenu-public';
import Link from 'next/link';
import { lireContenu, lireReglages } from '../lib/store';
import FormulaireContact from './components/FormulaireContact';
import MenuNavigation from './components/MenuNavigation';
import PiedDePage from './components/PiedDePage';
import VitrineLogiciels from './components/VitrineLogiciels';
import Effets3DAccueil from './components/Effets3DAccueil';
import ShinyText from './components/reactbits/ShinyText';
import GradientText from './components/reactbits/GradientText';
import RotatingText from './components/reactbits/RotatingText';
import StarBorder from './components/reactbits/StarBorder';
import ReactBitsAccueil from './components/reactbits/ReactBitsAccueil';
import { enLangue, lignesEnLangue, initiales } from '../lib/fondateur';
import '../assets/css/fondateur.css';

export const dynamic = 'force-dynamic';

const ICONES = { code: '</>', btp: '⌂', architecture: '◧', energie: '⚡', solaire: '☀️' };

function formaterPrix(produit) {
  if (produit.prix == null || produit.prix === '') return 'Sur devis';
  try {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: produit.devise === 'USD' ? 'USD' : 'CDF',
      maximumFractionDigits: 0
    }).format(produit.prix);
  } catch {
    return `${produit.prix} ${produit.devise || ''}`;
  }
}

export default async function Accueil() {
  const [contenuBrut, reglages] = await Promise.all([
    lireContenu(),
    lireReglages()
  ]);

  const contenu = contenuPublic(contenuBrut);
  const identite = contenu.identite || {};
  const specialites = contenu.specialites || [];
  const aPropos = contenu.apropos || {};
  const logiciels = contenu.logiciels || {};
  const logicielsPublies = (logiciels.items || []).filter((l) => l.actif !== false);
  const tw = contenu.travaillerAvecNous || {};
  const fondateur = contenu.fondateur || {};
  const fondateurBioFr = lignesEnLangue(fondateur.bio, 'fr');

  /* Données structurées : entité entreprise + fondateur, pour que Google
     et les IA relient LK-TECH à son fondateur et à ses profils publics. */
  const donneesStructureesAccueil = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://www.linksmartec.com/#organisation',
        name: identite.nomLong ? `${identite.nom || 'LK-TECH'} (${identite.nomLong})` : 'LK-TECH (Linksmartech)',
        url: 'https://www.linksmartec.com',
        logo: identite.logo ? `https://www.linksmartec.com${identite.logo.startsWith('/') ? '' : '/'}${identite.logo}` : undefined,
        email: identite.email || undefined,
        telephone: identite.telephone || undefined,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Goma',
          addressRegion: 'Nord-Kivu',
          addressCountry: 'CD'
        },
        areaServed: 'Nord-Kivu, République Démocratique du Congo',
        knowsAbout: [
          ...specialites.map((s) => s.titre).filter(Boolean),
          'Hydraulique & WASH',
          'Fibre optique'
        ],
        founder: fondateur.nom
          ? {
              '@type': 'Person',
              '@id': 'https://www.linksmartec.com/fondateur#person',
              name: fondateur.nom,
              jobTitle: enLangue(fondateur.role, 'fr') || undefined,
              url: 'https://www.linksmartec.com/fondateur',
              image: fondateur.photo
                ? `https://www.linksmartec.com${fondateur.photo.startsWith('/') ? '' : '/'}${fondateur.photo}`
                : undefined,
              sameAs: [fondateur.linkedin, fondateur.github].filter(Boolean)
            }
          : undefined
      },
      {
        '@type': 'WebSite',
        '@id': 'https://www.linksmartec.com/#site',
        url: 'https://www.linksmartec.com',
        name: identite.nom || 'LK-TECH',
        publisher: { '@id': 'https://www.linksmartec.com/#organisation' },
        inLanguage: 'fr'
      }
    ]
  };

  return (
    <>
      <header className="entete">
        <div className="conteneur">
          <div className="logo">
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
          </div>
          <div className="entete-actions">
            <MenuNavigation />
            <a className="btn btn--fantome btn--petit" href={`tel:${(identite.telephone || '+243976459970').replace(/\s/g,'')}`} title="Appeler LK-TECH">
              📞 Appeler
            </a>
            <Link href="/admin" className="nav-admin" title="Espace d'administration">
              🔒 Admin
            </Link>
          </div>
        </div>
      </header>

      <section className="hero">
        <canvas className="hero-3d-canvas" aria-hidden="true" />
        <div className="conteneur hero-grille">
          <div className="hero-contenu">
            <span className="badge">
              <ShinyText>Ingénierie &amp; solutions intégrées · Goma, RDC</ShinyText>
            </span>
            <h1>
              Construire, digitaliser,{' '}
              <GradientText as="em">faire avancer vos projets.</GradientText>
            </h1>
            <div className="rb-hero-rotateur" aria-label="Pôles d'intervention">
              <span className="rb-hero-rotateur__point" aria-hidden="true" />
              <span className="rb-hero-rotateur__label">Pôle actif :</span>
              <RotatingText
                texts={[
                  'Génie Civil & Structures BIM',
                  'Écologie & Solaire Photovoltaïque',
                  'Logiciels Desktop, Web & Mobile',
                  'Architecture Bioclimatique'
                ]}
              />
            </div>
            <p>Vous souhaitez bâtir, développer votre activité ou gagner en autonomie énergétique ? Depuis Goma, LK-TECH associe ingénierie, architecture et numérique pour transformer vos ambitions en projets structurés, adaptés à votre budget et aux réalités du terrain.</p>
            <div className="boutons">
              <StarBorder className="bouton bouton-vert" href="#contact">
                Parlons de votre projet ↗
              </StarBorder>
              <a className="bouton bouton-fantome" href="#collaborations">
                Explorer les collaborations
              </a>
              <Link className="bouton bouton-fantome" href="/travailler-avec-nous">
                Travailler avec nous ↗
              </Link>
            </div>
          </div>
          <div className="hero-visuel">
            <img
              src={
                !contenu.vedetteDevis?.image ||
                contenu.vedetteDevis.image === '/assets/img/vedette-construction.jpg'
                  ? '/assets/img/vedette-construction.jpg?v=20261214'
                  : contenu.vedetteDevis.image
              }
              alt="Ingénieurs LK-TECH devant un bâtiment durable équipé de panneaux solaires et d'outils numériques à Goma"
              width="640"
              height="480"
            />
            <div className="hero-piliers-eco" aria-hidden="true" data-sans-traduction="1">
              <span className="hero-pilier-puce hero-pilier-puce--ing">
                <i /> Ingénierie &amp; BIM
              </span>
              <span className="hero-pilier-puce hero-pilier-puce--eco">
                <i /> Écologie &amp; Solaire
              </span>
              <span className="hero-pilier-puce hero-pilier-puce--num">
                <i /> Digital &amp; Cloud
              </span>
            </div>
            <div className="hero-visuel-badge3d" data-sans-traduction="1">
              <span className="hero-visuel-badge3d__signe">
                LK<span>·</span>
              </span>
              <span>
                Ingénierie, écologie &amp; digital.
                <br />
                <strong>Des solutions durables.</strong>
              </span>
            </div>
          </div>
        </div>
        <div className="conteneur hero-specialites" aria-label="Nos spécialités">
          {specialites.map((s) => (
            <div className="hero-specialite" key={s.id}>
              <span className="hero-specialite-icone" aria-hidden="true">
                {ICONES[s.icone] || '★'}
              </span>
              <div>
                <strong>{s.titre}</strong>
                <p>{s.texte}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        className="eco-section"
        id="adn-ingenierie"
        aria-label="Ingénierie, écologie et numérique"
      >
        <div className="conteneur">
          <div className="triptyque-eco">
            <article className="eco-pilier eco-pilier--ing">
              <div className="eco-pilier__entete">
                <div className="eco-pilier__icone" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    width="24"
                    height="24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 21h18" />
                    <path d="M5 21V8l7-5 7 5v13" />
                    <path d="M9 21v-6h6v6" />
                    <path d="M9 10h6" />
                  </svg>
                </div>
                <span className="eco-pilier__code">01 · INGÉNIERIE</span>
              </div>
              <h3>Précision d’ingénieur &amp; BTP</h3>
              <p>
                Études techniques, dimensionnement structurel, plans BIM et
                conduite de chantiers conçus pour durer sur le terrain.
              </p>
            </article>

            <article className="eco-pilier eco-pilier--eco">
              <div className="eco-pilier__entete">
                <div className="eco-pilier__icone" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    width="24"
                    height="24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                  </svg>
                </div>
                <span className="eco-pilier__code">02 · ÉCOLOGIE</span>
              </div>
              <h3>Énergie verte &amp; éco-conception</h3>
              <p>
                Systèmes solaires photovoltaïques, autonomie énergétique propre
                et architecture bioclimatique respectueuse de l’environnement.
              </p>
            </article>

            <article className="eco-pilier eco-pilier--num">
              <div className="eco-pilier__entete">
                <div className="eco-pilier__icone" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    width="24"
                    height="24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="4" y="4" width="16" height="16" rx="2" />
                    <rect x="9" y="9" width="6" height="6" />
                    <path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2" />
                  </svg>
                </div>
                <span className="eco-pilier__code">03 · NUMÉRIQUE</span>
              </div>
              <h3>Solutions logicielles &amp; digital</h3>
              <p>
                Applications Desktop d’ingénierie, plateformes Web/Mobile,
                réseaux et outils de pilotage connectés pour moderniser vos
                activités.
              </p>
            </article>
          </div>
        </div>
      </section>

  <section className="section section--gris" id="collaborations" aria-labelledby="collaborations-titre">
    <div className="conteneur">
      <div className="section__entete">
        <p className="section__sur">CLIENTS · INVESTISSEURS · PARTENAIRES · TALENTS</p>
        <h2 className="section__titre" id="collaborations-titre">Votre ambition, <em>notre point de départ.</em></h2>
        <p className="section__texte">Chaque collaboration commence par un objectif partagé. Découvrez comment avancer avec LK-TECH, selon votre projet et le rôle que vous souhaitez y jouer.</p>
      </div>
      <div className="grille">
        <article className="carte">
          <h3>Clients &amp; porteurs de projets</h3>
          <p>Construire un bâtiment, digitaliser une entreprise ou équiper un site en énergie : bénéficiez d’une lecture technique de vos besoins et d’une proposition adaptée à vos priorités.</p>
          <a className="accueil-collaboration-lien" href="#contact">Présenter mon projet <span aria-hidden="true">↗</span></a>
        </article>
        <article className="carte">
          <h3>Investisseurs &amp; diaspora</h3>
          <p>Vous souhaitez explorer un projet immobilier, numérique ou énergétique en RDC ? Échangeons sur sa faisabilité technique, ses besoins et les modalités possibles de collaboration avant tout engagement.</p>
          <a className="accueil-collaboration-lien" href="#contact">Échanger sur un investissement <span aria-hidden="true">↗</span></a>
        </article>
        <article className="carte">
          <h3>Entreprises &amp; partenaires</h3>
          <p>Bureaux d’études, fournisseurs, institutions et ONG : rapprochons nos compétences pour répondre à un appel à projets, équiper un site ou concevoir une intervention adaptée aux besoins locaux.</p>
          <a className="accueil-collaboration-lien" href="#contact">Proposer un partenariat <span aria-hidden="true">↗</span></a>
        </article>
        <article className="carte">
          <h3>Talents &amp; professionnels</h3>
          <p>Ingénieurs, architectes, développeurs et techniciens : faites connaître votre savoir-faire et vos disponibilités pour contribuer aux projets de LK-TECH.</p>
          <a className="accueil-collaboration-lien" href="/travailler-avec-nous">Faire connaître mes compétences <span aria-hidden="true">↗</span></a>
        </article>
      </div>
    </div>
  </section>


      <section className="section" id="specialites">
        <div className="conteneur">
          <h2>Quatre expertises pour faire avancer vos projets</h2>
          <p className="sous-titre">
            {identite.nomLong || 'LK-TECH'} — {identite.slogan}
          </p>
          <div className="grille">
            {specialites.map((s) => (
              <div className="carte" key={s.id}>
                <div className="icone">{ICONES[s.icone] || '★'}</div>
                <h3>{s.titre}</h3>
                <p>{s.texte}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-logiciels" id="logiciels">
        <div className="conteneur">
          <div className="section__entete">
            <p className="section__sur">
              ÉDITION LOGICIELLE LK-TECH <span className="section__trait" /> DESKTOP · WEB · MOBILE
            </p>
            <h2 className="section__titre">
              {logiciels.titre || 'Nos solutions logicielles'}
            </h2>
            <p className="section__texte">
              {logiciels.sousTitre ||
                "Applications Desktop d'ingénierie, Web Apps, Mobile Apps et plateformes métiers conçues et développées par LK-TECH."}
            </p>
          </div>
          {logicielsPublies.length > 0 ? (
            <VitrineLogiciels
              items={logicielsPublies}
              texteBouton={logiciels.texteBouton || 'Demander une démo'}
            />
          ) : (
            <p className="vide">
              Notre catalogue évolue. Contactez-nous pour découvrir les solutions
              disponibles.
            </p>
          )}
        </div>
      </section>

      <section className="section" id="apropos">
        <div className="conteneur">
          <h2>{aPropos.titre || 'À propos de nous'}</h2>
          <div className="apropos-grille">
            <div className="apropos-visuel">
              <img
                src="/assets/img/portrait-expertise.jpg?v=20261214"
                alt="Ingénieurs, architectes et développeurs LK-TECH autour d'une maquette solaire et d'outils numériques"
                loading="lazy"
                width="560"
                height="420"
              />
            </div>
            <p className="apropos-texte">
              {aPropos.texte || (aPropos.intro || []).join(' ')}
            </p>
          </div>
          <div className="grille">
            {(aPropos.chiffres || []).map((c) => (
              <div className="carte" key={c.libelle}>
                <div className="stat">
                  <div className="valeur">{c.valeur}</div>
                  <div className="libelle">{c.libelle}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {fondateur.actif !== false && fondateur.nom && (
        <section className="fo-teaser" id="fondateur" aria-labelledby="fondateur-titre">
          <div className="conteneur">
            <div className="fo-teaser__grille">
              {fondateur.photo ? (
                <div className="fo-avatar fo-avatar--petit">
                  <img src={fondateur.photo} alt={fondateur.nom} width="104" height="104" loading="lazy" />
                </div>
              ) : (
                <div className="fo-avatar fo-avatar--petit" aria-hidden="true">
                  {initiales(fondateur.nom)}
                </div>
              )}
              <div>
                <h2 id="fondateur-titre">Le fondateur</h2>
                <p className="fo-teaser__role">
                  {fondateur.nom}
                  {enLangue(fondateur.role, 'fr') ? ` — ${enLangue(fondateur.role, 'fr')}` : ''}
                </p>
                {fondateurBioFr[0] && <p className="fo-teaser__texte">{fondateurBioFr[0]}</p>}
              </div>
              <div style={{ display: 'grid', gap: '.5rem', justifyItems: 'start' }}>
                <Link className="fo-btn fo-btn--vert" href="/fondateur">
                  Découvrir son portfolio ↗
                </Link>
                <Link className="fo-btn fo-btn--fantome fo-btn--petit" href="/fondateur?lang=en" lang="en">
                  🇬🇧 English version
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="section contact" id="contact">
        <div className="conteneur">
          <h2>Votre projet commence ici.</h2>
          <p className="sous-titre">Un besoin à résoudre, un projet à développer ou une collaboration à proposer ? Présentez vos objectifs, votre localisation et votre calendrier pour préparer un premier échange utile.</p>
          <p className="sous-titre">
            {identite.telephone} · {identite.email} · {identite.ville}
          </p>
          <FormulaireContact />
        </div>
      </section>

      {/* Travailler avec nous */}
      <section className="section section--gris" id="travailler-avec-nous">
        <div className="conteneur">
          <div className="section__entete">
            <p className="section__sur">CARRIÈRES &amp; COLLABORATIONS <span className="section__trait"></span></p>
            <h2 className="section__titre">Travailler <em>avec nous</em></h2>
            <p className="section__texte">{tw.soustitre || tw.sousTitre || 'Envie de construire, concevoir, coder ou électrifier l’avenir avec nous ? Rejoignez LK-TECH à Goma.'}</p>
          </div>

          {(tw.avantages || []).length > 0 && (
            <div className="cand-avantages" style={{ marginBottom: '1.5rem' }}>
              {tw.avantages.map((a) => (
                <article key={a.titre} className="cand-avantage">
                  <div className="cand-avantage__icone" aria-hidden="true">{a.icone}</div>
                  <h3>{a.titre}</h3>
                  <p>{a.texte}</p>
                </article>
              ))}
            </div>
          )}

          <div className="cand-poles">
            <article className="cand-pole">
              <div>
                <div className="cand-pole__entete">
                  <span className="cand-pole__num">PÔLE 01</span>
                  <span className="cand-pole__icone" aria-hidden="true">🏗️</span>
                </div>
                <h3>Génie Civil &amp; BTP</h3>
                <p>Études d’exécution, conduite de travaux, suivi de chantier et réhabilitation d’ouvrages.</p>
                <div className="cand-tags">
                  <span className="cand-tag">Ingénieur BTP</span>
                  <span className="cand-tag">Chef de chantier</span>
                  <span className="cand-tag">Métreur</span>
                </div>
              </div>
              <div className="cand-pole__pied">
                <Link className="cand-pole__action" href="/travailler-avec-nous?domaine=G%C3%A9nie%20Civil#candidature">
                  Postuler dans ce pôle <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>

            <article className="cand-pole">
              <div>
                <div className="cand-pole__entete">
                  <span className="cand-pole__num">PÔLE 02</span>
                  <span className="cand-pole__icone" aria-hidden="true">📐</span>
                </div>
                <h3>Architecture &amp; Design</h3>
                <p>Conception architecturale, plans 2D/3D, modélisation BIM et design d’espaces intérieurs.</p>
                <div className="cand-tags">
                  <span className="cand-tag">Architecte</span>
                  <span className="cand-tag">Projeteur 3D / BIM</span>
                  <span className="cand-tag">Designer</span>
                </div>
              </div>
              <div className="cand-pole__pied">
                <Link className="cand-pole__action" href="/travailler-avec-nous?domaine=Architecture%20%26%20Design#candidature">
                  Postuler dans ce pôle <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>

            <article className="cand-pole">
              <div>
                <div className="cand-pole__entete">
                  <span className="cand-pole__num">PÔLE 03</span>
                  <span className="cand-pole__icone" aria-hidden="true">💻</span>
                </div>
                <h3>Informatique &amp; Digital</h3>
                <p>Développement web/mobile, logiciels de gestion, administration systèmes, réseaux et cybersécurité.</p>
                <div className="cand-tags">
                  <span className="cand-tag">Développeur Full-Stack</span>
                  <span className="cand-tag">Réseaux &amp; Cloud</span>
                  <span className="cand-tag">Support IT</span>
                </div>
              </div>
              <div className="cand-pole__pied">
                <Link className="cand-pole__action" href="/travailler-avec-nous?domaine=Informatique#candidature">
                  Postuler dans ce pôle <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>

            <article className="cand-pole">
              <div>
                <div className="cand-pole__entete">
                  <span className="cand-pole__num">PÔLE 04</span>
                  <span className="cand-pole__icone" aria-hidden="true">☀️</span>
                </div>
                <h3>Énergie Renouvelable</h3>
                <p>Dimensionnement solaire photovoltaïque, systèmes hybrides, installation électrique et maintenance.</p>
                <div className="cand-tags">
                  <span className="cand-tag">Technicien Solaire PV</span>
                  <span className="cand-tag">Électricien</span>
                  <span className="cand-tag">Ingénieur énergie</span>
                </div>
              </div>
              <div className="cand-pole__pied">
                <Link className="cand-pole__action" href="/travailler-avec-nous?domaine=%C3%89nergie%20renouvelable#candidature">
                  Postuler dans ce pôle <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          </div>

          <div className="cand-accueil-cta">
            <div>
              <h3>Prêt à rejoindre l’aventure LK-TECH ?</h3>
              <p>Accédez à notre espace recrutement complet pour découvrir notre processus et déposer votre dossier en 3 étapes.</p>
            </div>
            <div className="cand-accueil-cta__actions">
              <Link className="btn btn--accent" href="/travailler-avec-nous#candidature">
                Déposer ma candidature <span aria-hidden="true">↗</span>
              </Link>
              <a className="btn btn--contour-clair" href={`tel:${(identite.telephone || '+243976459970').replace(/\s/g, '')}`}>
                📞 {identite.telephone || '+243 976 459 970'}
              </a>
            </div>
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(donneesStructureesAccueil) }}
      />
      <PiedDePage contenu={contenu} maintenance={reglages.maintenance} />
      <Effets3DAccueil />
      <ReactBitsAccueil />
    </>
  );
}

