// Calendars people can subscribe to: one per country and region, rebuilt with the data, so moved holidays update.
import fs from 'node:fs';
import { calendar } from '../src/ics.ts';
import { rowsFor } from '../src/holidays.ts';
import { toDay } from '../src/planner.ts';

const DATA = new URL('../public/data/', import.meta.url);
const OUT = new URL('../public/cal/', import.meta.url);
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const { countries } = JSON.parse(fs.readFileSync(new URL('index.json', DATA)));
const stamp = new Date();
let files = 0;
for (const { c } of countries) {
  const data = JSON.parse(fs.readFileSync(new URL(`${c}.json`, DATA)));
  for (const region of ['', ...(data.regions ?? []).map((r) => r.id)]) {
    const events = rowsFor(data, region || undefined).map((r) => {
      const start = toDay(r.s ?? r.d);
      return { uid: `${c}${region ? '-' + region : ''}-${r.d}-${r.n.replace(/[^A-Za-z0-9]+/g, '-').toLowerCase()}@holidaisy`, start, end: start + (r.l ?? 1) - 1, title: r.n, note: r.m ? 'Follows the moon. The date can move by a day; this calendar updates when it is confirmed.' : undefined };
    });
    const name = `${data.name}${region ? ' (' + data.regions.find((x) => x.id === region).name + ')' : ''} holidays`;
    fs.writeFileSync(new URL(`${c}${region ? '-' + region : ''}.ics`, OUT), calendar(name, events, { stamp, feed: true }));
    files++;
  }
}
console.log(`${files} holiday calendars`);
