// Shared by the build and the browser: page addresses, languages and the site's own address.
export type Lang = 'en' | 'ar';

/** Where the site lives. Set SITE_URL at build time once the domain is decided. */
export const SITE = (process.env.SITE_URL || '').replace(/\/$/, '');
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const slug = (name: string) =>
  name.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The home page or a country's page. One per country: other years and the language change inside it. */
export const pagePath = (countrySlug?: string) => `/${countrySlug ? `${countrySlug}/` : ''}`;

/** The country to start with when nothing is saved: the browser's own region, else a sensible default per language. */
export const FALLBACK: Record<Lang, string> = { en: 'US', ar: 'EG' };
