// app/layout.jsx (replacement). Changes: Inter now loads weights 300 and 800 (the recap needs them),
// and body uses font-sans. Map Tailwind `fontFamily.sans` to var(--font-body) (see README).
import { Space_Grotesk, IBM_Plex_Mono, Inter } from 'next/font/google';
import './globals.css';

const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-heading', display: 'swap' });
const ibmPlexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' });
const inter = Inter({ subsets: ['latin'], weight: ['300', '400', '500', '600', '800'], variable: '--font-body', display: 'swap' });

export const metadata = {
  title: 'Python9ja Code Archive',
  description: 'The annual code archive of the Python9ja developer community.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${ibmPlexMono.variable} ${inter.variable}`}>
      <body className="font-sans antialiased min-h-screen">{children}</body>
    </html>
  );
}
