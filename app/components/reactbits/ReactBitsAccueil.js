'use client';

import { useEffect } from 'react';

export default function ReactBitsAccueil() {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    window.__LK_NEXT_RB__ = true;
    let detruire = null;
    let annule = false;

    import('../../../assets/js/reactbits-ui.js').then(() => {
      if (annule) return;
      if (window.LKReactBits && typeof window.LKReactBits.init === 'function') {
        detruire = window.LKReactBits.init(document);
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
