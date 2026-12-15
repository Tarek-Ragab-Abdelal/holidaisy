import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './fonts.css';
import './globals.css';
import { BASE, SITE } from '../lib/site.ts';

export const metadata: Metadata = {
  metadataBase: new URL(SITE + BASE),
  manifest: `${BASE}/manifest.webmanifest`,
  icons: { icon: `${BASE}/favicon.svg`, apple: `${BASE}/icon-1024.png` },
  appleWebApp: { capable: true, title: 'Holidaisy', statusBarStyle: 'default' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#D5F2E6' };

// Pages are written in English; the script in page-parts.tsx changes lang and dir before anything is drawn.
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body>
        {children}
      </body>
    </html>
  );
}
