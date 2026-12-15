import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { expand, planYear, rowsFor, type Country } from './holidays.ts';
import { toDay } from './planner.ts';

const load = (c: string): Country => JSON.parse(fs.readFileSync(new URL(`../public/data/${c}.json`, import.meta.url), 'utf8'));
const run = (code: string, budget: number, blocked: string[] = []) => {
  const c = load(code);
  const p = planYear({ year: 2027, today: toDay('2026-12-15'), days: expand(rowsFor(c, c.region), new Set(), {}), weekend: c.weekend, blocked: new Set(blocked.map(toDay)), budget, style: 'week' });
  return p;
};

// Same figures as the approved prototype.
for (const [code, budget, used, off] of [['EG', 21, 19, 64], ['US', 10, 8, 48], ['DE', 30, 30, 63], ['SA', 21, 12, 36], ['GB', 25, 22, 55]] as const)
  test(`${code} 2027 with ${budget} leave days`, () => {
    const p = run(code, budget);
    assert.deepEqual([p.leaveUsed, p.daysOff], [used, off]);
  });

test('a day that cannot be taken is never booked', () => {
  const day = run('EG', 21).breaks.find((b) => b.leave.length)!.leave[0];
  const iso = new Date(day * 864e5).toISOString().slice(0, 10);
  assert.ok(run('EG', 21, [iso]).breaks.every((b) => !b.leave.includes(day)));
});

test('picking a date makes it final and moves the holiday', () => {
  const c = load('EG');
  const row = c.holidays.find((h) => h.n === 'Eid al-Fitr' && h.d.startsWith('2027'))!;
  const days = expand(c.holidays, new Set(), { [`${row.d}|${row.n}`]: toDay(row.d) + 1 });
  assert.equal(days.has(toDay(row.d)), false);
  assert.equal(days.get(toDay(row.d) + 1)!.tentative, false);
});

test('planning together lines up breaks and never overspends either budget', async () => {
  const { planTogether } = await import('./holidays.ts');
  const eg = load('EG'), fr = load('FR');
  const me = { year: 2027, today: toDay('2026-12-15'), days: expand(rowsFor(eg), new Set(), {}), weekend: eg.weekend, blocked: new Set<number>(), budget: 21, style: 'week' as const };
  const them = { ...me, days: expand(rowsFor(fr), new Set(), {}), weekend: fr.weekend, budget: 25 };
  const alone = run('EG', 21);
  const t = planTogether(me, them);
  const shared = (p: typeof alone) => p.breaks.reduce((n, b) => n + Array.from({ length: b.length }, (_, k) => b.start + k).filter(t.together).length, 0);
  assert.ok(t.me.leaveUsed <= 21 && t.them.leaveUsed <= 25);
  assert.ok(shared(t.me) >= shared(alone), `${shared(t.me)} vs ${shared(alone)}`);
  console.log('together', shared(t.me), 'alone', shared(alone), t.me.leaveUsed, t.me.daysOff);
});
