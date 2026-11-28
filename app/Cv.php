<?php
declare(strict_types=1);
final class Cv
{
    public static function autoriserEnvoi(string $data): bool
    {
        $file = fopen($data . '/candidatures-limites.json','c+');
        if (!$file || !flock($file,LOCK_EX)) throw new RuntimeException('Envoi temporairement indisponible.');
        try {
            $limites = json_decode((string)stream_get_contents($file),true) ?: [];
            $maintenant = time();
            foreach ($limites as $key=>$dates) {
                $limites[$key] = array_values(array_filter($dates,static fn($t)=>$t>$maintenant-600));
                if (!$limites[$key]) unset($limites[$key]);
            }
            $key = hash('sha256',$_SERVER['REMOTE_ADDR'] ?? 'local');
            if (count($limites[$key] ?? [])>=5) return false;
            $limites[$key][] = $maintenant;
            // Borner le compteur ; ce mécanisme complète les limites du reverse proxy.
            $limites = array_slice($limites,-2000,null,true);
            rewind($file); ftruncate($file,0); fwrite($file,json_encode($limites));
            return true;
        } finally {flock($file,LOCK_UN);fclose($file);}
    }
    public static function reference(string $ref): ?array
    {
        return preg_match('/^cv:local:([a-f0-9]{32}):([A-Za-z0-9._ -]{1,100}\.pdf)$/D', $ref, $m) ? ['id'=>$m[1], 'nom'=>$m[2]] : null;
    }
    public static function enregistrer($cv, string $data): string
    {
        if (!is_array($cv) || !is_string($cv['nom'] ?? null) || !preg_match('/\.pdf$/i', $cv['nom']) || !is_string($cv['base64'] ?? null)) throw new InvalidArgumentException('Le CV doit être un PDF de 2 Mo maximum.');
        if (strlen($cv['base64']) > 2796204) throw new LengthException('Le CV dépasse 2 Mo.');
        $contenu = base64_decode($cv['base64'], true);
        if ($contenu === false || $contenu === '' || strlen($contenu) > 2097152 || substr($contenu,0,5) !== '%PDF-') throw new InvalidArgumentException('Le CV doit être un PDF valide de 2 Mo maximum.');
        $nom = preg_replace('/[^A-Za-z0-9._ -]/', '_', basename(str_replace('\\','/', $cv['nom'])));
        $nom = (preg_replace('/\.pdf$/i','',substr((string)$nom,0,96)) ?: 'cv') . '.pdf';
        $dir = $data . '/cv';
        if (!is_dir($dir) && !mkdir($dir,0700,true) && !is_dir($dir)) throw new RuntimeException('Stockage privé des CV indisponible.');
        $id = bin2hex(random_bytes(16));
        $file = $dir . '/' . $id . '.pdf';
        if (file_put_contents($file,$contenu,LOCK_EX) === false) throw new RuntimeException('Impossible de sauvegarder le CV.');
        @chmod($file,0600);
        return 'cv:local:' . $id . ':' . $nom;
    }
    public static function lire(string $ref, string $data): ?array
    {
        $r = self::reference($ref);
        if (!$r) return null;
        $file = $data . '/cv/' . $r['id'] . '.pdf';
        if (!is_file($file)) return null;
        return ['nom'=>$r['nom'], 'contenu'=>(string)file_get_contents($file)];
    }
    public static function supprimer(string $ref, string $data): void
    {
        $r = self::reference($ref);
        if (!$r) return;
        $file = $data . '/cv/' . $r['id'] . '.pdf';
        if (is_file($file) && !unlink($file)) throw new RuntimeException('Suppression du CV impossible.');
    }
}
