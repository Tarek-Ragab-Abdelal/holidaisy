// Optional: compares public/data with Nager.Date for next year and prints dates only one side has.
import fs from 'node:fs';
const year = Number(process.argv[2] ?? new Date().getUTCFullYear() + 1);
const codes = (process.argv[3] ?? 'AR,AT,AU,BE,BR,CA,CH,CL,CO,CZ,DE,DK,EG,ES,FI,FR,GB,GR,HU,ID,IE,IT,JP,KE,KR,MX,NG,NL,NO,NZ,PL,PT,RO,SE,SG,TR,UA,US,VN,ZA').split(',');
let same = 0, total = 0;
for (const c of codes) {
  const r = await fetch(`https://date.nager.at/api/v4/Holidays/${c}/${year}`);
  if (!r.ok) { console.log(c, r.status); continue; }
  const theirs = new Map((await r.json()).filter((h) => h.nationalHoliday && h.holidayTypes.includes('Public')).map((h) => [h.date, h.name]));
  const ours = new Map();
  for (const h of JSON.parse(fs.readFileSync(new URL(`../public/data/${c}.json`, import.meta.url))).holidays) {
    if (!h.d.startsWith(year)) continue;
    for (let i = 0; i < (h.l ?? 1); i++) ours.set(new Date(Date.parse(h.s ?? h.d) + i * 864e5).toISOString().slice(0, 10), h.n);
  }
  const weekend = JSON.parse(fs.readFileSync(new URL(`../public/data/${c}.json`, import.meta.url))).weekend;
  const work = ([d]) => !weekend.includes(new Date(d).getUTCDay());
  const miss = [...theirs].filter(work).filter(([d]) => !ours.has(d)), extra = [...ours].filter(work).filter(([d]) => !theirs.has(d));
  const all = [...theirs].filter(work); total += all.length; same += all.length - miss.length;
  if (miss.length || extra.length) console.log(c, '| only Nager:', miss.map((x) => x.join(' ')).join(', ') || '-', '| only ours:', extra.map((x) => x.join(' ')).join(', ') || '-');
}
console.log(`${same} of ${total} weekday holidays on Nager are also here`);
