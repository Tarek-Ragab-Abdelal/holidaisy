import type { MetadataRoute } from 'next';
import { countries } from '../lib/data.ts';
import { BASE, SITE, pagePath } from '../lib/site.ts';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${SITE}${BASE}${p}`;
  return [
    { url: u(pagePath()), changeFrequency: 'weekly', priority: 1 },
    ...countries().map((c) => ({ url: u(pagePath(c.slug)), changeFrequency: 'weekly' as const, priority: .8 })),
  ];
}
