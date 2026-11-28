<?php
/**
 * LK-TECH — point d'entrée de l'API JSON.
 *
 * Toutes les requêtes /api/... arrivent ici (voir .htaccess à la racine).
 *
 * @package LK-TECH
 */

declare(strict_types=1);

require_once __DIR__ . '/../app/bootstrap.php';

$methode = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));

// Reconstitution du chemin demandé, en tenant compte d'une installation
// éventuelle dans un sous-dossier (ex. /linksmartec/api/site).
$uri = (string) parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH);
$dossierApi = rtrim(str_replace('\\', '/', dirname((string) ($_SERVER['SCRIPT_NAME'] ?? '/api/index.php'))), '/');
$suffixe = $dossierApi !== '' && str_starts_with($uri, $dossierApi) ? substr($uri, strlen($dossierApi)) : $uri;
$chemin = '/api' . $suffixe;

try {
    $api = new Api(lk_store(), lk_auth(), LK_RACINE);
    if ($methode === 'POST' && in_array($chemin,['/api/candidature','/api/travailler-avec-nous'],true)) {
        if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 3000000) repondre_json(['erreur'=>'Dossier trop volumineux (CV PDF : 2 Mo maximum).'],413);
        $brut = (string)file_get_contents('php://input',false,null,0,3000001);
        if (strlen($brut)>3000000) repondre_json(['erreur'=>'Dossier trop volumineux.'],413);
        $corps = json_decode($brut,true);
        if (!is_array($corps)) repondre_json(['erreur'=>'Dossier illisible. Réessayez.'],400);
    } else $corps = lire_corps();
    $reponse = $api->traiter($methode, $chemin, $corps);

    if (!empty($reponse['binaire'])) {
        http_response_code($reponse['code']);
        foreach ($reponse['entetes'] as $nom=>$valeur) header($nom . ': ' . $valeur);
        echo $reponse['corps'];
    } else repondre_json($reponse['corps'], $reponse['code'], $reponse['entetes']);
} catch (Throwable $erreur) {
    error_log('[LK-TECH] ' . $erreur->getMessage() . ' @ ' . $erreur->getFile() . ':' . $erreur->getLine());
    repondre_json(['erreur' => 'Erreur interne du serveur.'], 500);
}
