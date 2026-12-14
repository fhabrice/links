/* =====================================================================
   LK-TECH — Suite UI inspirée de React Bits (Next.js & PHP)
   Composants interactifs :
   1. SpotlightCard & MagicBento BorderGlow (halo curseur + bordure XOR de proximité)
   2. DotGrid interactif (matrice de points réactive Ingénierie / Écologie / Numérique)
   3. RotatingText (rotation fluide des spécialités dans le Hero)
   4. CountUp (compteurs animés à l'entrée dans le champ de vision)
   5. ClickSpark (étincelles éco-numériques au clic)
   ===================================================================== */
(function (global) {
  'use strict';

  const SELECTEURS_SPOTLIGHT = [
    '.eco-pilier',
    '.hero-specialite',
    '#collaborations .carte',
    '#specialites .specialite',
    '#specialites .carte',
    '#apropos .carte',
    '.carte-service',
    '.etape',
    '.log-phare',
    '.log-carte',
    '.cand-avantage',
    '.cand-pole',
    '.cand-accueil-cta'
  ].join(', ');

  function couleurSpotlight(el) {
    if (el.classList.contains('eco-pilier--num') || el.classList.contains('log-carte')) {
      return { fill: 'rgba(14, 165, 233, 0.13)', edge: 'rgba(14, 165, 233, 0.72)' };
    }
    if (el.classList.contains('log-phare') || el.classList.contains('cand-accueil-cta')) {
      return { fill: 'rgba(74, 222, 128, 0.14)', edge: 'rgba(56, 189, 248, 0.8)' };
    }
    if (el.classList.contains('hero-specialite')) {
      return { fill: 'rgba(74, 222, 128, 0.16)', edge: 'rgba(126, 226, 168, 0.75)' };
    }
    if (el.classList.contains('eco-pilier--ing')) {
      return { fill: 'rgba(30, 64, 175, 0.10)', edge: 'rgba(2, 132, 199, 0.65)' };
    }
    return { fill: 'rgba(34, 154, 84, 0.12)', edge: 'rgba(34, 154, 84, 0.7)' };
  }

  /* -------------------------------------------------------------------
     1. React Bits SpotlightCard + MagicBento Proximity BorderGlow
     ------------------------------------------------------------------- */
  function brancherSpotlightCards(racine, reduireMouvement, nettoyages) {
    if (reduireMouvement) return () => {};
    const pointeurFin =
      global.matchMedia && global.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!pointeurFin) return () => {};

    const cartes = new Set();
    let ptrX = -9999;
    let ptrY = -9999;
    let actif = false;
    let raf = 0;
    const PROXIMITE = 75;

    function enregistrer(el) {
      if (el.dataset.rbSpotInit === '1') return;
      el.dataset.rbSpotInit = '1';
      el.classList.add('rb-spotlight');
      const { fill, edge } = couleurSpotlight(el);
      el.style.setProperty('--rb-spot-fill', fill);
      el.style.setProperty('--rb-spot-edge', edge);

      if (!el.querySelector(':scope > .rb-spotlight__bord')) {
        const bord = document.createElement('span');
        bord.className = 'rb-spotlight__bord';
        bord.setAttribute('aria-hidden', 'true');
        el.appendChild(bord);
      }
      cartes.add(el);
    }

    function scanner() {
      racine.querySelectorAll(SELECTEURS_SPOTLIGHT).forEach(enregistrer);
    }

    function peindre() {
      raf = 0;
      if (global.innerWidth <= 768) return;
      const hFenetre = global.innerHeight || 800;

      cartes.forEach((el) => {
        if (!el.isConnected) {
          cartes.delete(el);
          return;
        }
        const rect = el.getBoundingClientRect();
        if (!rect.width || rect.bottom < -80 || rect.top > hFenetre + 80) return;

        if (!actif) {
          el.style.setProperty('--rb-spot-alpha', '0');
          el.style.setProperty('--rb-edge-alpha', '0');
          return;
        }

        const x = ptrX - rect.left;
        const y = ptrY - rect.top;
        const distX = Math.max(0, -x, x - rect.width);
        const distY = Math.max(0, -y, y - rect.height);
        const gap = Math.hypot(distX, distY);

        if (gap > PROXIMITE) {
          el.style.setProperty('--rb-spot-alpha', '0');
          el.style.setProperty('--rb-edge-alpha', '0');
          return;
        }

        const presence = gap === 0 ? 1 : Math.pow(1 - gap / PROXIMITE, 1.8);
        el.style.setProperty('--rb-sx', `${x.toFixed(1)}px`);
        el.style.setProperty('--rb-sy', `${y.toFixed(1)}px`);
        el.style.setProperty('--rb-spot-alpha', (gap === 0 ? 1 : presence * 0.35).toFixed(3));
        el.style.setProperty('--rb-edge-alpha', presence.toFixed(3));
      });
    }

    const planifier = () => {
      if (!raf) raf = global.requestAnimationFrame(peindre);
    };

    const surMove = (e) => {
      ptrX = e.clientX;
      ptrY = e.clientY;
      actif = true;
      planifier();
    };

    const surOut = (e) => {
      if (!e.relatedTarget) {
        actif = false;
        planifier();
      }
    };

    const surScroll = () => {
      if (actif) planifier();
    };

    scanner();
    global.addEventListener('pointermove', surMove, { passive: true });
    document.addEventListener('pointerout', surOut, { passive: true });
    global.addEventListener('scroll', surScroll, { passive: true });

    nettoyages.push(() => {
      if (raf) global.cancelAnimationFrame(raf);
      global.removeEventListener('pointermove', surMove);
      document.removeEventListener('pointerout', surOut);
      global.removeEventListener('scroll', surScroll);
      cartes.clear();
    });

    return scanner;
  }

  /* -------------------------------------------------------------------
     2. React Bits DotGrid (Matrice interactive dans #adn-ingenierie)
     ------------------------------------------------------------------- */
  function monterDotGrid(racine, reduireMouvement, nettoyages) {
    const zone = racine.querySelector('.eco-section');
    if (!zone) return;

    let canvas = zone.querySelector('.rb-dotgrid-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'rb-dotgrid-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      zone.insertBefore(canvas, zone.firstChild);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let mx = -9999;
    let my = -9999;
    let raf = 0;
    let detruit = false;
    const ESPACE = 28;
    const RAYON_INFLUENCE = 135;

    function mesurer() {
      const r = zone.getBoundingClientRect();
      w = Math.max(1, Math.floor(r.width));
      h = Math.max(1, Math.floor(r.height));
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }

    function dessiner() {
      raf = 0;
      if (detruit) return;
      if (!w || !h) mesurer();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cols = Math.ceil(w / ESPACE);
      const rows = Math.ceil(h / ESPACE);

      for (let r = 0; r <= rows; r++) {
        const y0 = r * ESPACE + 14;
        if (y0 > h) continue;
        for (let c = 0; c <= cols; c++) {
          const x0 = c * ESPACE + 14;
          if (x0 > w) continue;

          const dx = x0 - mx;
          const dy = y0 - my;
          const dist = Math.hypot(dx, dy);

          let x = x0;
          let y = y0;
          let taille = 1.25;
          let style = 'rgba(22, 35, 63, 0.11)';

          if (!reduireMouvement && dist < RAYON_INFLUENCE) {
            const force = Math.pow(1 - dist / RAYON_INFLUENCE, 2);
            const repousse = dist > 0.1 ? (force * 5.5) / dist : 0;
            x += dx * repousse;
            y += dy * repousse;
            taille = 1.25 + force * 2.1;
            style =
              (r + c) % 2 === 0
                ? `rgba(34, 154, 84, ${(0.22 + force * 0.62).toFixed(3)})`
                : `rgba(2, 132, 199, ${(0.22 + force * 0.62).toFixed(3)})`;
          }

          ctx.beginPath();
          ctx.arc(x, y, taille, 0, Math.PI * 2);
          ctx.fillStyle = style;
          ctx.fill();
        }
      }
    }

    mesurer();
    dessiner();

    const surResize = () => {
      mesurer();
      dessiner();
    };
    global.addEventListener('resize', surResize, { passive: true });
    nettoyages.push(() => {
      detruit = true;
      if (raf) global.cancelAnimationFrame(raf);
      global.removeEventListener('resize', surResize);
    });

    if (reduireMouvement) return;

    const surMove = (e) => {
      const rect = zone.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
      if (!raf) raf = global.requestAnimationFrame(dessiner);
    };
    const surLeave = () => {
      mx = -9999;
      my = -9999;
      if (!raf) raf = global.requestAnimationFrame(dessiner);
    };

    zone.addEventListener('pointermove', surMove, { passive: true });
    zone.addEventListener('pointerleave', surLeave, { passive: true });
    nettoyages.push(() => {
      zone.removeEventListener('pointermove', surMove);
      zone.removeEventListener('pointerleave', surLeave);
    });
  }

  /* -------------------------------------------------------------------
     3. React Bits RotatingText (pour [data-rb-rotating] sur index.php)
     ------------------------------------------------------------------- */
  function brancherRotatingText(racine, reduireMouvement, nettoyages) {
    if (reduireMouvement) return;
    racine.querySelectorAll('[data-rb-rotating]').forEach((el) => {
      if (el.dataset.rbRotInit === '1') return;
      el.dataset.rbRotInit = '1';

      let mots = [];
      try {
        mots = JSON.parse(el.dataset.rbRotating || '[]');
      } catch {
        mots = [];
      }
      if (mots.length < 2) return;

      let idx = 0;
      let timerSortie = 0;
      const intervalle = global.setInterval(() => {
        el.classList.add('rb-rotating--sortie');
        timerSortie = global.setTimeout(() => {
          idx = (idx + 1) % mots.length;
          el.textContent = mots[idx];
          el.classList.remove('rb-rotating--sortie');
          el.classList.add('rb-rotating--entree');
          global.requestAnimationFrame(() => {
            global.requestAnimationFrame(() => {
              el.classList.remove('rb-rotating--entree');
            });
          });
        }, 220);
      }, 3100);

      nettoyages.push(() => {
        global.clearInterval(intervalle);
        if (timerSortie) global.clearTimeout(timerSortie);
        delete el.dataset.rbRotInit;
      });
    });
  }

  /* -------------------------------------------------------------------
     4. React Bits CountUp (animation fluide des chiffres clés)
     ------------------------------------------------------------------- */
  function brancherCountUp(racine, reduireMouvement, nettoyages) {
    if (reduireMouvement || !('IntersectionObserver' in global)) return () => {};

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const el = en.target;
          obs.unobserve(el);
          if (el.dataset.rbCountDone === '1') return;
          el.dataset.rbCountDone = '1';

          const texteFinal = (el.textContent || '').trim();
          const m = texteFinal.match(/^([^\d]*)(\d+(?:[.,]\d+)?)(.*)$/);
          if (!m) return;

          const prefixe = m[1];
          const brut = m[2];
          const suffixe = m[3];
          const cible = parseFloat(brut.replace(',', '.'));
          if (!Number.isFinite(cible) || cible <= 0) return;

          const decimales = brut.includes('.') || brut.includes(',') ? 1 : 0;
          const debut = global.performance ? global.performance.now() : Date.now();
          const duree = 1150;

          const etape = (maintenant) => {
            const t = Math.min(1, (maintenant - debut) / duree);
            const ease = 1 - Math.pow(1 - t, 3);
            const val = cible * ease;
            const affiche = decimales
              ? val.toFixed(decimales)
              : String(Math.round(val));
            el.textContent = `${prefixe}${affiche}${suffixe}`;
            if (t < 1) {
              global.requestAnimationFrame(etape);
            } else {
              el.textContent = texteFinal;
            }
          };
          global.requestAnimationFrame(etape);
        });
      },
      { threshold: 0.35 }
    );

    nettoyages.push(() => obs.disconnect());

    function scanner() {
      racine.querySelectorAll('.stat .valeur, .chiffre__valeur').forEach((el) => {
        if (el.dataset.rbCountObs === '1') return;
        el.dataset.rbCountObs = '1';
        obs.observe(el);
      });
    }

    scanner();
    return scanner;
  }

  /* -------------------------------------------------------------------
     5. React Bits ClickSpark (étincelles éco-numériques au clic)
     ------------------------------------------------------------------- */
  function brancherClickSpark(racine, reduireMouvement, nettoyages) {
    if (reduireMouvement) return;
    const COULEURS = ['#229a54', '#0ea5e9', '#4ade80', '#38bdf8'];
    let raf = 0;
    let detruit = false;
    const explosions = [];

    let calque = document.querySelector('.rb-clickspark-layer');
    if (!calque && document.body) {
      calque = document.createElement('canvas');
      calque.className = 'rb-clickspark-layer';
      calque.setAttribute('aria-hidden', 'true');
      document.body.appendChild(calque);
    }
    if (!calque) return;
    const ctx = calque.getContext('2d');
    if (!ctx) return;

    function redim() {
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      const w = global.innerWidth || 1;
      const h = global.innerHeight || 1;
      calque.width = Math.floor(w * dpr);
      calque.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    redim();

    function animer(now) {
      raf = 0;
      if (detruit) return;
      ctx.clearRect(0, 0, global.innerWidth || 1, global.innerHeight || 1);

      for (let i = explosions.length - 1; i >= 0; i--) {
        const b = explosions[i];
        const p = (now - b.debut) / 460;
        if (p >= 1) {
          explosions.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - p, 3);
        const fade = Math.pow(1 - p, 1.5);

        // Onde circulaire fine React Bits
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4 + ease * 22, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(34, 154, 84, ${(fade * 0.45).toFixed(3)})`;
        ctx.lineWidth = 1.2 * (1 - p);
        ctx.stroke();

        // 8 rayons lumineux
        for (let k = 0; k < b.rayons.length; k++) {
          const r = b.rayons[k];
          const d1 = ease * r.portee * 0.42;
          const d2 = ease * r.portee;
          ctx.beginPath();
          ctx.moveTo(b.x + Math.cos(r.angle) * d1, b.y + Math.sin(r.angle) * d1);
          ctx.lineTo(b.x + Math.cos(r.angle) * d2, b.y + Math.sin(r.angle) * d2);
          ctx.strokeStyle = r.couleur;
          ctx.globalAlpha = fade;
          ctx.lineWidth = 1.8 * (1 - p * 0.5);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      if (explosions.length > 0) {
        raf = global.requestAnimationFrame(animer);
      }
    }

    const surPointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target && e.target.closest('input, textarea, select')) return;
      const nb = 8;
      const rayons = Array.from({ length: nb }, (_, i) => ({
        angle: (i / nb) * Math.PI * 2 + (Math.random() - 0.5) * 0.25,
        portee: 20 + Math.random() * 10,
        couleur: COULEURS[i % COULEURS.length]
      }));
      explosions.push({
        x: e.clientX,
        y: e.clientY,
        debut: global.performance ? global.performance.now() : Date.now(),
        rayons
      });
      if (explosions.length > 5) explosions.shift();
      if (!raf) raf = global.requestAnimationFrame(animer);
    };

    global.addEventListener('resize', redim, { passive: true });
    document.addEventListener('pointerdown', surPointerDown, { passive: true });

    nettoyages.push(() => {
      detruit = true;
      if (raf) global.cancelAnimationFrame(raf);
      global.removeEventListener('resize', redim);
      document.removeEventListener('pointerdown', surPointerDown);
      explosions.length = 0;
      if (calque && calque.parentNode) calque.parentNode.removeChild(calque);
    });
  }

  /* -------------------------------------------------------------------
     Initialisation globale React Bits
     ------------------------------------------------------------------- */
  function initReactBits(racine = document) {
    if (!racine.querySelector('.hero')) return () => {};
    const nettoyages = [];
    const reduireMouvement = Boolean(
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    const scannerSpot = brancherSpotlightCards(racine, reduireMouvement, nettoyages);
    monterDotGrid(racine, reduireMouvement, nettoyages);
    brancherRotatingText(racine, reduireMouvement, nettoyages);
    const scannerCount = brancherCountUp(racine, reduireMouvement, nettoyages);
    brancherClickSpark(racine, reduireMouvement, nettoyages);

    if ('MutationObserver' in global && document.body) {
      let timer = 0;
      const mo = new MutationObserver(() => {
        if (timer) return;
        timer = global.setTimeout(() => {
          timer = 0;
          scannerSpot();
          scannerCount();
        }, 100);
      });
      mo.observe(document.body, { childList: true, subtree: true });
      nettoyages.push(() => {
        if (timer) global.clearTimeout(timer);
        mo.disconnect();
      });
    }

    return function detruire() {
      while (nettoyages.length) {
        const fn = nettoyages.pop();
        try {
          fn();
        } catch {
          /* nettoyage silencieux */
        }
      }
    };
  }

  global.LKReactBits = { init: initReactBits };

  if (typeof document !== 'undefined' && !global.__LK_NEXT_RB__) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => initReactBits(document), { once: true });
    } else {
      initReactBits(document);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
