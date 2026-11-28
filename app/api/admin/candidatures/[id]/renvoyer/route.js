import { json, exigerSession } from '../../../../../../lib/http';
import { listerCandidatures, lireContenu, envoyerCandidatureParEmail } from '../../../../../../lib/store';
export const dynamic='force-dynamic';
export async function POST(requete, contexte) {
  const {refus}=await exigerSession(requete);if(refus)return refus;
  const {id}=await contexte.params;
  const cand=(await listerCandidatures()).find(c=>c.id===id);
  if(!cand)return json({erreur:'Candidature introuvable.'},{code:404});
  const result=await envoyerCandidatureParEmail(cand,await lireContenu());
  return json({ok:result.ok,message:result.ok ? 'Notification acceptée par le serveur SMTP.' : 'Notification non envoyée. Vérifiez la configuration SMTP. Le dossier reste consultable ici.'});
}
