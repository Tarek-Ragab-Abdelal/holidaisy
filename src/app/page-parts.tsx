// Shared by every page: the plan worked out at build time, the page's tags, and the app with its data.
import type { Metadata } from 'next';
import fs from 'node:fs';
import path from 'node:path';
import Holidaisy from './Holidaisy.tsx';
import { defaults } from '../lib/settings.ts';
import { build } from '../model.ts';
import { makeI18n, weekStart } from '../i18n.ts';
import { bySlug, buildDay, countries, getCountry, getSchool, planYears } from '../lib/data.ts';
import { BASE, FALLBACK, LANGS, SITE, pagePath, type Lang } from '../lib/site.ts';

const schools = (): string[] => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public/school/index.json'), 'utf8'));
const en = makeI18n('en', 'US'), ar = makeI18n('ar', 'EG');
// Names and week starts are worked out here, once, so every browser shows the same thing as the page.
const places = () => countries().map((c) => ({ c: c.code, n: en.country(c.code, c.name), a: ar.country(c.code, c.name), slug: c.slug, w: weekStart(c.code) }));

export type Where = { lang: Lang; code: string; year: number; home: boolean };

export function resolve(lang: Lang, countrySlug?: string, year?: string): Where {
  const years = planYears();
  const c = countrySlug ? bySlug(countrySlug) : countries().find((x) => x.code === FALLBACK[lang]);
  if (!c) throw new Error(`Unknown country ${countrySlug}`);
  return { lang, code: c.code, year: year ? Number(year) : years[0], home: !countrySlug };
}

const url = (p: string) => `${SITE}${BASE}${p}`;

export function meta(w: Where): Metadata {
  const country = getCountry(w.code);
  const m = build(defaults(w.code, country, w.lang, w.year), country, getSchool(w.code), buildDay(), null);
  const i = makeI18n(w.lang, w.code);
  const p = places().find((x) => x.c === w.code)!;
  const name = w.lang === 'ar' ? p.a : p.n;
  const years = planYears();
  // The first plan year lives at the bare country address; its /year/ copy points there.
  const own = w.home ? pagePath(w.lang) : pagePath(w.lang, p.slug, w.year, years[0]);
  const alt = (l: Lang) => url(w.home ? pagePath(l) : pagePath(l, p.slug, w.year, years[0]));
  const title = w.home ? i.s.homeTitle : `${i.s.seoTitle(name, w.year, m.used, m.total, i.num)} | ${i.s.logo}`;
  const description = w.home ? i.s.homeDesc : i.s.seoDesc(name, w.year, m.used, m.total, m.breaks.length, i.num);
  return {
    title, description,
    alternates: { canonical: url(own), languages: { ...Object.fromEntries(LANGS.map((l) => [l, alt(l)])), 'x-default': alt('en') } },
    openGraph: { title, description, url: url(own), siteName: i.s.logo, locale: w.lang, type: 'website', images: [{ url: url('/link-preview.png'), width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export function Page({ w }: { w: Where }) {
  return (
    <div className="app">
      <Holidaisy lang={w.lang} code={w.code} country={getCountry(w.code)} school={getSchool(w.code)} schools={schools()} places={places()} years={planYears()} year={w.year} today={buildDay()} home={w.home} />
    </div>
  );
}

export const allCountryParams = () => countries().map((c) => ({ country: c.slug }));
export const yearParams = () => countries().flatMap((c) => planYears().map((y) => ({ country: c.slug, year: String(y) })));
