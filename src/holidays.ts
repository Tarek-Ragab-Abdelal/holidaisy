import { plan, toDay, type Day, type Plan } from './planner.ts';

/** d: date, n: name, l: length in days, m: follows the moon, s: the date it is expected to be observed on. */
export type Row = { d: string; n: string; l?: number; m?: 1; s?: string };
export type Region = { id: string; name: string; add?: Row[]; drop?: string[] };
export type Country = { code: string; name: string; weekend: number[]; holidays: Row[]; regions?: Region[]; region?: string; checked?: 1 };
export type Index = { built: string; years: number[]; countries: { c: string; n: string }[] };

export const STYLES = { short: [3, 5], week: [3, 10], long: [12, 24] } as const;
export type Style = keyof typeof STYLES;

export const rowKey = (r: Row) => `${r.d}|${r.n}`;
const dropKey = (r: Row) => `${r.d}|${r.n}|${r.l ?? 1}`;

export type DayInfo = { name: string; tentative: boolean };

export function rowsFor(c: Country, region?: string): Row[] {
  const r = c.regions?.find((x) => x.id === region);
  if (!r) return c.holidays;
  const drop = new Set(r.drop);
  return [...c.holidays.filter((h) => !drop.has(dropKey(h))), ...(r.add ?? [])].sort((a, b) => (a.d < b.d ? -1 : 1));
}

/** Dates a holiday could still land on, most likely first. One entry means the date is fixed. */
export function dateChoices(r: Row): Day[] {
  const d = toDay(r.d);
  const out = [r.s ? toDay(r.s) : d, d];
  if (r.m) out.push(d - 1, d + 1);
  return [...new Set(out)];
}

export function expand(rows: Row[], off: ReadonlySet<string>, moved: Readonly<Record<string, Day>>): Map<Day, DayInfo> {
  const out = new Map<Day, DayInfo>();
  for (const r of rows) {
    const key = rowKey(r);
    if (off.has(key)) continue;
    const choices = dateChoices(r);
    const start = moved[key] ?? choices[0];
    const tentative = choices.length > 1 && moved[key] === undefined;
    for (let i = 0; i < (r.l ?? 1); i++) {
      const prev = out.get(start + i);
      out.set(start + i, prev ? { name: `${prev.name} / ${r.n}`, tentative: prev.tentative && tentative } : { name: r.n, tentative });
    }
  }
  return out;
}

export type YearInput = { year: number; today: Day; days: Map<Day, DayInfo>; weekend: number[]; blocked: Set<Day>; budget: number; style: Style; bonus?: Map<Day, number> };

/** Up to this many leave days of a New Year break can come from next year's budget. */
export const BORROW = 3;

export function planYear(o: YearInput): Plan {
  const [min, max] = STYLES[o.style];
  return plan({
    from: Math.max(o.today, toDay(`${o.year}-01-01`)),
    to: toDay(`${o.year}-12-31`),
    weekend: o.weekend,
    holidays: new Set(o.days.keys()),
    blocked: o.blocked,
    budget: o.budget,
    min,
    max,
    bonus: o.bonus,
    borrow: BORROW,
  });
}

/** Weight of a school holiday day inside a break: enough to prefer it, never enough to spend leave on it alone. */
export const SCHOOL_WEIGHT = 0.3;
/** Weight of a day both people have off. */
export const TOGETHER_WEIGHT = 0.6;

const isFree = (o: YearInput) => (d: Day) => o.days.has(d) || o.weekend.includes(((d + 4) % 7 + 7) % 7);

/** Days a person is off under a plan: their free days plus every day of their breaks. */
export function daysOff(o: YearInput, p: Plan): (d: Day) => boolean {
  const inBreak = new Set(p.breaks.flatMap((b) => Array.from({ length: b.length }, (_, k) => b.start + k)));
  const free = isFree(o);
  return (d) => free(d) || inBreak.has(d);
}

/**
 * Plans two people so their breaks line up. Each plan stays a best plan for that person's own leave,
 * with a bonus for days the other one is off: plan me, plan them around me, then plan me around them.
 */
export function planTogether(me: YearInput, them: YearInput): { me: Plan; them: Plan; together: (d: Day) => boolean } {
  const from = toDay(`${me.year - 1}-12-15`), to = toDay(`${me.year + 1}-01-20`);
  const weigh = (off: (d: Day) => boolean, base?: Map<Day, number>) => {
    const m = new Map(base);
    for (let d = from; d <= to; d++) if (off(d)) m.set(d, (m.get(d) ?? 0) + TOGETHER_WEIGHT);
    return m;
  };
  const first = planYear(me);
  const themPlan = planYear({ ...them, bonus: weigh(daysOff(me, first), them.bonus) });
  const offThem = daysOff(them, themPlan);
  const mePlan = planYear({ ...me, bonus: weigh(offThem, me.bonus) });
  return { me: mePlan, them: themPlan, together: offThem };
}

/** Starting points only; the person sets their own balance. */
export const TYPICAL_LEAVE: Record<string, number> = { EG: 21, SA: 21, AE: 30, QA: 21, KW: 30, GB: 25, FR: 25, DE: 30, TR: 14, US: 10, ID: 12, PS: 14 };
