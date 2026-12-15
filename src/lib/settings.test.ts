import test from 'node:test';
import assert from 'node:assert/strict';
import { clean, decode, encode, type Saved } from './settings.ts';

const base: Saved = { lang: 'en', country: 'EG', region: '', year: 2027, budget: 21, style: 1, weekend: [5, 6], off: [], moved: {}, blocked: [], school: false, area: '', mate: null };
const known = new Set(['EG', 'FR', 'DE']);

test('a link round-trips the whole plan, partner included', () => {
  const s: Saved = { ...base, budget: 25, blocked: [20900], mate: { name: 'Sam', country: 'FR', region: '', budget: 25 } };
  assert.deepEqual(clean(decode(encode(s, base)), base, known), s);
});

test('crafted values are clamped or dropped', () => {
  const evil = { budget: 1e9, year: 99999, country: 'XX', weekend: [0, 1, 2, 3, 4, 5, 6], blocked: [1, 2, 'a', 20900], mate: { name: 'x'.repeat(500), country: 'FR', budget: -5 }, off: [{}], style: 7 };
  const s = clean(evil, base, known);
  assert.equal(s.budget, 21);
  assert.equal(s.year, 2027);
  assert.equal(s.country, 'EG');
  assert.deepEqual(s.weekend, [5, 6]);
  assert.deepEqual(s.blocked, [20900]);
  assert.equal(s.mate!.name.length, 24);
  assert.equal(s.mate!.budget, 20);
  assert.deepEqual(s.off, []);
  assert.equal(s.style, 1);
  assert.equal(decode('#not-base64!!'), null);
});
