<?php
/**
 * LK-TECH — routeur de l'API (version PHP).
 *
 * Reprend exactement le même contrat que la version Node.js : les fichiers
 * du site (assets/js/site.js et admin/admin.js) sont identiques et fonctionnent
 * avec les deux backends.
 *
 * Aucune route ne réclame de coordonnées de base de données : la persistance
 * est entièrement prise en charge par Store.php.
 *
 * @package LK-TECH
 */

declare(strict_types=1);

final class Api
{
    private Store $store;
    private Auth $auth;
    private string $racine;

    public function __construct(Store $store, Auth $auth, string $racine)
    {
        $this->store = $store;
        $this->auth = $auth;
        $this->racine = rtrim($racine, '/');
    }

    /**
     * Traite une requête et renvoie la réponse à émettre.
     *
     * @return array{code:int, corps:mixed, entetes:array<string,string>}
     */
    public function traiter(string $methode, string $chemin, array $corps = []): array
    {
        $methode = strtoupper($methode);
        $chemin = '/' . trim($chemin, '/');

        /* ============================== PUBLIC ============================== */

        if ($chemin === '/api/health' && $methode === 'GET') {
            return $this->reponse(['statut' => 'ok', 'pilote' => $this->store->pilote(), 'horodatage' => date('c')]);
        }

        if ($chemin === '/api/site' && $methode === 'GET') {
            $contenu = contenu_public($this->store->contenu());
            $reglages = $this->store->reglages();

            $contenu['produits'] = array_values(array_filter(
                $contenu['produits'] ?? [],
                static fn (array $produit): bool => ($produit['actif'] ?? true) !== false
            ));

            return $this->reponse([
                'contenu' => $contenu,
                'reglages' => [
                    'devise' => $reglages['devise'] ?? 'USD',
                    'portailClientActif' => ($reglages['portailClientActif'] ?? true) !== false,
                    'maintenance' => ($reglages['maintenance'] ?? false) === true,
                ],
            ], 200, ['Cache-Control' => 'no-store']);
        }

        if ($chemin === '/api/contact' && $methode === 'POST') {
            $message = [
                'nom' => nettoyer($corps['nom'] ?? '', 120),
                'email' => nettoyer($corps['email'] ?? '', 160),
                'telephone' => nettoyer($corps['telephone'] ?? '', 40),
                'sujet' => nettoyer($corps['sujet'] ?? '', 140) ?: 'Demande via le site',
                'message' => nettoyer($corps['message'] ?? '', 4000),
            ];

            if ($message['nom'] === '' || !email_valide($message['email']) || mb_strlen($message['message']) < 5) {
                return $this->reponse(['erreur' => 'Merci de renseigner votre nom, un e-mail valide et un message.'], 400);
            }

            $enregistre = $this->store->ajouterMessage($message);
            $this->store->journaliser('message-rec', ['id' => $enregistre['id'], 'email' => $message['email']]);

            return $this->reponse(['ok' => true, 'id' => $enregistre['id'], 'message' => 'Message enregistré.'], 201);
        }

        if (($chemin === '/api/candidature' || $chemin === '/api/travailler-avec-nous') && $methode === 'POST') {
            $candidature = [
                'civilite' => nettoyer($corps['civilite'] ?? '', 20),
                'nom' => nettoyer($corps['nom'] ?? '', 120),
                'prenom' => nettoyer($corps['prenom'] ?? '', 120),
                'email' => nettoyer($corps['email'] ?? '', 160),
                'telephone' => nettoyer($corps['telephone'] ?? '', 40),
                'ville' => nettoyer($corps['ville'] ?? '', 120),
                'dateNaissance' => nettoyer($corps['dateNaissance'] ?? '', 20),
                'domaine' => nettoyer($corps['domaine'] ?? '', 140),
                'typeCollaboration' => nettoyer($corps['typeCollaboration'] ?? '', 80),
                'experience' => nettoyer($corps['experience'] ?? '', 80),
                'disponibilite' => nettoyer($corps['disponibilite'] ?? '', 80),
                'message' => nettoyer($corps['message'] ?? $corps['motivation'] ?? '', 5000),
                'lienCv' => nettoyer($corps['lienCv'] ?? '', 500),
                'consentement' => !empty($corps['consentement']),
            ];
            if ($candidature['nom'] === '' || $candidature['prenom'] === '' || !email_valide($candidature['email']) || mb_strlen($candidature['message']) < 10) {
                return $this->reponse(['erreur' => 'Merci de renseigner nom, prénom, un e-mail valide et votre motivation (10 caractères min).'], 400);
            }
            if (!$candidature['consentement']) {
                return $this->reponse(['erreur' => 'Veuillez accepter la politique de confidentialité.'], 400);
            }
            // Les liens privés internes ne peuvent pas être fournis par un visiteur.
            if (!preg_match('#^https?://#i', $candidature['lienCv'])) $candidature['lienCv'] = '';
            if (!Cv::autoriserEnvoi($this->store->dossierData())) return $this->reponse(['erreur'=>'Trop d’envois. Réessayez dans quelques minutes.'],429);
            $reference = '';
            try {
                if (!empty($corps['cv'])) $reference = $candidature['lienCv'] = Cv::enregistrer($corps['cv'], $this->store->dossierData());
            } catch (InvalidArgumentException $e) {
                return $this->reponse(['erreur'=>$e->getMessage()],400);
            } catch (LengthException $e) {
                return $this->reponse(['erreur'=>$e->getMessage()],413);
            } catch (Throwable $e) {
                return $this->reponse(['erreur'=>'Impossible de sauvegarder le CV. Réessayez plus tard.'],503);
            }
            try { $enregistre = $this->store->ajouterCandidature($candidature); }
            catch (Throwable $e) {
                if ($reference !== '') Cv::supprimer($reference, $this->store->dossierData());
                return $this->reponse(['erreur'=>'Le dossier n’a pas pu être enregistré. Réessayez plus tard.'],503);
            }
            try { $this->store->journaliser('candidature-recue', ['id' => $enregistre['id'], 'email' => $candidature['email'], 'domaine' => $candidature['domaine']]); } catch (Throwable $e) {}
            // Envoi au destinataire privé configuré côté serveur (non bloquant)
            try { $emailResult = $this->store->envoyerCandidatureParEmail($enregistre); }
            catch (Throwable $e) { $emailResult = ['ok'=>false]; }
            // Transfert optionnel vers Google Form si configuré (non bloquant)
            try { $transfert = $this->store->transfererVersGoogleForm($enregistre); } catch (Throwable $e) { $transfert = ['ok'=>false]; }
            return $this->reponse(['ok' => true, 'id' => $enregistre['id'], 'message' => 'Votre candidature a bien été enregistrée. Notre équipe examinera votre dossier.', 'email' => ['ok' => !empty($emailResult['ok'])], 'googleForm' => ['ok' => !empty($transfert['ok'])]], 201);
        }

        /* ================= ESPACE MEMBRE (Appel à projet) ================= */

        if ($chemin === '/api/inscription' && $methode === 'POST') {
            $nom = nettoyer($corps['nom'] ?? '', 120);
            $email = mb_strtolower(trim($corps['email'] ?? ''));
            $tel = nettoyer($corps['telephone'] ?? '', 40);
            $mdp = (string)($corps['motDePasse'] ?? '');
            if ($nom==='' || !email_valide($email) || mb_strlen($mdp) < 6) return $this->reponse(['erreur'=>'Nom, email valide et mot de passe 6+ requis.'],400);
            if ($this->store->trouverUtilisateurParEmail($email)) return $this->reponse(['erreur'=>'Cet email a déjà un compte.'],409);
            $user = $this->store->creerUtilisateur(['nom'=>$nom,'email'=>$email,'telephone'=>$tel,'motDePasse'=>$mdp]);
            return $this->reponse(['ok'=>true,'message'=>'Inscription réussie. Vérifiez votre email.','id'=>$user['id']],201);
        }
        if ($chemin === '/api/connexion' && $methode === 'POST') {
            $email = mb_strtolower(trim($corps['email'] ?? ''));
            $mdp = (string)($corps['motDePasse'] ?? '');
            $user = $this->store->verifierMotDePasseUtilisateur($email,$mdp);
            if (!$user) return $this->reponse(['erreur'=>'Email ou mot de passe incorrect.'],401);
            if (empty($user['emailVerifie'])) return $this->reponse(['erreur'=>'Confirmez votre email d\'abord (lien envoyé).'],403);
            $ua = new UtilisateurAuth($this->store);
            return $this->reponse(['ok'=>true,'utilisateur'=>['id'=>$user['id'],'nom'=>$user['nom'],'email'=>$user['email']]],200,['Set-Cookie'=>$ua->enteteConnexion($user)]);
        }
        if ($chemin === '/api/me' && $methode === 'GET') {
            $ua = new UtilisateurAuth($this->store); $u = $ua->utilisateur();
            return $this->reponse(['connecte'=>$u!==null,'utilisateur'=>$u ? ['id'=>$u['id'],'nom'=>$u['nom'],'email'=>$u['email']] : null]);
        }
        if ($chemin === '/api/deconnexion' && $methode === 'POST') {
            $ua = new UtilisateurAuth($this->store); return $this->reponse(['ok'=>true],200,['Set-Cookie'=>$ua->enteteDeconnexion()]);
        }
        if ($chemin === '/api/annonces' && $methode === 'GET') {
            return $this->reponse(['annonces'=>$this->store->listerAnnonces(['type'=>$_GET['type']??null,'limit'=>50])]);
        }
        if ($chemin === '/api/annonces' && $methode === 'POST') {
            $ua = new UtilisateurAuth($this->store); $u=$ua->utilisateur();
            if (!$u) return $this->reponse(['erreur'=>'Connectez-vous d\'abord.'],401);
            if (empty($u['emailVerifie'])) return $this->reponse(['erreur'=>'Confirmez votre email.'],403);
            $titre=nettoyer($corps['titre']??'',190); $desc=nettoyer($corps['description']??'',5000);
            if ($titre==='' || mb_strlen($desc)<20) return $this->reponse(['erreur'=>'Titre + description 20+ requis.'],400);
            $ann=$this->store->ajouterAnnonce($u['id'],$corps);
            return $this->reponse(['ok'=>true,'annonce'=>$ann],201);
        }
        if (preg_match('#^/api/annonces/([^/]+)/signaler$#',$chemin,$m) && $methode==='POST') {
            $this->store->signalerAnnonce($m[1]); return $this->reponse(['ok'=>true]);
        }
        if (preg_match('#^/api/annonces/([^/]+)$#',$chemin,$m) && $methode==='DELETE') {
            $ua=new UtilisateurAuth($this->store); $u=$ua->utilisateur();
            // Proprio ou admin
            $annon=$this->store->listerAnnonces(['admin'=>true]); $c=null; foreach($annon as $a) if($a['id']===$m[1]) $c=$a;
            if (!$c) return $this->reponse(['erreur'=>'Introuvable'],404);
            $admin = $this->auth->utilisateur();
            if (!$admin && ($c['userId']??'') !== ($u['id']??'')) return $this->reponse(['erreur'=>'Non autorisé'],403);
            $this->store->supprimerAnnonce($m[1]); return $this->reponse(['ok'=>true]);
        }

        /* ========================= AUTHENTIFICATION ========================= */

        if ($chemin === '/api/admin/login' && $methode === 'POST') {
            $resultat = $this->auth->connecter(
                nettoyer($corps['identifiant'] ?? '', 80),
                (string) ($corps['motDePasse'] ?? '')
            );

            if (!$resultat['ok']) {
                return $this->reponse(['erreur' => $resultat['message'] ?? 'Connexion impossible.'], 401);
            }

            $utilisateur = $resultat['utilisateur'];

            return $this->reponse(
                [
                    'ok' => true,
                    'utilisateur' => [
                        'identifiant' => $utilisateur['identifiant'],
                        'role' => $utilisateur['role'] ?? 'proprietaire',
                    ],
                ],
                200,
                ['Set-Cookie' => $this->auth->enteteSession((string) $resultat['jeton'])]
            );
        }

        /* ---- À partir d'ici, une session valide est nécessaire ---- */
        $utilisateur = str_starts_with($chemin, '/api/admin/') ? $this->auth->utilisateur() : null;

        if ($chemin === '/api/admin/session' && $methode === 'GET') {
            return $this->reponse([
                'connecte' => $utilisateur !== null,
                'utilisateur' => $utilisateur ? [
                    'identifiant' => $utilisateur['identifiant'],
                    'role' => $utilisateur['role'] ?? 'proprietaire',
                ] : null,
            ]);
        }

        if ($chemin === '/api/admin/logout' && $methode === 'POST') {
            return $this->reponse(['ok' => true], 200, ['Set-Cookie' => $this->auth->enteteDeconnexion()]);
        }

        if (str_starts_with($chemin, '/api/admin/') && $utilisateur === null) {
            return $this->reponse(['erreur' => 'Session expirée. Reconnectez-vous.'], 401);
        }

        /* ========================= TABLEAU DE BORD ========================= */

        if ($chemin === '/api/admin/state' && $methode === 'GET') {
            $messages = $this->store->messages();

            return $this->reponse([
                'contenu' => $this->store->contenu(),
                'reglages' => $this->store->reglages(),
                'stats' => $this->store->statistiques(),
                'messages' => array_slice($messages, 0, 50),
                'pilote' => $this->store->pilote(),
            ]);
        }

        if ($chemin === '/api/admin/contenu' && $methode === 'PUT') {
            $actuel = $this->store->contenu();
            $nouveau = $corps['contenu'] ?? $corps;
            $fusionne = fusionner($actuel, is_array($nouveau) ? $nouveau : []);
            // La vitrine est une section remplaçable : ne pas ressusciter l'ancienne
            // clé « liste » lors de la sauvegarde au format partagé « items ».
            if (isset($nouveau['logiciels']['items']) && is_array($nouveau['logiciels']['items'])) {
                $fusionne['logiciels'] = $nouveau['logiciels'];
                unset($fusionne['logiciels']['liste']);
            }
            $enregistre = $this->store->ecrireContenu($fusionne);
            $this->store->journaliser('contenu-modifie', ['utilisateur' => $utilisateur['identifiant'] ?? '']);

            return $this->reponse(['ok' => true, 'contenu' => $enregistre]);
        }

        if ($chemin === '/api/admin/fondateur' && $methode === 'PUT') {
            $brut = $corps['fondateur'] ?? null;
            if (!is_array($brut)) {
                return $this->reponse(['erreur' => 'Données du fondateur invalides.'], 400);
            }
            $fondateur = $this->assainirFondateur($brut);
            if ($fondateur['nom'] === '') {
                return $this->reponse(['erreur' => 'Le nom du fondateur est requis.'], 400);
            }
            $contenu = $this->store->contenu();
            $contenu['fondateur'] = $fondateur;
            $enregistre = $this->store->ecrireContenu($contenu);
            $this->store->journaliser('fondateur-modifie', ['utilisateur' => $utilisateur['identifiant'] ?? '']);

            return $this->reponse(['ok' => true, 'fondateur' => $enregistre['fondateur'] ?? $fondateur]);
        }

        if ($chemin === '/api/admin/reglages' && $methode === 'PUT') {
            $enregistre = $this->store->ecrireReglages($corps['reglages'] ?? $corps);
            $this->store->journaliser('reglages-modifies', ['utilisateur' => $utilisateur['identifiant'] ?? '']);

            return $this->reponse(['ok' => true, 'reglages' => $enregistre]);
        }

        /* ============================ PRODUITS ============================= */

        if ($chemin === '/api/admin/produits' && $methode === 'POST') {
            $contenu = $this->store->contenu();
            $produit = [
                'id' => identifiant('p'),
                'nom' => nettoyer($corps['nom'] ?? '', 140) ?: 'Nouveau produit',
                'description' => nettoyer($corps['description'] ?? '', 600),
                'prix' => (float) ($corps['prix'] ?? 0),
                'devise' => nettoyer($corps['devise'] ?? 'USD', 8) ?: 'USD',
                'categorie' => ($corps['categorie'] ?? '') === 'intl' ? 'intl' : 'local',
                'filtre' => nettoyer($corps['filtre'] ?? '', 30),
                'badge' => nettoyer($corps['badge'] ?? '', 40),
                'image' => nettoyer($corps['image'] ?? '', 500),
                'stock' => (int) ($corps['stock'] ?? 0),
                'actif' => ($corps['actif'] ?? true) !== false,
            ];

            array_unshift($contenu['produits'], $produit);
            $this->store->ecrireContenu($contenu);
            $this->store->journaliser('produit-ajoute', ['id' => $produit['id']]);

            return $this->reponse(['ok' => true, 'produit' => $produit], 201);
        }

        if (str_starts_with($chemin, '/api/admin/produits/') && in_array($methode, ['PUT', 'DELETE'], true)) {
            $id = substr($chemin, strlen('/api/admin/produits/'));
            $contenu = $this->store->contenu();

            if ($methode === 'DELETE') {
                $contenu['produits'] = array_values(array_filter(
                    $contenu['produits'] ?? [],
                    static fn (array $produit): bool => ($produit['id'] ?? null) !== $id
                ));
                $this->store->ecrireContenu($contenu);
                $this->store->journaliser('produit-supprime', ['id' => $id]);

                return $this->reponse(['ok' => true]);
            }

            $produitModifie = null;
            foreach ($contenu['produits'] as $index => $produit) {
                if (($produit['id'] ?? null) === $id) {
                    $contenu['produits'][$index] = array_merge($produit, $corps);
                    $produitModifie = $contenu['produits'][$index];
                    break;
                }
            }

            if ($produitModifie === null) {
                return $this->reponse(['erreur' => 'Produit introuvable.'], 404);
            }

            $this->store->ecrireContenu($contenu);
            $this->store->journaliser('produit-modifie', ['id' => $id]);

            return $this->reponse(['ok' => true, 'produit' => $produitModifie]);
        }

        /* ========================= SERVICES / ÉTAPES ======================= */

        if ($chemin === '/api/admin/services' && $methode === 'PUT') {
            $contenu = $this->store->contenu();
            if (isset($corps['services']) && is_array($corps['services'])) {
                $contenu['services'] = $corps['services'];
            }
            $this->store->ecrireContenu($contenu);

            return $this->reponse(['ok' => true, 'services' => $contenu['services']]);
        }

        /* ============================= MESSAGES ============================ */

        if ($chemin === '/api/admin/messages' && $methode === 'GET') {
            return $this->reponse(['messages' => $this->store->messages()]);
        }

        if ($chemin === '/api/admin/candidatures' && $methode === 'GET') {
            return $this->reponse(['candidatures' => $this->store->candidatures(), 'notifications'=>$this->store->notificationsCandidatures(), 'email'=>$this->store->configurationEmail()]);
        }

        if (preg_match('#^/api/admin/candidatures/([^/]+)/(cv|renvoyer)$#', $chemin, $m)) {
            $cand = null;
            foreach ($this->store->candidatures() as $c) if ($c['id'] === $m[1]) { $cand = $c; break; }
            if (!$cand) return $this->reponse(['erreur'=>'Candidature introuvable.'],404);
            if ($m[2] === 'cv' && $methode === 'GET') {
                $cv = Cv::lire($cand['lienCv'] ?? '', $this->store->dossierData());
                if (!$cv) return $this->reponse(['erreur'=>'CV introuvable.'],404);
                return ['code'=>200, 'corps'=>$cv['contenu'], 'binaire'=>true, 'entetes'=>[
                    'Content-Type'=>'application/octet-stream',
                    'Content-Disposition'=>'attachment; filename="' . $cv['nom'] . '"',
                    'Cache-Control'=>'private, no-store', 'X-Content-Type-Options'=>'nosniff', 'Content-Security-Policy'=>"sandbox",
                ]];
            }
            if ($m[2] === 'renvoyer' && $methode === 'POST') {
                $result = $this->store->envoyerCandidatureParEmail($cand);
                return $this->reponse(['ok'=>!empty($result['ok']), 'message'=>!empty($result['ok']) ? 'Notification acceptée par le transport de messagerie.' : 'Notification non envoyée. Vérifiez la configuration e-mail et consultez le dossier dans cet espace.']);
            }
        }

        if (str_starts_with($chemin, '/api/admin/candidatures/')) {
            $id = substr($chemin, strlen('/api/admin/candidatures/'));
            if ($methode === 'PATCH') {
                $cand = $this->store->marquerCandidature($id, ($corps['lu'] ?? true) !== false);
                return $this->reponse(['ok' => true, 'candidature' => $cand]);
            }
            if ($methode === 'DELETE') {
                foreach ($this->store->candidatures() as $cand) if ($cand['id'] === $id) Cv::supprimer($cand['lienCv'] ?? '', $this->store->dossierData());
                $this->store->supprimerCandidature($id);
                return $this->reponse(['ok' => true]);
            }
        }

        if ($chemin === '/api/admin/annonces' && $methode === 'GET') {
            return $this->reponse(['annonces' => $this->store->listerAnnonces(['admin'=>true, 'limit'=>500])]);
        }
        if (str_starts_with($chemin, '/api/admin/annonces/')) {
            $id = trim(substr($chemin, strlen('/api/admin/annonces/')), '/');
            if ($methode === 'PATCH') {
                $this->store->modererAnnonce($id, (string)($corps['statut'] ?? 'publie'));
                return $this->reponse(['ok'=>true]);
            }
            if ($methode === 'DELETE') {
                $this->store->supprimerAnnonce($id);
                return $this->reponse(['ok'=>true]);
            }
        }

        if (str_starts_with($chemin, '/api/admin/messages/')) {
            $id = substr($chemin, strlen('/api/admin/messages/'));

            if ($methode === 'PATCH') {
                $message = $this->store->marquerMessage($id, ($corps['lu'] ?? true) !== false);
                return $this->reponse(['ok' => true, 'message' => $message]);
            }

            if ($methode === 'DELETE') {
                $this->store->supprimerMessage($id);
                return $this->reponse(['ok' => true]);
            }
        }

        /* ============================= UPLOADS ============================= */

        if ($chemin === '/api/admin/upload' && $methode === 'POST') {
            $chaine = (string) ($corps['dataUrl'] ?? '');

            if (!preg_match('#^data:(image/(png|jpeg|jpg|webp|svg\+xml|gif));base64,(.+)$#is', $chaine, $correspondance)) {
                return $this->reponse(['erreur' => 'Image invalide (PNG, JPG, WEBP, SVG ou GIF attendu).'], 400);
            }

            $donnees = base64_decode($correspondance[3], true);
            if ($donnees === false) {
                return $this->reponse(['erreur' => 'Image illisible.'], 400);
            }

            if (strlen($donnees) > 4 * 1024 * 1024) {
                return $this->reponse(['erreur' => "L'image dépasse 4 Mo."], 413);
            }

            $extension = str_replace(['jpeg', 'svg+xml'], ['jpg', 'svg'], strtolower($correspondance[2]));
            $nom = 'img-' . time() . '-' . bin2hex(random_bytes(4)) . '.' . $extension;
            $cible = $this->store->dossierUploads() . '/' . $nom;

            if (@file_put_contents($cible, $donnees) === false) {
                return $this->reponse(['erreur' => "Impossible d'enregistrer l'image (droits du dossier uploads)."], 500);
            }

            $this->store->journaliser('image-televersee', ['nom' => $nom]);

            return $this->reponse(['ok' => true, 'url' => base_url() . '/uploads/' . $nom], 201);
        }

        /* ====================== MOT DE PASSE / EXPORT ====================== */

        if ($chemin === '/api/admin/mot-de-passe' && $methode === 'POST') {
            $resultat = $this->auth->changerMotDePasse(
                $utilisateur,
                (string) ($corps['actuel'] ?? ''),
                (string) ($corps['nouveau'] ?? '')
            );

            return $resultat['ok']
                ? $this->reponse(['ok' => true, 'message' => $resultat['message']])
                : $this->reponse(['erreur' => $resultat['message']], 400);
        }

        if ($chemin === '/api/admin/export' && $methode === 'GET') {
            return $this->reponse(
                [
                    'exporteLe' => date('c'),
                    'contenu' => $this->store->contenu(),
                    'reglages' => $this->store->reglages(),
                    'messages' => $this->store->messages(),
                ],
                200,
                ['Content-Disposition' => 'attachment; filename="linksmartec-export.json"']
            );
        }

        if ($chemin === '/api/admin/reinitialiser' && $methode === 'POST') {
            $defauts = lire_json($this->racine . '/app/defaults.json', ['contenu' => [], 'reglages' => []]);
            $contenu = $this->store->ecrireContenu((array) ($defauts['contenu'] ?? []));
            $this->store->ecrireReglages((array) ($defauts['reglages'] ?? []));
            $this->store->journaliser('contenu-reinitialise', ['utilisateur' => $utilisateur['identifiant'] ?? '']);

            return $this->reponse(['ok' => true, 'contenu' => $contenu]);
        }

        return $this->reponse(['erreur' => 'Route API inconnue.'], 404);
    }

