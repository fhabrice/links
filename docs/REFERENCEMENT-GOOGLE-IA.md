# Apparaître sur Google et dans les IA — guide pas à pas

Objectif : que LK-TECH (et son fondateur) apparaisse quand on cherche
sur Google — ex. « entreprise génie civil Goma », « LK-TECH »,
« fondateur Linksmartech » — et quand on demande à une IA
(ChatGPT, Perplexity, Claude, Gemini…).

> Il n'existe **aucun bouton** qui garantit une première place. Ce qui
> fonctionne : un site technique propre (fait ✅), une inscription
> officielle aux moteurs (ci-dessous), une fiche Google complète,
> et des mentions cohérentes ailleurs sur le web (LinkedIn, GitHub…).

## Ce qui est déjà fait sur le site

- ✅ `robots.txt` autorise explicitement Google, Bing **et les robots
  des IA** (GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot,
  ClaudeBot, Google-Extended…), tout en fermant `/admin`, `/uploads` et `/api/`.
- ✅ `sitemap.xml` liste toutes les pages publiques (accueil, fondateur
  FR/EN, à propos, travailler avec nous, opportunités).
- ✅ `llms.txt` (à la racine du site) présente l'entreprise, le
  fondateur, les expertises et les coordonnées aux IA.
- ✅ Données structurées Schema.org : entreprise (adresse à Goma,
  téléphone, domaine d'activité) **liée au fondateur** avec ses profils
  LinkedIn/GitHub — Google et les IA comprennent ainsi « qui est qui ».
- ✅ Titres, descriptions et adresses canoniques par page, versions
  FR/EN du portfolio avec `hreflang`.

## Étape 1 — Google Search Console (indexation Google) — 10 minutes

C'est **l'étape indispensable** que seul le propriétaire du site peut faire.

1. Allez sur https://search.google.com/search-console
2. « Ajouter une propriété » → type **Domaine** → `linksmartec.com`
3. Google propose une vérification par enregistrement DNS : ajoutez
   l'enregistrement TXT chez votre hébergeur (cPanel → Zone DNS) —
   ou choisissez « Préfixe d'URL » avec la balise HTML proposée.
4. Dans le menu de gauche : **Sitemaps** → entrez `sitemap.xml` → Envoyer.
5. Outil **Inspection de l'URL** : testez puis cliquez **Demander une
   indexation** pour chacune de ces pages :
   - `https://www.linksmartec.com/`
   - `https://www.linksmartec.com/fondateur`
   - `https://www.linksmartec.com/fondateur?lang=en`
   - `https://www.linksmartec.com/a-propos`
6. Revenez vérifier après quelques jours dans « Pages » que les pages
   sont bien **indexées**.

## Étape 2 — Bing Webmaster Tools (alimente ChatGPT Search) — 5 minutes

1. Allez sur https://www.bing.com/webmasters
2. « Importer depuis Google Search Console » (connexion Google) —
   le sitemap et la propriété sont repris automatiquement.
3. Sinon : ajoutez le site manuellement et soumettez `sitemap.xml`.
4. Demandez l'indexation des mêmes pages principales.

## Étape 3 — Fiche d'établissement Google (recherches locales) — 15 minutes

C'est ce qui fait apparaître l'entreprise sur **Google Maps** et dans les
recherches « près de moi » à Goma, Bukavu, etc.

1. Allez sur https://www.google.com/business
2. Créez la fiche **LK-TECH** : catégorie « Entreprise de construction »
   (et activités secondaires : développement logiciel, électricien…).
3. Renseignez exactement : adresse à Goma, téléphone
   `+243 976 459 970`, site web, e-mail, horaires.
4. Ajoutez vos photos : le portrait du fondateur, vos chantiers,
   vos logiciels. La vérification (appel/vidéo selon Google) confirme
   la fiche.
5. Demandez à vos clients satisfaits de laisser un **avis Google**.

## Étape 4 — Cohérence partout (aide Google ET les IA)

Les IA citent ce qu'elles retrouvent de façon cohérente ailleurs :

- **LinkedIn personnel** : votre titre « Fondateur de LK-TECH… » et le
  lien vers `https://www.linksmartec.com/fondateur`
- **Page entreprise LinkedIn** : présentez LK-TECH, lien vers le site
- **GitHub** (`github.com/fhabrice`) : lien vers le site et le portfolio
- **Facebook / WhatsApp Business** : mêmes nom, téléphone, adresse
- Annuaire et partenaires : faites inscrire « LK-TECH — Goma —
  +243 976 459 970 » partout où vous apparaissez

## Étape 5 — Être cité par les IA

Les IA (ChatGPT, Perplexity, Gemini) répondent à partir des sources
indexées ci-dessus. Pour augmenter vos chances d'être cité :

1. Le site est déjà lisible par leurs robots (`llms.txt`, `robots.txt`
   ouverts à GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot…).
2. Publiez du contenu concret : photos de chantiers/projets terminés,
   articles « comment nous avons fait… » — les IA citent les pages
   riches en faits précis (chiffres, lieux, dates).
3. Testez régulièrement avec des questions réelles, par ex. :
   « Quelle entreprise de génie civil à Goma développe aussi des logiciels ? »,
   « Qui est le fondateur de Linksmartech ? »
4. Efforcez-vous d'être mentionné chez des tiers (clients, partenaires,
   médias locaux, annuaires) avec un lien vers votre site.

## Délais réalistes

| Action | Délai habituel |
|---|---|
| Indexation après demande dans Search Console | 24 h à quelques jours |
| Apparition sur « LK-TECH » et « fondateur Linksmartech » | quelques jours à 2 semaines |
| Mots-clés concurrentiels (« génie civil Goma »…) | semaines à mois (contenu + liens + avis) |
| Citations dans les réponses des IA | dès l'indexation Bing/Google, variable selon les sources |

## Checklist

- [ ] Google Search Console : propriété vérifiée + `sitemap.xml` envoyé
- [ ] Indexation demandée pour `/`, `/fondateur`, `/fondateur?lang=en`, `/a-propos`
- [ ] Bing Webmaster Tools : site ajouté + sitemap envoyé
- [ ] Fiche Google Business vérifiée, avec photos et horaires
- [ ] LinkedIn (perso + entreprise), GitHub, Facebook : liens vers le site
- [ ] Avis clients demandés sur Google
- [ ] Test mensuel : recherches Google + questions aux IA
