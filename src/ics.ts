// Minimal iCalendar (RFC 5545) writer: all-day events, optional alarms. Works in Apple, Google and Outlook.
import { toIso, type Day } from './planner.ts';

export type Alarm = { trigger: string; text: string };
export type CalEvent = { uid: string; start: Day; end: Day; title: string; note?: string; alarms?: Alarm[] };

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const date = (d: Day) => toIso(d).replace(/-/g, '');

// Lines longer than 75 octets are folded with CRLF and a space, without splitting a UTF-8 character.
function fold(line: string): string {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const out: string[] = [];
  let cur = '';
  for (const ch of line) {
    if (enc.encode(cur + ch).length > (out.length ? 74 : 75)) { out.push(cur); cur = ''; }
    cur += ch;
  }
  out.push(cur);
  return out.join('\r\n ');
}

export function calendar(name: string, events: CalEvent[], o: { stamp: Date; feed?: boolean }): string {
  const stamp = o.stamp.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Holidaisy//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${esc(name)}`];
  if (o.feed) lines.push('REFRESH-INTERVAL;VALUE=DURATION:P1D', 'X-PUBLISHED-TTL:P1D');
  for (const e of events) {
    lines.push('BEGIN:VEVENT', `UID:${e.uid}`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${date(e.start)}`, `DTEND;VALUE=DATE:${date(e.end + 1)}`, `SUMMARY:${esc(e.title)}`, 'TRANSP:TRANSPARENT');
    if (e.note) lines.push(`DESCRIPTION:${esc(e.note)}`);
    for (const a of e.alarms ?? []) lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(a.text)}`, `TRIGGER:${a.trigger}`, 'END:VALARM');
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
