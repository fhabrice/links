'use client';

import { useEffect, useState } from 'react';

/**
 * Boutons « Copier le lien », « Partager… » (Web Share API si disponible)
 * et « Imprimer / PDF » de la page portfolio du fondateur.
 * Les liens WhatsApp / LinkedIn / e-mail sont rendus côté serveur.
 */
export default function PartageFondateur({ titre }) {
  const [url, setUrl] = useState('');
  const [copie, setCopie] = useState(false);
  const [peutPartager, setPeutPartager] = useState(false);

  useEffect(() => {
    setUrl(window.location.href);
    setPeutPartager(typeof navigator !== 'undefined' && Boolean(navigator.share));
  }, []);

  async function copier() {
    const lien = url || window.location.href;
    try {
      await navigator.clipboard.writeText(lien);
      setCopie(true);
      setTimeout(() => setCopie(false), 2500);
    } catch {
      // Repli : sélection du lien affiché dans la barre de partage.
      const zone = document.querySelector('.fo-partage__lien');
      if (zone) {
        const range = document.createRange();
        range.selectNodeContents(zone);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
  }

  async function partager() {
    const lien = url || window.location.href;
    try {
      await navigator.share({ title: titre, url: lien });
    } catch {
      /* partage annulé par l'utilisateur : rien à faire */
    }
  }

  return (
    <>
      <button type="button" className="fo-partage__btn" onClick={copier} aria-live="polite">
        {copie ? '✅ Lien copié !' : '🔗 Copier le lien'}
      </button>
      {peutPartager && (
        <button type="button" className="fo-partage__btn" onClick={partager}>
          📤 Partager…
        </button>
      )}
      <button type="button" className="fo-partage__btn" onClick={() => window.print()}>
        🖨️ Imprimer / PDF
      </button>
    </>
  );
}
