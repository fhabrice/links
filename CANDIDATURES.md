# Candidatures et CV — utilisation et mise en service

## Ce qui change

- Se connecter à `/admin`, puis ouvrir **Candidatures** : coordonnées, motivation, recherche, état lu/non lu, téléchargement du CV, suppression et renvoi de la notification.
- Le formulaire accepte un **PDF facultatif de 2 Mo maximum**, sélectionné depuis un ordinateur, un téléphone ou une tablette. Un fichier joint remplace le lien CV/portfolio ; les anciens dossiers et liens restent compatibles.
- Un échec de notification ne supprime pas le dossier. Le message public confirme son **enregistrement**, pas la réception d'un e-mail.
- Les CV sont stockés hors des téléchargements publics. Leur téléchargement nécessite une session administrateur. L'adresse de réception reste côté serveur.

**Ces modifications ne configurent pas automatiquement l'hébergement ni la messagerie.** Mettre à jour les fichiers de la version réellement utilisée, puis suivre la section correspondante. Les anciennes archives ZIP du dépôt ne contiennent pas cette mise à jour.

## PHP / cPanel

1. Sauvegarder la base et `data/`, puis mettre à jour notamment `app/` (y compris `app/vendor/phpmailer/`), `api/`, `admin/`, les scripts `assets/js/`, les pages de recrutement et `lib/`. Conserver les fichiers de configuration privés et les données existantes.
2. Conserver `.htaccess` : Apache doit refuser les accès directs à `/data/`, `/config/`, `/app/` et `/lib/`. Ne jamais déplacer les CV vers `uploads/`. Vérifier réellement un refus HTTP en production.
3. Donner au processus PHP les droits d'écriture sur `data/`. Les pièces jointes sont dans `data/cv/`, même si les candidatures sont en MySQL : sauvegarder **les deux**. Ne pas rendre les dossiers accessibles en écriture à tout le monde.
4. Copier `config/mail.example.php` vers **`config/mail.php` uniquement sur le serveur**, puis renseigner `host`, `port`, `user`, `pass`, `from` et `to` avec les paramètres du fournisseur. Utiliser un mot de passe d'application si requis, jamais le mettre dans Git ou dans le contenu public. PHPMailer est inclus, Composer n'est pas nécessaire.
5. Ports supportés : **587 avec STARTTLS** ou **465 avec TLS implicite**. L'expéditeur `from` doit être autorisé par le fournisseur. Vérifier que les connexions SMTP sortantes sont permises par l'hébergeur.
6. Les variables serveur `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, `CANDIDATURE_EMAIL_TO` peuvent remplacer ce fichier.

Sans configuration SMTP, PHP essaie le transport `mail()` de l'hébergeur. Sa présence ne prouve pas qu'il est opérationnel. Préférer SMTP si les notifications échouent. Autoriser au moins **3 Mo de corps JSON** dans les limites Apache/proxy/PHP (`post_max_size`, par exemple `4M`). Le CV est transporté en base64, pas par un formulaire multipart.

## Next.js (racine du dépôt)

Le projet Next actuel se trouve **à la racine**, pas dans un dossier `next/` : `npm install`, `npm run build`, puis `npm start` selon l'hébergement.

Variables serveur à configurer (voir `.env.example`) :

```text
SMTP_HOST=smtp.votre-fournisseur.example
SMTP_PORT=587
SMTP_USER=compte@votre-domaine.example
SMTP_PASS=mot-de-passe-application
EMAIL_FROM=compte@votre-domaine.example
CANDIDATURE_EMAIL_TO=recrutement@votre-domaine.example
```

Ne pas utiliser de préfixe `NEXT_PUBLIC_` pour les secrets ou le destinataire. Sans `CANDIDATURE_EMAIL_TO`, le destinataire privé déjà enregistré dans le contenu serveur reste utilisé. Redémarrer/redéployer après un changement d'environnement.

### Hébergement serverless (notamment Vercel)

- Configurer `NEXT_PUBLIC_SUPABASE_URL` et **`SUPABASE_SERVICE_ROLE_KEY` côté serveur uniquement** ; appliquer les migrations existantes `supabase/migrations/0001*` et `0002*`.
- Les CV utilisent le bucket **privé** `candidatures-cv`. Il est créé si absent avec la clé de service ; il peut aussi être créé manuellement, `public=false`, limite 2097152 octets et MIME `application/pdf`. Un bucket public est refusé. Ne pas ajouter de politique de lecture publique.
- La référence au CV est stockée dans le champ existant `lienCv` ; aucune nouvelle colonne SQL n'est nécessaire.
- Si Supabase est configuré mais indisponible, le dépôt est refusé plutôt que de confirmer une sauvegarde éphémère.
- **Ne pas utiliser le stockage JSON local en serverless** : il n'est ni durable ni partagé. Les sauvegardes de base Supabase doivent être accompagnées d'une sauvegarde des objets Storage.

### Serveur Node persistant

Sans Supabase, conserver `data/` (ou le chemin serveur `LK_DATA_DIR`) sur un disque persistant, privé et sauvegardé. Le mode JSON est prévu pour une seule instance Node ; préférer Supabase pour plusieurs processus/réplicas. Ne jamais remplacer `data/` lors d'une mise à jour.

## Vérifier après déploiement

1. Envoyer une candidature d'essai avec un petit PDF depuis le formulaire public.
2. Vérifier le dossier dans **Admin → Candidatures**, ses coordonnées et le téléchargement exact du PDF.
3. Vérifier qu'une fenêtre privée non connectée ne peut pas télécharger ce même CV (HTTP 401).
4. Lire le statut de notification. « Acceptée par le transport » signifie que SMTP ou `mail()` a accepté l'envoi, **pas qu'il est arrivé en boîte de réception**. Vérifier spams, journaux du fournisseur et configuration SPF/DKIM/DMARC.
5. Après correction SMTP, utiliser **Renvoyer la notification**. Vérifier la pièce jointe dans le message reçu.
6. Supprimer le dossier de test et vérifier que son fichier CV n'est plus téléchargeable.

Les candidatures locales ne sont plus évincées automatiquement après 1000 dossiers. Définir une durée de conservation et supprimer les dossiers devenus inutiles. Les listes MySQL/Supabase affichent les 500 plus récents. Les journaux de notifications ont une rétention limitée : un ancien statut peut devenir « inconnu ». La validation vérifie extension, taille et signature PDF ; elle ne remplace pas un antivirus. Traiter tout document reçu comme non fiable.

## Tests sans envoi de mail réel

```sh
npm run build
npm run test:candidatures       # validation, stockage, SMTP simulé, parcours PHP
npm run test:candidatures:next  # parcours HTTP sur build Next isolé
npm run test:php
npm run test:confidentialite
npm run test:logiciels
```

Les tests utilisent des données temporaires, un serveur Next éphémère et un transport SMTP simulé. Aucun compte de messagerie de production n'est utilisé. Supabase, Apache et le SMTP réels nécessitent les vérifications de déploiement ci-dessus.
