// Dates are whole-day integers since 1970-01-01 UTC, so time zones and DST never matter.
export type Day = number;

export const toDay = (iso: string): Day => Date.parse(`${iso}T00:00:00Z`) / 864e5;
export const toIso = (d: Day): string => new Date(d * 864e5).toISOString().slice(0, 10);
export const dow = (d: Day): number => (((d + 4) % 7) + 7) % 7; // 0 is Sunday

export type Break = {
  start: Day;
  end: Day;
  length: number;
  /** Leave inside the window, paid from this year's budget. */
  leave: Day[];
  /** Leave after the window, paid from next year's budget. */
  next: Day[];
  /** Days inside the break that are public holidays. */
  holidays: Day[];
};

export type PlanInput = {
  from: Day;
  /** Last day leave can be taken on. */
  to: Day;
  weekend: number[];
  holidays: Set<Day>;
  /** Days the person cannot take off. */
  blocked?: Set<Day>;
  budget: number;
  /** Shortest and longest break worth spending leave on. */
  min: number;
  max: number;
  /** Extra weight for days worth having off, such as school holidays or a partner's days off. */
  bonus?: Map<Day, number>;
  /** How many leave days a break may borrow from the days after `to`, which belong to next year's budget. */
  borrow?: number;
};

export type Plan = { breaks: Break[]; daysOff: number; leaveUsed: number };

/**
 * Picks the set of breaks with the most bonus days: days off beyond the leave spent on them.
 *
 * A break is a full run of days off, weekends included, that contains a public holiday.
 * Runs that cost no leave always count. The search is exact: it tries every run and every
 * way to split the budget, so no better plan exists under these rules. Ties go to the plan
 * that uses less leave, then to longer breaks. Leave is only taken inside the window, though
 * a break can run on into free days after it.
 */
export function plan(input: PlanInput): Plan {
  const { to, weekend, holidays, budget, min, max } = input;
  const bonus = input.bonus ?? new Map<Day, number>();
  const borrow = input.borrow ?? 0;
  const blocked = input.blocked ?? new Set<Day>();
  const free = (d: Day) => holidays.has(d) || weekend.includes(dow(d));

  // A break already under way at the start of the window keeps its earlier free days.
  let from = input.from;
  while (free(from) && free(from - 1)) from--;

  const n = to - from + 1;
  const W = budget + 1;
  // best[i][b]: score from day i on with b leave days left, when day i-1 is a working day.
  const best = Array.from({ length: n + 2 }, () => new Float64Array(W));
  const pick = Array.from({ length: n + 2 }, () => new Int32Array(W));
  // A leave day has to bring in more than itself, so each one costs a full day plus a sliver.
  const LEAVE_COST = 1.01;
  // Tie-breaker, too small to outweigh a whole day.
  const LENGTH_BONUS = 1e-5;

  for (let i = n - 1; i >= 0; i--) {
    const first = from + i;
    const startsFree = free(first);
    for (let b = 0; b < W; b++) {
      // Working through day i is only possible when it is a working day.
      let top = startsFree ? -1 : best[i + 1][b];
      let choice = 0;
      let cost = 0;
      let later = 0;
      let extra = 0;
      let hasHoliday = false;
      for (let last = first; last - first < Math.max(max, 40); last++) {
        extra += bonus.get(last) ?? 0;
        if (free(last)) {
          if (holidays.has(last)) hasHoliday = true;
        } else if (last > to) {
          later++;
          if (later > borrow || blocked.has(last)) break;
        } else {
          cost++;
          if (cost > b || blocked.has(last)) break;
        }
        if (free(last + 1)) continue;
        const length = last - first + 1;
        if (cost + later > 0 && (!hasHoliday || length < min || length > max)) {
          if (length > max) break;
          continue;
        }
        // last + 1 is a working day, so the next decision is on last + 2.
        const next = Math.min(last + 2 - from, n);
        const score = (hasHoliday ? length + length * length * LENGTH_BONUS : 0) + extra - (cost + later) * LEAVE_COST + best[next][b - cost];
        if (score > top) {
          top = score;
          choice = length;
        }
      }
      best[i][b] = top;
      pick[i][b] = choice;
    }
  }

  const breaks: Break[] = [];
  let b = budget;
  for (let i = 0; i < n; ) {
    const length = pick[i][b];
    if (!length) {
      i++;
      continue;
    }
    const start = from + i;
    const days = Array.from({ length }, (_, k) => start + k);
    const leave = days.filter((d) => !free(d) && d <= to);
    const next = days.filter((d) => !free(d) && d > to);
    const hol = days.filter((d) => holidays.has(d));
    if (hol.length) breaks.push({ start, end: start + length - 1, length, leave, next, holidays: hol });
    b -= leave.length;
    i += length + 1;
  }
  return {
    breaks,
    daysOff: breaks.reduce((s, x) => s + x.length, 0),
    leaveUsed: breaks.reduce((s, x) => s + x.leave.length, 0),
  };
}
