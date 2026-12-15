import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../fonts.css';
import '../globals.css';
import { BASE, LANGS, SITE, isLang } from '../../lib/site.ts';

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));
export const metadata: Metadata = {
  metadataBase: new URL(SITE + BASE),
  manifest: `${BASE}/manifest.webmanifest`,
  icons: { icon: `${BASE}/favicon.svg`, apple: `${BASE}/icon-1024.png` },
  appleWebApp: { capable: true, title: 'Holidaisy', statusBarStyle: 'default' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#D5F2E6' };

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const l = isLang(lang) ? lang : 'en';
  return (
    <html lang={l} dir={l === 'ar' ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <body>
        {children}
      </body>
    </html>
  );
}
