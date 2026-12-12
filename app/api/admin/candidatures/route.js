import { json, exigerSession } from '../../../../lib/http';
import { listerCandidatures, notificationsCandidatures, configurationEmail } from '../../../../lib/store';
export const dynamic = 'force-dynamic';
export async function GET(requete) {
  const {refus}=await exigerSession(requete);if(refus)return refus;
  try {
    return json({candidatures:await listerCandidatures(),notifications:await notificationsCandidatures(),email:configurationEmail()}, {entetes:{'Cache-Control':'private, no-store'}});
  } catch {return json({erreur:'Impossible de charger les candidatures. Vérifiez le stockage.'},{code:503});}
}
