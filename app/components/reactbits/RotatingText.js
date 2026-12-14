'use client';

import { useEffect, useState } from 'react';

export default function RotatingText({
  texts = [],
  interval = 3100,
  className = ''
}) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState('stable');

  useEffect(() => {
    if (!texts || texts.length < 2) return undefined;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    let timerSortie = 0;
    const id = window.setInterval(() => {
      setPhase('sortie');
      timerSortie = window.setTimeout(() => {
        setIndex((prev) => (prev + 1) % texts.length);
        setPhase('entree');
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            setPhase('stable');
          });
        });
      }, 220);
    }, interval);

    return () => {
      window.clearInterval(id);
      if (timerSortie) window.clearTimeout(timerSortie);
    };
  }, [texts, interval]);

  const cls = [
    'rb-rotating',
    phase === 'sortie' ? 'rb-rotating--sortie' : '',
    phase === 'entree' ? 'rb-rotating--entree' : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  return <span className={cls}>{texts[index] || ''}</span>;
}
