# Connexion et navigation de l’administration PHP

## Parcours

- `/admin` (ou `/admin/index.php`) vérifie la session côté serveur. Sans session valide, il redirige vers `/admin/connexion.php` **avant de rendre le tableau de bord**.
- La page de connexion ne contient que le formulaire. Après authentification par l’API existante, le navigateur remplace ce document par `/admin/` : le formulaire ne peut plus rester au-dessus des rubriques.
- Un utilisateur déjà connecté qui ouvre la page de connexion est redirigé vers le tableau de bord.
- La déconnexion appelle l’API puis remplace la page par la connexion. Un HTTP 401 pendant une action produit la même redirection.
- Une erreur de chargement des données affiche une alerte et un bouton Réessayer, sans afficher le formulaire de connexion dans le tableau de bord.
- Les documents d’administration ne sont pas mis en cache. Une restauration depuis le cache de navigation force une nouvelle vérification côté serveur.

Le problème précédent venait notamment de `.connexion-fond { display: grid; }`, qui pouvait prendre le dessus sur le masquage HTML `hidden`. Les écrans sont désormais dans deux documents distincts ; le CSS admin respecte aussi explicitement `[hidden]`.

## Mise à jour cPanel

Déployer ensemble les fichiers suivants, en conservant les données et configurations privées existantes :

- `admin/index.php`
- **`admin/connexion.php`** (nouveau)
- `app/helpers.php`
- `assets/js/admin.js`
- **`assets/js/admin-connexion.js`** (nouveau)
- **`assets/css/admin.css`** (nouveau, styles auparavant intégrés à `admin/index.php`)

Aucune modification de mot de passe, de configuration SMTP ou de base de données n’est nécessaire. Les URL des scripts et du nouveau CSS sont versionnées pour éviter l’ancien cache navigateur. L’installation dans un sous-dossier est prise en charge.

## Vérifications

- `npm run test:php` : rendu et redirection sans session.
- `npm run test:admin-navigation` : vraies pages/API PHP et cookies dans un navigateur, en mémoire, sur mobile et ordinateur, à la racine et dans un sous-dossier. Teste mauvais identifiants, connexion, rechargement, redirection d’un utilisateur déjà connecté, erreur de données, expiration et déconnexion.
- `npm run test:responsive` : rubriques et connexion de 320 à 1440 pixels.

Les tests navigateur nécessitent Chromium pour Playwright (`npx playwright install chromium` dans un environnement qui permet ce téléchargement). La variable optionnelle `CHROMIUM_PATH` permet d’utiliser un navigateur déjà installé. Aucun compte de production n’est utilisé.
