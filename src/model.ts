// Turns the person's settings and the loaded data into everything the screen shows. Pure, so it can be tested.
import { dateChoices, expand, planTogether, planYear, rowKey, rowsFor, SCHOOL_WEIGHT, daysOff, type Country, type DayInfo, type Row, type Style, type YearInput } from './holidays.ts';
import { dow, toDay, type Break, type Day } from './planner.ts';

export type Mate = { name: string; country: string; region: string; budget: number };
export type Settings = {
  country: string;
  region: string;
  year: number;
  budget: number;
  style: 0 | 1 | 2;
  weekend: number[];
  off: string[];
  moved: Record<string, Day>;
  blocked: Day[];
  school: boolean;
  area: string;
  mate: Mate | null;
};
export type School = { areas: { id: string; name: string }[]; days: Record<string, [string, string][]> };
export type Kind = 'hol' | 'maybe' | 'wk' | 'lv' | '';

export const STYLE_KEYS: Style[] = ['short', 'week', 'long'];

export type Brk = Break & { names: string[]; tog: Day[]; mateLeave: Day[] };
export type Model = {
  rows: Row[];
  hol: Map<Day, DayInfo>;
  breaks: Brk[];
  used: number;
  total: number;
  together: number;
  kind: (d: Day) => Kind;
  free: (d: Day) => boolean;
  schoolDays: Set<Day>;
  schoolArea: string;
  schoolOn: boolean;
  mate: null | { off: (d: Day) => boolean; kind: (d: Day) => Kind; country: Country };
  from: Day;
  to: Day;
};

const range = (b: Break) => Array.from({ length: b.length }, (_, k) => b.start + k);

/** The school area for a person: their own pick, else the one matching their holiday region. */
export function schoolArea(s: Settings, school: School | null): string {
  if (!school) return '';
  if (s.area && school.areas.some((a) => a.id === s.area)) return s.area;
  return school.areas.some((a) => a.id === s.region) ? s.region : '';
}

export function build(s: Settings, c: Country, school: School | null, today: Day, mateCountry: Country | null): Model {
  const rows = rowsFor(c, s.region || undefined);
  const hol = expand(rows, new Set(s.off), s.moved);
  const free = (d: Day) => hol.has(d) || s.weekend.includes(dow(d));
  const area = schoolArea(s, school);
  const schoolOn = s.school && !!school;
  const schoolDays = new Set<Day>();
  if (schoolOn && school) for (const [a, b] of [...(school.days['*'] ?? []), ...(area ? school.days[area] ?? [] : [])]) for (let d = toDay(a); d <= toDay(b); d++) schoolDays.add(d);
  const bonus = new Map<Day, number>();
  schoolDays.forEach((d) => bonus.set(d, SCHOOL_WEIGHT));
  const me: YearInput = { year: s.year, today, days: hol, weekend: s.weekend, blocked: new Set(s.blocked), budget: s.budget, style: STYLE_KEYS[s.style], bonus };

  let plan = planYear(me);
  let mate: Model['mate'] = null;
  let mateSpent = new Set<Day>();
  if (s.mate && mateCountry) {
    const mHol = expand(rowsFor(mateCountry, s.mate.region || undefined), new Set(), {});
    const them: YearInput = { year: s.year, today, days: mHol, weekend: mateCountry.weekend, blocked: new Set(), budget: s.mate.budget, style: STYLE_KEYS[s.style] };
    const t = planTogether(me, them);
    plan = t.me;
    mateSpent = new Set(t.them.breaks.flatMap((b) => [...b.leave, ...b.next]));
    const mFree = (d: Day) => mHol.has(d) || mateCountry.weekend.includes(dow(d));
    const off = daysOff(them, t.them);
    mate = { off, country: mateCountry, kind: (d) => (mateSpent.has(d) ? 'lv' : mHol.has(d) ? 'hol' : mFree(d) ? 'wk' : '') };
  }
  const spent = new Set(plan.breaks.flatMap((b) => [...b.leave, ...b.next]));
  const breaks: Brk[] = plan.breaks.map((b) => {
    const days = range(b);
    return { ...b, names: [...new Set(days.filter((d) => hol.has(d)).flatMap((d) => hol.get(d)!.name.split(' / ')))], tog: mate ? days.filter(mate.off) : [], mateLeave: days.filter((d) => mateSpent.has(d)) };
  });
  const kind = (d: Day): Kind => (spent.has(d) ? 'lv' : hol.has(d) ? (hol.get(d)!.tentative ? 'maybe' : 'hol') : free(d) ? 'wk' : '');
  return {
    rows,
    hol,
    breaks,
    used: plan.leaveUsed,
    total: plan.daysOff,
    together: breaks.reduce((n, b) => n + b.tog.length, 0),
    kind,
    free,
    schoolDays,
    schoolArea: area,
    schoolOn,
    mate,
    from: toDay(`${s.year}-01-01`),
    to: toDay(`${s.year}-12-31`),
  };
}

/** Holidays the person can switch off or re-date, for the settings sheet. */
export function holidayList(m: Model, s: Settings) {
  return m.rows
    .filter((r) => r.d.startsWith(String(s.year)))
    .map((r) => {
      const key = rowKey(r);
      const choices = dateChoices(r);
      return { key, row: r, on: !s.off.includes(key), choices: choices.length > 1 ? choices : [], at: s.moved[key] ?? choices[0], picked: s.moved[key] !== undefined };
    });
}

/** Which plan years are worth offering: ones with at least a month left. */
export function yearsFrom(years: number[], today: Day): number[] {
  return years.filter((y) => toDay(`${y}-12-31`) - today >= 30);
}
