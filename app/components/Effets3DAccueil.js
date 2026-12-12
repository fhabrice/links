'use client';

import { useEffect } from 'react';

export default function Effets3DAccueil() {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    window.__LK_NEXT_3D__ = true;
    let detruire = null;
    let annule = false;

    import('../../assets/js/effets-3d.js').then(() => {
      if (annule) return;
      if (window.LKEffets3D && typeof window.LKEffets3D.init === 'function') {
        detruire = window.LKEffets3D.init(document);
      }
    });

    return () => {
      annule = true;
      if (typeof detruire === 'function') {
        detruire();
      }
    };
  }, []);

  return null;
}
