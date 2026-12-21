<?php
/**
 * LK-TECH (Linksmartech) — interface d'administration
 * Version PHP : fonctionne sur tout hébergement classique (cPanel, Apache, Nginx).
 *
 * @package LK-TECH
 */

declare(strict_types=1);

require_once __DIR__ . '/../app/bootstrap.php';

$base = base_url();
header('Cache-Control: private, no-store');
if (lk_auth()->utilisateur() === null) {
    header('Location: ' . $base . '/admin/connexion.php', true, 302);
    exit;
}
$contenu = lk_store()->contenu();
$identite = $contenu['identite'] ?? [];
$reglages = lk_store()->reglages();
?>
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Administration | LK-TECH</title>
  <meta name="robots" content="noindex, nofollow">
  <link rel="icon" type="image/svg+xml" href="<?= $base ?>/assets/img/favicon.svg">
  <link rel="stylesheet" href="<?= $base ?>/assets/css/styles.css">
  <link rel="stylesheet" href="<?= $base ?>/assets/css/admin.css?v=20261126-navigation">
  <link rel="stylesheet" href="<?= $base ?>/assets/css/responsive.css?v=20261126-1">
</head>
<body>

  <!-- =========================== TABLEAU DE BORD ======================== -->
  <div id="vue-admin">
    <header class="admin-entete">
      <div class="admin-entete__inner">
        <div class="admin-marque">
          <img src="<?= $base ?>/assets/img/logo.svg" alt="">
          <h1>LK<i style="color:#3FBF74;font-style:normal">-</i>TECH · Admin</h1>
        </div>
        <div class="admin-entete-actions">
          <span class="badge-pilote" id="badge-pilote">Stockage : …</span>
          <a class="btn btn--fantome btn--petit" href="<?= $base ?>/" target="_blank" rel="noopener" style="--btn-texte:#fff;border-color:rgba(255,255,255,.3)">Voir le site</a>
          <button class="btn btn--accent btn--petit" id="bouton-deconnexion">Déconnexion</button>
        </div>
      </div>
    </header>

    <div class="admin-corps">
      <nav class="admin-menu" id="menu-admin" aria-label="Rubriques de l’administration">
        <button data-vue="tableau" class="actif">📊 Tableau de bord</button>
        <button data-vue="identite">🏷️ Identité &amp; logo</button>
        <button data-vue="hero">🖼️ Bannière d'accueil</button>
        <button data-vue="specialites">🎯 Spécialités</button>
        <button data-vue="apropos">ℹ️ À propos</button>
        <button data-vue="produits">🛍️ Produits</button>
        <button data-vue="logiciels">💻 Nos logiciels</button>
        <button data-vue="fondateur">👤 Fondateur</button>
        <button data-vue="services">🧰 Services</button>
        <button data-vue="approche">🧭 Approche</button>
        <button data-vue="candidatures">📄 Candidatures</button>
        <button data-vue="messages">✉️ Messages <span id="puce-messages" class="puce puce--inactif" hidden>0</span></button>
        <button data-vue="reglages">⚙️ Réglages</button>
        <button data-vue="securite">🔒 Sécurité</button>
        <button data-vue="systeme">💾 Stockage &amp; sauvegarde</button>
      </nav>

      <main class="admin-zone">
        <div id="admin-chargement-erreur" class="note" role="alert" hidden>
          <p id="admin-chargement-message"></p>
          <button class="btn btn--petit" id="admin-reessayer" type="button">Réessayer le chargement</button>
        </div>

        <!-- ------------------------------ TABLEAU ------------------------------ -->
        <section class="vue active" id="vue-tableau">
          <h2 class="admin-titre">Tableau de bord</h2>
          <p class="admin-sous-titre">Vue d'ensemble de votre site et de son contenu.</p>

          <div class="grille-stats">
            <div class="stat"><strong id="stat-messages">0</strong><span>Messages reçus</span></div>
            <div class="stat"><strong id="stat-non-lus">0</strong><span>Messages non lus</span></div>
            <div class="stat"><strong id="stat-produits">0</strong><span>Produits</span></div>
            <div class="stat"><strong id="stat-services">0</strong><span>Services</span></div>
          </div>

          <div class="panneau">
            <h3>Derniers messages</h3>
            <div id="apercu-messages"></div>
          </div>

          <div class="panneau">
            <h3>Bon à savoir</h3>
            <p style="font-size:.9rem;color:var(--ardoise-700);margin:0">
              Toutes vos modifications sont enregistrées <strong>instantanément</strong> et visibles sur le site public.
              Aucun réglage de base de données n'est nécessaire : le contenu est conservé automatiquement.
            </p>
          </div>
        </section>

        <!-- ------------------------------ IDENTITÉ ----------------------------- -->
        <section class="vue" id="vue-identite">
          <h2 class="admin-titre">Identité &amp; logo</h2>
          <p class="admin-sous-titre">Nom, coordonnées, couleurs et logo affichés sur tout le site.</p>

          <div class="panneau">
            <h3>Logo</h3>
            <div style="display:flex;gap:2rem;flex-wrap:wrap">
              <div style="display:flex;gap:1rem;align-items:center">
                <img id="apercu-logo" src="<?= $base ?>/assets/img/logo.svg" alt="Aperçu du logo" style="width:82px;height:82px;border-radius:16px;object-fit:contain;border:1px solid var(--ardoise-200);padding:.35rem;background:#fff">
                <div>
                  <label style="font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:var(--ardoise-500)">Logo principal</label><br>
                  <input type="file" id="fichier-logo" accept="image/png,image/jpeg,image/webp,image/svg+xml">
                  <p style="font-size:.76rem;color:var(--ardoise-500);margin:.45rem 0 0">Fonds clairs (en-tête, admin)</p>
                </div>
              </div>
              <div style="display:flex;gap:1rem;align-items:center">
                <img id="apercu-logo-clair" src="<?= $base ?>/assets/img/logo-clair.svg" alt="Aperçu du logo clair" style="width:82px;height:82px;border-radius:16px;object-fit:contain;border:1px solid var(--ardoise-200);padding:.35rem;background:#16233F">
                <div>
                  <label style="font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:var(--ardoise-500)">Logo variante claire</label><br>
                  <input type="file" id="fichier-logo-clair" accept="image/png,image/jpeg,image/webp,image/svg+xml">
                  <p style="font-size:.76rem;color:var(--ardoise-500);margin:.45rem 0 0">Fonds sombres (pied de page)</p>
                </div>
              </div>
            </div>
            <p style="font-size:.78rem;color:var(--ardoise-500);margin:1rem 0 0">PNG, JPG, WEBP ou SVG — 4 Mo maximum par fichier.</p>
          </div>

          <div class="panneau">
            <h3>Informations générales</h3>
            <div class="formulaire" style="border:0;padding:0;box-shadow:none">
              <div class="grille-2">
                <div class="champ"><label for="i-nom">Nom affiché</label><input id="i-nom" type="text"></div>
                <div class="champ"><label for="i-slogan">Slogan</label><input id="i-slogan" type="text"></div>
              </div>
              <div class="grille-2">
                <div class="champ"><label for="i-rccm">RCCM</label><input id="i-rccm" type="text"></div>
                <div class="champ"><label for="i-ville">Ville / adresse</label><input id="i-ville" type="text"></div>
              </div>
              <div class="grille-2">
                <div class="champ"><label for="i-tel">Téléphone principal</label><input id="i-tel" type="text"></div>
                <div class="champ"><label for="i-tel2">Téléphone secondaire</label><input id="i-tel2" type="text"></div>
              </div>
              <div class="grille-2">
                <div class="champ"><label for="i-email">E-mail</label><input id="i-email" type="email"></div>
                <div class="champ"><label for="i-site">Site web</label><input id="i-site" type="text" placeholder="www.linksmartec.com"></div>
              </div>
              <div class="champ"><label for="i-horaires">Horaires</label><input id="i-horaires" type="text"></div>
              <div class="grille-2">
                <div class="champ"><label for="i-couleur">Couleur principale</label><input id="i-couleur" type="color" style="height:44px;padding:.25rem"></div>
                <div class="champ"><label for="i-accent">Couleur d'accent</label><input id="i-accent" type="color" style="height:44px;padding:.25rem"></div>
              </div>
              <div class="champ"><label for="i-description">Texte du pied de page</label><textarea id="i-description" rows="3"></textarea></div>
            </div>
            <div class="barre-actions" style="margin:1.25rem 0 0">
              <button class="btn" id="enregistrer-identite">Enregistrer</button>
            </div>
          </div>
        </section>

        <!-- -------------------------------- HERO ------------------------------- -->
        <section class="vue" id="vue-hero">
          <h2 class="admin-titre">Bannière d'accueil</h2>
          <p class="admin-sous-titre">Les deux onglets de la page d'accueil (produits nationaux / solutions internationales).</p>
          <div id="zones-hero"></div>
        </section>

        <!-- ---------------------------- SPÉCIALITÉS ---------------------------- -->
        <section class="vue" id="vue-specialites">
          <h2 class="admin-titre">Spécialités</h2>
          <p class="admin-sous-titre">Les pôles d'expertise mis en avant sur la page d'accueil (dont la branche Architecture & Design du Génie Civil).</p>
          <div id="zones-specialites"></div>
          <div class="panneau">
            <h3>Carte « demande d'étude »</h3>
            <p class="note">Affichée dans la bannière lorsqu'aucun produit de la spécialité n'est disponible à la vente.</p>
            <div class="grille-2">
              <div class="champ"><label for="vd-badge">Badge</label><input id="vd-badge" type="text"></div>
              <div class="champ"><label for="vd-titre">Titre</label><input id="vd-titre" type="text"></div>
            </div>
            <div class="champ"><label for="vd-texte">Texte</label><textarea id="vd-texte" rows="2"></textarea></div>
            <div class="grille-2">
              <div class="champ"><label for="vd-bouton">Texte du bouton</label><input id="vd-bouton" type="text"></div>
              <div class="champ"><label for="vd-lien">Lien du bouton</label><input id="vd-lien" type="text"></div>
            </div>
          </div>
          <div class="barre-actions"><button class="btn" id="enregistrer-specialites">Enregistrer les spécialités</button></div>
        </section>

        <!-- ------------------------------ À PROPOS ----------------------------- -->
        <section class="vue" id="vue-apropos">
          <h2 class="admin-titre">Page « À propos »</h2>
          <p class="admin-sous-titre">Présentation de l'entreprise, mission, valeurs et parcours.</p>

          <div class="panneau">
            <h3>En-tête de la page</h3>
            <div class="grille-2">
              <div class="champ"><label for="ap-sur">Sur-titre</label><input id="ap-sur" type="text"></div>
              <div class="champ"><label for="ap-soustitre">Sous-titre</label><input id="ap-soustitre" type="text"></div>
            </div>
            <div class="champ"><label for="ap-titre">Titre de la page</label><input id="ap-titre" type="text"></div>
            <div class="champ"><label for="ap-intro">Présentation (un paragraphe par ligne vide)</label><textarea id="ap-intro" rows="8"></textarea></div>
            <div class="champ"><label for="ap-image">Image de présentation (URL ou téléversement ci-dessous)</label><input id="ap-image" type="text"></div>
            <div class="champ"><label for="ap-fichier">… ou téléverser une image</label><input id="ap-fichier" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml"></div>
          </div>

          <div class="panneau">
            <h3>Mission &amp; vision</h3>
            <div class="champ" style="margin-bottom:1rem"><label for="ap-mission">Notre mission</label><textarea id="ap-mission" rows="3"></textarea></div>
            <div class="champ"><label for="ap-vision">Notre vision</label><textarea id="ap-vision" rows="3"></textarea></div>
          </div>

          <div class="panneau">
            <h3>Chiffres clés</h3>
            <div id="zones-chiffres"></div>
            <button class="btn btn--petit btn--fantome" id="ajouter-chiffre">+ Ajouter un chiffre</button>
          </div>

          <div class="panneau">
            <h3>Les spécialités (page À propos)</h3>
            <div id="zones-piliers-apropos"></div>
          </div>

          <div class="panneau">
            <h3>Valeurs</h3>
            <div id="zones-valeurs"></div>
            <button class="btn btn--petit btn--fantome" id="ajouter-valeur">+ Ajouter une valeur</button>
          </div>

          <div class="panneau">
            <h3>Parcours</h3>
            <div id="zones-histoire"></div>
            <button class="btn btn--petit btn--fantome" id="ajouter-histoire">+ Ajouter une étape</button>
          </div>

          <div class="panneau">
            <h3>Pourquoi nous choisir</h3>
            <div id="zones-raisons"></div>
            <button class="btn btn--petit btn--fantome" id="ajouter-raison">+ Ajouter un argument</button>
          </div>

          <div class="panneau">
            <h3>Bandeau d'appel (bas de page)</h3>
            <div class="grille-2">
              <div class="champ"><label for="ap-cta-titre">Titre</label><input id="ap-cta-titre" type="text"></div>
              <div class="champ"><label for="ap-cta-bouton">Texte du bouton</label><input id="ap-cta-bouton" type="text"></div>
            </div>
            <div class="champ" style="margin-bottom:1rem"><label for="ap-cta-texte">Texte</label><textarea id="ap-cta-texte" rows="2"></textarea></div>
            <div class="champ"><label for="ap-cta-lien">Lien du bouton</label><input id="ap-cta-lien" type="text" placeholder="#contact"></div>
          </div>

          <div class="barre-actions">
            <button class="btn" id="enregistrer-apropos">Enregistrer la page À propos</button>
            <a class="btn btn--fantome" href="<?= $base ?>/a-propos" target="_blank" rel="noopener">Voir la page</a>
          </div>
        </section>

        <!-- ------------------------------ PRODUITS ----------------------------- -->
        <section class="vue" id="vue-produits">
          <h2 class="admin-titre">Produits</h2>
          <p class="admin-sous-titre">Ajoutez, modifiez ou masquez les articles de la boutique.</p>

          <div class="barre-actions">
            <button class="btn" id="nouveau-produit">+ Nouveau produit</button>
            <button class="btn btn--fantome" id="rafraichir-produits">Rafraîchir</button>
          </div>

          <div class="panneau" id="panneau-produit" hidden>
            <h3 id="titre-panneau-produit">Nouveau produit</h3>
            <div class="formulaire" style="border:0;padding:0;box-shadow:none">
              <input type="hidden" id="p-id">
              <div class="grille-2">
                <div class="champ"><label for="p-nom">Nom *</label><input id="p-nom" type="text"></div>
                <div class="champ"><label for="p-prix">Prix</label><input id="p-prix" type="number" step="0.01" min="0"></div>
              </div>
              <div class="champ"><label for="p-description">Description</label><textarea id="p-description" rows="2"></textarea></div>
              <div class="grille-2">
                <div class="champ"><label for="p-filtre">Spécialité (filtre boutique)</label>
                  <select id="p-filtre">
                    <option value="informatique">Informatique</option>
                    <option value="construction">Génie Civil</option>
                    <option value="architecture">Architecture & Design</option>
                    <option value="energie">Énergie renouvelable</option>
                    <option value="terroir">Produits du terroir</option>
                    <option value="">Autre</option>
                  </select>
                </div>
                <div class="champ"><label for="p-stock">Stock</label><input id="p-stock" type="number" min="0"></div>
              </div>
              <div class="grille-2">
                <div class="champ"><label for="p-badge">Badge (ex. Nouveau)</label><input id="p-badge" type="text"></div>
                <div class="champ"><label for="p-image">Image (URL)</label><input id="p-image" type="text" placeholder="https://… ou /uploads/…"></div>
              </div>
              <div class="champ">
                <label for="p-fichier">… ou téléverser une image</label>
                <input id="p-fichier" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml">
              </div>
              <div class="champ"><label><input id="p-actif" type="checkbox" checked> Visible sur le site</label></div>
            </div>
            <div class="barre-actions" style="margin:1.25rem 0 0">
              <button class="btn" id="enregistrer-produit">Enregistrer</button>
              <button class="btn btn--fantome" id="annuler-produit">Annuler</button>
            </div>
          </div>

          <div class="panneau">
            <div class="tableau-defilant" role="region" aria-label="Liste des produits" tabindex="0">
            <table class="tableau">
              <thead><tr><th></th><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>État</th><th></th></tr></thead>
              <tbody id="corps-produits"></tbody>
            </table>
            </div>
          </div>
        </section>

        <!-- ------------------------------ SERVICES ----------------------------- -->
        <section class="vue" id="vue-logiciels">
          <h1 class="titre-vue">Vitrine des logiciels</h1>
          <p>Ajoutez, remplacez ou masquez les logiciels présentés sur l’accueil. Les changements sont publiés après enregistrement.</p>
          <div class="panneau">
            <div class="champ"><label for="l-titre">Titre de la section</label><input id="l-titre" maxlength="200"></div>
            <div class="champ"><label for="l-soustitre">Présentation</label><textarea id="l-soustitre" rows="2" maxlength="600"></textarea></div>
            <div class="champ"><label for="l-bouton">Texte du bouton de contact</label><input id="l-bouton" maxlength="80"></div>
          </div>
          <div class="barre-actions">
            <button class="btn btn--fantome" id="ajouter-logiciel" type="button">Ajouter un logiciel</button>
            <button class="btn btn--fantome" id="exemples-logiciels" type="button">Charger les 3 logiciels LK-TECH</button>
            <button class="btn" id="enregistrer-logiciels" type="button">Enregistrer la vitrine</button>
          </div>
          <p>La sélection LK-TECH contient SAFISAHA, LITO FINANCE et Youpendimmoselect. Son chargement remplace la liste affichée après confirmation. Toutes les fiches restent modifiables ; laissez le prix vide pour afficher « Sur devis ».</p>
          <div id="zones-logiciels"></div>
        </section>

        <!-- ------------------------------ FONDATEUR ----------------------------- -->
        <section class="vue" id="vue-fondateur">
          <h2 class="admin-titre">Portfolio du fondateur</h2>
          <p class="admin-sous-titre">
            Page publique bilingue partageable :
            <a href="<?= $base ?>/fondateur.php?lang=fr" target="_blank" rel="noopener">fondateur.php?lang=fr</a> (français) ·
            <a href="<?= $base ?>/fondateur.php?lang=en" target="_blank" rel="noopener">fondateur.php?lang=en</a> (anglais).
            Chaque texte existe en FR et en EN ; le nom, la photo et les coordonnées sont communs.
          </p>

          <div class="panneau">
            <h3>En-tête &amp; coordonnées</h3>
            <div class="formulaire" style="border:0;padding:0;box-shadow:none">
              <div class="champ"><label><input id="f-actif" type="checkbox"> Publier la page portfolio (visible par les visiteurs)</label></div>
              <div class="grille-2">
                <div class="champ"><label for="f-nom">Nom complet *</label><input id="f-nom" type="text" placeholder="Fabrice Habimana Nzarubara"></div>
                <div class="champ"><label for="f-localisation">Localisation</label><input id="f-localisation" type="text" placeholder="Goma, Nord-Kivu, RDC"></div>
                <div class="champ"><label for="f-role-fr">Titre / rôle (FR)</label><input id="f-role-fr" type="text"></div>
                <div class="champ"><label for="f-role-en">Title / role (EN)</label><input id="f-role-en" type="text"></div>
                <div class="champ"><label for="f-accroche-fr">Accroche (FR)</label><input id="f-accroche-fr" type="text"></div>
                <div class="champ"><label for="f-accroche-en">Tagline (EN)</label><input id="f-accroche-en" type="text"></div>
              </div>
              <div class="grille-2">
                <div class="champ"><label for="f-photo">Photo (URL — vide = initiales)</label><input id="f-photo" type="text" placeholder="https://… ou /uploads/…"></div>
                <div class="champ"><label for="f-photo-fichier">… ou téléverser une photo</label><input id="f-photo-fichier" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml"></div>
                <div class="champ"><label for="f-email">E-mail public</label><input id="f-email" type="email"></div>
                <div class="champ"><label for="f-telephone">Téléphone public</label><input id="f-telephone" type="text"></div>
                <div class="champ"><label for="f-whatsapp">WhatsApp (lien)</label><input id="f-whatsapp" type="text" placeholder="https://wa.me/243…"></div>
                <div class="champ"><label for="f-cvlien">Lien vers mon CV (PDF)</label><input id="f-cvlien" type="text" placeholder="https://… (Drive, Dropbox…) ou /uploads/…"></div>
                <div class="champ"><label for="f-linkedin">LinkedIn (URL)</label><input id="f-linkedin" type="text"></div>
                <div class="champ"><label for="f-github">GitHub (URL)</label><input id="f-github" type="text"></div>
              </div>
            </div>
          </div>

          <div class="panneau">
            <h3>Présentation</h3>
            <div class="formulaire" style="border:0;padding:0;box-shadow:none">
              <div class="champ"><label for="f-bio-fr">Biographie (FR) — un paragraphe par ligne</label><textarea id="f-bio-fr" rows="6"></textarea></div>
              <div class="champ"><label for="f-bio-en">Biography (EN) — one paragraph per line</label><textarea id="f-bio-en" rows="6"></textarea></div>
              <div class="grille-2">
                <div class="champ"><label for="f-citation-fr">Phrase signature (FR)</label><textarea id="f-citation-fr" rows="2"></textarea></div>
                <div class="champ"><label for="f-citation-en">Signature line (EN)</label><textarea id="f-citation-en" rows="2"></textarea></div>
              </div>
            </div>
            <h3 style="margin-top:1.2rem">Chiffres clés</h3>
            <div id="zones-f-chiffres"></div>
            <button class="btn btn--petit btn--fantome" id="ajouter-f-chiffres" type="button">+ Ajouter un chiffre</button>
          </div>

          <div class="panneau">
            <h3>Expertises</h3>
            <div id="zones-f-expertises"></div>
            <button class="btn btn--petit btn--fantome" id="ajouter-f-expertises" type="button">+ Ajouter une expertise</button>
          </div>

          <div class="panneau">
            <h3>Parcours professionnel</h3>
            <div id="zones-f-experiences"></div>
            <button class="btn btn--petit btn--fantome" id="ajouter-f-experiences" type="button">+ Ajouter une expérience</button>
          </div>

          <div class="panneau">
            <h3>Projets &amp; plateformes</h3>
            <div id="zones-f-projets"></div>
            <button class="btn btn--petit btn--fantome" id="ajouter-f-projets" type="button">+ Ajouter un projet</button>
          </div>

          <div class="panneau">
            <h3>Formation, certifications, langues &amp; références</h3>
            <div id="zones-f-formations"></div>
            <button class="btn btn--petit btn--fantome" id="ajouter-f-formations" type="button">+ Ajouter une formation</button>
            <div id="zones-f-certifications" style="margin-top:1rem"></div>
            <button class="btn btn--petit btn--fantome" id="ajouter-f-certifications" type="button">+ Ajouter une certification</button>
            <div id="zones-f-langues" style="margin-top:1rem"></div>
            <button class="btn btn--petit btn--fantome" id="ajouter-f-langues" type="button">+ Ajouter une langue</button>
            <div id="zones-f-references" style="margin-top:1rem"></div>
            <button class="btn btn--petit btn--fantome" id="ajouter-f-references" type="button">+ Ajouter une référence</button>
          </div>

          <div class="barre-actions">
            <button class="btn" id="enregistrer-fondateur">Enregistrer le portfolio</button>
            <a class="btn btn--fantome" href="<?= $base ?>/fondateur.php?lang=fr" target="_blank" rel="noopener">Voir la page FR</a>
            <a class="btn btn--fantome" href="<?= $base ?>/fondateur.php?lang=en" target="_blank" rel="noopener">Voir la page EN</a>
          </div>
        </section>

        <section class="vue" id="vue-services">
          <h2 class="admin-titre">Services</h2>
          <p class="admin-sous-titre">Les piliers d'expertise présentés sur le site.</p>
          <div class="barre-actions"><button class="btn" id="ajouter-service">+ Ajouter un service</button></div>
          <div id="zones-services"></div>
          <div class="barre-actions"><button class="btn" id="enregistrer-services">Enregistrer les services</button></div>
        </section>

        <!-- ------------------------------ APPROCHE ----------------------------- -->
        <section class="vue" id="vue-approche">
          <h2 class="admin-titre">Notre approche</h2>
          <p class="admin-sous-titre">Les étapes de votre méthode de travail.</p>
          <div class="panneau">
            <div class="grille-2">
              <div class="champ"><label for="a-titre">Titre de la section</label><input id="a-titre" type="text"></div>
              <div class="champ"><label for="a-soustitre">Sous-titre</label><input id="a-soustitre" type="text"></div>
            </div>
          </div>
          <div id="zones-etapes"></div>
          <div class="barre-actions">
            <button class="btn" id="enregistrer-approche">Enregistrer l'approche</button>
            <button class="btn btn--fantome" id="ajouter-etape">+ Ajouter une étape</button>
          </div>
        </section>

        <!-- ------------------------------ MESSAGES ----------------------------- -->
        <section class="vue" id="vue-candidatures">
          <h2 class="admin-titre">Candidatures — Travailler avec nous</h2>
          <p>Les dossiers sont conservés ici, indépendamment des notifications par e-mail.</p>
          <p id="candidatures-email-info" class="note"></p>
          <div class="barre-actions"><button class="btn" id="actualiser-candidatures" type="button">Actualiser les candidatures</button></div>
          <p id="candidatures-retour" role="status"></p>
          <div class="champ"><label for="recherche-candidatures">Rechercher par nom, e-mail ou domaine</label><input id="recherche-candidatures" type="search"></div>
          <div id="liste-candidatures"></div>
        </section>

        <section class="vue" id="vue-messages">
          <h2 class="admin-titre">Messages reçus</h2>
          <p class="admin-sous-titre">Les demandes envoyées depuis le formulaire de contact.</p>
          <div id="liste-messages"></div>
        </section>

        <!-- ------------------------------ RÉGLAGES ----------------------------- -->
        <section class="vue" id="vue-reglages">
          <h2 class="admin-titre">Réglages</h2>
          <p class="admin-sous-titre">Affichage général et modules du site.</p>
          <div class="panneau">
            <div class="champ" style="margin-bottom:1rem"><label for="r-devise">Devise affichée</label><input id="r-devise" type="text"></div>
            <div class="champ" style="margin-bottom:1rem"><label><input type="checkbox" id="r-portail"> Afficher le bouton « Portail Client »</label></div>
            <div class="champ"><label><input type="checkbox" id="r-maintenance"> Afficher le bandeau de maintenance</label></div>
            <div class="barre-actions" style="margin:1.25rem 0 0"><button class="btn" id="enregistrer-reglages">Enregistrer les réglages</button></div>
          </div>
        </section>

        <!-- ------------------------------ SÉCURITÉ ----------------------------- -->
        <section class="vue" id="vue-securite">
          <h2 class="admin-titre">Sécurité</h2>
          <p class="admin-sous-titre">Modifiez le mot de passe d'accès à l'administration.</p>
          <div class="panneau" style="max-width:520px">
            <div class="alerte alerte--succes" id="mdp-succes"></div>
            <div class="alerte alerte--erreur" id="mdp-erreur"></div>
            <div class="champ" style="margin-bottom:1rem"><label for="mdp-actuel">Mot de passe actuel</label><input id="mdp-actuel" type="password" autocomplete="current-password"></div>
            <div class="champ" style="margin-bottom:1.25rem"><label for="mdp-nouveau">Nouveau mot de passe</label><input id="mdp-nouveau" type="password" autocomplete="new-password"></div>
            <button class="btn" id="enregistrer-mdp">Changer le mot de passe</button>
          </div>
        </section>

        <!-- ------------------------------ SYSTÈME ------------------------------ -->
        <section class="vue" id="vue-systeme">
          <h2 class="admin-titre">Stockage &amp; sauvegarde</h2>
          <p class="admin-sous-titre">Où sont enregistrées vos données — sans aucune configuration de votre part.</p>

          <div class="panneau">
            <h3>Mode de stockage actif</h3>
            <p class="note note--succes" id="info-stockage">Détection en cours…</p>
            <p style="font-size:.86rem;color:var(--ardoise-700);margin:1rem 0 0">
              <strong>Aucune coordonnée MySQL n'est demandée.</strong> Le site fonctionne immédiatement :
              il crée un espace de stockage local et y range votre contenu, vos images et vos messages.
              Si votre hébergeur fournit <em>déjà</em> un accès MySQL (variables d'environnement <code>MYSQL_HOST</code>,
              <code>MYSQL_USER</code>, <code>MYSQL_PASSWORD</code>, <code>MYSQL_DATABASE</code>), le site l'utilisera
              automatiquement, sans que vous ayez quoi que ce soit à saisir.
            </p>
          </div>

          <div class="panneau">
            <h3>Sauvegarde &amp; maintenance</h3>
            <div class="barre-actions">
              <a class="btn" href="<?= $base ?>/api/admin/export" id="bouton-export" download>⬇️ Exporter mes données (JSON)</a>
              <button class="btn btn--fantome" id="bouton-reinitialiser">Réinitialiser le contenu</button>
            </div>
            <p style="font-size:.82rem;color:var(--ardoise-500);margin:0">
              L'export contient tout le contenu (textes, produits, services) et les messages reçus.
              La réinitialisation restaure le contenu d'origine du site.
            </p>
          </div>
        </section>

      </main>
    </div>
  </div>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <script>window.LK_BASE = "<?= $base ?>";</script>
  <script>window.LK_LOGICIELS_EXEMPLES = <?= json_encode(json_decode((string) file_get_contents(__DIR__ . '/../lib/logiciels-exemples.json'), true), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE) ?>;</script>
  <script src="<?= $base ?>/assets/js/admin.js?v=20261126-navigation"></script>
