<?php
/**
 * LK-TECH (Linksmartech) — portfolio du fondateur, bilingue FR/EN.
 * Version PHP : fonctionne sur tout hébergement classique (cPanel, Apache, Nginx).
 *
 * Page publique et partageable :
 *   fondateur.php?lang=fr   (français, par défaut)
 *   fondateur.php?lang=en   (anglais)
 * Le contenu est géré dans l'espace admin (onglet « Fondateur ») et
 * stocké dans contenu.fondateur (app/defaults.json partagé).
 *
 * @package LK-TECH
 */

declare(strict_types=1);

require_once __DIR__ . '/app/bootstrap.php';

$base = base_url();
$contenu = contenu_public(lk_store()->contenu());
$identite = $contenu['identite'] ?? [];
$reglages = lk_store()->reglages();
$fondateur = $contenu['fondateur'] ?? [];

$langue = (($_GET['lang'] ?? 'fr') === 'en') ? 'en' : 'fr';
$en = $langue === 'en';

/** Lit un champ bilingue {fr, en} (ou une simple chaîne) dans la langue demandée. */
function fo_texte($valeur, string $langue): string
{
    if (is_string($valeur)) {
        return $valeur;
    }
    if (is_array($valeur)) {
        return (string) ($valeur[$langue] ?? $valeur['fr'] ?? $valeur['en'] ?? '');
    }
    return '';
}

/** Lit une liste bilingue {fr: [...], en: [...]} dans la langue demandée. */
function fo_lignes($valeur, string $langue): array
{
    $liste = [];
    if (is_array($valeur) && array_is_list($valeur)) {
        $liste = $valeur;
    } elseif (is_array($valeur)) {
        // Liste vide dans la langue demandée → repli sur l'autre langue.
        foreach ([$langue, 'fr', 'en'] as $candidate) {
            if (isset($valeur[$candidate]) && is_array($valeur[$candidate]) && $valeur[$candidate] !== []) {
                $liste = $valeur[$candidate];
                break;
            }
        }
    }
    if (!is_array($liste)) {
        return [];
    }
    return array_values(array_filter(array_map(
        static fn ($v): string => is_scalar($v) ? trim((string) $v) : '',
        $liste
    ), static fn (string $v): bool => $v !== ''));
}

/** Initiales pour l'avatar de repli (aucune photo publiée). */
function fo_initiales(string $nom): string
{
    $mots = preg_split('/\s+/u', trim($nom)) ?: [];
    $mots = array_values(array_filter($mots, static fn ($m): bool => $m !== ''));
    if ($mots === []) {
        return 'F';
    }
    if (count($mots) === 1) {
        return strtoupper(mb_substr($mots[0], 0, 2));
    }
    return strtoupper(mb_substr($mots[0], 0, 1) . mb_substr($mots[count($mots) - 1], 0, 1));
}

/** Préfixe le chemin de base aux photos internes (/?lang dans un sous-dossier). */
function fo_photo(string $photo, string $base): string
{
    if ($photo !== '' && str_starts_with($photo, '/') && !str_starts_with($photo, '//')
        && $base !== '' && !str_starts_with($photo, $base . '/')) {
        return $base . $photo;
    }
    return $photo;
}

