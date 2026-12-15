// The person's own choices, carried in the link (#...) and in localStorage. Both are untrusted, so every field is checked.
import type { Mate, Settings } from '../model.ts';
import { TYPICAL_LEAVE, type Country } from '../holidays.ts';

export type Saved = Settings & { lang: string };
const MAX_BUDGET = 60;
const DAY_MIN = 20000, DAY_MAX = 23000; // 2024 to 2032 as whole days since 1970

const int = (x: unknown, lo: number, hi: number, d: number) => (typeof x === 'number' && Number.isInteger(x) && x >= lo && x <= hi ? x : d);
const str = (x: unknown, max: number) => (typeof x === 'string' ? x.slice(0, max) : '');
const days = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter((d) => Number.isInteger(d) && d >= DAY_MIN && d <= DAY_MAX))].slice(0, 120) : []);

/** Checks a decoded object field by field; anything missing or odd falls back to `base`. */
export function clean(raw: unknown, base: Saved, countries: ReadonlySet<string>): Saved {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const country = typeof o.country === 'string' && countries.has(o.country) ? o.country : base.country;
  const same = country === base.country;
  const wk = Array.isArray(o.weekend) ? [...new Set(o.weekend.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))] : null;
  const moved: Record<string, number> = {};
  if (o.moved && typeof o.moved === 'object') for (const [k, v] of Object.entries(o.moved).slice(0, 60)) if (typeof k === 'string' && k.length < 120 && Number.isInteger(v) && (v as number) >= DAY_MIN && (v as number) <= DAY_MAX) moved[k] = v as number;
  let mate: Mate | null = null;
  const m = o.mate as Record<string, unknown> | null | undefined;
  if (m && typeof m === 'object' && typeof m.country === 'string' && countries.has(m.country))
    mate = { name: str(m.name, 24), country: m.country, region: str(m.region, 24), budget: int(m.budget, 0, MAX_BUDGET, 20) };
  return {
    lang: o.lang === 'ar' || o.lang === 'en' ? o.lang : base.lang,
    country,
    region: typeof o.region === 'string' ? str(o.region, 24) : same ? base.region : '',
    year: int(o.year, 2024, 2032, base.year),
    budget: int(o.budget, 0, MAX_BUDGET, base.budget),
    style: int(o.style, 0, 2, base.style) as 0 | 1 | 2,
    weekend: wk && wk.length < 4 ? wk : base.weekend,
    off: Array.isArray(o.off) ? o.off.filter((k): k is string => typeof k === 'string' && k.length < 120).slice(0, 60) : [],
    moved,
    blocked: days(o.blocked),
    school: o.school === true,
    area: str(o.area, 24),
    mate,
  };
}

const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));

/** Only what differs from the country's defaults goes in the link, so links stay short. */
export function encode(s: Saved, defaults: Saved): string {
  const out: Record<string, unknown> = {};
  for (const k of ['year', 'budget', 'style', 'weekend', 'region', 'off', 'moved', 'blocked', 'school', 'area', 'mate'] as const)
    if (JSON.stringify(s[k]) !== JSON.stringify(defaults[k])) out[k] = s[k];
  return Object.keys(out).length ? b64(JSON.stringify(out)) : '';
}

export function decode(hash: string): unknown {
  const h = hash.replace(/^#/, '');
  if (!h || h.length > 4000) return null;
  try { return JSON.parse(unb64(h)); } catch { return null; }
}

/** A country's starting point: its usual leave, weekend and main region. */
export function defaults(code: string, c: Country, lang: string, year: number): Saved {
  return { lang, country: code, region: c.region ?? '', year, budget: TYPICAL_LEAVE[code] ?? 20, style: 1, weekend: c.weekend, off: [], moved: {}, blocked: [], school: false, area: '', mate: null };
}
