import { json, corpsRequete, exigerSession } from '../../../../lib/http';
import { lireContenu, ecrireContenu, journaliser } from '../../../../lib/store';

export const dynamic = 'force-dynamic';

function texte(valeur, max) {
  return String(valeur ?? '').trim().slice(0, max);
}

/**
 * Enregistre la section « Nos logiciels » (vitrine de vente).
 * Le reste du contenu du site est préservé, y compris les modules techniques détaillés.
 */
export async function PUT(requete) {
  const { utilisateur, refus } = await exigerSession(requete);
  if (refus) return refus;

  const corps = await corpsRequete(requete);
  const brut = corps.logiciels;
  if (!brut || typeof brut !== 'object' || Array.isArray(brut)) {
    return json({ erreur: 'Données de logiciels invalides.' }, { code: 400 });
  }

  const itemsBruts = Array.isArray(brut.items) ? brut.items : [];
  const items = itemsBruts.map((l, i) => ({
    id: texte(l.id, 60) || `log-${Date.now()}-${i}`,
    nom: texte(l.nom, 120),
    surnom: texte(l.surnom, 80),
    icone: texte(l.icone, 8) || '💾',
    plateforme: texte(l.plateforme, 120),
    typePlateforme: ['desktop', 'web-mobile', 'web'].includes(l.typePlateforme)
      ? l.typePlateforme
      : 'web',
    categorie: texte(l.categorie, 100),
    badge: texte(l.badge, 60),
    vedette: Boolean(l.vedette),
    pitch: texte(l.pitch, 200),
    explication: texte(l.explication, 3500),
    publicCible: texte(l.publicCible, 400),
    modulesDetailles: (Array.isArray(l.modulesDetailles) ? l.modulesDetailles : [])
      .map((m) => ({
        titre: texte(m?.titre, 120),
        description: texte(m?.description, 450)
      }))
      .filter((m) => m.titre),
    specifications: (Array.isArray(l.specifications) ? l.specifications : [])
      .map((s) => ({
        label: texte(s?.label, 80),
        valeur: texte(s?.valeur, 160)
      }))
      .filter((s) => s.label && s.valeur),
    fonctionnalites: (Array.isArray(l.fonctionnalites) ? l.fonctionnalites : [])
      .map((f) => texte(f, 200))
      .filter(Boolean)
      .slice(0, 12),
    prix: l.prix == null || String(l.prix).trim() === '' ? null : Number(l.prix),
    devise: l.devise === 'CDF' ? 'CDF' : 'USD',
    typePrix: texte(l.typePrix, 80),
    actif: l.actif !== false
  }));

  if (items.some((l) => l.prix !== null && (!Number.isFinite(l.prix) || l.prix < 0))) {
    return json(
      { erreur: 'Le prix doit être positif ou nul, ou laissé vide pour un devis.' },
      { code: 400 }
    );
  }

  if (items.some((l) => !l.nom)) {
    return json(
      { erreur: 'Chaque logiciel doit avoir un nom.' },
      { code: 400 }
    );
  }

  const logiciels = {
    titre: texte(brut.titre, 200) || 'Nos solutions logicielles',
    sousTitre: texte(brut.sousTitre, 600),
    texteBouton: texte(brut.texteBouton, 80) || 'Demander une démo',
    items
  };

  const contenu = await lireContenu();
  contenu.logiciels = logiciels;
  await ecrireContenu(contenu);
  await journaliser('logiciels-maj', {
    par: utilisateur.identifiant,
    nb: items.length
  });

  return json({ ok: true, logiciels });
}
