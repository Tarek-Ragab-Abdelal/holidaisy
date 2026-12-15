import type { MetadataRoute } from 'next';
import { countries, planYears } from '../lib/data.ts';
import { BASE, LANGS, SITE, pagePath } from '../lib/site.ts';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const years = planYears();
  const u = (p: string) => `${SITE}${BASE}${p}`;
  const pages: MetadataRoute.Sitemap = LANGS.map((l) => ({ url: u(pagePath(l)), changeFrequency: 'weekly', priority: 1, alternates: { languages: Object.fromEntries(LANGS.map((x) => [x, u(pagePath(x))])) } }));
  for (const c of countries())
    for (const y of years)
      for (const l of LANGS)
        pages.push({ url: u(pagePath(l, c.slug, y, years[0])), changeFrequency: 'weekly', priority: y === years[0] ? .8 : .6, alternates: { languages: Object.fromEntries(LANGS.map((x) => [x, u(pagePath(x, c.slug, y, years[0]))])) } });
  return pages;
}