    /* ------------------- portfolio du fondateur (FR/EN) ------------------- */

    /** Nettoie un champ bilingue {fr, en} envoyé par l'espace admin. */
    private function fondateurBilingue($valeur, int $max): array
    {
        if (is_string($valeur)) {
            return ['fr' => nettoyer($valeur, $max), 'en' => ''];
        }
        if (!is_array($valeur)) {
            return ['fr' => '', 'en' => ''];
        }
        return [
            'fr' => nettoyer($valeur['fr'] ?? '', $max),
            'en' => nettoyer($valeur['en'] ?? '', $max),
        ];
    }

    /** Nettoie une liste bilingue {fr: [...], en: [...]} (paragraphes, puces). */
    private function fondateurLignes($valeur, int $maxItems, int $maxLen): array
    {
        $lignes = static function ($liste) use ($maxItems, $maxLen): array {
            if (!is_array($liste)) {
                return [];
            }
            $sortie = [];
            foreach ($liste as $item) {
                $propre = nettoyer(is_scalar($item) ? $item : '', $maxLen);
                if ($propre !== '') {
                    $sortie[] = $propre;
                }
                if (count($sortie) >= $maxItems) {
                    break;
                }
            }
            return $sortie;
        };
        if (is_array($valeur) && array_is_list($valeur)) {
            return ['fr' => $lignes($valeur), 'en' => []];
        }
        $objet = is_array($valeur) ? $valeur : [];
        return ['fr' => $lignes($objet['fr'] ?? []), 'en' => $lignes($objet['en'] ?? [])];
    }


