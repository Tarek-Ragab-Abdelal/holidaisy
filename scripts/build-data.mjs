// Writes one small JSON file per country into public/data, so the site needs no API at runtime.
import fs from 'node:fs';
import Holidays from 'date-holidays';
import { OVERRIDES, WEEKENDS, DEFAULT_REGION, LEFT_OUT } from './overrides.mjs';

const DAY = 864e5;
const OUT = new URL('../public/data/', import.meta.url);
const firstYear = new Date().getUTCFullYear();
const YEARS = [firstYear, firstYear + 1, firstYear + 2];
// The last planning year needs the next January too, for breaks that cross New Year.
const SPAN = [...YEARS, firstYear + 3];

const iso = (t) => new Date(t).toISOString().slice(0, 10);
const weekday = (t) => new Date(t).getUTCDay();

const hijri = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', timeZone: 'UTC' });
const hijriIndex = new Map();
for (let t = Date.UTC(SPAN[0] - 1, 11, 1); t < Date.UTC(SPAN.at(-1) + 1, 1, 1); t += DAY) {
  const p = Object.fromEntries(hijri.formatToParts(t).map((x) => [x.type, x.value]));
  const key = `${p.month}/${p.day}`;
  hijriIndex.set(key, [...(hijriIndex.get(key) ?? []), t]);
}

function orthodoxEaster(y) {
  const d = (19 * (y % 19) + 15) % 30;
  const e = (2 * (y % 4) + 4 * (y % 7) - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  return Date.UTC(y, month - 1, ((d + e + 114) % 31) + 1) + 13 * DAY;
}

function fromOverride(def) {
  const out = [];
  for (const h of def.holidays) {
    let starts = [];
    if (h.lunar) starts = (hijriIndex.get(`${h.lunar[0]}/${h.lunar[1]}`) ?? []).map((t) => t + h.lunar[2] * DAY);
    else if (h.civil) starts = SPAN.map((y) => Date.UTC(y, h.civil[0] - 1, h.civil[1]));
    else if (h.orthodoxEaster !== undefined) starts = SPAN.map((y) => orthodoxEaster(y) + h.orthodoxEaster * DAY);
    else if (h.nth) {
      const [month, dow, n] = h.nth;
      starts = SPAN.map((y) => {
        const first = Date.UTC(y, month - 1, 1);
        return first + (((dow - weekday(first) + 7) % 7) + (n - 1) * 7) * DAY;
      });
    }
    for (const t of starts) {
      if (!SPAN.includes(new Date(t).getUTCFullYear())) continue;
      const row = { d: iso(t), n: h.name };
      if (h.length > 1) row.l = h.length;
      if (h.lunar) row.m = 1;
      // Sunday to Wednesday holidays are expected on the Thursday of the same week.
      if (h.thu && weekday(t) <= 3) row.s = iso(t + (4 - weekday(t)) * DAY);
      out.push(row);
    }
  }
  return out.sort((a, b) => (a.d < b.d ? -1 : 1));
}

const LUNAR = /muharram|safar|rabi|jumada|rajab|shaban|ramadan|shawwal|dhu/i;
// "Public" entries that only apply to some people are not a day off for everyone.
const PARTIAL = /^(women|youth|children|military|employees)/i;
const skipped = { partial: new Set(), short: new Set() };

function fromLibrary(code, region) {
  const hd = region ? new Holidays(code, region) : new Holidays(code);
  const rows = new Map();
  for (const y of SPAN) {
    for (const h of hd.getHolidays(y, 'en')) {
      if (h.type !== 'public') continue;
      if (h.note && PARTIAL.test(h.note)) { skipped.partial.add(`${code} ${h.name}`); continue; }
      const days = Math.floor((h.end - h.start) / DAY + 0.1);
      if (days < 1) { skipped.short.add(`${code} ${h.name}`); continue; }
      const d = h.date.slice(0, 10);
      const n = h.name.replace(/’/g, "'").replace(/^End of Ramadan \(Eid al-Fitr\)$/, 'Eid al-Fitr').replace(/^Feast of the Sacrifice \(Eid al-Adha\)$/, 'Eid al-Adha');
      const prev = rows.get(d);
      if (prev) {
        if (!prev.n.includes(n)) prev.n += ` / ${n}`;
        prev.l = Math.max(prev.l ?? 1, days);
      } else {
        rows.set(d, { d, n, l: days, ...(LUNAR.test(h.rule ?? '') ? { m: 1 } : {}) });
      }
    }
  }
  return [...rows.values()]
    .map((r) => { if ((r.l ?? 1) === 1) delete r.l; return r; })
    .sort((a, b) => (a.d < b.d ? -1 : 1));
}

function weekendOf(code) {
  if (WEEKENDS[code]) return WEEKENDS[code];
  const locale = new Intl.Locale(`und-${code}`);
  const info = locale.getWeekInfo ? locale.getWeekInfo() : locale.weekInfo;
  return info.weekend.map((d) => d % 7);
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const names = new Intl.DisplayNames('en', { type: 'region' });
const library = new Holidays().getCountries('en');
const index = [];

for (const code of new Set([...Object.keys(library), ...Object.keys(OVERRIDES)])) {
  if (LEFT_OUT.has(code)) continue;
  const def = OVERRIDES[code];
  const data = { code, name: def?.name ?? names.of(code) ?? library[code], weekend: def?.weekend ?? weekendOf(code), holidays: [] };
  if (def) {
    data.holidays = fromOverride(def);
    data.checked = 1;
  } else {
    data.holidays = fromLibrary(code);
    const states = new Holidays().getStates(code, 'en') ?? {};
    const key = (r) => `${r.d}|${r.n}|${r.l ?? 1}`;
    const base = new Set(data.holidays.map(key));
    const regions = [];
    for (const [id, name] of Object.entries(states)) {
      const list = fromLibrary(code, id);
      const own = new Set(list.map(key));
      const add = list.filter((r) => !base.has(key(r)));
      const drop = data.holidays.filter((r) => !own.has(key(r))).map(key);
      regions.push({ id, name, ...(add.length ? { add } : {}), ...(drop.length ? { drop } : {}) });
    }
    if (regions.some((r) => r.add || r.drop)) {
      data.regions = regions.sort((a, b) => a.name.localeCompare(b.name));
      if (DEFAULT_REGION[code]) data.region = DEFAULT_REGION[code];
    }
  }
  if (YEARS.some((y) => data.holidays.filter((h) => h.d.startsWith(y)).length < 2)) { console.log('left out, too few holidays:', code); continue; }
  fs.writeFileSync(new URL(`${code}.json`, OUT), JSON.stringify(data));
  index.push({ c: code, n: data.name });
}

index.sort((a, b) => a.n.localeCompare(b.n));
fs.writeFileSync(new URL('index.json', OUT), JSON.stringify({ built: iso(Date.now()), years: YEARS, countries: index }));
console.log(`${index.length} countries, years ${YEARS.join(', ')}`);
console.log('not for everyone:', [...skipped.partial].join('; '));
console.log('shorter than a day:', skipped.short.size);
