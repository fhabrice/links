<?php
declare(strict_types=1);
require_once __DIR__ . '/../app/bootstrap.php';
$base = base_url();
header('Cache-Control: private, no-store');
if (lk_auth()->utilisateur() !== null) {
    header('Location: ' . $base . '/admin/', true, 302);
    exit;
}
?>
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Connexion à l’administration | LK-TECH</title>
  <link rel="icon" type="image/svg+xml" href="<?= $base ?>/assets/img/favicon.svg">
  <link rel="stylesheet" href="<?= $base ?>/assets/css/styles.css">
  <link rel="stylesheet" href="<?= $base ?>/assets/css/admin.css?v=20261126-navigation">
  <link rel="stylesheet" href="<?= $base ?>/assets/css/responsive.css?v=20261126-1">
</head>
<body>
  <!-- ============================ CONNEXION ============================ -->
  <main class="connexion-fond" id="vue-connexion">
    <form class="connexion-carte" id="formulaire-connexion" method="post">
      <img src="<?= $base ?>/assets/img/logo.svg" alt="Logo LK-TECH">
      <h1>Espace d'administration</h1>
      <p>Gérez le contenu du site LK-TECH.</p>

      <div class="alerte alerte--erreur" id="connexion-erreur" role="alert" hidden></div>

      <div class="champ" style="margin-bottom:1rem">
        <label for="identifiant">Identifiant</label>
        <input id="identifiant" name="identifiant" type="text" autocomplete="username" required autocapitalize="none" spellcheck="false">
      </div>
      <div class="champ" style="margin-bottom:1.25rem">
        <label for="motDePasse">Mot de passe</label>
        <input id="motDePasse" name="motDePasse" type="password" autocomplete="current-password" required>
      </div>

      <noscript><p>Activez JavaScript pour vous connecter à l’administration.</p></noscript>
      <button class="btn btn--bloc" type="submit" id="bouton-connexion">Se connecter</button>
      <p class="lien-discret" style="margin-top:1rem;text-align:center">
        Accès réservé aux personnes autorisées. Utilisez vos identifiants personnels.
      </p>
      <p class="lien-discret" style="text-align:center"><a href="<?= $base ?>/">← Retour au site</a></p>
    </form>
  </main>


  <script>window.LK_BASE = <?= json_encode($base, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;</script>
  <script src="<?= $base ?>/assets/js/admin-connexion.js?v=20261126-navigation"></script>
</body>
</html>