/* Libellés d'interface (le contenu, lui, vient de l'admin). */
$TEXTES = [
    'fr' => [
        'surtitre' => 'Fondateur · LK-TECH',
        'onglet' => 'Fondateur',
        'localisation' => 'Goma, Nord-Kivu, RDC',
        'aproposSur' => 'Qui je suis',
        'aproposTitre' => 'Du terrain au code, <em>et je transmets.</em>',
        'expertiseSur' => 'Ce que je sais faire',
        'expertiseTitre' => 'Quatre expertises, <em>une même exigence.</em>',
        'parcoursSur' => 'Mon expérience professionnelle',
        'parcoursTitre' => 'Un parcours <em>du chantier au serveur.</em>',
        'projetsSur' => 'Réalisations',
        'projetsTitre' => 'Des plateformes <em>concrètes.</em>',
        'formationSur' => 'Formation & langues',
        'formationTitre' => 'Diplômes, certifications <em>& langues.</em>',
        'formation' => 'Formation',
        'certifications' => 'Certifications',
        'langues' => 'Langues',
        'referencesSur' => 'Références',
        'referencesTitre' => 'Ils ont travaillé <em>avec moi.</em>',
        'contactSur' => 'Travaillons ensemble',
        'contactTitre' => 'Un projet, un partenariat, <em>une question ?</em>',
        'contactTexte' => "Écrivez-moi ou appelez-moi : je réponds personnellement, depuis Goma. Pour un projet d'entreprise, retrouvez aussi toute l'équipe LK-TECH sur la page d'accueil.",
        'ecrire' => '✉️ Écrire un e-mail',
        'appeler' => '📞 Appeler',
        'whatsapp' => '💬 WhatsApp',
        'partagerTitre' => 'Partager ce portfolio :',
        'copier' => '🔗 Copier le lien',
        'imprimer' => '🖨️ Imprimer / PDF',
        'cv' => '📄 Mon CV (PDF)',
        'voirProjet' => 'Voir le projet ↗',
        'retourAccueil' => '← Retour à l’accueil LK-TECH',
        'indisponibleTitre' => 'Portfolio bientôt disponible',
        'indisponibleTexte' => "La page du fondateur est en cours de préparation. Retrouvez toute l'équipe LK-TECH sur la page d'accueil.",
        'coordsSur' => 'Coordonnées directes',
        'metaDescription' => "Portfolio du fondateur de LK-TECH (Linksmartech), Goma — génie civil, hydraulique/WASH, télécoms, développement logiciel et formation.",
    ],
    'en' => [
        'surtitre' => 'Founder · LK-TECH',
        'onglet' => 'Founder',
        'localisation' => 'Goma, North Kivu, DRC',
        'aproposSur' => 'Who I am',
        'aproposTitre' => 'From the field to code, <em>and I pass it on.</em>',
        'expertiseSur' => 'What I do',
        'expertiseTitre' => 'Four areas of expertise, <em>one standard of excellence.</em>',
        'parcoursSur' => 'My professional experience',
        'parcoursTitre' => 'A career <em>from site to server.</em>',
        'projetsSur' => 'Achievements',
        'projetsTitre' => 'Tangible <em>platforms.</em>',
        'formationSur' => 'Education & languages',
        'formationTitre' => 'Degrees, certifications <em>& languages.</em>',
        'formation' => 'Education',
        'certifications' => 'Certifications',
        'langues' => 'Languages',
        'referencesSur' => 'References',
        'referencesTitre' => 'They have worked <em>with me.</em>',
        'contactSur' => 'Let’s work together',
        'contactTitre' => 'A project, a partnership, <em>a question?</em>',
        'contactTexte' => 'Email me or call me: I reply personally, from Goma. For a company project, you can also reach the whole LK-TECH team on the home page.',
        'ecrire' => '✉️ Send an email',
        'appeler' => '📞 Call',
        'whatsapp' => '💬 WhatsApp',
        'partagerTitre' => 'Share this portfolio:',
        'copier' => '🔗 Copy the link',
        'imprimer' => '🖨️ Print / PDF',
        'cv' => '📄 My resume (PDF)',
        'voirProjet' => 'View the project ↗',
        'retourAccueil' => '← Back to the LK-TECH home page',
        'indisponibleTitre' => 'Portfolio coming soon',
        'indisponibleTexte' => 'The founder’s page is being prepared. You can find the whole LK-TECH team on the home page.',
        'coordsSur' => 'Direct contact details',
        'metaDescription' => 'Portfolio of the founder of LK-TECH (Linksmartech), Goma — civil engineering, hydraulics/WASH, telecoms, software development and training.',
    ],
];
$t = $TEXTES[$langue];

