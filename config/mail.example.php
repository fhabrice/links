<?php
// Copier vers config/mail.php sur l'hébergement uniquement. Ne jamais committer les secrets.
return [
    'to' => 'recrutement@votre-domaine.example', // Destinataire privé des candidatures
    'host' => 'smtp.votre-hebergeur.example',
    'port' => 587, // 587 STARTTLS ou 465 TLS implicite
    'user' => 'compte@votre-domaine.example',
    'pass' => '', // Mot de passe SMTP / mot de passe d'application du fournisseur
    'from' => 'compte@votre-domaine.example', // Adresse autorisée par le fournisseur
];
