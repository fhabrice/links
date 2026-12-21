# Portfolio du fondateur — FR / EN

Page publique de présentation de **Fabrice Habimana Nzarubara**, fondateur de
LK-TECH, inspirée de son CV. Elle est entièrement gérable dans l'espace
d'administration et partageable par lien.

## Liens publics

| Version | Next.js (Vercel/Render) | PHP (hébergement classique) |
|---|---|---|
| Français | `/fondateur` ou `/fondateur?lang=fr` | `fondateur.php` ou `fondateur.php?lang=fr` (aussi `/fondateur` via `.htaccess`) |
| English | `/fondateur?lang=en` | `fondateur.php?lang=en` |

La page comporte un sélecteur **FR 🇫🇷 / EN 🇬🇧**, des boutons de partage
(copier le lien, WhatsApp, LinkedIn, e-mail, partage natif sur mobile) et un
bouton **Imprimer / PDF**. Un aperçu « Le fondateur » est aussi affiché sur la
page d'accueil, avec un lien vers la version anglaise.

## Modifier le contenu (espace admin)

- **Version Next.js** : Admin → onglet **👤 Fondateur**.
- **Version PHP** : Admin → rubrique **👤 Fondateur** (menu de gauche).

Fonctionnement :

- Un sélecteur **FR / EN** choisit la version des textes à modifier
  (titre, accroche, biographie, expertises, parcours, projets, formation…).
- Le **nom, la photo, la localisation, l'e-mail, le téléphone et les liens**
  (WhatsApp, LinkedIn, GitHub, CV PDF) sont communs aux deux langues.
- Il y a un bouton **« Publier la page »** : décoché, la page affiche
  « Portfolio bientôt disponible ».
- Photo : collez une URL (`https://…` ou `/uploads/…`) — en PHP, vous pouvez
  aussi la téléverser directement dans l'admin. Laissez-la vide pour afficher
  les initiales dans un cercle.
- `cvLien` : lien vers votre CV en PDF (Google Drive, Dropbox…) ; un bouton
  « 📄 Mon CV (PDF) » apparaît alors sur la page.
- Les enregistrements sont nettoyés côté serveur (longueurs bornées,
  URL `javascript:`/`data:` rejetées) via `PUT /api/admin/fondateur`.

L'e-mail affiché sur le portfolio est **volontairement public** : il est
conservé tel quel dans le contenu public, contrairement aux textes de
recrutement (« Travailler avec nous ») dont la destination reste masquée.

## Données techniques

- Source de vérité : `contenu.fondateur` dans `app/defaults.json`
  (fichier partagé PHP/Node, synchronisé avec `lib/defaults-fallback.json`
  et `assets/data/site.json`).
- Chaque texte est stocké en `{ fr, en }` ; les paragraphes et puces en
  `{ fr: [...], en: [...] }`.
- Rendu : `app/fondateur/page.js` (Next.js) et `fondateur.php` (PHP),
  styles partagés `assets/css/fondateur.css`.
- Nettoyage : `lib/fondateur.js` (Node) et `Api::assainirFondateur()` (PHP).
- Tests : `npm run test:fondateur` et `npm run test:php` (rendu FR/EN de
  `fondateur.php` inclus).

## Personnalisation rapide

Pour partager la version anglaise à un partenaire international, envoyez
simplement le lien `…/fondateur?lang=en`. Pour la version française :
`…/fondateur?lang=fr` (ou sans paramètre, le français est la langue par défaut).
