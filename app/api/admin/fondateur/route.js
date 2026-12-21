import { json, corpsRequete, exigerSession } from '../../../../lib/http';
import { assainirFondateur } from '../../../../lib/fondateur';
import { lireContenu, ecrireContenu, journaliser } from '../../../../lib/store';

export const dynamic = 'force-dynamic';

/**
 * Enregistre le portfolio du fondateur (page /fondateur, FR/EN).
 * Le reste du contenu du site est préservé.
 */
export async function PUT(requete) {
  const { utilisateur, refus } = await exigerSession(requete);
  if (refus) return refus;

  const corps = await corpsRequete(requete);
  const brut = corps.fondateur;
  if (!brut || typeof brut !== 'object' || Array.isArray(brut)) {
    return json({ erreur: 'Données du fondateur invalides.' }, { code: 400 });
  }

  const fondateur = assainirFondateur(brut);
  if (!fondateur.nom) {
    return json({ erreur: 'Le nom du fondateur est requis.' }, { code: 400 });
  }

  const contenu = await lireContenu();
  contenu.fondateur = fondateur;
  await ecrireContenu(contenu);
  await journaliser('fondateur-maj', { par: utilisateur.identifiant });

  return json({ ok: true, fondateur });
}
