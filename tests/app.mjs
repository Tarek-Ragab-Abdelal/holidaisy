// Plays the built site in Chrome: plan, block a day, change country and region, school, year, partner, keep, language, phone.
// Run after `SITE_URL=http://localhost:4321 npm run build`:  node tests/app.mjs   (screenshots land in tests/shots)
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { serve } from './serve.mjs';

const server = await serve(4321);
const U = (p) => `http://localhost:4321${p}`;
const SHOTS = new URL('./shots/', import.meta.url).pathname;
fs.mkdirSync(SHOTS, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const errors = [];
const page = async (o, locale = 'en-US', ip = 'US', timezoneId = 'UTC') => {
  const ctx = await b.newContext({ ...o, locale, timezoneId, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  // The country lookup is faked, so tests never depend on where they run; null means both services are blocked.
  await ctx.route(/api\.country\.is|cdn-cgi\/trace/, (route) => (ip ? route.fulfill({ json: { country: ip }, headers: { 'access-control-allow-origin': '*' } }) : route.abort()));
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(e.message.slice(0, 300)));
  p.on('console', (m) => { if (m.type() === 'error' && !(ip === null && /ERR_FAILED/.test(m.text()))) errors.push('console: ' + m.text().slice(0, 300)); });
  return p;
};
const h1 = (p) => p.locator('h1 .vh').textContent();
const shot = (p, n) => p.screenshot({ path: SHOTS + n + '.png' });
const settle = (p, ms = 1400) => p.waitForTimeout(ms);
const log = (...a) => console.log(...a);

// Desktop, Egypt
let p = await page({ viewport: { width: 1440, height: 900 } });
await p.goto(U('/en/egypt/'));
await settle(p, 2600);
assert.equal((await h1(p)).trim(), 'Book 19. Get 64 off');
log('flowers', await p.locator('.fl[tabindex="0"]').count());
await shot(p, 'd1-egypt');
const leave = p.locator('section button[style*="rgb(253, 96, 108)"]').filter({ hasText: /^\d+$/ });
await leave.first().click();
await settle(p, 900);
log('blocked a day:', await h1(p));
await p.getByRole('button', { name: 'Undo' }).click();
await settle(p, 600);
assert.equal((await h1(p)).trim(), 'Book 19. Get 64 off');
await p.getByRole('button', { name: 'Two weeks +' }).click();
await settle(p);
log('long:', await h1(p));
await p.getByRole('button', { name: 'About a week' }).click();
await p.getByRole('button', { name: 'Later break' }).click();
await settle(p, 900);

// Country picker with search, then a region
const placeSheet = p.getByRole('dialog', { name: 'Where do you work?' });
await p.getByRole('button', { name: 'Where do you work? Egypt' }).click();
await settle(p, 500);
await placeSheet.getByPlaceholder('Search').fill('germ');
await settle(p, 300);
await shot(p, 'd2-search');
await placeSheet.getByRole('button', { name: 'Germany', exact: true }).click();
await settle(p, 1500);
assert.equal(await placeSheet.isVisible(), false, 'picking a country closes the sheet');
await p.getByRole('button', { name: 'Where do you work? Germany' }).click();
await settle(p, 500);
await placeSheet.getByRole('combobox').selectOption({ label: 'Bayern' });
await settle(p, 2200);
assert.equal(await placeSheet.isVisible(), false, 'picking a region closes the sheet');
log('Bayern:', await h1(p), p.url());
assert.match(p.url(), /\/en\/germany\/#/);
assert.match(await p.locator('.rows h2').first().textContent(), /Germany/);
// A card under the garden opens its break in the calendar
await p.locator('.row summary').first().click();
await settle(p, 400);
await p.locator('.brk').nth(2).click();
await settle(p, 1500);
assert.equal(await p.locator('.brk').nth(2).getAttribute('aria-pressed'), 'true');
await p.evaluate(() => scrollTo(0, 0));

// School holidays
await p.getByRole('button', { name: 'My days off' }).click();
await settle(p, 500);
await p.getByRole('switch', { name: 'School holidays' }).click();
await settle(p, 900);
await shot(p, 'd3-school');
await p.getByRole('button', { name: 'Done', exact: true }).first().click();
log('school:', await h1(p));

// Next year
await p.getByRole('button', { name: 'Year', exact: true }).click();
await settle(p, 2000);
log('2028:', await h1(p), p.url());
assert.match(p.url(), /\/en\/germany\/2028\//);

// Partner
await p.getByRole('button', { name: 'Plan with someone' }).click();
await settle(p, 500);
await p.getByPlaceholder('Their name').fill('Sam');
await p.getByLabel('Where do they work?').selectOption({ label: 'France' });
await settle(p, 1500);
await shot(p, 'd4-mate-sheet');
await p.getByRole('dialog', { name: 'Plan with someone' }).getByRole('button', { name: 'Done', exact: true }).click();
await settle(p, 1500);
log('with Sam:', await h1(p));
assert.match(await h1(p), /together/);
await shot(p, 'd5-mate');

// Keep: calendar file, link, picture
await p.getByRole('button', { name: 'Keep this plan' }).click();
await settle(p, 600);
await shot(p, 'd6-keep');
const [ics] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Add to calendar' }).click()]);
const icsText = fs.readFileSync(await ics.path(), 'utf8');
log('calendar file:', ics.suggestedFilename(), (icsText.match(/BEGIN:VEVENT/g) ?? []).length, 'events,', (icsText.match(/BEGIN:VALARM/g) ?? []).length, 'alarms');
assert.match(icsText, /^BEGIN:VCALENDAR\r\n/);
await p.getByRole('button', { name: 'Copy link' }).click();
await settle(p, 300);
const link = await p.evaluate(() => navigator.clipboard.readText());
log('link:', link);
const [png] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Save picture' }).click()]);
fs.copyFileSync(await png.path(), SHOTS + 'card.png');
log('picture:', png.suggestedFilename(), fs.statSync(SHOTS + 'card.png').size, 'bytes');

// The link opens the same plan in a fresh browser
const before = await h1(p);
const q = await page({ viewport: { width: 1440, height: 900 } });
await q.goto(link);
await settle(q, 2800);
assert.equal(await h1(q), before);
log('link reopens the same plan');

// Arabic
await q.getByRole('button', { name: 'العربية' }).click();
await settle(q, 2400);
log('Arabic:', await h1(q), q.url());
assert.match(q.url(), /\/ar\/germany\/2028\//);
await shot(q, 'd7-arabic');

// The home page starts in the visitor's country and language
for (const [what, locale, ip, tz, path, title, url] of [
  ['English device in Egypt', 'en-US', 'EG', 'UTC', '/', /Egypt/, /\/en\/egypt\//],
  ['Arabic device in Germany', 'ar-EG', 'DE', 'UTC', '/', /ألمانيا/, /\/ar\/germany\//],
  ['Arabic device on the English home page', 'ar-EG', 'EG', 'UTC', '/en/', /مصر/, /\/ar\/egypt\//],
  ['lookup blocked, Tokyo time zone', 'en-US', null, 'Asia/Tokyo', '/', /Japan/, /\/en\/japan\//],
  ['French device in Canada', 'fr-FR', 'CA', 'UTC', '/', /Canada/, /\/en\/canada\//],
]) {
  const g = await page({ viewport: { width: 1440, height: 900 } }, locale, ip, tz);
  await g.goto(U(path));
  await settle(g, 3500);
  assert.match(g.url(), url, what);
  assert.match(await g.title(), title, what);
  log('home:', what, '->', g.url());
  await g.context().close();
}
// A country's own page stays on that country, wherever the visitor is
const own = await page({ viewport: { width: 1440, height: 900 } }, 'en-US', 'JP');
await own.goto(U('/en/egypt/'));
await settle(own, 2500);
assert.match(own.url(), /\/en\/egypt\//);

// Phone
const ph = await page({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
await ph.goto(U('/en/egypt/'));
await settle(ph, 2800);
await shot(ph, 'p1-egypt');
await ph.evaluate(() => { const s = document.querySelector('.sc'); s.dispatchEvent(new TouchEvent('touchstart', { bubbles: true })); s.scrollBy({ left: 230 }); });
await settle(ph, 1500);
await ph.getByRole('button', { name: 'Keep this plan' }).click();
await settle(ph, 600);
await shot(ph, 'p2-keep');
await ph.keyboard.press('Escape');
await settle(ph, 500);
await ph.getByRole('button', { name: /About a week, 2027/ }).click();
await settle(ph, 500);
await ph.getByRole('button', { name: '2028', exact: true }).click();
await settle(ph, 1500);
await ph.getByRole('button', { name: 'Done', exact: true }).filter({ visible: true }).last().click();
await settle(ph, 900);
assert.match(ph.url(), /2028/);
await ph.getByRole('button', { name: /Where do you work/ }).click();
await settle(ph, 600);
await shot(ph, 'p5-place');
const box = await ph.getByRole('dialog', { name: 'Where do you work?' }).boundingBox();
assert.ok(box.height < 844 * .62, 'the sheet leaves the page visible');
await ph.getByRole('dialog', { name: 'Where do you work?' }).getByRole('button', { name: 'Canada', exact: true }).click();
await settle(ph, 1500);
assert.equal(await ph.getByRole('dialog', { name: 'Where do you work?' }).isVisible(), false);
assert.match(ph.url(), /canada/);
await ph.getByRole('button', { name: 'Add to home screen' }).click();
log('install help:', await ph.locator('.how').textContent());
for (const w of [320, 360, 390, 430, 599, 600, 768, 820, 959, 960, 1024, 1199, 1280, 1440, 1920, 2560]) {
  const z = await page({ viewport: { width: w, height: w < 600 ? 740 : 900 } });
  for (const u of ['/en/united-states/', '/ar/egypt/']) {
    await z.goto(U(u)); await settle(z, 900);
    const sw = await z.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(sw <= w, `sideways scroll at ${w} on ${u}: ${sw}`);
  }
  await z.context().close();
}
log('no sideways scroll from 320 to 2560');
const pa = await page({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
await pa.goto(U('/ar/egypt/'));
await settle(pa, 2800);
await shot(pa, 'p3-arabic');
await pa.screenshot({ path: SHOTS + 'p4-arabic-full.png', fullPage: true });

// Reduced motion
const r = await page({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await r.goto(U('/en/egypt/'));
await settle(r, 1500);
log('reduced motion, running animations:', await r.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length));

log('errors:', errors);
assert.deepEqual(errors, []);
await b.close();
server.close();
