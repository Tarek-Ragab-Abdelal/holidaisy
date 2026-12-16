import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { weekStart } from './i18n.ts';

test('the weekend closes the week', () => {
  assert.equal(weekStart([5, 6]), 0, 'Friday and Saturday: starts on Sunday');
  assert.equal(weekStart([6, 0]), 1, 'Saturday and Sunday: starts on Monday');
  assert.equal(weekStart([5]), 6, 'Friday only: starts on Saturday');
  assert.equal(weekStart([0]), 1, 'Sunday only: starts on Monday');
  assert.equal(weekStart([5, 0]), 1, 'Friday and Sunday: starts on Monday');
  const dir = new URL('../public/data/', import.meta.url);
  for (const f of fs.readdirSync(dir)) {
    if (f === 'index.json') continue;
    const { weekend } = JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'));
    assert.ok(weekend.includes((weekStart(weekend) + 6) % 7), f);
  }
});
