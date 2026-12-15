// Shared by the build and the browser: page addresses, languages and the site's own address.
export const LANGS = ['en', 'ar'] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (x: string): x is Lang => (LANGS as readonly string[]).includes(x);

/** Where the site lives. Set SITE_URL at build time once the domain is decided. */
export const SITE = (process.env.SITE_URL || '').replace(/\/$/, '');
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const slug = (name: string) =>
  name.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** A country's page; the first plan year has no year in its address. */
export const pagePath = (lang: Lang, countrySlug?: string, year?: number, firstYear?: number) =>
  `/${lang}/${countrySlug ? `${countrySlug}/` : ''}${countrySlug && year && year !== firstYear ? `${year}/` : ''}`;

/** The country to start with when nothing is saved: the browser's own region, else a sensible default per language. */
export const FALLBACK: Record<Lang, string> = { en: 'US', ar: 'EG' };
