import { json, exigerSession, corpsRequete } from '../../../../../lib/http';
import { listerCandidatures, marquerCandidature, supprimerCandidature } from '../../../../../lib/store';
import { supprimerCv } from '../../../../../lib/cv';
export const dynamic='force-dynamic';
export async function PATCH(requete, contexte) {
  const {refus}=await exigerSession(requete);if(refus)return refus;
  const {id}=await contexte.params;
  const corps=await corpsRequete(requete);
  const candidature=await marquerCandidature(id,corps.lu);
  return candidature ? json({ok:true,candidature}) : json({erreur:'Candidature introuvable.'},{code:404});
}
export async function DELETE(requete, contexte) {
  const {refus}=await exigerSession(requete);if(refus)return refus;
  const {id}=await contexte.params;
  const cand=(await listerCandidatures()).find(c=>c.id===id);
  if(!cand)return json({erreur:'Candidature introuvable.'},{code:404});
  // Ne pas supprimer le dossier si le nettoyage du CV privé échoue.
  await supprimerCv(cand.lienCv || cand.lien_cv);
  await supprimerCandidature(id);
  return json({ok:true});
}
