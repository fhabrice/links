import './globals.css';
import '../assets/css/responsive.css';

export const metadata = {
  // Base absolue : les URL canoniques et Open Graph relatives des pages
  // (ex. /fondateur?lang=en) deviennent absolues pour Google et les IA.
  metadataBase: new URL('https://www.linksmartec.com'),
  title: 'LK-TECH | Construire, digitaliser et connecter vos projets',
  description:
    "LK-TECH accompagne vos projets en construction, solutions digitales et énergie renouvelable. Goma, Nord-Kivu, RDC.",
  robots: { index: true, follow: true },
  icons: { icon: '/favicon.svg' }
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
