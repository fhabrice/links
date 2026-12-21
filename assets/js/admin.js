/* =====================================================================
   LK-TECH (Linksmartech) — interface d'administration
   Tout passe par l'API interne : l'admin n'a jamais à saisir de
   coordonnées de base de données.
   ===================================================================== */
(function () {
  'use strict';

  // Chemin de base de l'application : '' à la racine, '/sous-dossier' sinon.
  // Défini par les pages PHP ; vide avec la version Node.js.
  const BASE = (typeof window !== 'undefined' && window.LK_BASE) || '';

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const etat = { contenu: null, reglages: {}, messages: [], stats: {} };

  /* ------------------------------- outils -------------------------------- */

  async function api(chemin, options = {}) {
    const reponse = await fetch(BASE + chemin, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    const resultat = await reponse.json().catch(() => ({}));
    if (reponse.status === 401) window.location.replace(BASE + '/admin/connexion.php');
    if (!reponse.ok) throw new Error(resultat.erreur || `Erreur ${reponse.status}`);
    return resultat;
  }

  function toast(message) {
    const el = $('#toast');
    el.textContent = message;
    el.classList.add('visible');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('visible'), 2500);
  }

  function echapper(texte) {
    return String(texte ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /** Complète un chemin d'image avec le chemin de base (idempotent). */
  function cheminImage(adresse) {
    const valeur = String(adresse || '');
    if (!valeur.startsWith('/')) return valeur;
    if (BASE && (valeur === BASE || valeur.startsWith(BASE + '/'))) return valeur;
    return BASE + valeur;
  }

  function fichierEnDataUrl(fichier) {
    return new Promise((resolve, reject) => {
      const lecteur = new FileReader();
      lecteur.onload = () => resolve(lecteur.result);
      lecteur.onerror = () => reject(new Error('Lecture du fichier impossible.'));
      lecteur.readAsDataURL(fichier);
    });
  }

  async function televerser(fichier) {
    const dataUrl = await fichierEnDataUrl(fichier);
    const resultat = await api('/api/admin/upload', { method: 'POST', body: { dataUrl } });
    return resultat.url;
  }

  /* ------------------------------ session -------------------------------- */

  async function initialiserAdmin() {
    const erreur = $('#admin-chargement-erreur');
    erreur.hidden = true;
    try { await chargerEtat(); }
    catch (e) {
      $('#admin-chargement-message').textContent = 'Impossible de charger l’administration. ' + e.message;
      erreur.hidden = false;
    }
  }

  async function chargerEtat() {
    const donnees = await api('/api/admin/state');
    etat.contenu = donnees.contenu;
    etat.reglages = donnees.reglages;
    etat.messages = donnees.messages || [];
    etat.stats = donnees.stats || {};

    $('#badge-pilote').textContent =
      donnees.pilote === 'mysql' ? 'Stockage : base de données détectée' : 'Stockage : local automatique';

    $('#stat-messages').textContent = etat.stats.messages ?? 0;
    $('#stat-non-lus').textContent = etat.stats.messagesNonLus ?? 0;
    $('#stat-produits').textContent = etat.stats.produits ?? (etat.contenu.produits || []).length;
    $('#stat-services').textContent = etat.stats.services ?? (etat.contenu.services || []).length;

    const puce = $('#puce-messages');
    puce.textContent = etat.stats.messagesNonLus ?? 0;
    puce.hidden = !etat.stats.messagesNonLus;

    $('#info-stockage').textContent =
      donnees.pilote === 'mysql'
        ? "Base de données MySQL détectée automatiquement dans l'environnement : votre contenu y est stocké. Vous n'avez rien à saisir."
        : "Stockage local automatique activé : aucune installation, aucune coordonnée MySQL demandée. Tout fonctionne déjà.";

    remplirIdentite();
    remplirHero();
    remplirSpecialites();
    remplirAPropos();
    remplirProduits();
    remplirServices();
    remplirLogiciels();
    remplirApproche();
    remplirFondateur();
    remplirMessages();
    remplirReglages();
    chargerCandidatures().catch(e => { $('#candidatures-retour').textContent = e.message; });
  }

  let candidatures = [];
  let notifications = {};
  async function chargerCandidatures() {
    const d = await api('/api/admin/candidatures');
    candidatures = d.candidatures || [];
    notifications = d.notifications || {};
    $('#candidatures-email-info').textContent = d.email?.info || 'Les dossiers reçus sont conservés dans cet espace.';
    rendreCandidatures();
  }
  function rendreCandidatures() {
    const recherche = $('#recherche-candidatures').value.toLowerCase();
    const liste = candidatures.filter(c => `${c.nom} ${c.prenom} ${c.email} ${c.domaine}`.toLowerCase().includes(recherche));
    $('#liste-candidatures').innerHTML = liste.map(c => {
      const cv = String(c.lienCv || '');
      const notification = notifications[c.id];
      const statut = notification ? (notification.ok ? 'acceptée par le transport e-mail' : 'non envoyée — dossier conservé ici') : 'statut inconnu pour ce dossier';
      const fichier = cv.startsWith('cv:') ? `<a class="btn btn--petit" href="${BASE}/api/admin/candidatures/${encodeURIComponent(c.id)}/cv">Télécharger le CV PDF</a>` : /^https?:\/\//i.test(cv) ? `<a class="btn btn--petit" href="${echapper(cv)}" target="_blank" rel="noopener noreferrer">Ouvrir le CV / portfolio</a>` : '';
      return `<article class="panneau">
        <h3>${echapper(c.prenom)} ${echapper(c.nom)} — ${c.lu ? 'Lu' : 'Nouveau'}</h3>
        <p>${echapper(c.domaine)} · ${echapper(c.typeCollaboration)} · ${echapper(c.recuLe)}</p>
        <p>${echapper(c.email)} · ${echapper(c.telephone)} · ${echapper(c.ville)}</p>
        <p>Expérience : ${echapper(c.experience)} · Disponibilité : ${echapper(c.disponibilite)}</p>
        <p style="white-space:pre-wrap">${echapper(c.message)}</p>
        <p>Notification : ${statut}</p>
        <div class="actions-message">${fichier}
          <button class="btn btn--petit" data-cand="${echapper(c.id)}" data-action="lu">${c.lu ? 'Marquer non lu' : 'Marquer lu'}</button>
          <button class="btn btn--petit" data-cand="${echapper(c.id)}" data-action="renvoyer">Renvoyer la notification</button>
          <button class="btn btn--petit" data-cand="${echapper(c.id)}" data-action="supprimer">Supprimer le dossier</button>
        </div>
      </article>`;
    }).join('') || '<p>Aucune candidature correspondant à la recherche.</p>';
  }

  /* ------------------------------ identité ------------------------------- */

  function remplirIdentite() {
    const i = etat.contenu.identite || {};
    $('#i-nom').value = i.nom || '';
    $('#i-slogan').value = i.slogan || '';
    $('#i-rccm').value = i.rccm || '';
    $('#i-ville').value = i.ville || '';
    $('#i-tel').value = i.telephone || '';
    $('#i-tel2').value = i.telephoneSecondaire || '';
    $('#i-email').value = i.email || '';
    $('#i-site').value = i.siteWeb || '';
    $('#i-horaires').value = etat.contenu.contact?.horaires || '';
    $('#i-couleur').value = i.couleurPrimaire || '#1e3a8a';
    $('#i-accent').value = i.couleurAccent || '#eab308';
    $('#i-description').value = etat.contenu.pied?.description || '';
    $('#apercu-logo').src = cheminImage(i.logo) || BASE + '/assets/img/logo.svg';
    $('#apercu-logo-clair').src = cheminImage(i.logoClair || i.logo) || BASE + '/assets/img/logo-clair.svg';
  }

  async function enregistrerIdentite() {
    etat.contenu.identite = {
      ...etat.contenu.identite,
      nom: $('#i-nom').value.trim(),
      slogan: $('#i-slogan').value.trim(),
      rccm: $('#i-rccm').value.trim(),
      ville: $('#i-ville').value.trim(),
      telephone: $('#i-tel').value.trim(),
      telephoneSecondaire: $('#i-tel2').value.trim(),
      email: $('#i-email').value.trim(),
      siteWeb: $('#i-site').value.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, ''),
      couleurPrimaire: $('#i-couleur').value,
      couleurAccent: $('#i-accent').value
    };
    etat.contenu.contact = { ...(etat.contenu.contact || {}), horaires: $('#i-horaires').value.trim() };
    etat.contenu.pied = { ...(etat.contenu.pied || {}), description: $('#i-description').value.trim() };

    await api('/api/admin/contenu', { method: 'PUT', body: { contenu: etat.contenu } });
    toast('Identité enregistrée ✔');
  }

  async function televerserLogo(fichier, variante = 'principal') {
    if (!fichier) return;
    if (fichier.size > 4 * 1024 * 1024) return toast("L'image dépasse 4 Mo.");
    const url = await televerser(fichier);
    if (variante === 'clair') {
      etat.contenu.identite.logoClair = url;
      $('#apercu-logo-clair').src = cheminImage(url);
    } else {
      etat.contenu.identite.logo = url;
      $('#apercu-logo').src = cheminImage(url);
    }
    await api('/api/admin/contenu', { method: 'PUT', body: { contenu: etat.contenu } });
    toast(variante === 'clair' ? 'Logo (variante claire) mis à jour ✔' : 'Logo mis à jour ✔');
  }

  /* -------------------------------- hero --------------------------------- */

  function remplirHero() {
    const zone = $('#zones-hero');
    zone.innerHTML = (etat.contenu.hero?.onglets || [])
      .map(
        (onglet, index) => `
        <div class="panneau" data-onglet="${index}">
          <h3>Onglet : ${echapper(onglet.libelle)}</h3>
          <div class="grille-2">
            <div class="champ"><label>Libellé de l'onglet</label><input data-cle="libelle" value="${echapper(onglet.libelle)}"></div>
            <div class="champ"><label>Badge</label><input data-cle="badge" value="${echapper(onglet.badge)}"></div>
          </div>
          <div class="grille-2">
            <div class="champ"><label>Titre</label><input data-cle="titre" value="${echapper(onglet.titre)}"></div>
            <div class="champ"><label>Mot mis en avant</label><input data-cle="titreAccent" value="${echapper(onglet.titreAccent)}"></div>
          </div>
          <div class="champ"><label>Description</label><textarea data-cle="description" rows="2">${echapper(onglet.description)}</textarea></div>
          <div class="grille-2">
            <div class="champ"><label>Texte du bouton</label><input data-cle="boutonTexte" value="${echapper(onglet.boutonTexte)}"></div>
            <div class="champ"><label>Lien du bouton</label><input data-cle="boutonLien" value="${echapper(onglet.boutonLien)}"></div>
          </div>
        </div>`
      )
      .join('');
  }

  async function enregistrerHero() {
    $$('#zones-hero [data-onglet]').forEach((panneau) => {
      const index = Number(panneau.dataset.onglet);
      panneau.querySelectorAll('[data-cle]').forEach((champ) => {
        etat.contenu.hero.onglets[index][champ.dataset.cle] = champ.value;
      });
    });
    await api('/api/admin/contenu', { method: 'PUT', body: { contenu: etat.contenu } });
    toast('Bannière enregistrée ✔');
    remplirHero();
  }

  /* ----------------------------- spécialités ----------------------------- */

  function remplirSpecialites() {
    const zone = $('#zones-specialites');
    if (!zone) return;

    zone.innerHTML = (etat.contenu.specialites || [])
      .map(
        (specialite, index) => `
        <div class="panneau" data-specialite="${index}">
          <div class="grille-2">
            <div class="champ"><label>Titre</label><input data-cle="titre" value="${echapper(specialite.titre)}"></div>
            <div class="champ"><label>Icône</label>
              <select data-cle="icone">
                ${[['code', 'Informatique / code'], ['reseau', 'Réseau'], ['btp', 'Génie Civil'], ['architecture', 'Architecture & Design'], ['solaire', 'Solaire'], ['electricite', 'Électricité'], ['cloud', 'Cloud & sécurité']]
                  .map(([valeur, libelle]) => `<option value="${valeur}"${specialite.icone === valeur ? ' selected' : ''}>${libelle}</option>`)
                  .join('')}
              </select>
            </div>
          </div>
          <div class="champ"><label>Texte</label><textarea data-cle="texte" rows="2">${echapper(specialite.texte)}</textarea></div>
        </div>`
      )
      .join('');

    const devis = etat.contenu.vedetteDevis || {};
    $('#vd-badge').value = devis.badge || '';
    $('#vd-titre').value = devis.titre || '';
    $('#vd-texte').value = devis.texte || '';
    $('#vd-bouton').value = devis.boutonTexte || '';
    $('#vd-lien').value = devis.boutonLien || '';
  }

  async function enregistrerSpecialites() {
    $$('#zones-specialites [data-specialite]').forEach((panneau) => {
      const index = Number(panneau.dataset.specialite);
      panneau.querySelectorAll('[data-cle]').forEach((champ) => {
        etat.contenu.specialites[index][champ.dataset.cle] = champ.value;
      });
    });

    etat.contenu.vedetteDevis = {
      ...(etat.contenu.vedetteDevis || {}),
      badge: $('#vd-badge').value.trim(),
      titre: $('#vd-titre').value.trim(),
      texte: $('#vd-texte').value.trim(),
      boutonTexte: $('#vd-bouton').value.trim(),
      boutonLien: $('#vd-lien').value.trim()
    };

    await api('/api/admin/contenu', { method: 'PUT', body: { contenu: etat.contenu } });
    toast('Spécialités enregistrées ✔');
  }

  /* ------------------------------ À propos ------------------------------- */

  function lignesDepuisTexte(texte) {
    return String(texte || '')
      .split(/\n\s*\n/)
      .map((bloc) => bloc.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
  }

  function panneauSimple(index, attribut, titre, champs) {
    return `
      <div class="panneau" data-bloc="${attribut}" data-index="${index}" style="padding:1.1rem">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:.75rem">
          <strong style="font-size:.8rem;text-transform:uppercase;letter-spacing:.1em;color:var(--ardoise-500)">${titre}</strong>
          <button class="btn btn--petit btn--fantome" data-retirer="${attribut}:${index}" style="color:var(--danger)">Retirer</button>
        </div>
        ${champs}
      </div>`;
  }

  function remplirAPropos() {
    const apropos = etat.contenu.apropos;
    if (!apropos) return;

    $('#ap-sur').value = apropos.sur || '';
    $('#ap-titre').value = apropos.titre || '';
    $('#ap-soustitre').value = apropos.sousTitre || '';
    $('#ap-intro').value = (apropos.intro || []).join('\n\n');
    $('#ap-image').value = apropos.image || '';
    $('#ap-mission').value = apropos.mission || '';
    $('#ap-vision').value = apropos.vision || '';
    const cta = apropos.cta || {};
    $('#ap-cta-titre').value = cta.titre || '';
    $('#ap-cta-texte').value = cta.texte || '';
    $('#ap-cta-bouton').value = cta.boutonTexte || '';
    $('#ap-cta-lien').value = cta.boutonLien || '#contact';

    $('#zones-chiffres').innerHTML = (apropos.chiffres || [])
      .map((chiffre, index) =>
        panneauSimple(
          index,
          'chiffres',
          `Chiffre ${index + 1}`,
          `<div class="grille-2">
             <div class="champ"><label>Valeur</label><input data-cle="valeur" value="${echapper(chiffre.valeur)}"></div>
             <div class="champ"><label>Libellé</label><input data-cle="libelle" value="${echapper(chiffre.libelle)}"></div>
           </div>`
        )
      )
      .join('');

    $('#zones-piliers-apropos').innerHTML = (apropos.piliers || [])
      .map((pilier, index) =>
        panneauSimple(
          index,
          'piliers',
          `Spécialité ${index + 1}`,
          `<div class="grille-2">
             <div class="champ"><label>Titre</label><input data-cle="titre" value="${echapper(pilier.titre)}"></div>
             <div class="champ"><label>Icône</label>
               <select data-cle="icone">
                 ${[['code', 'Informatique / code'], ['reseau', 'Réseau'], ['btp', 'Génie Civil'], ['architecture', 'Architecture & Design'], ['solaire', 'Solaire'], ['electricite', 'Électricité'], ['cloud', 'Cloud & sécurité']]
                   .map(([v, l]) => `<option value="${v}"${pilier.icone === v ? ' selected' : ''}>${l}</option>`)
                   .join('')}
               </select>
             </div>
           </div>
           <div class="champ"><label>Texte</label><textarea data-cle="texte" rows="3">${echapper(pilier.texte)}</textarea></div>`
        )
      )
      .join('');

    $('#zones-valeurs').innerHTML = (apropos.valeurs || [])
      .map((valeur, index) =>
        panneauSimple(
          index,
          'valeurs',
          `Valeur ${index + 1}`,
          `<div class="grille-2">
             <div class="champ"><label>Titre</label><input data-cle="titre" value="${echapper(valeur.titre)}"></div>
             <div class="champ"><label>Icône</label>
               <select data-cle="icone">
                 ${[['integrite', 'Intégrité (bouclier)'], ['qualite', 'Qualité (médaille)'], ['proximite', 'Proximité (repère)'], ['innovation', 'Innovation (ampoule)'], ['defaut', 'Autre']]
                   .map(([v, l]) => `<option value="${v}"${valeur.icone === v ? ' selected' : ''}>${l}</option>`)
                   .join('')}
               </select>
             </div>
           </div>
           <div class="champ"><label>Texte</label><textarea data-cle="texte" rows="2">${echapper(valeur.texte)}</textarea></div>`
        )
      )
      .join('');

    $('#zones-histoire').innerHTML = (apropos.histoire || [])
      .map((etape, index) =>
        panneauSimple(
          index,
          'histoire',
          `Étape ${index + 1}`,
          `<div class="grille-2">
             <div class="champ"><label>Année</label><input data-cle="annee" value="${echapper(etape.annee)}"></div>
             <div class="champ"><label>Titre</label><input data-cle="titre" value="${echapper(etape.titre)}"></div>
           </div>
           <div class="champ"><label>Texte</label><textarea data-cle="texte" rows="2">${echapper(etape.texte)}</textarea></div>`
        )
      )
      .join('');

    $('#zones-raisons').innerHTML = (apropos.raisons || [])
      .map((raison, index) =>
        panneauSimple(
          index,
          'raisons',
          `Argument ${index + 1}`,
          `<div class="champ"><label>Titre</label><input data-cle="titre" value="${echapper(raison.titre)}"></div>
           <div class="champ"><label>Texte</label><textarea data-cle="texte" rows="2">${echapper(raison.texte)}</textarea></div>`
        )
      )
      .join('');

    brancherRetraits();
  }

  /** Boutons « Retirer » communs à toutes les listes de la page À propos. */
  function brancherRetraits() {
    $$('#vue-apropos [data-retirer]').forEach((bouton) =>
      bouton.addEventListener('click', () => {
        const [attribut, index] = bouton.dataset.retirer.split(':');
        collecterAPropos();
        etat.contenu.apropos[attribut].splice(Number(index), 1);
        remplirAPropos();
      })
    );
  }

  function collecterAPropos() {
    const apropos = etat.contenu.apropos;
    apropos.sur = $('#ap-sur').value.trim();
    apropos.titre = $('#ap-titre').value.trim();
    apropos.sousTitre = $('#ap-soustitre').value.trim();
    apropos.intro = lignesDepuisTexte($('#ap-intro').value);
    apropos.image = $('#ap-image').value.trim();
    apropos.mission = $('#ap-mission').value.trim();
    apropos.vision = $('#ap-vision').value.trim();
    apropos.cta = {
      titre: $('#ap-cta-titre').value.trim(),
      texte: $('#ap-cta-texte').value.trim(),
      boutonTexte: $('#ap-cta-bouton').value.trim(),
      boutonLien: $('#ap-cta-lien').value.trim() || '#contact'
    };

    $$('#vue-apropos [data-bloc]').forEach((panneau) => {
      const attribut = panneau.dataset.bloc;
      const index = Number(panneau.dataset.index);
      if (!Array.isArray(apropos[attribut]) || !apropos[attribut][index]) return;
      panneau.querySelectorAll('[data-cle]').forEach((champ) => {
        apropos[attribut][index][champ.dataset.cle] = champ.value;
      });
    });
  }

  async function enregistrerAPropos() {
    collecterAPropos();
    await api('/api/admin/contenu', { method: 'PUT', body: { contenu: etat.contenu } });
    toast('Page À propos enregistrée ✔');
  }

  async function televerserImageAPropos(fichier) {
    if (!fichier) return;
    if (fichier.size > 4 * 1024 * 1024) return toast("L'image dépasse 4 Mo.");
    const url = await televerser(fichier);
    $('#ap-image').value = url;
    etat.contenu.apropos.image = url;
    await api('/api/admin/contenu', { method: 'PUT', body: { contenu: etat.contenu } });
    toast('Image mise à jour ✔');
  }

  /* ------------------------------ produits ------------------------------- */

  function remplirProduits() {
    const corps = $('#corps-produits');
    const produits = etat.contenu.produits || [];
    if (!produits.length) {
      corps.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--ardoise-500);padding:2rem">Aucun produit pour le moment.</td></tr>';
      return;
    }
    corps.innerHTML = produits
      .map(
        (produit) => `
        <tr>
          <td><img src="${echapper(cheminImage(produit.image))}" alt=""></td>
          <td>
            <strong>${echapper(produit.nom)}</strong><br>
            <span style="font-size:.78rem;color:var(--ardoise-500)">${echapper(produit.description || '')}</span>
          </td>
          <td><span class="puce puce--info">${
            { informatique: 'Informatique', construction: 'Génie Civil', architecture: 'Architecture & Design', energie: 'Énergie', terroir: 'Terroir' }[produit.filtre] ||
            (produit.categorie === 'intl' ? 'International' : 'National')
          }</span></td>
          <td>$${Number(produit.prix || 0).toFixed(2)}</td>
          <td>${Number(produit.stock || 0)}</td>
          <td><span class="puce ${produit.actif === false ? 'puce--inactif' : 'puce--actif'}">${produit.actif === false ? 'Masqué' : 'Visible'}</span></td>
          <td style="white-space:nowrap">
            <button class="btn btn--petit btn--fantome" data-modifier="${echapper(produit.id)}">Modifier</button>
            <button class="btn btn--petit btn--fantome" data-basculer="${echapper(produit.id)}">${produit.actif === false ? 'Afficher' : 'Masquer'}</button>
            <button class="btn btn--petit btn--fantome" data-supprimer="${echapper(produit.id)}" style="color:var(--danger)">Supprimer</button>
          </td>
        </tr>`
      )
      .join('');

    corps.querySelectorAll('[data-modifier]').forEach((b) => b.addEventListener('click', () => ouvrirProduit(b.dataset.modifier)));
    corps.querySelectorAll('[data-supprimer]').forEach((b) =>
      b.addEventListener('click', async () => {
        if (!confirm('Supprimer définitivement ce produit ?')) return;
        await api(`/api/admin/produits/${b.dataset.supprimer}`, { method: 'DELETE' });
        await chargerEtat();
        toast('Produit supprimé');
      })
    );
    corps.querySelectorAll('[data-basculer]').forEach((b) =>
      b.addEventListener('click', async () => {
        const produit = etat.contenu.produits.find((p) => p.id === b.dataset.basculer);
        await api(`/api/admin/produits/${b.dataset.basculer}`, { method: 'PUT', body: { actif: produit.actif === false } });
        await chargerEtat();
      })
    );
  }

  function ouvrirProduit(idProduit) {
    const produit = idProduit ? (etat.contenu.produits || []).find((p) => p.id === idProduit) : null;
    $('#panneau-produit').hidden = false;
    $('#titre-panneau-produit').textContent = produit ? 'Modifier le produit' : 'Nouveau produit';
    $('#p-id').value = produit?.id || '';
    $('#p-nom').value = produit?.nom || '';
    $('#p-prix').value = produit?.prix ?? '';
    $('#p-description').value = produit?.description || '';
    $('#p-filtre').value = produit?.filtre ?? 'informatique';
    $('#p-stock').value = produit?.stock ?? 0;
    $('#p-badge').value = produit?.badge || '';
    $('#p-image').value = produit?.image || '';
    $('#p-actif').checked = produit?.actif !== false;
    $('#panneau-produit').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  async function enregistrerProduit() {
    const idProduit = $('#p-id').value;
    const donnees = {
      nom: $('#p-nom').value.trim(),
      prix: Number($('#p-prix').value) || 0,
      description: $('#p-description').value.trim(),
      filtre: $('#p-filtre').value,
      // La catégorie technique découle de la spécialité choisie.
      categorie: $('#p-filtre').value === 'terroir' ? 'local' : 'intl',
      stock: Number($('#p-stock').value) || 0,
      badge: $('#p-badge').value.trim(),
      image: $('#p-image').value.trim(),
      actif: $('#p-actif').checked
    };
    if (!donnees.nom) return toast('Le nom du produit est obligatoire.');

    const fichier = $('#p-fichier').files[0];
    if (fichier) {
      donnees.image = await televerser(fichier);
      $('#p-image').value = donnees.image;
    }

    if (idProduit) await api(`/api/admin/produits/${idProduit}`, { method: 'PUT', body: donnees });
    else await api('/api/admin/produits', { method: 'POST', body: donnees });

    $('#panneau-produit').hidden = true;
    $('#p-fichier').value = '';
    await chargerEtat();
    toast('Produit enregistré ✔');
  }

  /* ------------------------------ services ------------------------------- */

  function remplirServices() {
    const zone = $('#zones-services');
    zone.innerHTML = (etat.contenu.services || [])
      .map(
        (service, index) => `
        <div class="panneau" data-service="${index}">
          <div class="grille-2">
            <div class="champ"><label>Titre</label><input data-cle="titre" value="${echapper(service.titre)}"></div>
            <div class="champ"><label>Image (URL)</label><input data-cle="image" value="${echapper(service.image)}"></div>
          </div>
          <div class="champ"><label>Description</label><textarea data-cle="description" rows="2">${echapper(service.description)}</textarea></div>
          <button class="btn btn--petit btn--fantome" data-retirer-service="${index}" style="color:var(--danger);justify-self:start">Retirer ce service</button>
        </div>`
      )
      .join('');

    zone.querySelectorAll('[data-retirer-service]').forEach((b) =>
      b.addEventListener('click', () => {
        collecterServices();
        etat.contenu.services.splice(Number(b.dataset.retirerService), 1);
        remplirServices();
      })
    );
  }

  function collecterServices() {
    $$('#zones-services [data-service]').forEach((panneau) => {
      const index = Number(panneau.dataset.service);
      panneau.querySelectorAll('[data-cle]').forEach((champ) => {
        etat.contenu.services[index][champ.dataset.cle] = champ.value;
      });
    });
  }

  async function enregistrerServices() {
    collecterServices();
    await api('/api/admin/contenu', { method: 'PUT', body: { contenu: etat.contenu } });
    toast('Services enregistrés ✔');
  }

  /* ------------------------ vitrine des logiciels ------------------------ */

  function remplirLogiciels() {
    const logiciels = etat.contenu.logiciels ||= {};
    // Convertir les anciennes fiches sans perdre leurs textes ni leurs prix.
    if (Array.isArray(logiciels.liste)) {
      logiciels.items = logiciels.liste.map((l) => ({ ...l, pitch: l.pitch ?? l.resume ?? '' }));
      delete logiciels.liste;
    }
    logiciels.items ||= [];
    $('#l-titre').value = logiciels.titre || 'Nos logiciels';
    $('#l-soustitre').value = logiciels.sousTitre || '';
    $('#l-bouton').value = logiciels.texteBouton || 'Demander une démo';
    $('#zones-logiciels').innerHTML = logiciels.items.map((l, index) => `
      <div class="panneau" data-logiciel="${index}">
        <h2>${echapper(l.nom || 'Nouveau logiciel')}</h2>
        <div class="grille-2">
          <div class="champ"><label>Nom du logiciel<input data-cle="nom" maxlength="120" value="${echapper(l.nom)}" required></label></div>
          <div class="champ"><label>Icône (emoji)<input data-cle="icone" maxlength="8" value="${echapper(l.icone || '💾')}"></label></div>
          <div class="champ"><label>Badge<input data-cle="badge" maxlength="60" value="${echapper(l.badge)}"></label></div>
          <div class="champ"><label>Prix (vide : sur devis)<input data-cle="prix" type="number" min="0" step="any" value="${echapper(l.prix ?? '')}"></label></div>
          <div class="champ"><label>Devise<select data-cle="devise"><option value="USD" ${l.devise !== 'CDF' ? 'selected' : ''}>USD</option><option value="CDF" ${l.devise === 'CDF' ? 'selected' : ''}>CDF</option></select></label></div>
          <div class="champ"><label>Type de licence<input data-cle="typePrix" maxlength="60" value="${echapper(l.typePrix)}"></label></div>
        </div>
        <div class="champ"><label>Accroche<input data-cle="pitch" maxlength="160" value="${echapper(l.pitch)}"></label></div>
        <div class="champ"><label>Présentation<textarea data-cle="explication" rows="3" maxlength="2500">${echapper(l.explication)}</textarea></label></div>
        <div class="champ"><label>Fonctionnalités (une par ligne)<textarea data-cle="fonctionnalites" rows="3">${echapper((l.fonctionnalites || []).join('\n'))}</textarea></label></div>
        <div class="champ"><label><input data-cle="actif" type="checkbox" ${l.actif !== false ? 'checked' : ''}> Visible sur l’accueil</label></div>
        <button class="btn btn--fantome btn--petit" type="button" data-retirer-logiciel="${index}">Retirer ce logiciel</button>
      </div>`).join('') || '<p>Aucun logiciel. Ajoutez une fiche ou chargez la sélection LK-TECH.</p>';
    $$('#zones-logiciels [data-retirer-logiciel]').forEach((b) => b.addEventListener('click', () => {
      if (!confirm('Retirer ce logiciel de la vitrine ? Enregistrez ensuite pour confirmer la suppression.')) return;
      collecterLogiciels();
      logiciels.items.splice(Number(b.dataset.retirerLogiciel), 1);
      remplirLogiciels();
    }));
  }

  function collecterLogiciels() {
    const logiciels = etat.contenu.logiciels;
    logiciels.titre = $('#l-titre').value.trim();
    logiciels.sousTitre = $('#l-soustitre').value.trim();
    logiciels.texteBouton = $('#l-bouton').value.trim();
    $$('#zones-logiciels [data-logiciel]').forEach((panneau) => {
      const l = logiciels.items[Number(panneau.dataset.logiciel)];
      panneau.querySelectorAll('[data-cle]').forEach((champ) => {
        const cle = champ.dataset.cle;
        l[cle] = cle === 'actif' ? champ.checked
          : cle === 'prix' ? (champ.value.trim() === '' ? null : Number(champ.value))
          : cle === 'fonctionnalites' ? champ.value.split('\n').map((v) => v.trim()).filter(Boolean)
          : champ.value.trim();
      });
    });
  }

  async function enregistrerLogiciels() {
    for (const champ of $$('#zones-logiciels input')) {
      if (!champ.reportValidity()) return;
    }
    collecterLogiciels();
    if (etat.contenu.logiciels.items.some((l) => !l.nom)) throw new Error('Le nom de chaque logiciel est requis.');
    const bouton = $('#enregistrer-logiciels');
    bouton.disabled = true;
    try {
      await api('/api/admin/contenu', { method: 'PUT', body: { contenu: etat.contenu } });
      toast('Vitrine enregistrée : actualisez l’accueil pour voir les changements.');
    } finally {
      bouton.disabled = false;
    }
  }

  /* ------------------------------- approche ------------------------------ */

  function remplirApproche() {
    const approche = etat.contenu.approche || { etapes: [] };
    $('#a-titre').value = approche.titre || '';
    $('#a-soustitre').value = approche.sousTitre || '';
    $('#zones-etapes').innerHTML = (approche.etapes || [])
      .map(
        (etape, index) => `
        <div class="panneau" data-etape="${index}">
          <div class="grille-2">
            <div class="champ"><label>Numéro</label><input data-cle="numero" value="${echapper(etape.numero)}"></div>
            <div class="champ"><label>Titre</label><input data-cle="titre" value="${echapper(etape.titre)}"></div>
          </div>
          <div class="champ"><label>Description</label><textarea data-cle="description" rows="2">${echapper(etape.description)}</textarea></div>
          <button class="btn btn--petit btn--fantome" data-retirer-etape="${index}" style="color:var(--danger);justify-self:start">Retirer cette étape</button>
        </div>`
      )
      .join('');

    $('#zones-etapes').querySelectorAll('[data-retirer-etape]').forEach((b) =>
      b.addEventListener('click', () => {
        collecterApproche();
        etat.contenu.approche.etapes.splice(Number(b.dataset.retirerEtape), 1);
        remplirApproche();
      })
    );
  }

  function collecterApproche() {
    etat.contenu.approche.titre = $('#a-titre').value.trim();
    etat.contenu.approche.sousTitre = $('#a-soustitre').value.trim();
    $$('#zones-etapes [data-etape]').forEach((panneau) => {
      const index = Number(panneau.dataset.etape);
      panneau.querySelectorAll('[data-cle]').forEach((champ) => {
        etat.contenu.approche.etapes[index][champ.dataset.cle] = champ.value;
      });
    });
  }

  async function enregistrerApproche() {
    collecterApproche();
    await api('/api/admin/contenu', { method: 'PUT', body: { contenu: etat.contenu } });
    toast('Approche enregistrée ✔');
  }

  /* --------------------- portfolio du fondateur (FR/EN) --------------------- */

  const F_LIGNES = new Set(['competences', 'points']);
  const F_MODELES = {
    chiffres: { valeur: '', libelle: { fr: '', en: '' } },
    expertises: { icone: '★', titre: { fr: '', en: '' }, texte: { fr: '', en: '' }, competences: { fr: [], en: [] } },
    experiences: { periode: { fr: '', en: '' }, poste: { fr: '', en: '' }, entreprise: '', lieu: { fr: '', en: '' }, points: { fr: [], en: [] } },
    projets: { nom: '', lien: '', description: { fr: '', en: '' } },
    formations: { periode: { fr: '', en: '' }, titre: { fr: '', en: '' }, etablissement: '' },
    certifications: { titre: { fr: '', en: '' }, organisation: '' },
    langues: { langue: { fr: '', en: '' }, niveau: { fr: '', en: '' } },
    references: { nom: '', poste: { fr: '', en: '' }, organisation: '' }
  };

  function fBilingue(v) {
    if (typeof v === 'string') return { fr: v, en: '' };
    const o = v && typeof v === 'object' ? v : {};
    return { fr: String(o.fr ?? ''), en: String(o.en ?? '') };
  }
  function fLignesN(v) {
    if (Array.isArray(v)) return { fr: v.map(String), en: [] };
    const o = v && typeof v === 'object' ? v : {};
    return {
      fr: Array.isArray(o.fr) ? o.fr.map(String) : [],
      en: Array.isArray(o.en) ? o.en.map(String) : []
    };
  }
  function fTexteEnLignes(texte) {
    return String(texte || '').split('\n').map((v) => v.trim()).filter(Boolean);
  }

  function normaliserFondateur(brut) {
    const f = brut && typeof brut === 'object' ? brut : {};
    const liste = (v) => (Array.isArray(v) ? v : []);
    return {
      actif: f.actif !== false,
      nom: String(f.nom ?? ''),
      role: fBilingue(f.role),
      accroche: fBilingue(f.accroche),
      photo: String(f.photo ?? ''),
      localisation: String(f.localisation ?? ''),
      email: String(f.email ?? ''),
      telephone: String(f.telephone ?? ''),
      whatsapp: String(f.whatsapp ?? ''),
      linkedin: String(f.linkedin ?? ''),
      github: String(f.github ?? ''),
      cvLien: String(f.cvLien ?? ''),
      bio: fLignesN(f.bio),
      citation: fBilingue(f.citation),
      chiffres: liste(f.chiffres).map((c) => ({ valeur: String(c?.valeur ?? ''), libelle: fBilingue(c?.libelle) })),
      expertises: liste(f.expertises).map((e) => ({ icone: String(e?.icone ?? '★'), titre: fBilingue(e?.titre), texte: fBilingue(e?.texte), competences: fLignesN(e?.competences) })),
      experiences: liste(f.experiences).map((e) => ({ periode: fBilingue(e?.periode), poste: fBilingue(e?.poste), entreprise: String(e?.entreprise ?? ''), lieu: fBilingue(e?.lieu), points: fLignesN(e?.points) })),
      projets: liste(f.projets).map((p) => ({ nom: String(p?.nom ?? ''), lien: String(p?.lien ?? ''), description: fBilingue(p?.description) })),
      formations: liste(f.formations).map((x) => ({ periode: fBilingue(x?.periode), titre: fBilingue(x?.titre), etablissement: String(x?.etablissement ?? '') })),
      certifications: liste(f.certifications).map((x) => ({ titre: fBilingue(x?.titre), organisation: String(x?.organisation ?? '') })),
      langues: liste(f.langues).map((x) => ({ langue: fBilingue(x?.langue), niveau: fBilingue(x?.niveau) })),
      references: liste(f.references).map((x) => ({ nom: String(x?.nom ?? ''), poste: fBilingue(x?.poste), organisation: String(x?.organisation ?? '') }))
    };
  }

  function fChamp(liste, index, cle, valeur, libelle, options = {}) {
    const idc = `f-${liste}-${index}-${cle.replace('.', '-')}`;
    const zone = options.rows
      ? `<textarea id="${idc}" data-cle="${cle}" rows="${options.rows}">${echapper(valeur)}</textarea>`
      : `<input id="${idc}" data-cle="${cle}" value="${echapper(valeur)}">`;
    return `<div class="champ"><label for="${idc}">${libelle}</label>${zone}</div>`;
  }

  function fPanneau(liste, index, titre, corps) {
    return `<div class="panneau" data-f-liste="${liste}" data-f-index="${index}">
      <h2>${echapper(titre)}</h2>${corps}
      <button class="btn btn--fantome btn--petit" type="button" data-retirer-f="${liste}:${index}">Retirer</button>
    </div>`;
  }

  function remplirFondateur() {
    const F = (etat.contenu.fondateur = normaliserFondateur(etat.contenu.fondateur));
    const poser = (id, valeur) => { const el = $(id); if (el) el.value = valeur ?? ''; };
    const cases = (zone, items, vide) => { $(zone).innerHTML = items || vide; };

    $('#f-actif').checked = F.actif !== false;
    poser('#f-nom', F.nom); poser('#f-localisation', F.localisation);
    poser('#f-role-fr', F.role.fr); poser('#f-role-en', F.role.en);
    poser('#f-accroche-fr', F.accroche.fr); poser('#f-accroche-en', F.accroche.en);
    poser('#f-photo', F.photo); poser('#f-email', F.email); poser('#f-telephone', F.telephone);
    poser('#f-whatsapp', F.whatsapp); poser('#f-linkedin', F.linkedin); poser('#f-github', F.github);
    poser('#f-cvlien', F.cvLien);
    poser('#f-bio-fr', F.bio.fr.join('\n')); poser('#f-bio-en', F.bio.en.join('\n'));
    poser('#f-citation-fr', F.citation.fr); poser('#f-citation-en', F.citation.en);

    cases('#zones-f-chiffres', F.chiffres.map((c, i) => fPanneau('chiffres', i, c.valeur || `Chiffre ${i + 1}`,
      `<div class="grille-2">${fChamp('chiffres', i, 'valeur', c.valeur, 'Valeur')}
        ${fChamp('chiffres', i, 'libelle.fr', c.libelle.fr, 'Libellé (FR)')}
        ${fChamp('chiffres', i, 'libelle.en', c.libelle.en, 'Label (EN)')}</div>`)).join(''), '<p>Aucun chiffre.</p>');

    cases('#zones-f-expertises', F.expertises.map((e, i) => fPanneau('expertises', i, fBilingue(e.titre).fr || `Expertise ${i + 1}`,
      `<div class="grille-2">${fChamp('expertises', i, 'icone', e.icone, 'Icône (emoji)')}
        ${fChamp('expertises', i, 'titre.fr', e.titre.fr, 'Titre (FR)')}
        ${fChamp('expertises', i, 'titre.en', e.titre.en, 'Title (EN)')}</div>
       <div class="grille-2">${fChamp('expertises', i, 'texte.fr', e.texte.fr, 'Texte (FR)', { rows: 2 })}
        ${fChamp('expertises', i, 'texte.en', e.texte.en, 'Text (EN)', { rows: 2 })}</div>
       <div class="grille-2">${fChamp('expertises', i, 'competences.fr', e.competences.fr.join('\n'), 'Compétences (FR) — une par ligne', { rows: 3 })}
        ${fChamp('expertises', i, 'competences.en', e.competences.en.join('\n'), 'Skills (EN) — one per line', { rows: 3 })}</div>`)).join(''), '<p>Aucune expertise.</p>');

    cases('#zones-f-experiences', F.experiences.map((e, i) => fPanneau('experiences', i, fBilingue(e.poste).fr || `Expérience ${i + 1}`,
      `<div class="grille-2">${fChamp('experiences', i, 'poste.fr', e.poste.fr, 'Poste (FR)')}
        ${fChamp('experiences', i, 'poste.en', e.poste.en, 'Position (EN)')}
        ${fChamp('experiences', i, 'entreprise', e.entreprise, 'Entreprise')}
        ${fChamp('experiences', i, 'lieu.fr', e.lieu.fr, 'Lieu (FR)')}
        ${fChamp('experiences', i, 'lieu.en', e.lieu.en, 'Location (EN)')}
        ${fChamp('experiences', i, 'periode.fr', e.periode.fr, 'Période (FR)')}
        ${fChamp('experiences', i, 'periode.en', e.periode.en, 'Period (EN)')}</div>
       <div class="grille-2">${fChamp('experiences', i, 'points.fr', e.points.fr.join('\n'), 'Réalisations (FR) — une par ligne', { rows: 3 })}
        ${fChamp('experiences', i, 'points.en', e.points.en.join('\n'), 'Highlights (EN) — one per line', { rows: 3 })}</div>`)).join(''), '<p>Aucune expérience.</p>');

    cases('#zones-f-projets', F.projets.map((p, i) => fPanneau('projets', i, p.nom || `Projet ${i + 1}`,
      `<div class="grille-2">${fChamp('projets', i, 'nom', p.nom, 'Nom')}
        ${fChamp('projets', i, 'lien', p.lien, 'Lien (optionnel)')}</div>
       <div class="grille-2">${fChamp('projets', i, 'description.fr', p.description.fr, 'Description (FR)', { rows: 2 })}
        ${fChamp('projets', i, 'description.en', p.description.en, 'Description (EN)', { rows: 2 })}</div>`)).join(''), '<p>Aucun projet.</p>');

    cases('#zones-f-formations', F.formations.map((x, i) => fPanneau('formations', i, fBilingue(x.titre).fr || `Formation ${i + 1}`,
      `<div class="grille-2">${fChamp('formations', i, 'titre.fr', x.titre.fr, 'Diplôme (FR)')}
        ${fChamp('formations', i, 'titre.en', x.titre.en, 'Degree (EN)')}
        ${fChamp('formations', i, 'etablissement', x.etablissement, 'Établissement')}
        ${fChamp('formations', i, 'periode.fr', x.periode.fr, 'Période (FR)')}
        ${fChamp('formations', i, 'periode.en', x.periode.en, 'Period (EN)')}</div>`)).join(''), '<p>Aucune formation.</p>');

    cases('#zones-f-certifications', F.certifications.map((x, i) => fPanneau('certifications', i, fBilingue(x.titre).fr || `Certification ${i + 1}`,
      `<div class="grille-2">${fChamp('certifications', i, 'titre.fr', x.titre.fr, 'Titre (FR)')}
        ${fChamp('certifications', i, 'titre.en', x.titre.en, 'Title (EN)')}
        ${fChamp('certifications', i, 'organisation', x.organisation, 'Organisation')}</div>`)).join(''), '<p>Aucune certification.</p>');

    cases('#zones-f-langues', F.langues.map((x, i) => fPanneau('langues', i, fBilingue(x.langue).fr || `Langue ${i + 1}`,
      `<div class="grille-2">${fChamp('langues', i, 'langue.fr', x.langue.fr, 'Langue (FR)')}
        ${fChamp('langues', i, 'langue.en', x.langue.en, 'Language (EN)')}
        ${fChamp('langues', i, 'niveau.fr', x.niveau.fr, 'Niveau (FR)')}
        ${fChamp('langues', i, 'niveau.en', x.niveau.en, 'Level (EN)')}</div>`)).join(''), '<p>Aucune langue.</p>');

    cases('#zones-f-references', F.references.map((x, i) => fPanneau('references', i, x.nom || `Référence ${i + 1}`,
      `<div class="grille-2">${fChamp('references', i, 'nom', x.nom, 'Nom')}
        ${fChamp('references', i, 'poste.fr', x.poste.fr, 'Poste (FR)')}
        ${fChamp('references', i, 'poste.en', x.poste.en, 'Position (EN)')}
        ${fChamp('references', i, 'organisation', x.organisation, 'Organisation')}</div>`)).join(''), '<p>Aucune référence.</p>');

    $$('#vue-fondateur [data-retirer-f]').forEach((bouton) => {
      bouton.addEventListener('click', () => {
        if (!confirm('Retirer cet élément ? Enregistrez ensuite pour confirmer la suppression.')) return;
        collecterFondateur();
        const [liste, index] = bouton.dataset.retirerF.split(':');
        etat.contenu.fondateur[liste].splice(Number(index), 1);
        remplirFondateur();
      });
    });
  }

  function collecterFondateur() {
    const F = (etat.contenu.fondateur = normaliserFondateur(etat.contenu.fondateur));
    const lire = (id) => ($(id)?.value || '').trim();
    F.actif = $('#f-actif').checked;
    F.nom = lire('#f-nom'); F.localisation = lire('#f-localisation');
    F.role = { fr: lire('#f-role-fr'), en: lire('#f-role-en') };
    F.accroche = { fr: lire('#f-accroche-fr'), en: lire('#f-accroche-en') };
    F.photo = lire('#f-photo'); F.email = lire('#f-email'); F.telephone = lire('#f-telephone');
    F.whatsapp = lire('#f-whatsapp'); F.linkedin = lire('#f-linkedin'); F.github = lire('#f-github');
    F.cvLien = lire('#f-cvlien');
    F.bio = { fr: fTexteEnLignes($('#f-bio-fr')?.value), en: fTexteEnLignes($('#f-bio-en')?.value) };
    F.citation = { fr: lire('#f-citation-fr'), en: lire('#f-citation-en') };

    $$('#vue-fondateur [data-f-liste]').forEach((panneau) => {
      const liste = panneau.dataset.fListe;
      const cible = F[liste]?.[Number(panneau.dataset.fIndex)];
      if (!cible) return;
      panneau.querySelectorAll('[data-cle]').forEach((champ) => {
        const [tete, sous] = champ.dataset.cle.split('.');
        if (!sous) cible[tete] = champ.value.trim();
        else if (F_LIGNES.has(tete)) cible[tete][sous] = fTexteEnLignes(champ.value);
        else cible[tete][sous] = champ.value.trim();
      });
    });
    return F;
  }

  async function enregistrerFondateur() {
    const F = collecterFondateur();
    if (!F.nom) throw new Error('Le nom du fondateur est requis.');
    await api('/api/admin/fondateur', { method: 'PUT', body: { fondateur: F } });
    toast('Portfolio enregistré — partagez fondateur.php?lang=fr ou ?lang=en sur la page publique ✔');
    await chargerEtat();
  }

  /* ------------------------------- messages ------------------------------ */

  function remplirMessages() {
    const zone = $('#liste-messages');
    const messages = etat.messages || [];
    if (!messages.length) {
      zone.innerHTML = '<div class="panneau" style="text-align:center;color:var(--ardoise-500)">Aucun message pour le moment.</div>';
      $('#apercu-messages').innerHTML = '<p style="color:var(--ardoise-500);font-size:.9rem;margin:0">Pas encore de message.</p>';
      return;
    }

    zone.innerHTML = messages
      .map(
        (message) => `
        <div class="panneau" style="${message.lu ? '' : 'border-left:4px solid var(--accent)'}">
          <div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;align-items:center">
            <div>
              <strong>${echapper(message.nom)}</strong>
              <span style="color:var(--ardoise-500);font-size:.86rem"> — ${echapper(message.email)} ${
                message.telephone ? `· ${echapper(message.telephone)}` : ''
              }</span>
              <div style="font-size:.76rem;color:var(--ardoise-500);margin-top:.2rem">
                ${new Date(message.recuLe).toLocaleString('fr-FR')} · ${echapper(message.sujet || '')}
              </div>
            </div>
            <div class="actions-message">
              <a class="btn btn--petit btn--fantome" href="mailto:${echapper(message.email)}?subject=Réponse LK-TECH">Répondre</a>
              <button class="btn btn--petit btn--fantome" data-lu="${echapper(message.id)}">${message.lu ? 'Marquer non lu' : 'Marquer lu'}</button>
              <button class="btn btn--petit btn--fantome" data-effacer="${echapper(message.id)}" style="color:var(--danger)">Supprimer</button>
            </div>
          </div>
          <p style="margin:.9rem 0 0;font-size:.92rem;white-space:pre-wrap">${echapper(message.message)}</p>
        </div>`
      )
      .join('');

    $('#apercu-messages').innerHTML = messages
      .slice(0, 5)
      .map(
        (message) => `
        <div style="padding:.65rem 0;border-bottom:1px solid var(--ardoise-100);font-size:.9rem">
          <strong>${echapper(message.nom)}</strong>
          <span style="color:var(--ardoise-500)"> — ${echapper((message.message || '').slice(0, 90))}${(message.message || '').length > 90 ? '…' : ''}</span>
        </div>`
      )
      .join('');

    zone.querySelectorAll('[data-lu]').forEach((b) =>
      b.addEventListener('click', async () => {
        const message = etat.messages.find((m) => m.id === b.dataset.lu);
        await api(`/api/admin/messages/${b.dataset.lu}`, { method: 'PATCH', body: { lu: !message.lu } });
        await chargerEtat();
      })
    );

    zone.querySelectorAll('[data-effacer]').forEach((b) =>
      b.addEventListener('click', async () => {
        if (!confirm('Supprimer ce message ?')) return;
        await api(`/api/admin/messages/${b.dataset.effacer}`, { method: 'DELETE' });
        await chargerEtat();
        toast('Message supprimé');
      })
    );
  }

  /* ------------------------------- réglages ------------------------------ */

  function remplirReglages() {
    $('#r-devise').value = etat.reglages.devise || 'USD';
    $('#r-portail').checked = etat.reglages.portailClientActif !== false;
    $('#r-maintenance').checked = etat.reglages.maintenance === true;
  }

  async function enregistrerReglages() {
    await api('/api/admin/reglages', {
      method: 'PUT',
      body: {
        reglages: {
          devise: $('#r-devise').value.trim() || 'USD',
          portailClientActif: $('#r-portail').checked,
          maintenance: $('#r-maintenance').checked
        }
      }
    });
    toast('Réglages enregistrés ✔');
  }

  /* ------------------------------ évènements ----------------------------- */

  function brancherEvenements() {
    // La connexion est une page distincte : aucun formulaire sous le tableau de bord.
    $('#bouton-deconnexion').addEventListener('click', async () => {
      try {
        await api('/api/admin/logout', { method: 'POST' });
        window.location.replace(BASE + '/admin/connexion.php');
      } catch (e) { toast(e.message); }
    });
    $('#admin-reessayer').addEventListener('click', initialiserAdmin);

    // Navigation
    $$('#menu-admin button').forEach((bouton) => {
      bouton.addEventListener('click', () => {
        $$('#menu-admin button').forEach((b) => b.classList.remove('actif'));
        bouton.classList.add('actif');
        $$('.vue').forEach((vue) => vue.classList.remove('active'));
        $(`#vue-${bouton.dataset.vue}`).classList.add('active');
      });
    });

    $('#actualiser-candidatures').addEventListener('click', () => chargerCandidatures().catch(e => { $('#candidatures-retour').textContent = e.message; }));
    $('#recherche-candidatures').addEventListener('input', rendreCandidatures);
    $('#liste-candidatures').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-cand]');
      if (!btn) return;
      const c = candidatures.find(c => c.id === btn.dataset.cand);
      if (!c) return;
      const action = btn.dataset.action;
      if (action === 'supprimer' && !confirm('Supprimer cette candidature et son CV joint ?')) return;
      btn.disabled = true;
      try {
        const chemin = '/api/admin/candidatures/' + encodeURIComponent(c.id);
        const resultat = await api(action === 'renvoyer' ? chemin + '/renvoyer' : chemin, {
          method: action === 'supprimer' ? 'DELETE' : action === 'renvoyer' ? 'POST' : 'PATCH',
          ...(action === 'lu' ? {body: {lu: !c.lu}} : {})
        });
        $('#candidatures-retour').textContent = resultat.message || 'Dossier mis à jour.';
        await chargerCandidatures();
      } catch (err) { $('#candidatures-retour').textContent = err.message; }
      finally { btn.disabled = false; }
    });

    // Identité
    $('#enregistrer-identite').addEventListener('click', () => enregistrerIdentite().catch((e) => toast(e.message)));
    $('#fichier-logo').addEventListener('change', (e) => televerserLogo(e.target.files[0], 'principal').catch((err) => toast(err.message)));
    $('#fichier-logo-clair').addEventListener('change', (e) => televerserLogo(e.target.files[0], 'clair').catch((err) => toast(err.message)));
    $('#enregistrer-specialites').addEventListener('click', () => enregistrerSpecialites().catch((e) => toast(e.message)));

    // Page À propos
    $('#enregistrer-apropos').addEventListener('click', () => enregistrerAPropos().catch((e) => toast(e.message)));
    $('#ap-fichier').addEventListener('change', (e) => televerserImageAPropos(e.target.files[0]).catch((err) => toast(err.message)));
    const ajouterBloc = (bouton, attribut, modele) => {
      $(bouton).addEventListener('click', () => {
        collecterAPropos();
        etat.contenu.apropos[attribut].push(modele);
        remplirAPropos();
      });
    };
    ajouterBloc('#ajouter-chiffre', 'chiffres', { valeur: '0', libelle: 'Nouveau chiffre' });
    ajouterBloc('#ajouter-valeur', 'valeurs', { icone: 'defaut', titre: 'Nouvelle valeur', texte: '' });
    ajouterBloc('#ajouter-histoire', 'histoire', { annee: '2026', titre: 'Nouvelle étape', texte: '' });
    ajouterBloc('#ajouter-raison', 'raisons', { titre: 'Nouvel argument', texte: '' });

    // Hero
    const zoneHero = $('#zones-hero');
    const boutonHero = document.createElement('div');
    boutonHero.className = 'barre-actions';
    boutonHero.innerHTML = '<button class="btn" id="enregistrer-hero">Enregistrer la bannière</button>';
    zoneHero.after(boutonHero);
    $('#enregistrer-hero').addEventListener('click', () => enregistrerHero().catch((e) => toast(e.message)));

    // Produits
    $('#nouveau-produit').addEventListener('click', () => ouvrirProduit(null));
    $('#rafraichir-produits').addEventListener('click', () => chargerEtat().then(() => toast('Liste actualisée')));
    $('#enregistrer-produit').addEventListener('click', () => enregistrerProduit().catch((e) => toast(e.message)));
    $('#annuler-produit').addEventListener('click', () => { $('#panneau-produit').hidden = true; });

    // Services
    $('#ajouter-service').addEventListener('click', () => {
      collecterServices();
      etat.contenu.services.push({ titre: 'Nouveau service', description: '', image: '' });
      remplirServices();
    });
    $('#enregistrer-services').addEventListener('click', () => enregistrerServices().catch((e) => toast(e.message)));

    // Logiciels : toutes les fiches sont éditables et remplaçables.
    $('#ajouter-logiciel').addEventListener('click', () => {
      collecterLogiciels();
      etat.contenu.logiciels.items.push({ id: `log-${Date.now()}`, nom: '', icone: '💾', badge: 'Conçu par LK-TECH', fonctionnalites: [], prix: null, devise: 'USD', actif: true });
      remplirLogiciels();
      $('#zones-logiciels [data-logiciel]:last-child input').focus();
    });
    $('#exemples-logiciels').addEventListener('click', () => {
      if (!confirm('Remplacer la liste par SAFISAHA, LITO FINANCE et Youpendimmoselect ? Enregistrez ensuite pour publier.')) return;
      collecterLogiciels();
      etat.contenu.logiciels.items = structuredClone(window.LK_LOGICIELS_EXEMPLES || []);
      remplirLogiciels();
    });
    $('#enregistrer-logiciels').addEventListener('click', () => enregistrerLogiciels().catch((e) => toast(e.message)));

    // Approche
    $('#ajouter-etape').addEventListener('click', () => {
      collecterApproche();
      etat.contenu.approche.etapes.push({
        numero: String(etat.contenu.approche.etapes.length + 1).padStart(2, '0'),
        titre: 'Nouvelle étape',
        description: ''
      });
      remplirApproche();
    });
    $('#enregistrer-approche').addEventListener('click', () => enregistrerApproche().catch((e) => toast(e.message)));

    // Fondateur — portfolio bilingue
    $('#enregistrer-fondateur').addEventListener('click', () => enregistrerFondateur().catch((e) => toast(e.message)));
    $('#f-photo-fichier').addEventListener('change', async (e) => {
      const fichier = e.target.files[0];
      if (!fichier) return;
      try {
        $('#f-photo').value = await televerser(fichier);
        toast('Photo téléversée ✔');
      } catch (err) { toast(err.message); }
    });
    const ajouterF = (bouton, liste) => {
      $(bouton).addEventListener('click', () => {
        collecterFondateur();
        etat.contenu.fondateur[liste].push(structuredClone(F_MODELES[liste]));
        remplirFondateur();
      });
    };
    ajouterF('#ajouter-f-chiffres', 'chiffres');
    ajouterF('#ajouter-f-expertises', 'expertises');
    ajouterF('#ajouter-f-experiences', 'experiences');
    ajouterF('#ajouter-f-projets', 'projets');
    ajouterF('#ajouter-f-formations', 'formations');
    ajouterF('#ajouter-f-certifications', 'certifications');
    ajouterF('#ajouter-f-langues', 'langues');
    ajouterF('#ajouter-f-references', 'references');

    // Réglages
    $('#enregistrer-reglages').addEventListener('click', () => enregistrerReglages().catch((e) => toast(e.message)));

    // Sécurité
    $('#enregistrer-mdp').addEventListener('click', async () => {
      const succes = $('#mdp-succes');
      const erreur = $('#mdp-erreur');
      succes.classList.remove('visible');
      erreur.classList.remove('visible');
      try {
        await api('/api/admin/mot-de-passe', {
          method: 'POST',
          body: { actuel: $('#mdp-actuel').value, nouveau: $('#mdp-nouveau').value }
        });
        succes.textContent = 'Mot de passe mis à jour.';
        succes.classList.add('visible');
        $('#mdp-actuel').value = '';
        $('#mdp-nouveau').value = '';
      } catch (e) {
        erreur.textContent = e.message;
        erreur.classList.add('visible');
      }
    });

    // Système
    $('#bouton-reinitialiser').addEventListener('click', async () => {
      if (!confirm('Restaurer le contenu d\'origine du site ? Vos messages seront conservés.')) return;
      await api('/api/admin/reinitialiser', { method: 'POST' });
      await chargerEtat();
      toast('Contenu réinitialisé');
    });
  }

  /* --------------------------------- init --------------------------------- */

  brancherEvenements();
  initialiserAdmin();
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) window.location.reload();
  });
})();
