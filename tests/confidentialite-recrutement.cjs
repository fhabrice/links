const assert = require('node:assert/strict');
const { contenuPublic } = require('../lib/contenu-public');
const defauts = require('../app/defaults.json');
const secours = require('../assets/data/site.json');
const textes = require('../lib/recrutement-public.json');
const original = structuredClone(defauts.contenu);
const destinataire = original.travaillerAvecNous.emailDestination;
const ancienne = structuredClone(original);
ancienne.travaillerAvecNous.texte = `Nous recrutons régulièrement : contactez ${destinataire}`;
ancienne.travaillerAvecNous.formulaire.sousTitre = `Dossier transmis à ${destinataire.toUpperCase()}`;
ancienne.travaillerAvecNous.googleForm.actionUrl = 'https://docs.google.com/forms/d/e/exemple/formResponse';
ancienne.pied.description = `Écrire à ${destinataire.toUpperCase()}`;
const avant = JSON.stringify(ancienne);
const public = contenuPublic(ancienne);
// Hors section « fondateur » : son e-mail est publié volontairement
// dans l'espace admin (portfolio partageable) et n'est donc pas masqué,
// alors que la destination de recrutement reste toujours confidentielle.
const publicHorsFondateur = { ...public }; delete publicHorsFondateur.fondateur;
assert.ok(!JSON.stringify(publicHorsFondateur).toLowerCase().includes(destinataire.toLowerCase()));
assert.equal(public.fondateur.email, ancienne.fondateur.email, 'e-mail public du fondateur conservé');
assert.equal(public.travaillerAvecNous.texte, textes.texte);
assert.equal(public.travaillerAvecNous.formulaire.sousTitre, textes.sousTitre);
assert.deepEqual(public.travaillerAvecNous.googleForm, {actionUrl: ancienne.travaillerAvecNous.googleForm.actionUrl});
assert.equal(public.travaillerAvecNous.emailDestination, undefined);
assert.equal(JSON.stringify(ancienne), avant, 'aucune mutation des réglages privés');
assert.equal(original.travaillerAvecNous.emailDestination, destinataire, 'réception conservée');
assert.equal(public.identite.email, original.identite.email, 'contact professionnel public conservé');
const personnalise = structuredClone(original);
personnalise.travaillerAvecNous.emailDestination = 'rh-prive@example.invalid';
personnalise.travaillerAvecNous.texte = 'Envoyez vos informations à rh-prive@example.invalid';
assert.ok(!JSON.stringify(contenuPublic(personnalise)).includes('rh-prive@example.invalid'));
assert.equal(contenuPublic(original).travaillerAvecNous.texte, original.travaillerAvecNous.texte);
assert.ok(!JSON.stringify(secours.contenu.travaillerAvecNous).includes(destinataire), 'secours : destination de recrutement absente');
assert.equal(secours.contenu.fondateur.email, destinataire, 'secours : e-mail public du fondateur présent volontairement');
assert.equal(secours.contenu.travaillerAvecNous.emailDestination, undefined);
assert.equal(secours.contenu.travaillerAvecNous.googleForm.gmailDestination, undefined);
console.log('OK : textes, anciens contenus, API publique et secours sans adresse privée ; configuration serveur inchangée.');