$nom = trim((string) ($fondateur['nom'] ?? '')) ?: 'Fabrice Habimana Nzarubara';
$role = fo_texte($fondateur['role'] ?? null, $langue);
$accroche = fo_texte($fondateur['accroche'] ?? null, $langue);
$bio = fo_lignes($fondateur['bio'] ?? null, $langue);
$citation = fo_texte($fondateur['citation'] ?? null, $langue);
$chiffres = $fondateur['chiffres'] ?? [];
$expertises = $fondateur['expertises'] ?? [];
$experiences = $fondateur['experiences'] ?? [];
$projets = $fondateur['projets'] ?? [];
$formations = $fondateur['formations'] ?? [];
$certifications = $fondateur['certifications'] ?? [];
$foLangues = $fondateur['langues'] ?? [];
$references = $fondateur['references'] ?? [];
$photo = fo_photo(trim((string) ($fondateur['photo'] ?? '')), $base);
$email = trim((string) ($fondateur['email'] ?? ''));
$telephone = trim((string) ($fondateur['telephone'] ?? ''));
$telephoneLien = preg_replace('/\s+/', '', $telephone);
$whatsapp = trim((string) ($fondateur['whatsapp'] ?? ''));
$linkedin = trim((string) ($fondateur['linkedin'] ?? ''));
$github = trim((string) ($fondateur['github'] ?? ''));
$cvLien = fo_photo(trim((string) ($fondateur['cvLien'] ?? '')), $base);
$localisation = trim((string) ($fondateur['localisation'] ?? '')) ?: $t['localisation'];
$metaDescription = $accroche !== '' ? $accroche : $t['metaDescription'];
$urlRelative = $base . '/fondateur.php?lang=' . $langue;
$hote = (string) ($_SERVER['HTTP_HOST'] ?? '');
$proto = ((!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') ? 'https' : 'http';
$urlPage = $hote !== '' ? $proto . '://' . $hote . $urlRelative : $urlRelative;
$textePartage = $nom . ($role !== '' ? ' — ' . $role : '');
?>
<!DOCTYPE html>
<html lang="<?= e($langue) ?>">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= e($nom) ?> — <?= e($t['surtitre']) ?> | <?= e($identite['nom'] ?? 'LK-TECH') ?></title>
  <meta name="description" content="<?= e($metaDescription) ?>">
  <meta name="theme-color" content="#16233F">
  <link rel="alternate" hreflang="fr" href="<?= e($base) ?>/fondateur.php?lang=fr">
  <link rel="alternate" hreflang="en" href="<?= e($base) ?>/fondateur.php?lang=en">
  <link rel="alternate" hreflang="x-default" href="<?= e($base) ?>/fondateur.php?lang=fr">
  <meta property="og:title" content="<?= e($textePartage) ?>">
  <meta property="og:description" content="<?= e($metaDescription) ?>">
  <meta property="og:type" content="profile">
  <meta property="og:url" content="<?= e($urlPage) ?>">
  <?php if ($photo !== ''): ?><meta property="og:image" content="<?= e($photo) ?>"><?php endif; ?>
  <link rel="canonical" href="<?= e($urlPage) ?>">
  <link rel="icon" type="image/svg+xml" href="<?= $base ?>/assets/img/favicon.svg" id="favicon">
  <link rel="apple-touch-icon" href="<?= $base ?>/assets/img/logo.svg">
  <link rel="stylesheet" href="<?= e(asset_url('assets/css/styles.css')) ?>">
  <link rel="stylesheet" href="<?= e(asset_url('assets/css/refonte.css')) ?>">
  <link rel="stylesheet" href="<?= e(asset_url('assets/css/fondateur.css')) ?>">
  <link rel="stylesheet" href="<?= e(asset_url('assets/css/responsive.css')) ?>">
  <script type="application/ld+json">
  <?= json_encode([
      '@context' => 'https://schema.org',
      '@type' => 'Person',
      'name' => $nom,
      'jobTitle' => $role,
      'email' => $email !== '' ? $email : null,
      'telephone' => $telephone !== '' ? $telephone : null,
      'address' => $localisation,
      'url' => $urlPage,
      'sameAs' => array_values(array_filter([$linkedin, $github])),
      'worksFor' => ['@type' => 'Organization', 'name' => $identite['nomLong'] ?? 'LK-TECH (Linksmartech)'],
  ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT) ?>
  </script>
</head>
<body>

  <!-- ============================== TOPBAR ============================== -->
  <div class="topbar">
    <div class="conteneur topbar__inner">
      <span class="topbar__rccm">GÉNIE CIVIL <span>·</span> ARCHITECTURE <span>·</span> TECHNOLOGIE <span>·</span> ÉNERGIE</span>
      <div class="topbar__infos">
        <span data-champ="ville"><?= e($localisation) ?></span>
        <a class="topbar__tel" data-champ="telephone" data-lien="tel" href="tel:+243976459970"><?= e($telephone !== '' ? $telephone : ($identite['telephone'] ?? '+243 976 459 970')) ?></a>
        <span class="fo-langues" data-sans-traduction="1" aria-label="<?= $en ? 'Language' : 'Langue' ?>">
          <a href="<?= e($base) ?>/fondateur.php?lang=fr" lang="fr" class="<?= $en ? '' : 'actif' ?>">FR</a>
          <a href="<?= e($base) ?>/fondateur.php?lang=en" lang="en" class="<?= $en ? 'actif' : '' ?>">EN</a>
        </span>
      </div>
    </div>
  </div>

  <!-- =============================== ENTÊTE ============================= -->
  <header class="entete">
    <div class="conteneur entete__inner">
      <a class="marque" href="<?= $base ?>/" aria-label="Accueil LK-TECH">
        <img class="marque__logo" id="logo-entete" src="<?= $base ?>/assets/img/logo.svg" alt="Logo LK-TECH">
        <span class="marque__texte">
          <span class="marque__nom" id="nom-entete">LK<i class="tiret">-</i>TECH</span>
          <span class="marque__slogan">LINKS MARTECH</span>
        </span>
      </a>

      <nav class="nav" id="nav" aria-label="Navigation principale">
        <a class="nav__lien" href="<?= $base ?>/">Accueil</a>
        <a class="nav__lien" href="<?= $base ?>/#specialites">Expertises</a>
        <a class="nav__lien" href="<?= $base ?>/#services">Solutions</a>
        <a class="nav__lien" href="<?= $base ?>/#logiciels">Logiciels</a>
        <a class="nav__lien" href="<?= $base ?>/opportunites.php">Opportunités</a>
        <a class="nav__lien" href="<?= $base ?>/a-propos">À propos</a>
        <a class="nav__lien nav__lien--actif" href="<?= e($urlRelative) ?>" aria-current="page"><?= e($t['onglet']) ?></a>
        <a class="nav__lien" href="<?= $base ?>/travailler-avec-nous.php">Travailler avec nous</a>
        <a class="nav__lien" href="<?= $base ?>/#contact">Contact</a>
      </nav>

      <div class="entete__actions">
        <a class="btn btn--fantome btn--petit" href="tel:+243976459970" title="Appeler">📞 Appeler</a>
        <a class="btn btn--petit" href="#contact-fondateur"><?= e($t['ecrire']) ?> ↓</a>
        <button class="burger" id="burger" type="button" aria-label="Ouvrir le menu" aria-controls="nav" aria-expanded="false">☰</button>
      </div>
    </div>
  </header>

  <!-- ============================ PORTFOLIO ============================ -->
  <main class="fondateur-page" lang="<?= e($langue) ?>" data-sans-traduction="1">
    <?php if (($fondateur['actif'] ?? true) === false): ?>
      <section class="fo-indisponible conteneur">
        <h1><?= e($t['indisponibleTitre']) ?></h1>
        <p><?= e($t['indisponibleTexte']) ?></p>
        <a class="fo-btn fo-btn--vert" href="<?= $base ?>/"><?= e($t['retourAccueil']) ?></a>
      </section>
    <?php else: ?>

    <!-- HERO -->
    <section class="fo-hero">
      <div class="conteneur">
        <div class="fo-hero__barre">
          <a class="fo-retour" href="<?= $base ?>/"><?= e($t['retourAccueil']) ?></a>
          <span class="fo-langues" data-sans-traduction="1" aria-label="<?= $en ? 'Language' : 'Langue' ?>">
            <a href="<?= e($base) ?>/fondateur.php?lang=fr" lang="fr" class="<?= $en ? '' : 'actif' ?>">🇫🇷 Français</a>
            <a href="<?= e($base) ?>/fondateur.php?lang=en" lang="en" class="<?= $en ? 'actif' : '' ?>">🇬🇧 English</a>
          </span>
        </div>
        <div class="fo-hero__grille">
          <?php if ($photo !== ''): ?>
            <div class="fo-avatar"><img src="<?= e($photo) ?>" alt="<?= e($nom) ?>" width="190" height="190"></div>
          <?php else: ?>
            <div class="fo-avatar" aria-hidden="true"><?= e(fo_initiales($nom)) ?></div>
          <?php endif; ?>
          <div>
            <p class="fo-surtitre"><?= e($t['surtitre']) ?></p>
            <h1 class="fo-nom"><?= e($nom) ?></h1>
            <?php if ($role !== ''): ?><p class="fo-role"><?= e($role) ?></p><?php endif; ?>
            <?php if ($accroche !== ''): ?><p class="fo-accroche"><?= e($accroche) ?></p><?php endif; ?>
            <p class="fo-hero__lieu">📍 <?= e($localisation) ?></p>
            <div class="fo-hero__actions">
              <?php if ($email !== ''): ?><a class="fo-btn fo-btn--vert" href="mailto:<?= e($email) ?>"><?= e($t['ecrire']) ?></a><?php endif; ?>
              <?php if ($telephone !== ''): ?><a class="fo-btn fo-btn--clair" href="tel:<?= e($telephoneLien) ?>"><?= e($t['appeler']) ?></a><?php endif; ?>
              <?php if ($whatsapp !== ''): ?><a class="fo-btn fo-btn--clair" href="<?= e($whatsapp) ?>" target="_blank" rel="noopener noreferrer"><?= e($t['whatsapp']) ?></a><?php endif; ?>
              <?php if ($linkedin !== ''): ?><a class="fo-btn fo-btn--clair" href="<?= e($linkedin) ?>" target="_blank" rel="noopener noreferrer">in LinkedIn</a><?php endif; ?>
              <?php if ($github !== ''): ?><a class="fo-btn fo-btn--clair" href="<?= e($github) ?>" target="_blank" rel="noopener noreferrer">⌥ GitHub</a><?php endif; ?>
              <?php if ($cvLien !== ''): ?><a class="fo-btn fo-btn--clair" href="<?= e($cvLien) ?>" target="_blank" rel="noopener noreferrer"><?= e($t['cv']) ?></a><?php endif; ?>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- PARTAGE -->
    <div class="fo-partage" role="region" aria-label="<?= e($t['partagerTitre']) ?>">
      <span class="fo-partage__titre"><?= e($t['partagerTitre']) ?></span>
      <span class="fo-partage__lien" id="fo-lien-partage"><?= e($urlPage) ?></span>
      <button type="button" class="fo-partage__btn" id="fo-copier" aria-live="polite"><?= e($t['copier']) ?></button>
      <button type="button" class="fo-partage__btn" id="fo-imprimer"><?= e($t['imprimer']) ?></button>
      <a class="fo-partage__btn" href="https://wa.me/?text=<?= urlencode($textePartage . ' ' . $urlPage) ?>" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
      <a class="fo-partage__btn" href="https://www.linkedin.com/sharing/share-offsite/?url=<?= urlencode($urlPage) ?>" target="_blank" rel="noopener noreferrer">in LinkedIn</a>
      <a class="fo-partage__btn" href="mailto:?subject=<?= urlencode($textePartage) ?>&amp;body=<?= urlencode($urlPage) ?>">✉️ <?= $en ? 'Email' : 'E-mail' ?></a>
    </div>

    <!-- CHIFFRES -->
    <?php if ($chiffres !== []): ?>
      <div class="fo-chiffres">
        <?php foreach ($chiffres as $c): $c = is_array($c) ? $c : []; ?>
          <div class="fo-chiffre">
            <span class="fo-chiffre__valeur"><?= e($c['valeur'] ?? '') ?></span>
            <span class="fo-chiffre__libelle"><?= e(fo_texte($c['libelle'] ?? null, $langue)) ?></span>
          </div>
        <?php endforeach; ?>
      </div>
    <?php endif; ?>

    <!-- À PROPOS -->
    <?php if ($bio !== [] || $citation !== ''): ?>
      <section class="fo-section" aria-labelledby="fo-apropos-titre">
        <div class="conteneur fo-bio">
          <p class="fo-section__sur"><?= e($t['aproposSur']) ?></p>
          <h2 class="fo-section__titre" id="fo-apropos-titre"><?= $t['aproposTitre'] ?></h2>
          <?php foreach ($bio as $paragraphe): ?><p><?= e($paragraphe) ?></p><?php endforeach; ?>
          <?php if ($citation !== ''): ?>
            <blockquote class="fo-citation"><p>« <?= e($citation) ?> »</p></blockquote>
          <?php endif; ?>
        </div>
      </section>
    <?php endif; ?>

    <!-- EXPERTISES -->
    <?php if ($expertises !== []): ?>
      <section class="fo-section fo-section--gris" aria-labelledby="fo-expertises-titre">
        <div class="conteneur">
          <p class="fo-section__sur"><?= e($t['expertiseSur']) ?></p>
          <h2 class="fo-section__titre" id="fo-expertises-titre"><?= $t['expertiseTitre'] ?></h2>
          <div class="fo-cartes">
            <?php foreach ($expertises as $e): $e = is_array($e) ? $e : []; $competences = fo_lignes($e['competences'] ?? null, $langue); ?>
              <article class="fo-carte">
                <span class="fo-carte__icone" aria-hidden="true"><?= e($e['icone'] ?? '★') ?></span>
                <h3><?= e(fo_texte($e['titre'] ?? null, $langue)) ?></h3>
                <p><?= e(fo_texte($e['texte'] ?? null, $langue)) ?></p>
                <?php if ($competences !== []): ?>
                  <ul class="fo-competences">
                    <?php foreach ($competences as $competence): ?><li><?= e($competence) ?></li><?php endforeach; ?>
                  </ul>
                <?php endif; ?>
              </article>
            <?php endforeach; ?>
          </div>
        </div>
      </section>
    <?php endif; ?>

    <!-- PARCOURS -->
    <?php if ($experiences !== []): ?>
      <section class="fo-section" aria-labelledby="fo-parcours-titre">
        <div class="conteneur">
          <p class="fo-section__sur"><?= e($t['parcoursSur']) ?></p>
          <h2 class="fo-section__titre" id="fo-parcours-titre"><?= $t['parcoursTitre'] ?></h2>
          <div class="fo-timeline">
            <?php foreach ($experiences as $e): $e = is_array($e) ? $e : []; $points = fo_lignes($e['points'] ?? null, $langue); $periode = fo_texte($e['periode'] ?? null, $langue); $lieu = fo_texte($e['lieu'] ?? null, $langue); ?>
              <article class="fo-exp">
                <div class="fo-exp__entete">
                  <h3><?= e(fo_texte($e['poste'] ?? null, $langue)) ?></h3>
                  <?php if ($periode !== ''): ?><span class="fo-exp__periode"><?= e($periode) ?></span><?php endif; ?>
                </div>
                <?php if (!empty($e['entreprise']) || $lieu !== ''): ?>
                  <p class="fo-exp__lieu"><?= e(implode(' · ', array_filter([(string) ($e['entreprise'] ?? ''), $lieu]))) ?></p>
                <?php endif; ?>
                <?php if ($points !== []): ?>
                  <ul>
                    <?php foreach ($points as $point): ?><li><?= e($point) ?></li><?php endforeach; ?>
                  </ul>
                <?php endif; ?>
              </article>
            <?php endforeach; ?>
          </div>
        </div>
      </section>
    <?php endif; ?>

    <!-- PROJETS -->
    <?php if ($projets !== []): ?>
      <section class="fo-section fo-section--gris" aria-labelledby="fo-projets-titre">
        <div class="conteneur">
          <p class="fo-section__sur"><?= e($t['projetsSur']) ?></p>
          <h2 class="fo-section__titre" id="fo-projets-titre"><?= $t['projetsTitre'] ?></h2>
          <div class="fo-projets">
            <?php foreach ($projets as $p): $p = is_array($p) ? $p : []; ?>
              <article class="fo-projet">
                <h3><?= e($p['nom'] ?? '') ?></h3>
                <p><?= e(fo_texte($p['description'] ?? null, $langue)) ?></p>
                <?php if (!empty($p['lien'])): ?>
                  <a class="fo-projet__lien" href="<?= e($p['lien']) ?>" target="_blank" rel="noopener noreferrer"><?= e($t['voirProjet']) ?></a>
                <?php endif; ?>
              </article>
            <?php endforeach; ?>
          </div>
        </div>
      </section>
    <?php endif; ?>

    <!-- FORMATION · CERTIFICATIONS · LANGUES -->
    <?php if ($formations !== [] || $certifications !== [] || $foLangues !== []): ?>
      <section class="fo-section" aria-labelledby="fo-formation-titre">
        <div class="conteneur">
          <p class="fo-section__sur"><?= e($t['formationSur']) ?></p>
          <h2 class="fo-section__titre" id="fo-formation-titre"><?= $t['formationTitre'] ?></h2>
          <div class="fo-colonnes">
            <?php if ($formations !== []): ?>
              <article class="fo-panneau">
                <h3>🎓 <?= e($t['formation']) ?></h3>
                <ul class="fo-liste">
                  <?php foreach ($formations as $fo): $fo = is_array($fo) ? $fo : []; $periode = fo_texte($fo['periode'] ?? null, $langue); ?>
                    <li>
                      <?php if ($periode !== ''): ?><span class="fo-liste__periode"><?= e($periode) ?></span><?php endif; ?>
                      <span class="fo-liste__titre"><?= e(fo_texte($fo['titre'] ?? null, $langue)) ?></span>
                      <?php if (!empty($fo['etablissement'])): ?><span class="fo-liste__detail"><?= e($fo['etablissement']) ?></span><?php endif; ?>
                    </li>
                  <?php endforeach; ?>
                </ul>
              </article>
            <?php endif; ?>
            <?php if ($certifications !== []): ?>
              <article class="fo-panneau">
                <h3>🏅 <?= e($t['certifications']) ?></h3>
                <ul class="fo-liste">
                  <?php foreach ($certifications as $c): $c = is_array($c) ? $c : []; ?>
                    <li>
                      <span class="fo-liste__titre"><?= e(fo_texte($c['titre'] ?? null, $langue)) ?></span>
                      <?php if (!empty($c['organisation'])): ?><span class="fo-liste__detail"><?= e($c['organisation']) ?></span><?php endif; ?>
                    </li>
                  <?php endforeach; ?>
                </ul>
              </article>
            <?php endif; ?>
            <?php if ($foLangues !== []): ?>
              <article class="fo-panneau">
                <h3>🌍 <?= e($t['langues']) ?></h3>
                <ul class="fo-liste">
                  <?php foreach ($foLangues as $l): $l = is_array($l) ? $l : []; $niveau = fo_texte($l['niveau'] ?? null, $langue); ?>
                    <li>
                      <span class="fo-liste__titre"><?= e(fo_texte($l['langue'] ?? null, $langue)) ?></span>
                      <?php if ($niveau !== ''): ?><span class="fo-niveau"><?= e($niveau) ?></span><?php endif; ?>
                    </li>
                  <?php endforeach; ?>
                </ul>
              </article>
            <?php endif; ?>
          </div>
        </div>
      </section>
    <?php endif; ?>

    <!-- RÉFÉRENCES -->
    <?php if ($references !== []): ?>
      <section class="fo-section fo-section--gris" aria-labelledby="fo-references-titre">
        <div class="conteneur">
          <p class="fo-section__sur"><?= e($t['referencesSur']) ?></p>
          <h2 class="fo-section__titre" id="fo-references-titre"><?= $t['referencesTitre'] ?></h2>
          <div class="fo-colonnes">
            <?php foreach ($references as $r): $r = is_array($r) ? $r : []; ?>
              <article class="fo-panneau">
                <h3><?= e($r['nom'] ?? '') ?></h3>
                <p style="margin:0">
                  <span class="fo-liste__titre"><?= e(fo_texte($r['poste'] ?? null, $langue)) ?></span>
                  <?php if (!empty($r['organisation'])): ?><span class="fo-liste__detail"><?= e($r['organisation']) ?></span><?php endif; ?>
                </p>
              </article>
            <?php endforeach; ?>
          </div>
        </div>
      </section>
    <?php endif; ?>

    <!-- CONTACT -->
    <section class="fo-section" id="contact-fondateur" aria-labelledby="fo-contact-titre">
      <div class="conteneur">
        <div class="fo-contact">
          <p class="fo-section__sur" style="color:#7fd6a4"><?= e($t['contactSur']) ?></p>
          <h2 id="fo-contact-titre"><?= $t['contactTitre'] ?></h2>
          <p><?= e($t['contactTexte']) ?></p>
          <div class="fo-contact__actions">
            <?php if ($email !== ''): ?><a class="fo-btn fo-btn--vert" href="mailto:<?= e($email) ?>"><?= e($t['ecrire']) ?></a><?php endif; ?>
            <?php if ($telephone !== ''): ?><a class="fo-btn fo-btn--clair" href="tel:<?= e($telephoneLien) ?>"><?= e($t['appeler']) ?> <?= e($telephone) ?></a><?php endif; ?>
            <?php if ($whatsapp !== ''): ?><a class="fo-btn fo-btn--clair" href="<?= e($whatsapp) ?>" target="_blank" rel="noopener noreferrer"><?= e($t['whatsapp']) ?></a><?php endif; ?>
            <a class="fo-btn fo-btn--clair" href="<?= $base ?>/#contact">LK-TECH ↗</a>
          </div>
          <div class="fo-coordonnees" aria-label="<?= e($t['coordsSur']) ?>">
            <?php if ($email !== ''): ?><a href="mailto:<?= e($email) ?>"><?= e($email) ?></a><?php endif; ?>
            <?php if ($telephone !== ''): ?><span><?= e($telephone) ?></span><?php endif; ?>
            <span>📍 <?= e($localisation) ?></span>
            <?php if ($linkedin !== ''): ?><a href="<?= e($linkedin) ?>" target="_blank" rel="noopener noreferrer">LinkedIn</a><?php endif; ?>
            <?php if ($github !== ''): ?><a href="<?= e($github) ?>" target="_blank" rel="noopener noreferrer">GitHub</a><?php endif; ?>
          </div>
        </div>
      </div>
    </section>

    <?php endif; ?>
  </main>

  <!-- =============================== PIED =============================== -->
  <?php require __DIR__ . '/app/partials/footer.php'; ?>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <script>window.LK_BASE = "<?= $base ?>";</script>
  <script>window.LK_SECOURS = "<?= $base ?>/assets/data/site.json";</script>
  <script src="<?= $base ?>/assets/i18n/traductions.js?v=20261126"></script>
  <script src="<?= e(asset_url('assets/js/site.js')) ?>"></script>
  <script>
  (function () {
    var boutonCopier = document.getElementById('fo-copier');
    var zoneLien = document.getElementById('fo-lien-partage');
    if (boutonCopier && zoneLien) {
      boutonCopier.addEventListener('click', function () {
        var lien = zoneLien.textContent.trim();
        function confirme() {
          var avant = boutonCopier.textContent;
          boutonCopier.textContent = '✅ ' + (document.documentElement.lang === 'en' ? 'Link copied!' : 'Lien copié !');
          setTimeout(function () { boutonCopier.textContent = avant; }, 2500);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(lien).then(confirme, confirme);
        } else { confirme(); }
      });
    }
    var boutonImprimer = document.getElementById('fo-imprimer');
    if (boutonImprimer) boutonImprimer.addEventListener('click', function () { window.print(); });
  })();
  </script>
</body>
</html>