    /** URL publique uniquement : https://… ou chemin du site commençant par « / ». */
    private function fondateurUrl($valeur, int $max = 500): string
    {
        $url = nettoyer(is_scalar($valeur) ? $valeur : '', $max);
        if ($url === '') {
            return '';
        }
        if (str_starts_with($url, '/') && !str_starts_with($url, '//')) {
            return $url;
        }
        return preg_match('#^https?://[^\s]+$#i', $url) === 1 ? $url : '';
    }

    /**
     * Ramène le portfolio envoyé par l'admin à la forme canonique
     * (même contrat que la version Node.js, lib/fondateur.js).
     */
    private function assainirFondateur($brut): array
    {
        $f = is_array($brut) ? $brut : [];
        $liste = static fn ($valeur): array => is_array($valeur) ? array_slice(array_values($valeur), 0, 12) : [];
        $email = strtolower(nettoyer($f['email'] ?? '', 160));

        $chiffres = [];
        foreach (array_slice($liste($f['chiffres'] ?? []), 0, 8) as $c) {
            $c = is_array($c) ? $c : [];
            $item = [
                'valeur' => nettoyer($c['valeur'] ?? '', 24),
                'libelle' => $this->fondateurBilingue($c['libelle'] ?? null, 140),
            ];
            if ($item['valeur'] !== '' || $item['libelle']['fr'] !== '' || $item['libelle']['en'] !== '') {
                $chiffres[] = $item;
            }
        }

        $expertises = [];
        foreach (array_slice($liste($f['expertises'] ?? []), 0, 8) as $e) {
            $e = is_array($e) ? $e : [];
            $item = [
                'icone' => nettoyer($e['icone'] ?? '', 8) ?: '★',
                'titre' => $this->fondateurBilingue($e['titre'] ?? null, 120),
                'texte' => $this->fondateurBilingue($e['texte'] ?? null, 700),
                'competences' => $this->fondateurLignes($e['competences'] ?? null, 12, 90),
            ];
            if ($item['titre']['fr'] !== '' || $item['titre']['en'] !== '') {
                $expertises[] = $item;
            }
        }

        $experiences = [];
        foreach ($liste($f['experiences'] ?? []) as $e) {
            $e = is_array($e) ? $e : [];
            $item = [
                'periode' => $this->fondateurBilingue($e['periode'] ?? null, 60),
                'poste' => $this->fondateurBilingue($e['poste'] ?? null, 180),
                'entreprise' => nettoyer($e['entreprise'] ?? '', 180),
                'lieu' => $this->fondateurBilingue($e['lieu'] ?? null, 180),
                'points' => $this->fondateurLignes($e['points'] ?? null, 8, 700),
            ];
            if ($item['poste']['fr'] !== '' || $item['poste']['en'] !== '' || $item['entreprise'] !== '') {
                $experiences[] = $item;
            }
        }

        $projets = [];
        foreach ($liste($f['projets'] ?? []) as $p) {
            $p = is_array($p) ? $p : [];
            $item = [
                'nom' => nettoyer($p['nom'] ?? '', 120),
                'lien' => $this->fondateurUrl($p['lien'] ?? '', 400),
                'description' => $this->fondateurBilingue($p['description'] ?? null, 500),
            ];
            if ($item['nom'] !== '') {
                $projets[] = $item;
            }
        }

        $map = function (array $items, callable $fabrique, callable $garder): array {
            $sortie = [];
            foreach ($items as $item) {
                $item = is_array($item) ? $item : [];
                $propre = $fabrique($item);
                if ($garder($propre)) {
                    $sortie[] = $propre;
                }
            }
            return $sortie;
        };

        return [
            'actif' => ($f['actif'] ?? true) !== false,
            'nom' => nettoyer($f['nom'] ?? '', 120),
            'role' => $this->fondateurBilingue($f['role'] ?? null, 220),
            'accroche' => $this->fondateurBilingue($f['accroche'] ?? null, 180),
            'photo' => $this->fondateurUrl($f['photo'] ?? ''),
            'localisation' => nettoyer($f['localisation'] ?? '', 160),
            'email' => email_valide($email) ? $email : '',
            'telephone' => nettoyer($f['telephone'] ?? '', 40),
            'whatsapp' => $this->fondateurUrl($f['whatsapp'] ?? '', 300),
            'linkedin' => $this->fondateurUrl($f['linkedin'] ?? '', 400),
            'github' => $this->fondateurUrl($f['github'] ?? '', 400),
            'cvLien' => $this->fondateurUrl($f['cvLien'] ?? ''),
            'bio' => $this->fondateurLignes($f['bio'] ?? null, 6, 1500),
            'citation' => $this->fondateurBilingue($f['citation'] ?? null, 600),
            'chiffres' => $chiffres,
            'expertises' => $expertises,
            'experiences' => $experiences,
            'projets' => $projets,
            'formations' => $map($liste($f['formations'] ?? []), fn (array $x): array => [
                'periode' => $this->fondateurBilingue($x['periode'] ?? null, 60),
                'titre' => $this->fondateurBilingue($x['titre'] ?? null, 260),
                'etablissement' => nettoyer($x['etablissement'] ?? '', 180),
            ], static fn (array $x): bool => $x['titre']['fr'] !== '' || $x['titre']['en'] !== ''),
            'certifications' => $map($liste($f['certifications'] ?? []), fn (array $x): array => [
                'titre' => $this->fondateurBilingue($x['titre'] ?? null, 260),
                'organisation' => nettoyer($x['organisation'] ?? '', 140),
            ], static fn (array $x): bool => $x['titre']['fr'] !== '' || $x['titre']['en'] !== ''),
            'langues' => $map($liste($f['langues'] ?? []), fn (array $x): array => [
                'langue' => $this->fondateurBilingue($x['langue'] ?? null, 80),
                'niveau' => $this->fondateurBilingue($x['niveau'] ?? null, 100),
            ], static fn (array $x): bool => $x['langue']['fr'] !== '' || $x['langue']['en'] !== ''),
            'references' => $map($liste($f['references'] ?? []), fn (array $x): array => [
                'nom' => nettoyer($x['nom'] ?? '', 120),
                'poste' => $this->fondateurBilingue($x['poste'] ?? null, 180),
                'organisation' => nettoyer($x['organisation'] ?? '', 180),
            ], static fn (array $x): bool => $x['nom'] !== ''),
        ];
    }

    /**
     * @param mixed $corps
     * @param array<string,string> $entetes
     * @return array{code:int, corps:mixed, entetes:array<string,string>}
     */
    private function reponse($corps, int $code = 200, array $entetes = []): array
    {
        return ['code' => $code, 'corps' => $corps, 'entetes' => $entetes];
    }
}
