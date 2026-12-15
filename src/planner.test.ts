import test from 'node:test';
import assert from 'node:assert/strict';
import { plan, toDay, toIso, dow, type PlanInput } from './planner.ts';

const run = (iso: string, n = 1) => Array.from({ length: n }, (_, i) => toDay(iso) + i);
const year = { from: toDay('2027-01-01'), to: toDay('2027-12-31') };

// The calendar used in the Instagram reel this project started from.
const REEL = new Set([
  ...run('2027-01-07'), ...run('2027-01-25'), ...run('2027-03-09', 3), ...run('2027-04-29'), ...run('2027-05-01'),
  ...run('2027-05-03'), ...run('2027-05-15', 4), ...run('2027-06-10'), ...run('2027-07-01'), ...run('2027-07-23'),
  ...run('2027-08-14'), ...run('2027-10-07'),
]);

test('weekday maths', () => {
  assert.equal(dow(toDay('2027-01-07')), 4);
  assert.equal(toIso(toDay('2027-02-28') + 1), '2027-03-01');
});

test('beats the reel, which turns 18 leave days into 60 days off when counted by the same rule', () => {
  const p = plan({ ...year, weekend: [5, 6], holidays: REEL, budget: 18, min: 3, max: 10 });
  console.log(p.daysOff, p.leaveUsed, p.breaks.map((b) => `${toIso(b.start)} ${b.length}d/${b.leave.length}`).join(', '));
  assert.ok(p.daysOff - p.leaveUsed >= 60 - 18);
  assert.ok(p.leaveUsed <= 18);
});

test('no leave still counts the free long weekends', () => {
  const p = plan({ ...year, weekend: [5, 6], holidays: REEL, budget: 0, min: 3, max: 10 });
  assert.equal(p.leaveUsed, 0);
  assert.ok(p.breaks.some((b) => toIso(b.start) === '2027-01-07' && b.length === 3));
});

test('a blocked day is never used as leave', () => {
  const blocked = new Set(run('2027-03-07', 2));
  const p = plan({ ...year, weekend: [5, 6], holidays: REEL, blocked, budget: 18, min: 3, max: 10 });
  assert.ok(p.breaks.every((b) => b.leave.every((d) => !blocked.has(d))));
});

test('breaks can cross New Year', () => {
  const p = plan({ ...year, weekend: [6, 0], holidays: new Set([...run('2027-12-25', 2), ...run('2028-01-01')]), budget: 5, min: 3, max: 16 });
  assert.equal(toIso(p.breaks.at(-1)!.end), '2028-01-02');
});

// Brute force over every subset of leave days on short random windows.
test('agrees with brute force', () => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let round = 0; round < 150; round++) {
    const from = toDay('2027-03-01') + Math.floor(rnd() * 7);
    const to = from + 15;
    const weekend = rnd() < 0.5 ? [5, 6] : [6, 0];
    const holidays = new Set(Array.from({ length: 3 }, () => from + 1 + Math.floor(rnd() * 13)));
    const input: PlanInput = { from, to, weekend, holidays, budget: Math.floor(rnd() * 5), min: 3, max: 9 };
    const free = (d: number) => holidays.has(d) || weekend.includes(dow(d));
    let lo = from;
    while (free(lo) && free(lo - 1)) lo--;
    const work = Array.from({ length: to - lo + 1 }, (_, i) => lo + i).filter((d) => !free(d));
    let top = 0;
    for (let mask = 0; mask < 1 << work.length; mask++) {
      const taken = new Set(work.filter((_, i) => mask & (1 << i)));
      if (taken.size > input.budget) continue;
      let total = -taken.size;
      let ok = true;
      for (let d = lo; d <= to && ok; ) {
        if (!free(d) && !taken.has(d)) { d++; continue; }
        const s = d;
        let cost = 0, hol = false;
        while (free(d) || taken.has(d)) { if (taken.has(d)) cost++; if (holidays.has(d)) hol = true; d++; }
        const len = d - s;
        if (cost && (!hol || len < 3 || len > 9)) ok = false;
        if (hol) total += len;
      }
      if (ok) top = Math.max(top, total);
    }
    const got = plan(input);
    assert.equal(got.daysOff - got.leaveUsed, top, JSON.stringify({ ...input, holidays: [...holidays] }));
  }
});

test('a bonus pulls a break onto the days that matter, without costing more leave', () => {
  const hol = new Set(run('2027-05-12'));
  const base = plan({ ...year, weekend: [6, 0], holidays: hol, budget: 2, min: 3, max: 10 });
  const bonus = new Map(run('2027-05-13', 2).map((d) => [d, 0.6] as [number, number]));
  const pulled = plan({ ...year, weekend: [6, 0], holidays: hol, budget: 2, min: 3, max: 10, bonus });
  assert.equal(pulled.leaveUsed, base.leaveUsed);
  assert.ok(pulled.breaks.some((b) => b.leave.includes(toDay('2027-05-13')) && b.leave.includes(toDay('2027-05-14'))));
});

test('a New Year break can borrow leave from next year, within the limit', () => {
  // Friday 31 December and Tuesday 4 January are holidays: Monday 3 January joins them into one break.
  const hol = new Set([...run('2027-12-31'), ...run('2028-01-04')]);
  const p = plan({ ...year, weekend: [6, 0], holidays: hol, budget: 0, min: 3, max: 10, borrow: 3 });
  const nye = p.breaks.find((b) => b.start === toDay('2027-12-31'))!;
  assert.deepEqual(nye.next, [toDay('2028-01-03')]);
  assert.equal(p.leaveUsed, 0);
  const none = plan({ ...year, weekend: [6, 0], holidays: hol, budget: 0, min: 3, max: 10 });
  assert.ok(none.breaks.every((b) => b.next.length === 0));
});
