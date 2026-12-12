import { json, exigerSession } from '../../../../../../lib/http';
import { listerCandidatures } from '../../../../../../lib/store';
import { lireCv } from '../../../../../../lib/cv';
export const dynamic='force-dynamic';
export async function GET(requete, contexte) {
  const {refus}=await exigerSession(requete);if(refus)return refus;
  const {id}=await contexte.params;
  const cand=(await listerCandidatures()).find(c=>c.id===id);
  if(!cand)return json({erreur:'Candidature introuvable.'},{code:404});
  try {
    const cv=await lireCv(cand.lienCv || cand.lien_cv);
    return new Response(new Uint8Array(cv.contenu),{headers:{
      'Content-Type':'application/octet-stream', 'Content-Disposition':`attachment; filename="${cv.nom}"`,
      'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':'sandbox'
    }});
  } catch(e){return json({erreur:'CV indisponible.'},{code:e.status || 503});}
}
