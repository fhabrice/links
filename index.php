<?php
/**
 * LK-TECH (Linksmartech) — page d'accueil
 * Version PHP : fonctionne sur tout hébergement classique (cPanel, Apache, Nginx).
 *
 * @package LK-TECH
 */

declare(strict_types=1);

require_once __DIR__ . '/app/bootstrap.php';

$base = base_url();
$contenu = contenu_public(lk_store()->contenu());
$identite = $contenu['identite'] ?? [];
$reglages = lk_store()->reglages();
$annoncesVitrine = lk_store()->listerAnnonces(['limit'=>6]);
require_once __DIR__ . '/app/UtilisateurAuth.php';
$utilisateurConnecte = null;
try { $ua = new UtilisateurAuth(lk_store()); $utilisateurConnecte = $ua->utilisateur(); } catch (Throwable $e) {}

// Aperçu « Le fondateur » (renvoie vers le portfolio bilingue /fondateur.php)
$fondateurAccueil = $contenu['fondateur'] ?? [];
$fondateurNom = trim((string) ($fondateurAccueil['nom'] ?? ''));
$fondateurVisible = ($fondateurAccueil['actif'] ?? true) !== false && $fondateurNom !== '';
$fondateurRoleFr = is_array($fondateurAccueil['role'] ?? null)
    ? (string) ($fondateurAccueil['role']['fr'] ?? $fondateurAccueil['role']['en'] ?? '')
    : (string) ($fondateurAccueil['role'] ?? '');
$fondateurBioBrute = $fondateurAccueil['bio'] ?? [];
$fondateurBioFr = is_array($fondateurBioBrute) && array_is_list($fondateurBioBrute)
    ? $fondateurBioBrute
    : (array) ($fondateurBioBrute['fr'] ?? $fondateurBioBrute['en'] ?? []);
$fondateurBio0 = trim((string) ($fondateurBioFr[0] ?? ''));
$fondateurMots = array_values(array_filter(preg_split('/\s+/u', $fondateurNom) ?: []));
$fondateurInitiales = $fondateurMots === [] ? 'F'
    : strtoupper(mb_substr($fondateurMots[0], 0, 1) . mb_substr($fondateurMots[count($fondateurMots) - 1], 0, 1));
$fondateurPhoto = trim((string) ($fondateurAccueil['photo'] ?? ''));
if ($fondateurPhoto !== '' && str_starts_with($fondateurPhoto, '/') && !str_starts_with($fondateurPhoto, '//')
    && $base !== '' && !str_starts_with($fondateurPhoto, $base . '/')) {
    $fondateurPhoto = $base . $fondateurPhoto;
}
?>
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= htmlspecialchars(($identite['nom'] ?? 'LK-TECH'), ENT_QUOTES, 'UTF-8') ?> | Construire, digitaliser et connecter vos projets</title>
  <meta name="description" content="LK-TECH accompagne vos projets en génie civil, architecture & design, solutions digitales et énergie renouvelable, de la conception à la réalisation. Basée à Goma, RDC.">
  <meta name="theme-color" content="#16233F">
  <meta property="og:title" content="LK-TECH | Construire, digitaliser et connecter vos projets">
  <meta property="og:description" content="Génie civil, architecture, technologie et énergie : un partenaire pour concrétiser vos projets.">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://www.linksmartec.com/">
  <meta property="og:site_name" content="LK-TECH">
  <link rel="canonical" href="https://www.linksmartec.com/">
  <link rel="icon" type="image/svg+xml" href="<?= $base ?>/assets/img/favicon.svg" id="favicon">
  <link rel="apple-touch-icon" href="<?= $base ?>/assets/img/logo.svg">
  <link rel="stylesheet" href="<?= e(asset_url('assets/css/styles.css')) ?>">
  <link rel="stylesheet" href="<?= e(asset_url('assets/css/refonte.css')) ?>">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "LK-TECH (Linksmartech)",
    "url": "https://www.linksmartec.com",
    "logo": "https://www.linksmartec.com/assets/img/logo.svg",
    "email": "contact@linksmartec.com",
    "telephone": "+243 976 459 970",
    "description": "Génie civil, architecture & design, technologie et énergie renouvelable à Goma, RDC.",
    "address": { "@type": "PostalAddress", "addressLocality": "Goma", "addressRegion": "Nord-Kivu", "addressCountry": "CD" },
    "areaServed": "Nord-Kivu, République Démocratique du Congo",
    "founder": {
      "@type": "Person",
      "@id": "https://www.linksmartec.com/fondateur#person",
      "name": "Fabrice Habimana Nzarubara",
      "jobTitle": "Fondateur de LK-TECH · Ingénieur civil & hydraulicien · Développeur full-stack & data",
      "url": "https://www.linksmartec.com/fondateur",
      "image": "https://www.linksmartec.com/assets/img/fondateur-portrait.jpg",
      "sameAs": ["https://www.linkedin.com/in/fabrice-nzarubara-964314338", "https://github.com/fhabrice"]
    },
    "knowsAbout": ["Informatique", "Développement logiciel", "Réseaux", "Génie Civil", "Architecture", "BTP", "Énergie renouvelable", "Énergie solaire", "Hydraulique & WASH", "Fibre optique"]
  }
  </script>
  <?php if ($fondateurVisible): ?><link rel="stylesheet" href="<?= e(asset_url('assets/css/fondateur.css')) ?>"><?php endif; ?>
  <link rel="stylesheet" href="<?= e(asset_url('assets/css/responsive.css')) ?>">
