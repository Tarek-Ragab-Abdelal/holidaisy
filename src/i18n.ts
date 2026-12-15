import { en, type Strings } from './locales/en.ts';
import { ar } from './locales/ar.ts';
import { names as arNames } from './locales/ar-names.ts';
import type { Day } from './planner.ts';

export const LANGS = { en: { strings: en, names: {} as Record<string, string> }, ar: { strings: ar, names: arNames } };
export type Lang = keyof typeof LANGS;

// North African Arabic uses Western digits; elsewhere Arabic-Indic. Pinned, because browsers disagree.
const WESTERN_DIGITS = new Set(['MA', 'DZ', 'TN', 'LY', 'MR']);
const ARAB = new Set(['EG', 'SA', 'AE', 'KW', 'QA', 'OM', 'BH', 'JO', 'LB', 'SY', 'IQ', 'PS', 'YE', 'SD', 'MA', 'DZ', 'TN', 'LY', 'MR']);

// Browsers and Node disagree on thin and narrow spaces in dates; plain spaces keep the server page and the app identical.
const sp = (t: string) => t.replace(/[\u2009\u202f\u00a0]/g, ' ');

export function makeI18n(lang: Lang, country: string) {
  const { strings: s, names } = LANGS[lang];
  // The country decides local month names, such as يوليو in Cairo and يوليوز in Rabat.
  const base = lang === 'ar' && ARAB.has(country) ? `ar-${country}` : s.tag;
  const tag = lang === 'ar' ? `${base}-u-ca-gregory-nu-${WESTERN_DIGITS.has(country) ? 'latn' : 'arab'}` : `${base}-u-ca-gregory`;
  const cache = new Map<string, Intl.DateTimeFormat>();
  const f = (o: Intl.DateTimeFormatOptions) => {
    const k = JSON.stringify(o);
    if (!cache.has(k)) cache.set(k, new Intl.DateTimeFormat(tag, { ...o, timeZone: 'UTC' }));
    return cache.get(k)!;
  };
  const num = new Intl.NumberFormat(tag, { useGrouping: false });
  const plural = new Intl.PluralRules(s.tag);
  const regions = new Intl.DisplayNames(s.tag, { type: 'region' });
  const one = (n: string): string => {
    const sub = n.match(/^(.*) \(substitute day\)$/);
    if (sub && names[sub[1]]) return `${names[sub[1]]} (بديل)`;
    return names[n] ?? n;
  };
  return {
    s,
    lang,
    num: (n: number) => num.format(n),
    date: (d: Day, o: Intl.DateTimeFormatOptions) => sp(f(o).format(d * 864e5)),
    range: (a: Day, b: Day, o: Intl.DateTimeFormatOptions) => sp(a === b ? f(o).format(a * 864e5) : f(o).formatRange(a * 864e5, b * 864e5)),
    count: (forms: Partial<Record<Intl.LDMLPluralRule, string>>, n: number) =>
      ((n === 0 && forms.zero) || (forms[plural.select(n)] ?? forms.other!)).replace('{n}', num.format(n)),
    list: (x: string[]) => new Intl.ListFormat(s.tag, { type: 'conjunction' }).format(x),
    holiday: (n: string) => [...new Set(n.split(' / ').map(one))].join(lang === 'ar' ? ' و' : ' and '),
    country: (code: string, fallback: string) => code === 'PS' ? s.palestine : (code === 'GB' || lang !== 'en' ? (regions.of(code) ?? fallback) : fallback),
  };
}
export type I18n = ReturnType<typeof makeI18n>;

export function weekStart(country: string): number {
  const l = new Intl.Locale(`und-${country}`) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
  return ((l.getWeekInfo?.() ?? l.weekInfo)?.firstDay ?? 1) % 7;
}
export type { Strings };
