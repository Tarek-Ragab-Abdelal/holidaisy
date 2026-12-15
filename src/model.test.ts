import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { build, yearsFrom, type Settings } from './model.ts';
import { toDay } from './planner.ts';
import type { Country } from './holidays.ts';

const load = (c: string): Country => JSON.parse(fs.readFileSync(new URL(`../public/data/${c}.json`, import.meta.url), 'utf8'));
const today = toDay('2026-12-15');
const base = (c: string, budget: number, region = ''): Settings => ({ country: c, region, year: 2027, budget, style: 1, weekend: load(c).weekend, off: [], moved: {}, blocked: [], school: false, area: '', mate: null });

test('Egypt 2027 matches the approved design', () => {
  const m = build(base('EG', 21), load('EG'), null, today, null);
  assert.deepEqual([m.used, m.total], [19, 64]);
});

test('a partner in France gives the design figures, 40 days together', () => {
  const s = { ...base('EG', 21), mate: { name: 'Sam', country: 'FR', region: '', budget: 25 } };
  const m = build(s, load('EG'), null, today, load('FR'));
  assert.deepEqual([m.used, m.total, m.together], [21, 66, 40]);
});

test('school holidays in Bavaria pull breaks into them', () => {
  const school = JSON.parse(fs.readFileSync(new URL('../public/school/DE.json', import.meta.url), 'utf8'));
  const off = build(base('DE', 30, 'BY'), load('DE'), school, today, null);
  const on = build({ ...base('DE', 30, 'BY'), school: true }, load('DE'), school, today, null);
  const inSchool = (m: typeof on) => m.breaks.reduce((n, b) => n + Array.from({ length: b.length }, (_, k) => b.start + k).filter((d) => on.schoolDays.has(d)).length, 0);
  assert.equal(on.schoolArea, 'BY');
  assert.ok(on.schoolDays.size > 60);
  assert.ok(inSchool(on) > inSchool(off));
  assert.ok(on.used <= 30);
});

test('only years with a month left are offered', () => {
  assert.deepEqual(yearsFrom([2026, 2027, 2028], today), [2027, 2028]);
});
