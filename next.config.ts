import type { NextConfig } from 'next';

// Static HTML for every page, so GitHub Pages can serve it and search engines read it without running scripts.
// SITE_URL is the public address, used in canonical links and the sitemap; a production build refuses to guess it.
// BASE_PATH is the repository path on a github.io address, such as /holidaisy; leave it empty on a custom domain.
if (process.env.NODE_ENV === 'production' && !process.env.SITE_URL) throw new Error('Set SITE_URL to the address the site will be served from, e.g. SITE_URL=https://example.com npm run build');

const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: process.env.BASE_PATH || undefined,
  env: { NEXT_PUBLIC_BASE_PATH: process.env.BASE_PATH || '', SITE_URL: process.env.SITE_URL || '' },
  images: { unoptimized: true },
};
export default config;