</head>
<body>
  <a class="lien-evitement" href="#contenu-principal">Aller au contenu</a>

  <div class="bandeau-info" id="bandeau-maintenance" hidden>
    Site en cours de maintenance — certaines fonctions peuvent être momentanément indisponibles.
  </div>

  <!-- ============================== TOPBAR ============================== -->
  <div class="topbar">
    <div class="conteneur topbar__inner">
      <span class="topbar__rccm">GÉNIE CIVIL <span>·</span> ARCHITECTURE <span>·</span> TECHNOLOGIE <span>·</span> ÉNERGIE</span>
      <div class="topbar__infos">
        <span data-champ="ville">Goma, RDC</span>
        <a class="topbar__tel" data-champ="telephone" data-lien="tel" href="tel:+243976459970">+243 976 459 970</a>
        <div class="langues" data-sans-traduction>
          <label class="sr-only" for="choix-langue">Choisir la langue</label>
          <span class="langues__icone" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9M12 3C9.6 5.5 8.4 8.5 8.4 12s1.2 6.5 3.6 9"/></svg></span>
          <select id="choix-langue" name="langue" aria-label="Choisir la langue">
            <option value="fr" lang="fr">Français</option>
            <option value="en" lang="en">English</option>
            <option value="sw" lang="sw">Kiswahili</option>
            <option value="ln" lang="ln">Lingala</option>
          </select>
        </div>
      </div>
    </div>
  </div>

  <!-- =============================== ENTÊTE ============================= -->
  <header class="entete">
    <div class="conteneur entete__inner">
      <a class="marque" href="#accueil" aria-label="Accueil LK-TECH">
        <img class="marque__logo" id="logo-entete" src="<?= $base ?>/assets/img/logo.svg" alt="Logo LK-TECH">
        <span class="marque__texte">
          <span class="marque__nom" id="nom-entete">LK<i class="tiret">-</i>TECH</span>
          <span class="marque__slogan">LINKS MARTECH</span>
        </span>
      </a>

      <nav class="nav" id="nav" aria-label="Navigation principale">
        <a class="nav__lien" href="#accueil">Accueil</a>
        <a class="nav__lien" href="#specialites">Expertises</a>
        <a class="nav__lien" href="#services">Solutions</a>
        <a class="nav__lien" href="#approche">Notre méthode</a>
        <a class="nav__lien" href="#logiciels">Logiciels</a>
        <a class="nav__lien" href="<?= $base ?>/opportunites.php">Opportunités</a>
        <a class="nav__lien" href="<?= $base ?>/a-propos">À propos</a>
        <a class="nav__lien" href="<?= $base ?>/fondateur.php">Fondateur</a>
        <a class="nav__lien" href="<?= $base ?>/travailler-avec-nous.php">Travailler avec nous</a>
        <a class="nav__lien" href="#contact">Contact</a>
        <a class="nav__lien" href="<?= $base ?>/admin/">🔒 Admin</a>
      </nav>

      <div class="entete__actions">
        <a class="btn btn--fantome btn--petit" href="tel:+243976459970" title="Appeler LK-TECH" aria-label="Appeler">📞 Appeler</a>
        <a class="btn btn--recrutement btn--petit" href="<?= $base ?>/travailler-avec-nous.php">Travailler avec nous</a>
        <button class="btn btn--fantome btn--petit panier-btn" id="btn-panier" type="button" aria-label="Ouvrir le panier">
          Panier
          <span class="panier-btn__compteur" id="panier-compteur" hidden>0</span>
        </button>
        <a class="btn btn--petit" id="btn-portail" href="#contact">Parlons de votre projet <span aria-hidden="true">↗</span></a>
        <button class="burger" id="burger" type="button" aria-label="Ouvrir le menu" aria-controls="nav" aria-expanded="false">☰</button>
      </div>
    </div>
  </header>

  <!-- ============================== ACCUEIL ============================== -->
  <main id="contenu-principal">
  <section class="hero" id="accueil" aria-labelledby="hero-titre">
    <canvas class="hero-3d-canvas" aria-hidden="true"></canvas>
    <div class="conteneur hero__inner">
      <div class="hero__grille">
        <div class="hero__contenu">
          <span class="badge-pilule rb-shiny-text" id="hero-badge">Ingénierie &amp; solutions intégrées · Goma, RDC</span>
          <h1 class="hero__titre" id="hero-titre">Construire, digitaliser, <span class="accent rb-gradient-text">faire avancer vos projets</span>.</h1>
          <div class="rb-hero-rotateur" data-sans-traduction="1" aria-label="Pôles d'intervention">
            <span class="rb-hero-rotateur__point" aria-hidden="true"></span>
            <span class="rb-hero-rotateur__label">Pôle actif :</span>
            <span class="rb-rotating" data-rb-rotating='["Génie Civil & Structures BIM","Écologie & Solaire Photovoltaïque","Logiciels Desktop, Web & Mobile","Architecture Bioclimatique"]'>Génie Civil &amp; Structures BIM</span>
          </div>
          <p class="hero__texte" id="hero-texte">Vous souhaitez bâtir, développer votre activité ou gagner en autonomie énergétique ? Depuis Goma, LK-TECH associe ingénierie, architecture et numérique pour transformer vos ambitions en projets structurés, adaptés à votre budget et aux réalités du terrain.</p>
          <div class="hero__boutons">
            <a class="btn btn--accent rb-star-border" id="hero-bouton" href="#contact"><span class="rb-star-border__anneau" aria-hidden="true"></span><span class="rb-star-border__contenu">Parlons de votre projet <span aria-hidden="true">↗</span></span></a>
            <a class="btn btn--fantome hero__secondaire" href="#collaborations">Explorer les collaborations <span aria-hidden="true">→</span></a>
          </div>
          <div class="hero__reperes" aria-label="Nos domaines d'activité">
            <span class="repere--ing"><i></i> Ingénierie &amp; BTP</span><span class="repere--arch"><i></i> Architecture Durable</span><span class="repere--eco"><i></i> Écologie &amp; Solaire</span><span class="repere--num"><i></i> Solutions Numériques</span>
          </div>
        </div>
        <div class="hero__visuel">
          <img src="<?= e(asset_url('assets/img/vedette-construction.jpg')) ?>" alt="Ingénieurs LK-TECH devant un bâtiment durable équipé de panneaux solaires et d'outils numériques à Goma" fetchpriority="high">
          <div class="hero-piliers-eco" aria-hidden="true" data-sans-traduction="1">
            <span class="hero-pilier-puce hero-pilier-puce--ing"><i></i> Ingénierie &amp; BIM</span>
            <span class="hero-pilier-puce hero-pilier-puce--eco"><i></i> Écologie &amp; Solaire</span>
            <span class="hero-pilier-puce hero-pilier-puce--num"><i></i> Digital &amp; Cloud</span>
          </div>
          <div class="hero__visuel-note"><span class="hero__note-signe">LK<span>·</span></span><span>Ingénierie, écologie &amp; digital.<br><strong>Des solutions durables.</strong></span></div>
        </div>
      </div>
      <div class="hero__bas"><span>01 / INGÉNIERIE · ÉCOLOGIE · NUMÉRIQUE</span><a href="#adn-ingenierie">Découvrir LK-TECH <span aria-hidden="true">↓</span></a></div>
    </div>
  </section>

  <div class="ruban" aria-label="Nos domaines d'expertise">
    <div class="conteneur ruban__inner">
      <span class="ruban__intro">NOS DOMAINES</span>
      <div class="ruban__liste" id="ruban-specialites"></div>
      <a class="ruban__contact" href="#contact">Nous contacter <span aria-hidden="true">↗</span></a>
    </div>
  </div>

  <!-- ============== TRIPTYQUE : INGÉNIEURS · ÉCOLOGIE · NUMÉRIQUE ============== -->
  <section class="eco-section" id="adn-ingenierie" aria-label="Ingénierie, écologie et numérique">
    <div class="conteneur">
      <div class="triptyque-eco">
        <article class="eco-pilier eco-pilier--ing">
          <div class="eco-pilier__entete">
            <div class="eco-pilier__icone" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 21h18"/><path d="M5 21V8l7-5 7 5v13"/><path d="M9 21v-6h6v6"/><path d="M9 10h6"/>
              </svg>
            </div>
            <span class="eco-pilier__code">01 · INGÉNIERIE</span>
          </div>
          <h3>Précision d’ingénieur &amp; BTP</h3>
          <p>Études techniques, dimensionnement structurel, plans BIM et conduite de chantiers conçus pour durer sur le terrain.</p>
        </article>

        <article class="eco-pilier eco-pilier--eco">
          <div class="eco-pilier__entete">
            <div class="eco-pilier__icone" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
              </svg>
            </div>
            <span class="eco-pilier__code">02 · ÉCOLOGIE</span>
          </div>
          <h3>Énergie verte &amp; éco-conception</h3>
          <p>Systèmes solaires photovoltaïques, autonomie énergétique propre et architecture bioclimatique respectueuse de l’environnement.</p>
        </article>

        <article class="eco-pilier eco-pilier--num">
          <div class="eco-pilier__entete">
            <div class="eco-pilier__icone" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2"/>
              </svg>
            </div>
            <span class="eco-pilier__code">03 · NUMÉRIQUE</span>
          </div>
          <h3>Solutions logicielles &amp; digital</h3>
          <p>Applications Desktop d’ingénierie, plateformes Web/Mobile, réseaux et outils de pilotage connectés pour moderniser vos activités.</p>
        </article>
      </div>
    </div>
  </section>

  <section class="presentation" id="presentation">
    <div class="conteneur presentation__grille">
      <div class="presentation__image">
        <img src="<?= e(asset_url('assets/img/portrait-expertise.jpg')) ?>" alt="Ingénieurs, architectes et développeurs LK-TECH autour d'une maquette solaire et d'outils numériques" loading="lazy">
        <div class="presentation__cartouche"><strong>De l'idée au terrain.</strong><span>Un accompagnement à chaque étape.</span></div>
      </div>
      <div class="presentation__contenu">
        <p class="section__sur">À PROPOS DE LK-TECH <span class="section__trait"></span> 01</p>
        <h2 class="section__titre">Vos ambitions méritent<br><em>une vision d’ensemble.</em></h2>
        <p>Un bâtiment bien conçu, des outils numériques efficaces et une énergie adaptée sont autant de leviers pour développer une activité. LK-TECH (Links Martech) réunit ces compétences pour accompagner les particuliers, entreprises, institutions et organisations dans leurs projets à Goma et en RDC.</p>
        <p>Notre valeur ajoutée : relier les expertises pour vous aider à faire des choix cohérents, de l’étude à la mise en service. Nous partons de vos usages, de vos priorités et des contraintes du site pour construire une réponse technique lisible et un accompagnement adapté.</p>
        <div class="presentation__atouts"><span>✳ &nbsp; Expertise pluridisciplinaire</span><span>✳ &nbsp; Solutions adaptées au terrain</span></div>
        <a class="lien-fleche" href="<?= $base ?>/a-propos">En savoir plus sur nous <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>

  <?php if ($fondateurVisible): ?>
  <!-- ============================ LE FONDATEUR ============================ -->
  <section class="fo-teaser" id="fondateur" aria-labelledby="fondateur-titre">
    <div class="conteneur">
      <div class="fo-teaser__grille">
        <?php if ($fondateurPhoto !== ''): ?>
          <div class="fo-avatar fo-avatar--petit"><img src="<?= e($fondateurPhoto) ?>" alt="<?= e($fondateurNom) ?>" width="104" height="104" loading="lazy"></div>
        <?php else: ?>
          <div class="fo-avatar fo-avatar--petit" aria-hidden="true"><?= e($fondateurInitiales) ?></div>
        <?php endif; ?>
        <div>
          <h2 id="fondateur-titre">Le fondateur</h2>
          <p class="fo-teaser__role"><?= e($fondateurNom) ?><?= $fondateurRoleFr !== '' ? ' — ' . e($fondateurRoleFr) : '' ?></p>
          <?php if ($fondateurBio0 !== ''): ?><p class="fo-teaser__texte"><?= e($fondateurBio0) ?></p><?php endif; ?>
        </div>
        <div style="display:grid;gap:.5rem;justify-items:start">
          <a class="fo-btn fo-btn--vert" href="<?= $base ?>/fondateur.php">Découvrir son portfolio ↗</a>
          <a class="fo-btn fo-btn--fantome fo-btn--petit" href="<?= $base ?>/fondateur.php?lang=en" lang="en">🇬🇧 English version</a>
        </div>
      </div>
    </div>
  </section>
  <?php endif; ?>

  <section class="section section--gris" id="collaborations" aria-labelledby="collaborations-titre">
    <div class="conteneur">
      <div class="section__entete">
        <p class="section__sur">CLIENTS · INVESTISSEURS · PARTENAIRES · TALENTS</p>
        <h2 class="section__titre" id="collaborations-titre">Votre ambition, <em>notre point de départ.</em></h2>
        <p class="section__texte">Chaque collaboration commence par un objectif partagé. Découvrez comment avancer avec LK-TECH, selon votre projet et le rôle que vous souhaitez y jouer.</p>
      </div>
      <div class="grille-specialites">
        <article class="carte">
          <h3>Clients &amp; porteurs de projets</h3>
          <p>Construire un bâtiment, digitaliser une entreprise ou équiper un site en énergie : bénéficiez d’une lecture technique de vos besoins et d’une proposition adaptée à vos priorités.</p>
          <a class="lien-fleche" href="#contact">Présenter mon projet <span aria-hidden="true">↗</span></a>
        </article>
        <article class="carte">
          <h3>Investisseurs &amp; diaspora</h3>
          <p>Vous souhaitez explorer un projet immobilier, numérique ou énergétique en RDC ? Échangeons sur sa faisabilité technique, ses besoins et les modalités possibles de collaboration avant tout engagement.</p>
          <a class="lien-fleche" href="#contact">Échanger sur un investissement <span aria-hidden="true">↗</span></a>
        </article>
        <article class="carte">
          <h3>Entreprises &amp; partenaires</h3>
          <p>Bureaux d’études, fournisseurs, institutions et ONG : rapprochons nos compétences pour répondre à un appel à projets, équiper un site ou concevoir une intervention adaptée aux besoins locaux.</p>
          <a class="lien-fleche" href="#contact">Proposer un partenariat <span aria-hidden="true">↗</span></a>
        </article>
        <article class="carte">
          <h3>Talents &amp; professionnels</h3>
          <p>Ingénieurs, architectes, développeurs et techniciens : faites connaître votre savoir-faire et vos disponibilités pour contribuer aux projets de LK-TECH.</p>
          <a class="lien-fleche" href="<?= $base ?>/travailler-avec-nous.php">Faire connaître mes compétences <span aria-hidden="true">↗</span></a>
        </article>
      </div>
    </div>
  </section>

  <!-- ============================ SPÉCIALITÉS =========================== -->
  <section class="section" id="specialites">
    <div class="conteneur">
      <div class="section__entete">
        <p class="section__sur">CE QUE NOUS FAISONS <span class="section__trait"></span> 02</p>
        <h2 class="section__titre">Des expertises qui font <em>la différence.</em></h2>
        <p class="section__texte">Concevoir des espaces utiles, moderniser vos opérations, construire votre patrimoine et préparer votre autonomie énergétique : quatre expertises complémentaires au service de vos objectifs. Explorez les solutions adaptées à votre projet.</p>
      </div>
      <div class="grille-specialites" id="grille-specialites"></div>
    </div>
  </section>

  <!-- ============================== SERVICES ============================ -->
  <section class="section section--gris" id="services">
    <div class="conteneur">
      <div class="section__entete">
        <p class="section__sur">NOS SOLUTIONS <span class="section__trait"></span> 03</p>
        <h2 class="section__titre">Des réponses concrètes à <em>vos défis.</em></h2>
      </div>
      <div class="solutions-detail" id="solutions-detail">
        <div class="onglets" id="onglets-hero" role="tablist" aria-label="Explorer nos expertises"></div>
        <div class="solutions-detail__contenu" id="expertise-panel" role="tabpanel" tabindex="0">
          <div><span class="solutions-detail__badge" id="expertise-badge">Spécialité Informatique</span><h3 id="expertise-titre">Des solutions pensées pour votre activité.</h3></div>
          <div><p id="expertise-texte">Du diagnostic au déploiement, découvrez un accompagnement adapté à vos besoins.</p><a class="btn btn--accent" id="expertise-bouton" href="#contact">Parlons de votre besoin <span aria-hidden="true">↗</span></a></div>
        </div>
      </div>
      <div class="grille-services" id="grille-services"></div>
    </div>
  </section>

  <!-- ============================== APPROCHE ============================ -->
  <section class="section" id="approche">
    <div class="conteneur">
      <div class="section__entete">
        <p class="section__sur">NOTRE MÉTHODE <span class="section__trait"></span> 04</p>
        <h2 class="section__titre" id="approche-titre">Notre Approche</h2>
        <p class="section__texte" id="approche-soustitre">Des décisions mieux préparées, des étapes lisibles et un accompagnement après la mise en service.</p>
      </div>
      <div class="grille-etapes" id="grille-etapes"></div>
    </div>
  </section>

  <!-- ============================== VITRINE LOGICIELLE ============================ -->
  <section class="section section--gris section-logiciels" id="logiciels">
    <div class="conteneur">
      <?php
        $logiciels = $contenu['logiciels'] ?? [];
        // « items » est partagé avec Next.js ; lire aussi l'ancien format « liste ».
        $catalogue = $logiciels['items'] ?? ($logiciels['liste'] ?? []);
        $listeLogiciels = array_values(array_filter(
            is_array($catalogue) ? $catalogue : [],
            fn($l) => is_array($l) && ($l['actif'] ?? true) !== false
        ));
        $vedettesLogiciels = array_values(array_filter($listeLogiciels, fn($l) => !empty($l['vedette'])));
        $standardsLogiciels = array_values(array_filter($listeLogiciels, fn($l) => empty($l['vedette'])));
        $texteBtnLogiciel = $logiciels['texteBouton'] ?? 'Demander une démo';

        $nbDesktop = count(array_filter($listeLogiciels, fn($l) => ($l['typePlateforme'] ?? 'web') === 'desktop'));
        $nbWebMobile = count(array_filter($listeLogiciels, fn($l) => ($l['typePlateforme'] ?? 'web') === 'web-mobile'));
        $nbWeb = count(array_filter($listeLogiciels, fn($l) => ($l['typePlateforme'] ?? 'web') === 'web'));
      ?>
      <div class="section__entete">
        <p class="section__sur">SOLUTIONS LOGICIELLES <span class="section__trait"></span> 05</p>
        <h2 class="section__titre"><?= e($logiciels['titre'] ?? 'Nos solutions logicielles') ?></h2>
        <p class="section__texte"><?= e($logiciels['sousTitre'] ?? "Applications Desktop d'ingénierie, Web Apps, Mobile Apps et plateformes métiers conçues et développées par LK-TECH.") ?></p>
      </div>

      <?php if (!$listeLogiciels): ?>
        <p>Notre catalogue évolue. <a href="#contact">Contactez-nous pour découvrir les solutions disponibles.</a></p>
      <?php else: ?>
      <div class="vitrine-logiciels" id="vitrine-logiciels">
        <!-- Filtres sobres par plateforme -->
        <div class="log-filtres" role="tablist" aria-label="Filtrer les logiciels par plateforme">
          <button type="button" role="tab" aria-selected="true" class="log-filtre actif" data-filtre-logiciel="tous">
            Tout voir <span class="log-filtre__nb">(<?= count($listeLogiciels) ?>)</span>
          </button>
          <?php if ($nbDesktop > 0): ?>
          <button type="button" role="tab" aria-selected="false" class="log-filtre" data-filtre-logiciel="desktop">
            Logiciels Desktop <span class="log-filtre__nb">(<?= $nbDesktop ?>)</span>
          </button>
          <?php endif; ?>
          <?php if ($nbWebMobile > 0): ?>
          <button type="button" role="tab" aria-selected="false" class="log-filtre" data-filtre-logiciel="web-mobile">
            Web &amp; Mobile App <span class="log-filtre__nb">(<?= $nbWebMobile ?>)</span>
          </button>
          <?php endif; ?>
          <?php if ($nbWeb > 0): ?>
          <button type="button" role="tab" aria-selected="false" class="log-filtre" data-filtre-logiciel="web">
            Plateformes Web <span class="log-filtre__nb">(<?= $nbWeb ?>)</span>
          </button>
          <?php endif; ?>
        </div>

        <!-- Logiciel phare Desktop : Stricto (MEGASTRUCTURE) -->
        <?php foreach ($vedettesLogiciels as $log):
          $typePlat = $log['typePlateforme'] ?? 'desktop';
          $nomComplet = !empty($log['surnom']) ? ($log['nom'] . ' (' . $log['surnom'] . ')') : ($log['nom'] ?? '');
          $aPrixExplicite = array_key_exists('prix', $log) && $log['prix'] !== null && trim((string) $log['prix']) !== '';
          $prixNum = $aPrixExplicite ? (float) $log['prix'] : null;
          $deviseLog = $log['devise'] ?? 'USD';
          $pitchLog = $log['pitch'] ?? ($log['resume'] ?? '');
          $platLabel = $log['plateforme'] ?? ($typePlat === 'desktop' ? 'Logiciel Desktop' : ($typePlat === 'web-mobile' ? 'Web App & Mobile App' : 'Plateforme Web'));
          $specsLog = (!empty($log['specifications']) && is_array($log['specifications'])) ? $log['specifications'] : [];
          $modulesLog = (!empty($log['modulesDetailles']) && is_array($log['modulesDetailles'])) ? $log['modulesDetailles'] : [];
          $foncLog = (!empty($log['fonctionnalites']) && is_array($log['fonctionnalites'])) ? $log['fonctionnalites'] : [];
        ?>
        <article class="log-phare" data-plateforme-item="<?= e($typePlat) ?>">
          <div class="log-phare__meta">
            <span class="log-phare__kicker"><?= e(($log['badge'] ?? 'Logiciel Phare') . ' · ' . $platLabel) ?></span>
            <span class="log-phare__statut">Exécution locale · 100 % Hors-ligne</span>
          </div>

          <div class="log-phare__corps">
            <div class="log-phare__infos">
              <div class="log-phare__titres">
                <h3 class="log-phare__nom"><?= e($log['nom'] ?? '') ?></h3>
                <?php if (!empty($log['surnom'])): ?>
                  <span class="log-phare__alias">appelé aussi <strong><?= e($log['surnom']) ?></strong></span>
                <?php endif; ?>
              </div>

              <?php if ($pitchLog !== ''): ?>
                <p class="log-phare__pitch"><?= e($pitchLog) ?></p>
              <?php endif; ?>

              <?php if (!empty($log['explication'])): ?>
                <p class="log-phare__texte"><?= e($log['explication']) ?></p>
              <?php endif; ?>

              <?php if (!empty($log['publicCible'])): ?>
                <p class="log-phare__cible"><strong>Destiné aux :</strong> <?= e($log['publicCible']) ?></p>
              <?php endif; ?>
            </div>

            <?php if (!empty($modulesLog)): ?>
              <div class="log-phare__modules">
                <?php foreach ($modulesLog as $idx => $mod): ?>
                  <div class="log-phare__module">
                    <span class="log-phare__num">0<?= $idx + 1 ?></span>
                    <h4><?= e($mod['titre'] ?? '') ?></h4>
                    <p><?= e($mod['description'] ?? '') ?></p>
                  </div>
                <?php endforeach; ?>
              </div>
            <?php endif; ?>
          </div>

          <?php if (!empty($specsLog) || !empty($foncLog)): ?>
            <details class="log-phare__details">
              <summary>Fiche technique complète — Spécifications Desktop &amp; capacités incluses</summary>
              <div class="log-phare__details-corps">
                <?php if (!empty($specsLog)): ?>
                  <div class="log-phare__specs">
                    <?php foreach ($specsLog as $spec): ?>
                      <div class="log-phare__spec">
                        <span><?= e($spec['label'] ?? '') ?></span>
                        <strong><?= e($spec['valeur'] ?? '') ?></strong>
                      </div>
                    <?php endforeach; ?>
                  </div>
                <?php endif; ?>
                <?php if (!empty($foncLog)): ?>
                  <ul class="log-liste log-liste--clair">
                    <?php foreach ($foncLog as $f): ?>
                      <li><?= e($f) ?></li>
                    <?php endforeach; ?>
                  </ul>
                <?php endif; ?>
              </div>
            </details>
          <?php endif; ?>

          <div class="log-phare__pied">
            <div class="log-phare__tarif">
              <?php if ($aPrixExplicite): ?>
                <strong><?= number_format((float) $prixNum, 0, ',', ' ') ?> <?= e($deviseLog) ?></strong>
                <?php if (!empty($log['typePrix'])): ?>
                  <span>/ <?= e($log['typePrix']) ?></span>
                <?php endif; ?>
              <?php else: ?>
                <strong>Sur devis</strong>
              <?php endif; ?>
            </div>

            <div class="log-phare__actions">
              <a href="#contact" class="btn btn--accent" data-demo-logiciel="<?= e($nomComplet) ?>" data-demo-plateforme="<?= e($log['plateforme'] ?? '') ?>">
                <?= e($texteBtnLogiciel) ?> · <?= e($log['nom'] ?? '') ?> ↗
              </a>
              <a href="#contact" class="btn btn--contour-clair" data-demo-logiciel="<?= e($nomComplet . " — Devis bureau d'études") ?>" data-demo-plateforme="<?= e($log['plateforme'] ?? '') ?>">
                Devis bureau d'études
              </a>
            </div>
          </div>
        </article>
        <?php endforeach; ?>

        <!-- Grille structurée 3 colonnes (Smart Booking, Klaso, SAFISAHA, LITO FINANCE, Youpendimmoselect + Sur mesure) -->
        <div class="log-grille">
          <?php foreach ($standardsLogiciels as $log):
            $typePlat = $log['typePlateforme'] ?? 'web';
            $nomComplet = !empty($log['surnom']) ? ($log['nom'] . ' (' . $log['surnom'] . ')') : ($log['nom'] ?? '');
            $aPrixExplicite = array_key_exists('prix', $log) && $log['prix'] !== null && trim((string) $log['prix']) !== '';
            $prixNum = $aPrixExplicite ? (float) $log['prix'] : null;
            $deviseLog = $log['devise'] ?? 'USD';
            $pitchLog = $log['pitch'] ?? ($log['resume'] ?? '');
            $platLabel = $log['plateforme'] ?? ($typePlat === 'desktop' ? 'Logiciel Desktop' : ($typePlat === 'web-mobile' ? 'Web App & Mobile App' : 'Plateforme Web'));
            $toutesFonc = (!empty($log['fonctionnalites']) && is_array($log['fonctionnalites'])) ? array_values($log['fonctionnalites']) : [];
            $foncCourtes = array_slice($toutesFonc, 0, 3);
            $foncReste = array_slice($toutesFonc, 3);
            $modulesLog = (!empty($log['modulesDetailles']) && is_array($log['modulesDetailles'])) ? $log['modulesDetailles'] : [];
          ?>
            <article class="log-carte" data-plateforme-item="<?= e($typePlat) ?>">
              <div class="log-carte__meta">
                <span class="log-carte__plat"><?= e($platLabel) ?></span>
                <?php if (!empty($log['categorie'])): ?>
                  <span class="log-carte__cat"><?= e($log['categorie']) ?></span>
                <?php endif; ?>
              </div>

              <div class="log-carte__entete">
                <h3><?= e($log['nom'] ?? '') ?></h3>
                <?php if (!empty($log['surnom'])): ?>
                  <span class="log-carte__alias"><?= e($log['surnom']) ?></span>
                <?php endif; ?>
              </div>

              <?php if ($pitchLog !== ''): ?>
                <p class="log-carte__pitch"><?= e($pitchLog) ?></p>
              <?php endif; ?>

              <?php if (!empty($log['explication'])): ?>
                <p class="log-carte__texte"><?= e($log['explication']) ?></p>
              <?php endif; ?>

              <?php if (!empty($foncCourtes)): ?>
                <ul class="log-liste">
                  <?php foreach ($foncCourtes as $f): ?>
                    <li><?= e($f) ?></li>
                  <?php endforeach; ?>
                </ul>
              <?php endif; ?>

              <?php if (!empty($modulesLog) || !empty($foncReste)): ?>
                <details class="log-details">
                  <summary><?= !empty($modulesLog) ? 'Détail des ' . count($modulesLog) . ' modules' : 'Voir plus de détails' ?></summary>
                  <div class="log-details__corps">
                    <?php foreach ($modulesLog as $mod): ?>
                      <div class="log-details__mod">
                        <strong><?= e($mod['titre'] ?? '') ?></strong>
                        <span><?= e($mod['description'] ?? '') ?></span>
                      </div>
                    <?php endforeach; ?>
                    <?php if (!empty($foncReste)): ?>
                      <ul class="log-liste">
                        <?php foreach ($foncReste as $f): ?>
                          <li><?= e($f) ?></li>
                        <?php endforeach; ?>
                      </ul>
                    <?php endif; ?>
                  </div>
                </details>
              <?php endif; ?>

              <div class="log-carte__pied">
                <div class="log-carte__prix">
                  <?php if ($aPrixExplicite): ?>
                    <strong><?= number_format((float) $prixNum, 0, ',', ' ') ?> <?= e($deviseLog) ?></strong>
                    <?php if (!empty($log['typePrix'])): ?>
                      <span><?= e($log['typePrix']) ?></span>
                    <?php endif; ?>
                  <?php else: ?>
                    <strong>Sur devis</strong>
                    <span>Licence &amp; déploiement</span>
                  <?php endif; ?>
                </div>
                <a href="#contact" class="btn btn--accent btn--petit" data-demo-logiciel="<?= e($nomComplet) ?>" data-demo-plateforme="<?= e($log['plateforme'] ?? '') ?>">
                  <?= e($texteBtnLogiciel) ?> ↗
                </a>
              </div>
            </article>
          <?php endforeach; ?>

          <!-- 6e carte : Logiciel sur mesure -->
          <article class="log-carte log-carte--mesure" data-plateforme-item="sur-mesure">
            <div class="log-carte__meta">
              <span class="log-carte__plat">Sur mesure · LK-TECH</span>
              <span class="log-carte__cat">Desktop · Web · Mobile</span>
            </div>

            <div class="log-carte__entete">
              <h3>Logiciel sur mesure</h3>
            </div>

            <p class="log-carte__pitch">Conception d’applications propriétaires adaptées à vos opérations</p>

            <p class="log-carte__texte">Un cahier des charges spécifique ? Nos ingénieurs conçoivent et déploient votre solution Desktop, Web App, Mobile App (Android &amp; iOS) ou ERP interne clé en main.</p>

            <ul class="log-liste">
              <li>Analyse métier, maquettage et architecture dédiée</li>
              <li>Mode hors-ligne, Mobile Money &amp; intégrations API</li>
              <li>Formation de vos équipes et support technique local</li>
            </ul>

            <div class="log-carte__pied">
              <div class="log-carte__prix">
                <strong>Sur étude</strong>
                <span>Devis personnalisé</span>
              </div>
              <a href="#contact" class="btn btn--petit" data-demo-logiciel="Conception de logiciel sur mesure (Desktop / Web App / Mobile App)" data-demo-plateforme="Sur mesure">
                Nous contacter →
              </a>
            </div>
          </article>
        </div>
      </div>
      <?php endif; ?>
    </div>
  </section>

  <!-- =================== OPPORTUNITÉS & COLLABORATIONS ========================= -->
  <section class="section section--gris" id="opportunites">
    <div class="conteneur">
      <div class="section__entete">
        <p class="section__sur">OPPORTUNITÉS &amp; COLLABORATIONS <span class="section__trait"></span> 06</p>
        <h2 class="section__titre">Appels à projets &amp; <em>Offres d'emploi</em></h2>
        <p class="section__texte">Entreprises, porteurs de projets et talents : découvrez les annonces, proposez un appel à projet ou trouvez une occasion de mettre vos compétences au service de nouvelles réalisations. Créez votre compte pour publier et suivre vos démarches.</p>
        <?php if($utilisateurConnecte): ?>
          <p style="margin-top:.8rem;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;padding:.6rem 1rem;border-radius:8px;display:inline-block;font-size:.9rem"><strong>Connecté :</strong> <?= htmlspecialchars($utilisateurConnecte['nom'] ?? $utilisateurConnecte['email']) ?> · <a href="<?= $base ?>/mon-espace.php" style="color:#065f46;text-decoration:underline">Mon espace</a></p>
        <?php else: ?>
          <p style="margin-top:.8rem;font-size:.9rem"><a href="<?= $base ?>/connexion.php" style="color:#16233F;font-weight:700">Se connecter</a> · <a href="<?= $base ?>/inscription.php" style="color:#2e9e5b;font-weight:700">Créer un compte</a></p>
        <?php endif; ?>
      </div>
      <div style="display:flex;gap:.6rem;margin-bottom:1.2rem;flex-wrap:wrap">
        <a href="<?= $base ?>/opportunites.php" class="btn btn--petit" style="background:#16233F;color:#fff">Voir toutes les opportunités ↗</a>
        <a href="<?= $base ?>/inscription.php" class="btn btn--fantome btn--petit">Publier une annonce</a>
        <a href="<?= $base ?>/mon-espace.php" class="btn btn--fantome btn--petit">Mon espace</a>
      </div>
      <?php if(empty($annoncesVitrine)): ?>
        <p style="background:#fff;border:1px dashed #cbd5e1;padding:1.5rem;border-radius:12px;text-align:center;color:#64748b">Aucune opportunité pour l'instant. <a href="<?= $base ?>/inscription.php">Soyez le premier à poster !</a></p>
      <?php else: ?>
      <div class="annonces-grille">
        <?php foreach($annoncesVitrine as $a): ?>
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:1.2rem">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.6rem">
            <span style="font-size:.7rem;padding:.25rem .6rem;border-radius:999px;font-weight:800;text-transform:uppercase;<?php
              echo ($a['type']==='projet'?'background:#dbeafe;color:#1e40af':($a['type']==='emploi'?'background:#dcfce7;color:#166534':'background:#fef3c7;color:#92400e'));
            ?>"><?= htmlspecialchars($a['type']) ?></span>
            <span style="font-size:.78rem;color:#94a3b8"><?= htmlspecialchars($a['localisation']??'') ?></span>
          </div>
          <h3 style="font-size:1rem;margin:.4rem 0"><?= htmlspecialchars($a['titre']) ?></h3>
          <p style="color:#475569;font-size:.9rem;line-height:1.5"><?= nl2br(htmlspecialchars(mb_substr($a['description'],0,140))) ?>...</p>
          <?php if(!empty($a['budget'])): ?><p style="font-size:.85rem;margin-top:.5rem"><b><?= $a['type']==='emploi'?'Salaire':'Budget' ?>:</b> <?= htmlspecialchars($a['budget']) ?></p><?php endif; ?>
          <p style="font-size:.8rem;color:#94a3b8;margin-top:.5rem">Par <?= htmlspecialchars($a['auteurNom']??'Membre') ?> · <?= htmlspecialchars(date('d/m/Y', strtotime($a['creeLe']))) ?></p>
        </div>
        <?php endforeach; ?>
      </div>
      <?php endif; ?>
    </div>
  </section>

  <section class="appel appel--accueil">
    <div class="conteneur appel__inner">
      <div><p class="section__sur">UNE IDÉE À CONCRÉTISER ?</p><h2 class="appel__titre">Construisons la suite, <em>ensemble.</em></h2><p class="appel__texte">Vous portez un projet, recherchez une expertise technique ou envisagez un partenariat ? Échangeons sur vos objectifs, les ressources nécessaires et les prochaines étapes pour avancer ensemble.</p></div>
      <a class="btn btn--accent" href="#contact">Discuter de mon projet <span aria-hidden="true">↗</span></a>
    </div>
  </section>

  <!-- =============================== CONTACT ============================ -->
  <section class="section" id="contact">
    <div class="conteneur">
      <div class="section__entete">
        <p class="section__sur">PARLONS DE VOTRE PROJET <span class="section__trait"></span> 06</p>
        <h2 class="section__titre" id="contact-titre">Votre projet commence <em>ici.</em></h2>
        <p class="section__texte" id="contact-soustitre">Un besoin à résoudre, un projet à développer ou une collaboration à proposer ? Présentez vos objectifs, votre localisation et votre calendrier pour préparer un premier échange utile.</p>
      </div>

      <div class="grille-contact">
        <div class="contact-infos">
          <div class="info-bloc">
            <div class="info-bloc__icone">📍</div>
            <div><div class="info-bloc__titre">Adresse</div><div class="info-bloc__valeur" data-champ="adresse">Avenue du Lac, Goma, Nord-Kivu, RDC</div></div>
          </div>
          <div class="info-bloc">
            <div class="info-bloc__icone">📞</div>
            <div><div class="info-bloc__titre">Téléphone</div><a class="info-bloc__valeur" data-champ="telephone" data-lien="tel" href="tel:+243976459970">+243 976 459 970</a></div>
          </div>
          <div class="info-bloc">
            <div class="info-bloc__icone">✉️</div>
            <div><div class="info-bloc__titre">E-mail</div><a class="info-bloc__valeur" data-champ="email" data-lien="mailto" href="mailto:contact@linksmartec.com">contact@linksmartec.com</a></div>
          </div>
          <div class="info-bloc">
            <div class="info-bloc__icone">🌐</div>
            <div><div class="info-bloc__titre">Site web</div><div class="info-bloc__valeur"><a data-champ="siteWeb" data-lien="web" href="https://www.linksmartec.com">www.linksmartec.com</a></div></div>
          </div>
          <div class="info-bloc">
            <div class="info-bloc__icone">🕒</div>
            <div><div class="info-bloc__titre">Horaires</div><div class="info-bloc__valeur" data-champ="horaires">Lundi – Samedi : 08h00 – 18h00</div></div>
          </div>
        </div>

        <form class="formulaire" id="formulaire-contact" novalidate>
          <div class="alerte alerte--succes" id="contact-succes" role="status"></div>
          <div class="alerte alerte--erreur" id="contact-erreur" role="alert"></div>

          <div class="ligne-2">
            <div class="champ">
              <label for="c-nom">Nom complet *</label>
              <input id="c-nom" name="nom" type="text" autocomplete="name" required placeholder="Votre nom et prénom">
            </div>
            <div class="champ">
              <label for="c-email">E-mail *</label>
              <input id="c-email" name="email" type="email" autocomplete="email" required placeholder="vous@exemple.com">
            </div>
          </div>

          <div class="ligne-2">
            <div class="champ">
              <label for="c-tel">Téléphone</label>
              <input id="c-tel" name="telephone" type="tel" autocomplete="tel" placeholder="+243 …">
            </div>
            <div class="champ">
              <label for="c-sujet">Spécialité concernée</label>
              <select id="c-sujet" name="sujet">
                <option value="Informatique &amp; digital">Informatique &amp; digital</option>
                <option value="Démo / Licence logicielle">Démo / Licence logicielle</option>
                <option value="Génie Civil">Génie Civil</option>
                <option value="Architecture &amp; Design">Architecture &amp; Design</option>
                <option value="Énergie renouvelable">Énergie renouvelable</option>
                <option value="Commande boutique">Commande boutique</option>
                <option value="Partenariat">Partenariat</option>
                <option value="Autre">Autre</option>
              </select>
            </div>
          </div>

          <div class="champ">
            <label for="c-message">Message *</label>
            <textarea id="c-message" name="message" rows="5" required placeholder="Décrivez votre besoin…"></textarea>
          </div>

          <button class="btn btn--bloc" type="submit" id="contact-envoyer">Envoyer le message</button>
          <p style="margin:0;font-size:.78rem;color:var(--ardoise-500)">Vos données servent uniquement à vous répondre.</p>
        </form>
      </div>
    </div>
  </section>


  <!-- =================== TRAVAILLER AVEC NOUS ========================= -->
  <section class="section section--gris" id="travailler-avec-nous">
    <div class="conteneur">
      <div class="section__entete">
        <p class="section__sur">CARRIÈRES &amp; COLLABORATIONS <span class="section__trait"></span> 07</p>
        <h2 class="section__titre">Travailler <em>avec nous</em></h2>
        <p class="section__texte" id="tw-soustitre">Envie de construire, concevoir, coder ou électrifier l’avenir avec nous ? Rejoignez LK-TECH à Goma.</p>
      </div>

      <div class="cand-avantages" id="tw-avantages" style="margin-bottom:1.5rem;">
        <article class="cand-avantage">
          <div class="cand-avantage__icone" aria-hidden="true">🏗️</div>
          <h3>Projets d’impact</h3>
          <p>Participez à des chantiers, aménagements et solutions numériques qui transforment Goma et l’Est de la RDC.</p>
        </article>
        <article class="cand-avantage">
          <div class="cand-avantage__icone" aria-hidden="true">💡</div>
          <h3>Équipe pluridisciplinaire</h3>
          <p>Collaborez au quotidien avec des ingénieurs civils, architectes, développeurs et spécialistes solaires.</p>
        </article>
        <article class="cand-avantage">
          <div class="cand-avantage__icone" aria-hidden="true">🌱</div>
          <h3>Évolution continue</h3>
          <p>Emploi CDI/CDD, stage académique ou professionnel, mission freelance et partenariat technique sur nos 4 pôles.</p>
        </article>
      </div>

      <div class="cand-poles">
        <article class="cand-pole">
          <div>
            <div class="cand-pole__entete">
              <span class="cand-pole__num">PÔLE 01</span>
              <span class="cand-pole__icone" aria-hidden="true">🏗️</span>
            </div>
            <h3>Génie Civil &amp; BTP</h3>
            <p>Études d’exécution, conduite de travaux, suivi de chantier et réhabilitation d’ouvrages.</p>
            <div class="cand-tags"><span class="cand-tag">Ingénieur BTP</span><span class="cand-tag">Chef de chantier</span><span class="cand-tag">Métreur</span></div>
          </div>
          <div class="cand-pole__pied">
            <a class="cand-pole__action" href="<?= $base ?>/travailler-avec-nous.php?domaine=G%C3%A9nie%20Civil#candidature">Postuler dans ce pôle <span aria-hidden="true">→</span></a>
          </div>
        </article>

        <article class="cand-pole">
          <div>
            <div class="cand-pole__entete">
              <span class="cand-pole__num">PÔLE 02</span>
              <span class="cand-pole__icone" aria-hidden="true">📐</span>
            </div>
            <h3>Architecture &amp; Design</h3>
            <p>Conception architecturale, plans 2D/3D, modélisation BIM et design d’espaces intérieurs.</p>
            <div class="cand-tags"><span class="cand-tag">Architecte</span><span class="cand-tag">Projeteur 3D / BIM</span><span class="cand-tag">Designer</span></div>
          </div>
          <div class="cand-pole__pied">
            <a class="cand-pole__action" href="<?= $base ?>/travailler-avec-nous.php?domaine=Architecture%20%26%20Design#candidature">Postuler dans ce pôle <span aria-hidden="true">→</span></a>
          </div>
        </article>

        <article class="cand-pole">
          <div>
            <div class="cand-pole__entete">
              <span class="cand-pole__num">PÔLE 03</span>
              <span class="cand-pole__icone" aria-hidden="true">💻</span>
            </div>
            <h3>Informatique &amp; Digital</h3>
            <p>Développement web/mobile, logiciels de gestion, administration systèmes, réseaux et cybersécurité.</p>
            <div class="cand-tags"><span class="cand-tag">Développeur Full-Stack</span><span class="cand-tag">Réseaux &amp; Cloud</span><span class="cand-tag">Support IT</span></div>
          </div>
          <div class="cand-pole__pied">
            <a class="cand-pole__action" href="<?= $base ?>/travailler-avec-nous.php?domaine=Informatique#candidature">Postuler dans ce pôle <span aria-hidden="true">→</span></a>
          </div>
        </article>

        <article class="cand-pole">
          <div>
            <div class="cand-pole__entete">
              <span class="cand-pole__num">PÔLE 04</span>
              <span class="cand-pole__icone" aria-hidden="true">☀️</span>
            </div>
            <h3>Énergie Renouvelable</h3>
            <p>Dimensionnement solaire photovoltaïque, systèmes hybrides, installation électrique et maintenance.</p>
            <div class="cand-tags"><span class="cand-tag">Technicien Solaire PV</span><span class="cand-tag">Électricien</span><span class="cand-tag">Ingénieur énergie</span></div>
          </div>
          <div class="cand-pole__pied">
            <a class="cand-pole__action" href="<?= $base ?>/travailler-avec-nous.php?domaine=%C3%89nergie%20renouvelable#candidature">Postuler dans ce pôle <span aria-hidden="true">→</span></a>
          </div>
        </article>
      </div>

      <div class="cand-accueil-cta">
        <div>
          <h3>Prêt à rejoindre l’aventure LK-TECH ?</h3>
          <p>Accédez à notre espace recrutement complet pour découvrir notre processus et déposer votre dossier en 3 étapes.</p>
        </div>
        <div class="cand-accueil-cta__actions">
          <a class="btn btn--accent" href="<?= $base ?>/travailler-avec-nous.php#candidature">Déposer ma candidature <span aria-hidden="true">↗</span></a>
          <a class="btn btn--contour-clair" href="tel:+243976459970">📞 +243 976 459 970</a>
        </div>
      </div>
    </div>
  </section>

  </main>

  <!-- =============================== PIED =============================== -->

  <?php require __DIR__ . '/app/partials/footer.php'; ?>

  <!-- =============================== PANIER ============================= -->
  <div class="voile" id="voile"></div>
  <aside class="panier" id="panier" role="dialog" aria-modal="true" aria-label="Panier" aria-hidden="true" inert>
    <div class="panier__entete">
      <h2 class="panier__titre">Votre panier</h2>
      <button class="panier__fermer" id="panier-fermer" aria-label="Fermer le panier">×</button>
    </div>
    <div class="panier__liste" id="panier-liste"></div>
    <div class="panier__pied">
      <div class="panier__total"><span>Total</span><span id="panier-total">$0.00</span></div>
      <a class="btn btn--accent btn--bloc" id="panier-commander" href="#contact">Commander via WhatsApp</a>
      <button class="btn btn--fantome btn--bloc btn--petit" id="panier-vider">Vider le panier</button>
    </div>
  </aside>

    <!-- Barre d'appel rapide (mobile) -->
  <div class="barre-appel" aria-label="Actions rapides">
    <a class="barre-appel__btn barre-appel__btn--tel" href="tel:+243976459970">📞 Appeler</a>
    <a class="barre-appel__btn barre-appel__btn--cta" href="<?= $base ?>/travailler-avec-nous.php">Travailler avec nous ↗</a>
  </div>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <script>window.LK_BASE = "<?= $base ?>";</script>
  <script>window.LK_SECOURS = "<?= $base ?>/assets/data/site.json";</script>
  <script src="<?= e(asset_url('assets/i18n/traductions.js')) ?>"></script>
  <script src="<?= e(asset_url('assets/js/site.js')) ?>"></script>
  <script src="<?= e(asset_url('assets/js/candidature.js')) ?>"></script>
  <script src="<?= e(asset_url('assets/js/effets-3d.js')) ?>"></script>
  <script src="<?= e(asset_url('assets/js/reactbits-ui.js')) ?>"></script>
</body>
</html>
html>
