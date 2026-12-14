/* =====================================================================
   LK-TECH — Moteur d'effets 3D institutionnels (Accueil PHP & Next.js)
   1. Scène 3D interactive dans le Hero (treillis d'ingénierie, dôme
      géodésique, anneau numérique/énergétique & impulsions lumineuses)
   2. Inclinaison 3D (Perspective Tilt) + reflet spéculaire dynamique
      sur l'ensemble des cartes et visuels de la page d'accueil
   3. Apparition 3D en profondeur & parallaxe douce au défilement
   ===================================================================== */
(function (global) {
  'use strict';

  const SELECTEURS_CARTES_3D = [
    '.hero__visuel',
    '.hero-visuel',
    '.hero-specialite',
    '.eco-pilier',
    '.presentation__image',
    '.apropos-visuel',
    '#collaborations .carte',
    '#specialites .specialite',
    '#specialites .carte',
    '#apropos .carte',
    '.solutions-detail__contenu',
    '.carte-service',
    '.etape',
    '.log-phare',
    '.log-carte',
    '.annonces-grille > div',
    '.appel--accueil .appel__inner',
    '#contact .info-bloc',
    '.cand-avantage',
    '.cand-pole',
    '.cand-accueil-cta'
  ].join(', ');

  const SELECTEURS_REVEAL_3D = [
    '.section__entete',
    '.eco-pilier',
    '.presentation__image',
    '.presentation__contenu',
    '.apropos-visuel',
    '.apropos-texte',
    '#collaborations .carte',
    '#specialites .specialite',
    '#specialites .carte',
    '#apropos .carte',
    '.solutions-detail',
    '.carte-service',
    '.etape',
    '.log-phare',
    '.log-carte',
    '.annonces-grille > div',
    '.appel--accueil .appel__inner',
    '#contact .info-bloc',
    '#contact .formulaire',
    '.cand-avantage',
    '.cand-pole',
    '.cand-accueil-cta'
  ].join(', ');

  const SELECTEURS_PARALLAXE = [
    '.hero__visuel',
    '.hero-visuel',
    '.presentation__image',
    '.apropos-visuel'
  ].join(', ');

  function detecterThemeClair(el) {
    try {
      const bg = global.getComputedStyle(el).backgroundColor || '';
      const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
      if (!m) return false;
      const r = Number(m[1]);
      const g = Number(m[2]);
      const b = Number(m[3]);
      const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      return luminance > 0.6;
    } catch {
      return false;
    }
  }

  /* -------------------------------------------------------------------
     Construction de la géométrie 3D d'ingénierie LK-TECH
     - Dôme géodésique / structure spatiale (Architecture & Génie Civil)
     - Tour / noyau treillis interne (BIM / Stricto)
     - Anneau orbital (Informatique & Énergie renouvelable)
     ------------------------------------------------------------------- */
  function creerGeometrieIngenierie() {
    const sommets = [];
    const aretes = [];
    const cleArete = new Set();

    function ajouterArete(i, j, groupe) {
      if (i === j) return;
      const a = Math.min(i, j);
      const b = Math.max(i, j);
      const cle = `${a}-${b}`;
      if (cleArete.has(cle)) return;
      cleArete.add(cle);
      aretes.push({ a, b, groupe });
    }

    // 1. Icosaèdre subdivisé léger (structure spatiale externe, rayon 1.0)
    const phi = (1 + Math.sqrt(5)) / 2;
    const baseIco = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
    ].map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return { x: x / len, y: y / len, z: z / len, groupe: 'dome' };
    });

    baseIco.forEach((v) => sommets.push(v));
    for (let i = 0; i < baseIco.length; i++) {
      for (let j = i + 1; j < baseIco.length; j++) {
        const d = Math.hypot(
          baseIco[i].x - baseIco[j].x,
          baseIco[i].y - baseIco[j].y,
          baseIco[i].z - baseIco[j].z
        );
        if (d < 1.15) ajouterArete(i, j, 'dome');
      }
    }

    // 2. Noyau architectural / treillis cubique interne (rayon ~0.48)
    const debutCube = sommets.length;
    const c = 0.36;
    for (const sx of [-c, c]) {
      for (const sy of [-c, c]) {
        for (const sz of [-c, c]) {
          sommets.push({ x: sx, y: sy, z: sz, groupe: 'noyau' });
        }
      }
    }
    for (let i = 0; i < 8; i++) {
      for (let j = i + 1; j < 8; j++) {
        const diff =
          (sommets[debutCube + i].x !== sommets[debutCube + j].x ? 1 : 0) +
          (sommets[debutCube + i].y !== sommets[debutCube + j].y ? 1 : 0) +
          (sommets[debutCube + i].z !== sommets[debutCube + j].z ? 1 : 0);
        // Arêtes du cube + contreventements diagonaux d'ingénierie
        if (diff === 1 || (diff === 2 && (i + j) % 2 === 0)) {
          ajouterArete(debutCube + i, debutCube + j, 'noyau');
        }
      }
    }

    // Haubans reliant le noyau BTP/BIM au dôme externe
    for (let i = 0; i < 8; i++) {
      let meilleur = 0;
      let distMin = Infinity;
      for (let j = 0; j < 12; j++) {
        const d = Math.hypot(
          sommets[debutCube + i].x - sommets[j].x,
          sommets[debutCube + i].y - sommets[j].y,
          sommets[debutCube + i].z - sommets[j].z
        );
        if (d < distMin) {
          distMin = d;
          meilleur = j;
        }
      }
      ajouterArete(debutCube + i, meilleur, 'hauban');
    }

    // 3. Anneau orbital énergétique & numérique (16 noeuds, rayon 1.32)
    const debutAnneau = sommets.length;
    const nbAnneau = 16;
    for (let k = 0; k < nbAnneau; k++) {
      const ang = (k / nbAnneau) * Math.PI * 2;
      sommets.push({
        x: Math.cos(ang) * 1.32,
        y: Math.sin(ang) * 0.22,
        z: Math.sin(ang) * 1.32,
        groupe: 'anneau'
      });
    }
    for (let k = 0; k < nbAnneau; k++) {
      ajouterArete(debutAnneau + k, debutAnneau + ((k + 1) % nbAnneau), 'anneau');
    }

    // Impulsions lumineuses circulant le long des arêtes
    const impulsions = Array.from({ length: 10 }, (_, idx) => ({
      areteIndex: (idx * 7) % aretes.length,
      t: (idx * 0.13) % 1,
      vitesse: 0.005 + (idx % 4) * 0.0018
    }));

    return { sommets, aretes, impulsions };
  }

  function monterSceneHero3D(hero, reduireMouvement, nettoyages) {
    if (!hero) return;
    let canvas = hero.querySelector('.hero-3d-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'hero-3d-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      hero.insertBefore(canvas, hero.firstChild);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const geo = creerGeometrieIngenierie();
    let largeur = 0;
    let hauteur = 0;
    let dpr = 1;
    let themeClair = detecterThemeClair(hero);
    let visible = true;
    let rafId = 0;

    let rotY = 0.42;
    let rotX = -0.24;
    let cibleSourisX = 0;
    let cibleSourisY = 0;
    let sourisX = 0;
    let sourisY = 0;
    let scrollDecalage = 0;

    function redimensionner() {
      const rect = hero.getBoundingClientRect();
      largeur = Math.max(1, Math.floor(rect.width));
      hauteur = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(largeur * dpr);
      canvas.height = Math.floor(hauteur * dpr);
      themeClair = detecterThemeClair(hero);
    }

    function projeter(p, angleX, angleY, angleNoyau, rayonBase, cx, cy) {
      let x = p.x;
      let y = p.y;
      let z = p.z;

      // Contre-rotation subtile du noyau interne pour renforcer la parallaxe 3D
      if (p.groupe === 'noyau') {
        const cn = Math.cos(angleNoyau);
        const sn = Math.sin(angleNoyau);
        const nx = x * cn - z * sn;
        const nz = x * sn + z * cn;
        x = nx;
        z = nz;
      }

      // Rotation Y
      const cyRot = Math.cos(angleY);
      const syRot = Math.sin(angleY);
      const x1 = x * cyRot - z * syRot;
      const z1 = x * syRot + z * cyRot;

      // Rotation X
      const cxRot = Math.cos(angleX);
      const sxRot = Math.sin(angleX);
      const y2 = y * cxRot - z1 * sxRot;
      const z2 = y * sxRot + z1 * cxRot;

      const fov = 3.6;
      const echelle = fov / (fov + z2 + 1.55);
      return {
        sx: cx + x1 * rayonBase * echelle,
        sy: cy + y2 * rayonBase * echelle,
        z: z2,
        echelle
      };
    }

    function dessinerFrame(animer) {
      if (!largeur || !hauteur) redimensionner();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, largeur, hauteur);

      sourisX += (cibleSourisX - sourisX) * 0.06;
      sourisY += (cibleSourisY - sourisY) * 0.06;

      if (animer) {
        rotY += 0.0032;
      }

      const angleY = rotY + sourisX * 0.48;
      const angleX = rotX + sourisY * 0.34 + scrollDecalage * 0.00045;
      const angleNoyau = -rotY * 1.45;

      // Positionnement équilibré côté visuel sur grand écran, centré sur mobile
      const cx = largeur > 920 ? largeur * 0.72 : largeur * 0.52;
      const cy = hauteur * 0.5;
      const rayonBase = Math.min(largeur, hauteur) * (largeur > 920 ? 0.44 : 0.38);

      // Halo volumétrique d'arrière-plan 3D (Écologie + Numérique + Ingénierie)
      const halo = ctx.createRadialGradient(cx, cy, rayonBase * 0.06, cx, cy, rayonBase * 1.3);
      if (themeClair) {
        halo.addColorStop(0, 'rgba(46, 158, 91, 0.14)');
        halo.addColorStop(0.5, 'rgba(14, 165, 233, 0.075)');
        halo.addColorStop(1, 'rgba(242, 247, 243, 0)');
      } else {
        halo.addColorStop(0, 'rgba(46, 158, 91, 0.25)');
        halo.addColorStop(0.5, 'rgba(56, 189, 248, 0.11)');
        halo.addColorStop(1, 'rgba(15, 31, 46, 0)');
      }
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, largeur, hauteur);

      const projetes = geo.sommets.map((s) =>
        projeter(s, angleX, angleY, angleNoyau, rayonBase, cx, cy)
      );

      // Tri des arêtes de l'arrière vers l'avant (profondeur Z réelle)
      const aretesTriees = geo.aretes
        .map((ar, index) => ({
          ...ar,
          index,
          zMoy: (projetes[ar.a].z + projetes[ar.b].z) * 0.5
        }))
        .sort((u, v) => v.zMoy - u.zMoy);

      for (const ar of aretesTriees) {
        const p1 = projetes[ar.a];
        const p2 = projetes[ar.b];
        const prof = Math.max(0.14, Math.min(1, (1.45 - ar.zMoy) / 2.6));

        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);

        if (themeClair) {
          if (ar.groupe === 'noyau') {
            ctx.strokeStyle = `rgba(34, 154, 84, ${(0.42 * prof).toFixed(3)})`;
            ctx.lineWidth = 1.4;
          } else if (ar.groupe === 'anneau') {
            ctx.strokeStyle = `rgba(2, 132, 199, ${(0.28 * prof).toFixed(3)})`;
            ctx.lineWidth = 1.1;
          } else {
            ctx.strokeStyle = `rgba(22, 35, 63, ${(0.23 * prof).toFixed(3)})`;
            ctx.lineWidth = 1.15;
          }
        } else if (ar.groupe === 'noyau') {
          ctx.strokeStyle = `rgba(74, 222, 128, ${(0.52 * prof).toFixed(3)})`;
          ctx.lineWidth = 1.45;
        } else if (ar.groupe === 'anneau') {
          ctx.strokeStyle = `rgba(56, 189, 248, ${(0.38 * prof).toFixed(3)})`;
          ctx.lineWidth = 1.15;
        } else {
          ctx.strokeStyle = `rgba(167, 243, 208, ${(0.29 * prof).toFixed(3)})`;
          ctx.lineWidth = 1.15;
        }
        ctx.stroke();
      }

      // Impulsions énergétiques (vert écologie) & numériques (cyan digital)
      if (animer) {
        for (let k = 0; k < geo.impulsions.length; k++) {
          const imp = geo.impulsions[k];
          imp.t += imp.vitesse;
          if (imp.t >= 1) {
            imp.t = 0;
            imp.areteIndex = (imp.areteIndex + 5) % geo.aretes.length;
          }
          const ar = geo.aretes[imp.areteIndex];
          const p1 = projetes[ar.a];
          const p2 = projetes[ar.b];
          const ix = p1.sx + (p2.sx - p1.sx) * imp.t;
          const iy = p1.sy + (p2.sy - p1.sy) * imp.t;

          ctx.beginPath();
          ctx.arc(ix, iy, 2.5 * ((p1.echelle + p2.echelle) * 0.5), 0, Math.PI * 2);
          if (k % 2 === 0) {
            ctx.fillStyle = themeClair ? 'rgba(34, 154, 84, 0.9)' : 'rgba(74, 222, 128, 0.95)';
          } else {
            ctx.fillStyle = themeClair ? 'rgba(2, 132, 199, 0.88)' : 'rgba(56, 189, 248, 0.95)';
          }
          ctx.fill();
        }
      }

      // Noeuds structurels 3D
      for (let i = 0; i < projetes.length; i++) {
        const p = projetes[i];
        const prof = Math.max(0.18, Math.min(1, (1.45 - p.z) / 2.5));
        const groupe = geo.sommets[i].groupe;
        const rayon = (groupe === 'noyau' ? 3.1 : groupe === 'dome' ? 2.5 : 1.9) * p.echelle;

        ctx.beginPath();
        ctx.arc(p.sx, p.sy, rayon, 0, Math.PI * 2);
        if (themeClair) {
          ctx.fillStyle =
            groupe === 'noyau'
              ? `rgba(46, 158, 91, ${(0.72 * prof).toFixed(3)})`
              : `rgba(22, 35, 63, ${(0.45 * prof).toFixed(3)})`;
        } else {
          ctx.fillStyle =
            groupe === 'noyau'
              ? `rgba(126, 226, 168, ${(0.88 * prof).toFixed(3)})`
              : `rgba(226, 232, 240, ${(0.62 * prof).toFixed(3)})`;
        }
        ctx.fill();
      }
    }

    function boucle() {
      if (!visible) {
        rafId = 0;
        return;
      }
      dessinerFrame(true);
      rafId = global.requestAnimationFrame(boucle);
    }

    redimensionner();
    dessinerFrame(false);

    const surResize = () => {
      redimensionner();
      if (reduireMouvement || !visible) dessinerFrame(false);
    };
    global.addEventListener('resize', surResize, { passive: true });
    nettoyages.push(() => global.removeEventListener('resize', surResize));

    if (reduireMouvement) return;

    const surPointeur = (e) => {
      const rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      cibleSourisX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      cibleSourisY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const surSortie = () => {
      cibleSourisX = 0;
      cibleSourisY = 0;
    };
    const surScroll = () => {
      scrollDecalage = global.scrollY || 0;
    };

    hero.addEventListener('pointermove', surPointeur, { passive: true });
    hero.addEventListener('pointerleave', surSortie, { passive: true });
    global.addEventListener('scroll', surScroll, { passive: true });
    nettoyages.push(() => {
      hero.removeEventListener('pointermove', surPointeur);
      hero.removeEventListener('pointerleave', surSortie);
      global.removeEventListener('scroll', surScroll);
    });

    if ('IntersectionObserver' in global) {
      const obs = new IntersectionObserver(
        (entries) => {
          visible = entries.some((en) => en.isIntersecting);
          if (visible && !rafId) rafId = global.requestAnimationFrame(boucle);
        },
        { threshold: 0.02 }
      );
      obs.observe(hero);
      nettoyages.push(() => obs.disconnect());
    }

    if (!rafId) {
      rafId = global.requestAnimationFrame(boucle);
    }
    nettoyages.push(() => {
      visible = false;
      if (rafId) global.cancelAnimationFrame(rafId);
      rafId = 0;
    });
  }

  /* -------------------------------------------------------------------
     Inclinaison 3D interactive (Perspective Tilt + Reflet spéculaire)
     ------------------------------------------------------------------- */
  function brancherTilt3D(racine, reduireMouvement, nettoyages) {
    if (reduireMouvement) return () => {};
    const pointeurFin =
      global.matchMedia && global.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!pointeurFin) return () => {};

    function amplitudeMax(el) {
      if (
        el.classList.contains('log-phare') ||
        el.classList.contains('cand-accueil-cta') ||
        el.classList.contains('appel__inner') ||
        el.classList.contains('solutions-detail__contenu')
      ) {
        return 2.6;
      }
      if (
        el.classList.contains('hero__visuel') ||
        el.classList.contains('hero-visuel') ||
        el.classList.contains('presentation__image') ||
        el.classList.contains('apropos-visuel')
      ) {
        return 4.5;
      }
      return 6.2;
    }

    function attacherCarte(el) {
      if (el.dataset.lkTiltInit === '1') return;
      el.dataset.lkTiltInit = '1';
      el.classList.add('lk-tilt-3d');

      let raf = 0;
      let cibleRx = 0;
      let cibleRy = 0;
      let cibleTz = 0;
      let rx = 0;
      let ry = 0;
      let tz = 0;
      let survol = false;
      let detruit = false;

      function animerCarte() {
        if (detruit) {
          raf = 0;
          return;
        }
        rx += (cibleRx - rx) * 0.16;
        ry += (cibleRy - ry) * 0.16;
        tz += (cibleTz - tz) * 0.16;

        el.style.setProperty('--lk-rx', `${rx.toFixed(2)}deg`);
        el.style.setProperty('--lk-ry', `${ry.toFixed(2)}deg`);
        el.style.setProperty('--lk-tz', `${tz.toFixed(2)}px`);

        const encoreActif =
          survol || Math.abs(rx) > 0.04 || Math.abs(ry) > 0.04 || Math.abs(tz) > 0.1;
        if (encoreActif) {
          raf = global.requestAnimationFrame(animerCarte);
        } else {
          el.style.setProperty('--lk-rx', '0deg');
          el.style.setProperty('--lk-ry', '0deg');
          el.style.setProperty('--lk-tz', '0px');
          el.classList.remove('lk-tilt-actif');
          raf = 0;
        }
      }

      const surEntree = () => {
        if (global.innerWidth <= 768) return;
        if (el.querySelector('details[open]')) return;
        survol = true;
        el.classList.add('lk-tilt-actif');
        if (!raf) raf = global.requestAnimationFrame(animerCarte);
      };

      const surMouvement = (e) => {
        if (global.innerWidth <= 768) return;
        if (el.querySelector('details[open]')) {
          cibleRx = 0;
          cibleRy = 0;
          cibleTz = 0;
          return;
        }
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        const maxDeg = amplitudeMax(el);

        cibleRy = (px - 0.5) * 2 * maxDeg;
        cibleRx = (0.5 - py) * 2 * maxDeg;
        cibleTz = maxDeg > 4 ? 6 : 3;

        el.style.setProperty('--lk-gx', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--lk-gy', `${(py * 100).toFixed(1)}%`);
        if (!raf) raf = global.requestAnimationFrame(animerCarte);
      };

      const surSortie = () => {
        survol = false;
        cibleRx = 0;
        cibleRy = 0;
        cibleTz = 0;
        if (!raf) raf = global.requestAnimationFrame(animerCarte);
      };

      el.addEventListener('pointerenter', surEntree, { passive: true });
      el.addEventListener('pointermove', surMouvement, { passive: true });
      el.addEventListener('pointerleave', surSortie, { passive: true });

      nettoyages.push(() => {
        detruit = true;
        survol = false;
        if (raf) global.cancelAnimationFrame(raf);
        raf = 0;
        el.removeEventListener('pointerenter', surEntree);
        el.removeEventListener('pointermove', surMouvement);
        el.removeEventListener('pointerleave', surSortie);
        delete el.dataset.lkTiltInit;
      });
    }

    function scanner() {
      racine.querySelectorAll(SELECTEURS_CARTES_3D).forEach(attacherCarte);
    }

    scanner();
    return scanner;
  }

  /* -------------------------------------------------------------------
     Apparition 3D au scroll + parallaxe douce des visuels
     ------------------------------------------------------------------- */
  function brancherScroll3D(racine, reduireMouvement, nettoyages) {
    if (reduireMouvement || !('IntersectionObserver' in global)) {
      return () => {};
    }

    document.documentElement.classList.add('lk-3d-pret');
    nettoyages.push(() => document.documentElement.classList.remove('lk-3d-pret'));

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('lk-3d-visible');
            obs.unobserve(en.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -32px 0px' }
    );
    nettoyages.push(() => obs.disconnect());

    function scannerReveal() {
      const elements = racine.querySelectorAll(SELECTEURS_REVEAL_3D);
      let compteurRang = 0;
      let dernierParent = null;

      elements.forEach((el) => {
        if (el.dataset.lkRevealInit === '1') return;
        el.dataset.lkRevealInit = '1';

        if (el.parentElement !== dernierParent) {
          dernierParent = el.parentElement;
          compteurRang = 0;
        } else {
          compteurRang = (compteurRang + 1) % 4;
        }
        el.style.setProperty('--lk-delai', `${compteurRang * 65}ms`);
        el.classList.add('lk-reveal-3d');

        // Tout élément déjà présent dans la fenêtre initiale s'affiche immédiatement
        const rect = el.getBoundingClientRect();
        if (rect.top < global.innerHeight * 0.96) {
          el.classList.add('lk-3d-visible');
        } else {
          obs.observe(el);
        }
      });
    }

    scannerReveal();

    // Parallaxe verticale subtile sur les grands blocs visuels
    let rafScroll = 0;
    const mettreAJourParallaxe = () => {
      rafScroll = 0;
      if (global.innerWidth <= 768) return;
      const hFenetre = global.innerHeight || 800;
      racine.querySelectorAll(SELECTEURS_PARALLAXE).forEach((vis) => {
        const rect = vis.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > hFenetre + 100) return;
        const progression = (rect.top + rect.height * 0.5 - hFenetre * 0.5) / hFenetre;
        const decalage = Math.max(-14, Math.min(14, -progression * 18));
        vis.style.setProperty('--lk-parallaxe-y', `${decalage.toFixed(1)}px`);
      });
    };

    const surScroll = () => {
      if (!rafScroll) rafScroll = global.requestAnimationFrame(mettreAJourParallaxe);
    };
    global.addEventListener('scroll', surScroll, { passive: true });
    mettreAJourParallaxe();

    nettoyages.push(() => {
      if (rafScroll) global.cancelAnimationFrame(rafScroll);
      global.removeEventListener('scroll', surScroll);
    });

    return scannerReveal;
  }

  /* -------------------------------------------------------------------
     Point d'entrée public : init() / destroy()
     ------------------------------------------------------------------- */
  function initEffets3D(racine = document) {
    const hero = racine.querySelector('.hero');
    if (!hero) return () => {};

    const nettoyages = [];
    const reduireMouvement = Boolean(
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    monterSceneHero3D(hero, reduireMouvement, nettoyages);
    const scannerTilt = brancherTilt3D(racine, reduireMouvement, nettoyages);
    const scannerReveal = brancherScroll3D(racine, reduireMouvement, nettoyages);

    // Surveille les cartes injectées dynamiquement (ex: site.js sur index.php ou filtres)
    if ('MutationObserver' in global && racine.body !== null) {
      let timerMut = 0;
      const cibleObs = racine === document ? document.body : racine;
      if (cibleObs) {
        const mo = new MutationObserver(() => {
          if (timerMut) return;
          timerMut = global.setTimeout(() => {
            timerMut = 0;
            scannerTilt();
            scannerReveal();
          }, 90);
        });
        mo.observe(cibleObs, { childList: true, subtree: true });
        nettoyages.push(() => {
          if (timerMut) global.clearTimeout(timerMut);
          mo.disconnect();
        });
      }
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

  global.LKEffets3D = { init: initEffets3D };

  // Auto-initialisation sur index.php (hors Next.js où Effets3DAccueil pilote le cycle de vie)
  if (typeof document !== 'undefined' && !global.__LK_NEXT_3D__) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => initEffets3D(document), { once: true });
    } else {
      initEffets3D(document);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