</body>
</html>
class="btn" id="enregistrer-services">Enregistrer les services</button></div>
        </section>

        <!-- ------------------------------ APPROCHE ----------------------------- -->
        <section class="vue" id="vue-approche">
          <h2 class="admin-titre">Notre approche</h2>
          <p class="admin-sous-titre">Les étapes de votre méthode de travail.</p>
          <div class="panneau">
            <div class="grille-2">
              <div class="champ"><label for="a-titre">Titre de la section</label><input id="a-titre" type="text"></div>
              <div class="champ"><label for="a-soustitre">Sous-titre</label><input id="a-soustitre" type="text"></div>
            </div>
          </div>
          <div id="zones-etapes"></div>
          <div class="barre-actions">
            <button class="btn" id="enregistrer-approche">Enregistrer l'approche</button>
            <button class="btn btn--fantome" id="ajouter-etape">+ Ajouter une étape</button>
          </div>
        </section>

        <!-- ------------------------------ MESSAGES ----------------------------- -->
        <section class="vue" id="vue-candidatures">
          <h2 class="admin-titre">Candidatures — Travailler avec nous</h2>
          <p>Les dossiers sont conservés ici, indépendamment des notifications par e-mail.</p>
          <p id="candidatures-email-info" class="note"></p>
          <div class="barre-actions"><button class="btn" id="actualiser-candidatures" type="button">Actualiser les candidatures</button></div>
          <p id="candidatures-retour" role="status"></p>
          <div class="champ"><label for="recherche-candidatures">Rechercher par nom, e-mail ou domaine</label><input id="recherche-candidatures" type="search"></div>
          <div id="liste-candidatures"></div>
        </section>

        <section class="vue" id="vue-messages">
          <h2 class="admin-titre">Messages reçus</h2>
          <p class="admin-sous-titre">Les demandes envoyées depuis le formulaire de contact.</p>
          <div id="liste-messages"></div>
        </section>

        <!-- ------------------------------ RÉGLAGES ----------------------------- -->
        <section class="vue" id="vue-reglages">
          <h2 class="admin-titre">Réglages</h2>
          <p class="admin-sous-titre">Affichage général et modules du site.</p>
          <div class="panneau">
            <div class="champ" style="margin-bottom:1rem"><label for="r-devise">Devise affichée</label><input id="r-devise" type="text"></div>
            <div class="champ" style="margin-bottom:1rem"><label><input type="checkbox" id="r-portail"> Afficher le bouton « Portail Client »</label></div>
            <div class="champ"><label><input type="checkbox" id="r-maintenance"> Afficher le bandeau de maintenance</label></div>
            <div class="barre-actions" style="margin:1.25rem 0 0"><button class="btn" id="enregistrer-reglages">Enregistrer les réglages</button></div>
          </div>
        </section>

        <!-- ------------------------------ SÉCURITÉ ----------------------------- -->
        <section class="vue" id="vue-securite">
          <h2 class="admin-titre">Sécurité</h2>
          <p class="admin-sous-titre">Modifiez le mot de passe d'accès à l'administration.</p>
          <div class="panneau" style="max-width:520px">
            <div class="alerte alerte--succes" id="mdp-succes"></div>
            <div class="alerte alerte--erreur" id="mdp-erreur"></div>
            <div class="champ" style="margin-bottom:1rem"><label for="mdp-actuel">Mot de passe actuel</label><input id="mdp-actuel" type="password" autocomplete="current-password"></div>
            <div class="champ" style="margin-bottom:1.25rem"><label for="mdp-nouveau">Nouveau mot de passe</label><input id="mdp-nouveau" type="password" autocomplete="new-password"></div>
            <button class="btn" id="enregistrer-mdp">Changer le mot de passe</button>
          </div>
        </section>

        <!-- ------------------------------ SYSTÈME ------------------------------ -->
        <section class="vue" id="vue-systeme">
          <h2 class="admin-titre">Stockage &amp; sauvegarde</h2>
          <p class="admin-sous-titre">Où sont enregistrées vos données — sans aucune configuration de votre part.</p>

          <div class="panneau">
            <h3>Mode de stockage actif</h3>
            <p class="note note--succes" id="info-stockage">Détection en cours…</p>
            <p style="font-size:.86rem;color:var(--ardoise-700);margin:1rem 0 0">
              <strong>Aucune coordonnée MySQL n'est demandée.</strong> Le site fonctionne immédiatement :
              il crée un espace de stockage local et y range votre contenu, vos images et vos messages.
              Si votre hébergeur fournit <em>déjà</em> un accès MySQL (variables d'environnement <code>MYSQL_HOST</code>,
              <code>MYSQL_USER</code>, <code>MYSQL_PASSWORD</code>, <code>MYSQL_DATABASE</code>), le site l'utilisera
              automatiquement, sans que vous ayez quoi que ce soit à saisir.
            </p>
          </div>

          <div class="panneau">
            <h3>Sauvegarde &amp; maintenance</h3>
            <div class="barre-actions">
              <a class="btn" href="<?= $base ?>/api/admin/export" id="bouton-export" download>⬇️ Exporter mes données (JSON)</a>
              <button class="btn btn--fantome" id="bouton-reinitialiser">Réinitialiser le contenu</button>
            </div>
            <p style="font-size:.82rem;color:var(--ardoise-500);margin:0">
              L'export contient tout le contenu (textes, produits, services) et les messages reçus.
              La réinitialisation restaure le contenu d'origine du site.
            </p>
          </div>
        </section>

      </main>
    </div>
  </div>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <script>window.LK_BASE = "<?= $base ?>";</script>
  <script>window.LK_LOGICIELS_EXEMPLES = <?= json_encode(json_decode((string) file_get_contents(__DIR__ . '/../lib/logiciels-exemples.json'), true), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE) ?>;</script>
  <script src="<?= $base ?>/assets/js/admin.js?v=20261126-navigation"></script>
</body>
</html>
