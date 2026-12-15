// Build-time access to the generated data in public/. Only server components import this.
import fs from 'node:fs';
import path from 'node:path';
import type { Country, Index } from '../holidays.ts';
import type { School } from '../model.ts';
import { slug } from './site.ts';
import { toDay } from '../planner.ts';
import { yearsFrom } from '../model.ts';

const dir = (p: string) => path.join(process.cwd(), 'public', p);
const read = <T,>(p: string): T => JSON.parse(fs.readFileSync(dir(p), 'utf8'));

let index: Index | null = null;
export const getIndex = () => (index ??= read<Index>('data/index.json'));
export const getCountry = (code: string) => read<Country>(`data/${code}.json`);
const schools = new Set(read<string[]>('school/index.json'));
export const getSchool = (code: string): School | null => (schools.has(code) ? read<School>(`school/${code}.json`) : null);
export const hasSchool = (code: string) => schools.has(code);

export const countries = () => getIndex().countries.map((c) => ({ code: c.c, name: c.n, slug: slug(c.n) }));
export const bySlug = (s: string) => countries().find((c) => c.slug === s);

/** Build day: pages are planned from the day the site was built, and rebuilt daily once hosted. */
export const buildDay = () => {
  const d = new Date();
  return toDay(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`);
};
export const planYears = () => yearsFrom(getIndex().years, buildDay());
