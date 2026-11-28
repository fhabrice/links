/* Connexion PHP : ouvre le tableau de bord dans une nouvelle page complète. */
(function () {
  'use strict';
  const BASE = window.LK_BASE || '';
  const form = document.querySelector('#formulaire-connexion');
  const bouton = document.querySelector('#bouton-connexion');
  const erreur = document.querySelector('#connexion-erreur');
  const motDePasse = document.querySelector('#motDePasse');
  let enCours = false;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (enCours) return;
    enCours = true;
    erreur.hidden = true;
    bouton.disabled = true;
    bouton.textContent = 'Connexion…';
    try {
      const reponse = await fetch(BASE + '/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          identifiant: document.querySelector('#identifiant').value.trim(),
          motDePasse: motDePasse.value
        })
      });
      const resultat = await reponse.json().catch(() => ({}));
      if (!reponse.ok || !resultat.ok) throw new Error(resultat.erreur || 'Connexion impossible. Réessayez.');
      motDePasse.value = '';
      window.location.replace(BASE + '/admin/');
    } catch (e) {
      erreur.textContent = e.message;
      erreur.hidden = false;
      erreur.classList.add('visible');
      bouton.disabled = false;
      bouton.textContent = 'Se connecter';
      enCours = false;
    }
  });
  // Revalider la session si le navigateur restaure une ancienne page depuis son cache.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) window.location.reload();
  });
})();
