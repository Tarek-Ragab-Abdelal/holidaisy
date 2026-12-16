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
  p.on('console', (m) => { if (m.type() === 'error' && !(ip === null && /ERR_FAILED/.test(m.text()))) /status of 404/.test(m.text()) || errors.push('console: ' + m.text().slice(0, 300)); });
  return p;
};
const h1 = (p) => p.locator('h1 .vh').textContent();
const shot = (p, n) => p.screenshot({ path: SHOTS + n + '.png' });
const settle = (p, ms = 1400) => p.waitForTimeout(ms);
const log = (...a) => console.log(...a);

// Desktop, Egypt
let p = await page({ viewport: { width: 1440, height: 900 } });
await p.goto(U('/egypt/'));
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
assert.match(p.url(), /4321\/germany\/#/);
assert.match(await p.locator('.rows h2').first().textContent(), /Germany/);
// A card under the garden opens its break in the calendar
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
assert.match(p.url(), /4321\/germany\/#/);
assert.match(await p.title(), /2028/);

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
await q.getByRole('button', { name: 'العربية' }).first().click();
await settle(q, 2400);
log('Arabic:', await h1(q), q.url());
assert.match(q.url(), /4321\/germany\/#/);
assert.equal(await q.evaluate(() => document.documentElement.dir), 'rtl');
await shot(q, 'd7-arabic');

// The home page starts in the visitor's country and language
for (const [what, locale, ip, tz, path, title, url] of [
  ['English device in Egypt', 'en-US', 'EG', 'UTC', '/', /Egypt/, /4321\/egypt\//],
  ['Arabic device in Germany', 'ar-EG', 'DE', 'UTC', '/', /ألمانيا/, /4321\/germany\//],
  ['Arabic device, old English address', 'ar-EG', 'EG', 'UTC', '/en/', /مصر/, /4321\/egypt\//],
  ['lookup blocked, Tokyo time zone', 'en-US', null, 'Asia/Tokyo', '/', /Japan/, /4321\/japan\//],
  ['French device in Canada', 'fr-FR', 'CA', 'UTC', '/', /Canada/, /4321\/canada\//],
]) {
  const g = await page({ viewport: { width: 1440, height: 900 } }, locale, ip, tz);
  await g.goto(U(path));
  await settle(g, 3500);
  assert.match(g.url(), url, what);
  assert.match(await g.title(), title, what);
  log('home:', what, '->', g.url());
  await g.context().close();
}
// The loading screen covers the home page until the country is known: no other country ever shows first
{
  const slow = await page({ viewport: { width: 390, height: 844 } }, 'en-US', null);
  await slow.context().unroute(/api\.country\.is|cdn-cgi\/trace/);
  await slow.context().route(/api\.country\.is/, async (r) => { await new Promise((ok) => setTimeout(ok, 1300)); await r.fulfill({ json: { country: 'EG' }, headers: { 'access-control-allow-origin': '*' } }); });
  await slow.goto(U('/'));
  const seen = await slow.evaluate(async () => { const out = []; const end = performance.now() + 4500; while (performance.now() < end) { const up = document.documentElement.classList.contains('up'); out.push(up ? document.querySelector('h1 .vh').textContent : 'loading ' + getComputedStyle(document.querySelector('.boot')).visibility); await new Promise((ok) => setTimeout(ok, 40)); } return [...new Set(out)]; });
  log('seen on a slow first visit:', seen);
  assert.deepEqual(seen, ['loading visible', 'Book 19. Get 64 off']);
  await slow.evaluate(() => scrollTo(0, 900));
  await slow.reload(); await settle(slow, 2500);
  assert.equal(await slow.evaluate(() => scrollY), 0, 'a reload opens at the top');
  await slow.context().close();
}
// A country's own page stays on that country, wherever the visitor is
const own = await page({ viewport: { width: 1440, height: 900 } }, 'en-US', 'JP');
await own.goto(U('/egypt/'));
await settle(own, 2500);
assert.match(own.url(), /4321\/egypt\//);

// Old addresses with a language and a year still open the right plan, and looking around keeps the saved plan
{
  const o = await page({ viewport: { width: 1440, height: 900 } });
  await o.goto(U('/')); await settle(o, 3500);
  const kept = await o.evaluate(() => localStorage.getItem('holidaisy'));
  await o.goto(U('/en/germany/2028/')); await settle(o, 2500);
  assert.match(o.url(), /4321\/germany\/#/); assert.match(await o.title(), /Germany 2028/);
  await o.goto(U('/palestine/')); await settle(o, 2500);
  assert.match(await o.title(), /Palestine 2027/);
  assert.equal(await o.evaluate(() => localStorage.getItem('holidaisy')), kept);
  await o.goto(U('/israel/')); await settle(o, 500);
  assert.match(await o.locator('h1').textContent(), /doesn’t exist/);
  await o.goto(U('/palestine/')); await settle(o, 2000);
  log('old addresses forward; Palestine:', await h1(o));
  await o.context().close();
  // An Arabic phone opens a country page in Arabic without showing English first
  const a = await page({ viewport: { width: 1440, height: 900 } }, 'ar-EG');
  await a.goto(U('/palestine/'), { waitUntil: 'commit' });
  const seen = await a.evaluate(async () => { const out = new Set(), end = performance.now() + 3500; while (performance.now() < end) { const h = document.querySelector('h1 .vh'), boot = document.querySelector('.boot'); if (h && boot) out.add(document.documentElement.classList.contains('up') ? h.textContent : 'loading ' + getComputedStyle(boot).visibility); await new Promise((ok) => setTimeout(ok, 20)); } return [...out]; });
  log('Arabic visitor sees:', seen);
  assert.equal(seen.filter((x) => /Book/.test(x)).length, 0);
  await shot(a, 'd8-palestine-ar');
  await a.context().close();
}

// Phone
const ph = await page({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
await ph.goto(U('/egypt/'));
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
await ph.getByRole('group', { name: 'Year', exact: true }).getByRole('button', { name: '2028' }).click();
await settle(ph, 1500);
await ph.getByRole('button', { name: 'Done', exact: true }).filter({ visible: true }).last().click();
await settle(ph, 900);
assert.match(await ph.title(), /2028/);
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
  for (const [u, l] of [['/united-states/', 'en'], ['/egypt/', 'ar']]) {
    await z.addInitScript((l) => localStorage.setItem('holidaisy', JSON.stringify({ lang: l })), l);
    await z.goto(U(u)); await settle(z, 900);
    const sw = await z.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(sw <= w, `sideways scroll at ${w} on ${u} in ${l}: ${sw}`);
  }
  await z.context().close();
}
// Weekends end the week; the colour key explains itself; tall flowers stay whole
{
  const week = (q) => q.evaluate(() => [...document.querySelectorAll('.month span')].slice(0, 7).map((x) => x.textContent).join(' '));
  const t = await page({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await t.goto(U('/united-states/')); await settle(t, 2500);
  assert.equal(await week(t), 'Mon Tue Wed Thu Fri Sat Sun');
  await t.goto(U('/egypt/')); await settle(t, 2500);
  assert.equal(await week(t), 'Sun Mon Tue Wed Thu Fri Sat');
  const term = t.getByRole('button', { name: 'May move' });
  await term.tap(); await settle(t, 300);
  assert.match(await t.getByRole('tooltip').textContent(), /isn’t final/);
  await shot(t, 'p6-tip');
  await t.getByRole('button', { name: 'Holiday', exact: true }).tap(); await settle(t, 300);
  assert.match(await t.getByRole('tooltip').textContent(), /public holiday/);
  await t.touchscreen.tap(200, 130); await settle(t, 300);
  assert.equal(await t.getByRole('tooltip').count(), 0, 'tapping elsewhere closes it');
  await t.getByRole('button', { name: /About a week, 2027/ }).tap(); await settle(t, 500);
  await t.getByRole('button', { name: 'Two weeks +' }).tap(); await settle(t, 600);
  await shot(t, 'p7-plan');
  await t.getByRole('button', { name: 'Done', exact: true }).filter({ visible: true }).last().tap(); await settle(t, 1800);
  const gap = await t.evaluate(() => { const dock = document.querySelector('[aria-haspopup=dialog]').getBoundingClientRect().bottom; return Math.min(...[...document.querySelectorAll('.fl[tabindex="0"] .hd')].map((x) => x.getBoundingClientRect().top)) - dock; });
  assert.ok(gap > 0, `the tallest flower clears the buttons: ${gap}`);
  await shot(t, 'p8-tall');
  await term.tap(); await settle(t, 300);
  await t.getByRole('tooltip').tap(); await settle(t, 400);
  assert.equal(await t.getByRole('tooltip').count(), 0, 'tapping the explanation closes it');
  assert.equal(await t.getByRole('dialog').filter({ visible: true }).count(), 0, 'and nothing under it opens');
  // The title, the flower and the calendar follow the month bars
  const said = () => t.locator('[aria-live=polite]').first().textContent();
  const month = (name) => t.getByRole('button', { name, exact: true }).tap().then(() => settle(t, 900));
  await t.goto(U('/united-states/')); await settle(t, 2500);
  await month('July 2027');
  assert.match(await said(), /July/);
  assert.match(await t.locator('.fl[aria-pressed=true]').getAttribute('aria-label'), /July/);
  await month('August 2027');
  assert.match(await said(), /August.*No break planned/);
  assert.equal(await t.locator('.fl[aria-pressed=true]').count(), 0);
  await t.locator('.fl').first().evaluate((e) => e.ownerDocument.querySelector('section[class], .month').scrollIntoView({ block: 'center' }));
  await shot(t, 'p9-empty-month');
  await t.getByRole('button', { name: 'Later break' }).tap(); await settle(t, 900);
  assert.match(await said(), /September/);
  await month('August 2027');
  await t.getByRole('button', { name: 'Earlier break' }).tap(); await settle(t, 900);
  assert.match(await said(), /July/);
  await t.context().close();
  const m = await page({ viewport: { width: 1440, height: 900 } });
  await m.goto(U('/egypt/')); await settle(m, 2500);
  await m.getByRole('button', { name: 'Your leave' }).hover(); await settle(m, 300);
  assert.match(await m.getByRole('tooltip').textContent(), /leave day to book/);
  await shot(m, 'd9-tip');
  await m.mouse.move(700, 850); await settle(m, 300);
  assert.equal(await m.getByRole('tooltip').count(), 0);
  await m.context().close();
}
// The footer names its maker, and the colour behind the page follows it so phone bars match
{
  const f = await page({ viewport: { width: 390, height: 844 } });
  await f.goto(U('/egypt/')); await settle(f, 2500);
  const behind = () => f.evaluate(() => document.body.style.backgroundColor);
  const sky = await behind();
  await f.evaluate(() => scrollTo(0, 1e6)); await settle(f, 400);
  assert.equal(await behind(), 'rgb(17, 33, 69)');
  assert.equal(await f.getByRole('link', { name: 'Buy me a coffee' }).getAttribute('href'), 'https://buymeacoffee.com/tarekragab');
  await f.evaluate(() => scrollTo(0, 0)); await settle(f, 400);
  assert.equal(await behind(), sky);
  await f.context().close();
}
log('no sideways scroll from 320 to 2560');
const pa = await page({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, 'ar-EG');
await pa.goto(U('/egypt/'));
await settle(pa, 2800);
await shot(pa, 'p3-arabic');
await pa.screenshot({ path: SHOTS + 'p4-arabic-full.png', fullPage: true });

// Reduced motion
const r = await page({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await r.goto(U('/egypt/'));
await settle(r, 1500);
log('reduced motion, running animations:', await r.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length));

log('errors:', errors);
assert.deepEqual(errors, []);
await b.close();
server.close();
