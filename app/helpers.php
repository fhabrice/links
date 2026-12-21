<?php
/**
 * LK-TECH (Linksmartec) — fonctions utilitaires.
 *
 * @package LK-TECH
 */

declare(strict_types=1);

/** Échappe une valeur destinée au HTML (texte ou attribut entre guillemets). */
function e($valeur): string
{
    return htmlspecialchars((string) ($valeur ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** Adresse de base de l'application : '' à la racine, '/dossier' dans un sous-dossier. */
function base_url(): string
{
    static $base = null;
    if ($base !== null) {
        return $base;
    }

    $script = str_replace('\\', '/', (string) ($_SERVER['SCRIPT_NAME'] ?? ''));
    $script = (string) preg_replace('#/(?:api/index|admin/(?:index|connexion))\.php$#', '', $script);
    $script = (string) preg_replace('#/(index|a-propos|opportunites|travailler-avec-nous|inscription|connexion|mon-espace|verifier-email|fondateur)\.php$#', '', $script);

    $base = rtrim($script, '/');
    return $base;
}

/** Génère l'URL d'un fichier statique avec version automatique (anti-cache navigateur/CDN). */
function asset_url(string $chemin): string
{
    $rel = '/' . ltrim($chemin, '/');
    $fichier = dirname(__DIR__) . $rel;
    $ver = is_file($fichier) ? (string) filemtime($fichier) : '20261212-4';
    return base_url() . $rel . '?v=' . $ver;
}

/** Envoie une réponse JSON puis s'arrête. */
function repondre_json($donnees, int $code = 200, array $entetes = []): void
{
    if (!headers_sent()) {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        header('X-Content-Type-Options: nosniff');
        foreach ($entetes as $nom => $valeur) {
            header($nom . ': ' . $valeur);
        }
    }

    echo json_encode($donnees, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}

/** Lit un fichier JSON ; renvoie $defaut en cas d'absence ou de contenu invalide. */
function lire_json(string $chemin, $defaut = null)
{
    if (!is_file($chemin)) {
        return $defaut;
    }

    $brut = file_get_contents($chemin);
    if ($brut === false || $brut === '') {
        return $defaut;
    }

    $donnees = json_decode($brut, true);
    return is_array($donnees) ? $donnees : $defaut;
}

/** Écrit un fichier JSON de façon atomique (écriture temporaire puis renommage). */
function ecrire_json(string $chemin, $valeur): bool
{
    $dossier = dirname($chemin);
    if (!is_dir($dossier) && !mkdir($dossier, 0775, true) && !is_dir($dossier)) {
        return false;
    }

    $temporaire = $chemin . '.tmp';
    $contenu = json_encode($valeur, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    if ($contenu === false || file_put_contents($temporaire, $contenu) === false) {
        return false;
    }

    return rename($temporaire, $chemin);
}

/**
 * Fusionne les valeurs par défaut avec un contenu enregistré.
 * Permet d'ajouter de nouveaux réglages dans une mise à jour sans rien casser.
 */
function fusionner($defaut, $valeur)
{
    if (is_array($defaut) && array_is_list($defaut)) {
        return is_array($valeur) && array_is_list($valeur) ? $valeur : $defaut;
    }

    if (is_array($defaut)) {
        if (!is_array($valeur)) {
            return $defaut;
        }

        $sortie = [];
        foreach (array_unique(array_merge(array_keys($defaut), array_keys($valeur))) as $cle) {
            $sortie[$cle] = array_key_exists($cle, $defaut)
                ? fusionner($defaut[$cle], $valeur[$cle] ?? null)
                : $valeur[$cle];
        }
        return $sortie;
    }

    return $valeur === null ? $defaut : $valeur;
}

/** Génère un identifiant unique. */
function identifiant(string $prefixe = 'id'): string
{
    return $prefixe . '-' . bin2hex(random_bytes(6));
}

/** Nettoie un texte saisi par un visiteur (longueur + caractères de contrôle). */
function nettoyer($texte, int $longueurMax = 400): string
{
    $texte = (string) $texte;
    $texte = (string) preg_replace('/[\x00-\x1F\x7F]/u', ' ', $texte);
    $texte = trim($texte);

    return mb_substr($texte, 0, $longueurMax);
}

/** Vérifie la forme d'une adresse e-mail. */
function email_valide(string $email): bool
{
    return (bool) preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/', $email);
}

/** Lecture du corps de la requête (JSON ou formulaire). */
function lire_corps(): array
{
    static $corps = null;
    if ($corps !== null) {
        return $corps;
    }

    $brut = file_get_contents('php://input');
    if ($brut === false || $brut === '') {
        $corps = $_POST ?: [];
        return $corps;
    }

    $donnees = json_decode($brut, true);
    if (is_array($donnees)) {
        $corps = $donnees;
        return $corps;
    }

    parse_str($brut, $formulaire);
    $corps = $formulaire ?: [];
    return $corps;
}

/** Ne jamais transmettre les destinataires privés de recrutement au navigateur. */
function contenu_public(array $contenu): array
{
    $textes = lire_json(dirname(__DIR__) . '/lib/recrutement-public.json', []);
    $defauts = lire_json(__DIR__ . '/defaults.json', []);
    $tw = $contenu['travaillerAvecNous'] ?? [];
    $privees = array_values(array_filter(array_map('trim', [
        (string) ($defauts['contenu']['travaillerAvecNous']['emailDestination'] ?? ''),
        (string) ($tw['emailDestination'] ?? ''),
        (string) ($tw['googleForm']['gmailDestination'] ?? ''),
    ])));
    $contientAdresse = static function ($texte) use ($privees): bool {
        if (!is_string($texte)) return false;
        foreach ($privees as $adresse) {
            if (stripos($texte, $adresse) !== false) return true;
        }
        return false;
    };
    if ($contientAdresse($tw['texte'] ?? null)) $tw['texte'] = $textes['texte'];
    if ($contientAdresse($tw['formulaire']['sousTitre'] ?? null)) {
        $tw['formulaire']['sousTitre'] = $textes['sousTitre'];
    }
    unset($tw['emailDestination']);
    if (isset($tw['googleForm'])) $tw['googleForm'] = ['actionUrl' => $tw['googleForm']['actionUrl'] ?? ''];
    if (isset($contenu['travaillerAvecNous'])) $contenu['travaillerAvecNous'] = $tw;
    $contenuBrutFondateur = $contenu['fondateur'] ?? null;
    array_walk_recursive($contenu, static function (&$valeur) use ($privees): void {
        if (is_string($valeur)) $valeur = str_ireplace($privees, 'notre équipe de recrutement', $valeur);
    });
    // La section « fondateur » est publiée volontairement dans l'espace
    // admin (portfolio partageable) : ses coordonnées choisies par
    // l'administrateur ne doivent pas être masquées comme les textes
    // de recrutement ci-dessus.
    if (isset($contenuBrutFondateur)) {
        $contenu['fondateur'] = $contenuBrutFondateur;
    }
    return $contenu;
}
