// Shared by every page: the plan worked out at build time, the page's tags, and the app with its data.
import type { Metadata } from 'next';
import fs from 'node:fs';
import path from 'node:path';
import Holidaisy from './Holidaisy.tsx';
import { defaults } from '../lib/settings.ts';
import { build } from '../model.ts';
import { makeI18n, weekStart } from '../i18n.ts';
import { bySlug, buildDay, countries, getCountry, getSchool, planYears } from '../lib/data.ts';
import { BASE, FALLBACK, SITE, pagePath } from '../lib/site.ts';

const schools = (): string[] => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public/school/index.json'), 'utf8'));
const en = makeI18n('en', 'US'), ar = makeI18n('ar', 'EG');
// Names and week starts are worked out here, once, so every browser shows the same thing as the page.
const places = () => countries().map((c) => ({ c: c.code, n: en.country(c.code, c.name), a: ar.country(c.code, c.name), slug: c.slug, w: weekStart(c.code) }));

export type Where = { code: string; year: number; home: boolean };

export function resolve(countrySlug?: string): Where {
  const c = countrySlug ? bySlug(countrySlug) : countries().find((x) => x.code === FALLBACK.en);
  if (!c) throw new Error(`Unknown country ${countrySlug}`);
  return { code: c.code, year: planYears()[0], home: !countrySlug };
}

const url = (p: string) => `${SITE}${BASE}${p}`;

export function meta(w: Where): Metadata {
  const country = getCountry(w.code);
  const m = build(defaults(w.code, country, 'en', w.year), country, getSchool(w.code), buildDay(), null);
  const i = makeI18n('en', w.code);
  const p = places().find((x) => x.c === w.code)!;
  const own = url(w.home ? pagePath() : pagePath(p.slug));
  const title = w.home ? i.s.homeTitle : `${i.s.seoTitle(p.n, w.year, m.used, m.total, i.num)} | ${i.s.logo}`;
  const description = w.home ? i.s.homeDesc : i.s.seoDesc(p.n, w.year, m.used, m.total, m.breaks.length, i.num);
  return {
    title, description,
    alternates: { canonical: own },
    openGraph: { title, description, url: own, siteName: i.s.logo, locale: 'en', alternateLocale: 'ar', type: 'website', images: [{ url: url('/link-preview.png'), width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description },
  };
}

// The loading screen, shown until the plan is ready: the icon on phones, the word on bigger screens.
// The logos are inside the page because Safari does not play an animated image file before the whole page has loaded.
// Their animation lives in globals.css under .boot, so the logo in the header is always fully drawn.
const art = (file: string, cls: string) =>
  fs.readFileSync(path.join(process.cwd(), 'brand/motion', file), 'utf8').trim()
    .replace(/<style>.*?<\/style>/s, '').replace(/ width="\d+" height="\d+"/, '').replace('<svg ', `<svg class="${cls}" `)
    .replace(/ id="/g, ` id="${cls}-`).replace(/url\(#/g, `url(#${cls}-`).replace(/href="#/g, `href="#${cls}-`);
// The script picks the language before anything is drawn: the saved one, else the device's. Holidaisy.tsx reads it back from <html>.
const boot = `${art('icon-animated.svg', 'b-icon')}${art('holidaisy-animated.svg', 'b-en')}${art('holidaisy-arabic-animated.svg', 'b-ar')}
<noscript><style>.boot{display:none!important}</style></noscript>
<script>(function(){var s,l;try{s=JSON.parse(localStorage.getItem('holidaisy'))}catch(e){}
l=s&&(s.lang==='ar'||s.lang==='en')?s.lang:(navigator.languages||[navigator.language]).map(function(x){return String(x).slice(0,2).toLowerCase()}).find(function(x){return x==='ar'||x==='en'});
if(l==='ar'){var h=document.documentElement;h.lang='ar';h.dir='rtl'}})()</script>`;

export function Page({ w }: { w: Where }) {
  return (
    <div className="app">
      <div className={w.home ? 'boot home' : 'boot'} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: boot }} />
      <Holidaisy code={w.code} country={getCountry(w.code)} school={getSchool(w.code)} schools={schools()} places={places()} years={planYears()} year={w.year} today={buildDay()} home={w.home} />
    </div>
  );
}

export const allCountryParams = () => countries().map((c) => ({ country: c.slug }));
