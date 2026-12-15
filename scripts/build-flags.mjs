// Round flags (circle-flags, MIT) for every country we have holidays for.
import fs from 'node:fs';
const OUT = new URL('../public/flags/', import.meta.url);
const SRC = new URL('../node_modules/circle-flags/flags/', import.meta.url);
const { countries } = JSON.parse(fs.readFileSync(new URL('../public/data/index.json', import.meta.url)));
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const missing = [];
for (const { c } of countries) {
  const f = new URL(`${c.toLowerCase()}.svg`, SRC);
  if (fs.existsSync(f)) fs.copyFileSync(f, new URL(`${c}.svg`, OUT));
  else missing.push(c);
}
fs.copyFileSync(new URL('../LICENSE.md', SRC), new URL('LICENSE.md', OUT));
console.log(`${countries.length - missing.length} flags`, missing.length ? `missing: ${missing.join(' ')}` : '');
