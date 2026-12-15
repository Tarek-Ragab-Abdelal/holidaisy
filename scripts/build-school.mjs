// School holidays from OpenHolidays (openholidaysapi.org), one file per country in public/school.
// Areas are the API's subdivisions; where an area id matches a holiday region id, the app links them.
import fs from 'node:fs';

const OUT = new URL('../public/school/', import.meta.url);
const API = 'https://openholidaysapi.org';
const first = new Date().getUTCFullYear();
const get = async (path) => {
  for (let i = 0; i < 3; i++) {
    const r = await fetch(API + path, { headers: { accept: 'application/json' } });
    if (r.ok) return r.json();
    await new Promise((ok) => setTimeout(ok, 1000 * (i + 1)));
  }
  throw new Error(`OpenHolidays ${path} failed`);
};
const text = (names) => (names.find((n) => n.language === 'EN') ?? names[0])?.text ?? '';
// A school-type split inside a state, such as Mecklenburg-Vorpommern's general and vocational schools, takes the state's name.
const flat = (list, out = new Map(), parent = '') => {
  for (const s of list ?? []) {
    const name = text(s.name);
    out.set(s.shortName, /schools?$/i.test(name) && parent ? parent : name);
    flat(s.children, out, name);
  }
  return out;
};
// Vocational schools keep their own calendar that most parents do not need.
const SKIP = /vocational/i;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const countries = await get('/Countries?languageIsoCode=EN');
const index = [];
for (const { isoCode: c } of countries) {
  const names = flat(await get(`/Subdivisions?countryIsoCode=${c}&languageIsoCode=EN`));
  // Some countries group their areas into a few school regions, as the Netherlands does; those are what people know.
  const groups = await get(`/Groups?countryIsoCode=${c}&languageIsoCode=EN`);
  for (const g of groups) names.set(g.shortName, text(g.name));
  const rows = [];
  // The API answers up to three years per request.
  for (const [a, b] of [[`${first - 1}-12-01`, `${first + 1}-12-31`], [`${first + 2}-01-01`, `${first + 3}-01-31`]])
    rows.push(...(await get(`/SchoolHolidays?countryIsoCode=${c}&languageIsoCode=EN&validFrom=${a}&validTo=${b}`)));
  const days = {};
  const add = (id, h) => (days[id] ??= []).push([h.startDate, h.endDate]);
  for (const h of rows) {
    if (h.nationwide || !(h.groups?.length || h.subdivisions?.length)) add('*', h);
    else if (groups.length && h.groups?.length) for (const g of h.groups) add(g.shortName, h);
    else for (const s of h.subdivisions) add(s.shortName, h);
  }
  for (const k of Object.keys(days)) days[k] = [...new Set(days[k].map(String))].map((x) => x.split(',')).sort();
  // France lists its school zones beside the regions that make them up; regions are what people pick.
  const regionsCover = (k) => /^Zone /.test(names.get(k) ?? '') && Object.keys(days).some((o) => o !== k && o !== '*' && !/^Zone /.test(names.get(o) ?? '') && String(days[o]) === String(days[k]));
  // An area named only by school type, like MV-ABS, becomes its state, MV, so it matches the holiday region.
  for (const k of Object.keys(days)) {
    const top = k.split('-')[0];
    if (k !== top && /schools?$/i.test(names.get(k) ?? '') && !SKIP.test(names.get(k)) && names.has(top) && !days[top]) { days[top] = days[k]; delete days[k]; }
  }
  for (const k of Object.keys(days)) if (k !== '*' && (SKIP.test(names.get(k) ?? '') || regionsCover(k))) delete days[k];
  const areas = Object.keys(days).filter((k) => k !== '*').map((id) => ({ id, name: names.get(id) ?? id })).sort((a, b) => a.name.localeCompare(b.name));
  if (!Object.keys(days).length) continue;
  fs.writeFileSync(new URL(`${c}.json`, OUT), JSON.stringify({ areas, days }));
  index.push(c);
  console.log(c, areas.length, 'areas', rows.length, 'periods');
}
fs.writeFileSync(new URL('index.json', OUT), JSON.stringify(index));
