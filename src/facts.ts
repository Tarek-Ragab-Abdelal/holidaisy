// A few plain sentences about a country's year, written from its own data, so every country page says something of its own.
// Each sentence appears only when its fact is true for that country, which keeps the pages from reading like one template.
import { weekStart, type I18n } from './i18n.ts';
import type { Row } from './holidays.ts';
import { dow, toDay, type Day } from './planner.ts';

const LIMIT = 140;

export type Facts = {
  place: string; year: number; rows: Row[]; weekend: number[]; regions: boolean; checked: boolean;
  budget: number; used: number; total: number;
  breaks: { s: Day; e: Day; len: number; leave: number; names: string[] }[];
};

export function facts(i: I18n, f: Facts): string[] {
  const s = i.s.about, n = i.num, y = n(f.year);
  // Substitute days are not holidays of their own: they keep a weekend holiday from being lost.
  const SUB = / \(substitute day\)$/;
  const all = f.rows.filter((r) => r.d.startsWith(String(f.year)));
  const rows = all.filter((r) => !SUB.test(r.n)), subs = all.filter((r) => SUB.test(r.n));
  const covered = new Set(subs.map((r) => r.n.replace(SUB, '')));
  const on = (r: Row) => toDay(r.s ?? r.d);
  const name = (r: Row) => i.holiday(r.n);
  // Each paragraph is a list of [sentence, can be left out]; the optional ones go first when a page runs long.
  const out: [string, boolean][][] = [];
  // Name two at most, preferring names that are not already pairs ("Arafat Day and Eid al-Adha"), so the list reads clearly.
  const pair = / and | و/;
  const pick = (xs: string[], show = (x: string) => x) => { const two = [...xs.filter((x) => !pair.test(x)), ...xs.filter((x) => pair.test(x))].slice(0, 2); return { names: xs.filter((x) => two.includes(x)).map(show), more: xs.length - two.length }; };
  const names = (xs: string[]) => (xs.some((x) => pair.test(x)) ? xs.join(i.lang === 'ar' ? '، و' : ', and ') : i.list(xs));
  const when = (d: Day) => i.date(d, { weekday: 'long', day: 'numeric', month: 'long' });

  // The holidays and the weekend
  const multi = rows.filter((r) => (r.l ?? 1) > 1).length, days = rows.reduce((a, r) => a + (r.l ?? 1), 0);
  const first = rows.length ? s.count(f.place, y, rows.length, multi, days, n) : s.none(f.place, y);
  const onWk = rows.filter((r) => (r.l ?? 1) === 1 && f.weekend.includes(dow(on(r))));
  const lost = onWk.filter((r) => !covered.has(r.n)), saved = onWk.filter((r) => covered.has(r.n));
  const month = new Map<number, number>(); rows.forEach((r) => { const m = +r.d.slice(5, 7); month.set(m, (month.get(m) ?? 0) + 1); });
  const [bm, bk] = [...month].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0] ?? [0, 0];
  const day = (d: number) => i.date(3 + d, { weekday: 'long' });
  const ws = weekStart(f.weekend), wk = [...f.weekend].sort((a, b) => ((a - ws + 7) % 7) - ((b - ws + 7) % 7));
  const kind = wk.join() === '6,0' ? 'satSun' : wk.join() === '5,6' ? 'friSat' : wk.length === 1 ? 'one' : 'other';
  const p1: [string, boolean][] = [[first, false], [s.weekend(kind, wk.map(day), wk.length === 1 ? [day((wk[0] + 6) % 7), day((wk[0] + 1) % 7)] : []), false]];
  const dated = new Map(lost.map((r) => [name(r), when(on(r))]));
  const ls = pick([...dated.keys()], (x) => `${x} (${dated.get(x)})`);
  if (lost.length) p1.push([s.lost(ls.names, ls.more, n), true]);
  // Only the substitutes for this year's holidays: a Friday off for next New Year's Day belongs to next year's story.
  const instead = subs.filter((x) => saved.some((h) => x.n.replace(SUB, '') === h.n && Math.abs(toDay(x.d) - on(h)) <= 3));
  if (saved.length) p1.push([s.covered(saved.map(name), i.list(instead.map((x) => when(toDay(x.d))))), false]);
  if (rows.length && !onWk.length) p1.push([s.noneLost, true]);
  if (bk >= 3) p1.push([s.busy(i.date(toDay(`${f.year}-${String(bm).padStart(2, '0')}-01`), { month: 'long' }), bk, n), true]);
  out.push(p1);

  // What the plan does with them
  if (f.breaks.length) {
    const best = [...f.breaks].sort((a, b) => b.len - a.len || a.leave - b.leave || a.s - b.s)[0];
    const range = i.range(best.s, best.e, { day: 'numeric', month: 'long' });
    const p2: [string, boolean][] = [[s.plan(f.budget, f.used, f.total, f.breaks.length, n), false], [s.best(range, best.len, best.leave, names(best.names.slice(0, 2).map((x) => i.holiday(x))), n), false]];
    const free = f.breaks.filter((b) => !b.leave).length;
    if (free > 1) p2.push([s.free(free, n), true]);
    out.push(p2);
  }

  // How sure the dates are
  const p3: [string, boolean][] = [];
  // Name two at most, preferring names that are not already pairs ("Arafat Day and Eid al-Adha"), so the list reads clearly.
  const moon = rows.filter((r) => r.m).map(name), moved = rows.filter((r) => r.s).map(name);
  const moons = pick([...new Set(moon)]);
  if (moon.length) p3.push([s.moon(moons.names, moons.more, n), false], [s.marked, true]);
  const mv = pick(moved);
  if (moved.length) p3.push([s.moved(mv.names, mv.more, n), false]);
  if (f.regions) p3.push([s.regions, false]);
  if (f.checked) p3.push([s.checked, false]);
  if (p3.length) out.push(p3);
  const words = () => out.flat().reduce((a, [t]) => a + t.split(/\s+/).length, 0);
  for (const p of [...out].reverse()) for (let k = p.length - 1; k >= 0 && words() > LIMIT; k--) if (p[k][1]) p.splice(k, 1);
  return out.map((p) => p.map(([t]) => t).join(' '));
}
