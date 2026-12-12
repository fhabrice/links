import { enregistrerCv, supprimerCv } from '../../../lib/cv';
import { tropDeTentatives, noterEchec } from '../../../lib/rate-limit';
import { json, nettoyer, emailValide } from '../../../lib/http';
import { ajouterCandidature, journaliser, lireContenu, envoyerCandidatureParEmail, transfererVersGoogleForm } from '../../../lib/store';

export const dynamic = 'force-dynamic';

export async function POST(requete) {
  const cle = `candidature:${requete.headers.get('x-forwarded-for')?.split(',')[0] || 'local'}`;
  if (tropDeTentatives(cle)) return json({erreur:'Trop d’envois. Réessayez dans quelques minutes.'},{code:429});
  if (Number(requete.headers.get('content-length') || 0) > 3000000) return json({erreur:'Dossier trop volumineux (CV PDF : 2 Mo maximum).'}, {code:413});
  let corps;
  try {
    const morceaux=[]; let taille=0;
    if (requete.body) for await (const chunk of requete.body) {
      taille+=chunk.length;
      if (taille>3000000) return json({erreur:'Dossier trop volumineux.'},{code:413});
      morceaux.push(chunk);
    }
    corps=JSON.parse(Buffer.concat(morceaux).toString('utf8'));
    if (!corps || typeof corps !== 'object' || Array.isArray(corps)) throw new Error();
  } catch { return json({erreur:'Dossier illisible. Réessayez.'},{code:400}); }
  const candidature = {
    civilite: nettoyer(corps.civilite, 20),
    nom: nettoyer(corps.nom, 120),
    prenom: nettoyer(corps.prenom, 120),
    email: nettoyer(corps.email, 160),
    telephone: nettoyer(corps.telephone, 40),
    ville: nettoyer(corps.ville, 120),
    dateNaissance: nettoyer(corps.dateNaissance, 20),
    domaine: nettoyer(corps.domaine, 140),
    typeCollaboration: nettoyer(corps.typeCollaboration, 80),
    experience: nettoyer(corps.experience, 80),
    disponibilite: nettoyer(corps.disponibilite, 80),
    message: nettoyer(corps.message || corps.motivation, 5000),
    lienCv: /^https?:\/\//i.test(String(corps.lienCv || '')) ? nettoyer(corps.lienCv, 500) : '',
    consentement: Boolean(corps.consentement)
  };

  if (!candidature.nom || !candidature.prenom || !emailValide(candidature.email) || candidature.message.length < 10) {
    return json({ erreur: 'Merci de renseigner nom, prénom, un e-mail valide et votre motivation (10 caractères min).' }, { code: 400 });
  }
  if (!candidature.consentement) {
    return json({ erreur: 'Veuillez accepter la politique de confidentialité.' }, { code: 400 });
  }

  noterEchec(cle);
  let reference = '';
  try { if (corps.cv) reference = candidature.lienCv = await enregistrerCv(corps.cv); }
  catch (e) { return json({erreur: e.status ? e.message : 'Impossible de sauvegarder le CV. Réessayez.'},{code:e.status || 503}); }
  let enregistre;
  try { enregistre = await ajouterCandidature(candidature); }
  catch {
    if (reference) await supprimerCv(reference).catch(()=>{});
    return json({erreur:'Le dossier n’a pas pu être enregistré. Réessayez plus tard.'},{code:503});
  }
  try { await journaliser('candidature-recue', { id: enregistre.id, email: candidature.email, domaine: candidature.domaine }); } catch {}

  // Envoi au destinataire privé configuré côté serveur (non bloquant)
  let emailResult = { ok: false, raison: 'non-tente' };
  let transfert = { ok: false, raison: 'non-tente' };
  try {
    const contenu = await lireContenu();
    emailResult = await envoyerCandidatureParEmail(enregistre, contenu);
    transfert = await transfererVersGoogleForm(enregistre, contenu);
  } catch {}

  return json({ ok: true, id: enregistre.id, message: 'Votre candidature a bien été enregistrée. Notre équipe examinera votre dossier.', email: { ok: Boolean(emailResult.ok) }, googleForm: { ok: Boolean(transfert.ok) } }, { code: 201 });
}

export async function GET() {
  return json({ info: 'Utilisez POST pour envoyer une candidature.' }, { code: 405 });
}
