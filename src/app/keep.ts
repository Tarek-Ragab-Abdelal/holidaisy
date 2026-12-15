// The "Keep this plan" actions: a calendar file, a picture of the plan, and text for notes.
import { calendar, type CalEvent } from '../ics.ts';
import type { Day } from '../planner.ts';

export type KeepBreak = { s: Day; e: Day; len: number; leave: Day[]; all: Day[]; title: string; book: string; bookDays: string };

/**
 * One all-day event per break, with the night-before alarm. Google Calendar drops alarms from imported files,
 * so the booking reminder is also its own dated event, which every calendar keeps.
 */
export function planCalendar(o: { name: string; code: string; breaks: KeepBreak[]; today: Day; remind: boolean; weeks: number; night: boolean; nightText: string }): string {
  const events: CalEvent[] = [];
  for (const b of o.breaks) {
    const id = `${o.code}-${b.s}-${b.len}`;
    events.push({ uid: `${id}@holidaisy`, start: b.s, end: b.e, title: b.title, note: b.all.length ? b.bookDays : undefined, alarms: o.night ? [{ trigger: '-PT6H', text: o.nightText }] : [] });
    if (o.remind && b.all.length) {
      const at = Math.max(o.today, b.s - o.weeks * 7);
      if (at < b.s) events.push({ uid: `${id}-book@holidaisy`, start: at, end: at, title: b.book, note: b.bookDays, alarms: [{ trigger: 'PT9H', text: b.book }] });
    }
  }
  return calendar(o.name, events, { stamp: new Date() });
}

export function download(name: string, data: Blob) {
  const url = URL.createObjectURL(data);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Shares a file where the phone allows it, otherwise downloads it. */
export async function shareOrSave(name: string, blob: Blob, type: string) {
  const file = new File([blob], name, { type });
  try {
    // Phones get the share sheet, so the picture can go straight to a chat or the photo library.
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return; }
  } catch (e) {
    if ((e as Error).name === 'AbortError') return;
  }
  download(name, blob);
}

export type CardFlower = { stem: string; head: string; n: string; petals: { fill: string; t: string }[] };
const PETAL = 'M0 -10C-13 -20 -21 -27 -21 -38A21 16 0 0 1 21 -38C21 -27 13 -20 0 -10Z';

// "translate(x y) scale(s)" and "rotate(a) scale(x y)", as the card's SVG writes them.
const nums = (t: string, fn: string) => (t.match(new RegExp(`${fn}\\(([^)]*)\\)`))?.[1] ?? '').split(/[ ,]+/).filter(Boolean).map(Number);

/** Draws the share card at 1080 by 1350 with canvas 2D, the same picture as the card in the sheet. */
export async function drawCard(o: { sky: string; hill: string; flowers: CardFlower[]; a: string; b: string; where: string; brand: string; flag: string; rtl: boolean }): Promise<Blob> {
  const S = 4.5;
  const c = document.createElement('canvas');
  c.width = 240 * S;
  c.height = 300 * S;
  const g = c.getContext('2d')!;
  await Promise.all(["800 24px 'Baloo Bhaijaan 2'", "600 11px 'Rubik'"].map((f) => document.fonts.load(f, o.a + o.where).catch(() => null)));
  const petal = new Path2D(PETAL);
  g.scale(S, S);
  g.direction = o.rtl ? 'rtl' : 'ltr';
  g.fillStyle = o.sky;
  g.fillRect(0, 0, 240, 300);
  g.fillStyle = '#FD606C';
  g.fill(new Path2D(o.hill));
  for (const f of o.flowers) {
    g.strokeStyle = '#1F8F7C';
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.stroke(new Path2D(f.stem));
    g.save();
    const [x, y] = nums(f.head, 'translate');
    const [s] = nums(f.head, 'scale');
    g.translate(x, y);
    g.scale(s, s);
    for (const p of f.petals) {
      g.save();
      g.rotate((nums(p.t, 'rotate')[0] * Math.PI) / 180);
      const [sx, sy = sx] = nums(p.t, 'scale');
      g.scale(sx, sy);
      g.fillStyle = p.fill;
      g.fill(petal);
      g.restore();
    }
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(0, 0, 21, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#112145';
    g.font = "800 24px 'Baloo Bhaijaan 2', sans-serif";
    g.textAlign = 'center';
    g.fillText(f.n, 0, 8.5);
    g.restore();
  }
  g.fillStyle = '#112145';
  g.font = "800 23px 'Baloo Bhaijaan 2', sans-serif";
  g.textAlign = o.rtl ? 'right' : 'left';
  const x0 = o.rtl ? 226 : 14;
  g.fillText(o.a, x0, 32);
  g.fillText(o.b, x0, 56);
  // Footer: flag and place on the start side, the name on the end side.
  const flag = await new Promise<HTMLImageElement | null>((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = o.flag; });
  const fy = 300 - 9 - 7;
  if (flag) g.drawImage(flag, o.rtl ? 240 - 12 - 14 : 12, fy - 7, 14, 14);
  g.fillStyle = '#fff';
  g.font = "600 11px 'Rubik', sans-serif";
  g.textAlign = o.rtl ? 'right' : 'left';
  g.textBaseline = 'middle';
  g.fillText(o.where, o.rtl ? 240 - 12 - 19 : 12 + 19, fy);
  g.font = "800 13px 'Baloo Bhaijaan 2', sans-serif";
  g.textAlign = o.rtl ? 'left' : 'right';
  g.fillText(o.brand, o.rtl ? 12 : 228, fy);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('card'))), 'image/png'));
}
