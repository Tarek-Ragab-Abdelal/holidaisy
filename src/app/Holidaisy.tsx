'use client';
// The app. Layout, motion and geometry are ported from the approved canvas design (design/source/logic.js);
// the plan itself comes from model.ts, and the data from the files in public/.
import { Component, type ChangeEvent, type MouseEvent, type PointerEvent, type UIEvent, type WheelEvent } from 'react';
import { View } from './View.tsx';
import { Below } from './Below.tsx';
import { build, holidayList, schoolArea, type Model, type School, type Settings } from '../model.ts';
import { TYPICAL_LEAVE, type Country } from '../holidays.ts';
import { facts } from '../facts.ts';
import { makeI18n, weekStart } from '../i18n.ts';
import { toDay, type Day } from '../planner.ts';
import { BASE, FALLBACK, pagePath, type Lang } from '../lib/site.ts';
import { clean, decode, defaults, encode, type Saved } from '../lib/settings.ts';
import { download, drawCard, planCalendar, shareOrSave } from './keep.ts';

/** A country as listed: English and Arabic names, worked out once at build time so every browser agrees. */
export type Place = { c: string; n: string; a: string; slug: string };
export type Props = { code: string; country: Country; school: School | null; schools: string[]; places: Place[]; years: number[]; year: number; today: Day; home: boolean };

const COL: Record<string, string> = { hol: '#FCC00E', wk: '#8EDAC8', lv: '#FD606C', maybe: '#FCCD9B', school: '#112145' };
const SKY = ['#CFEBF3', '#CFEBF3', '#D5F2E6', '#D5F2E6', '#D5F2E6', '#FFE9C7', '#FFE9C7', '#FFE9C7', '#FFDDD8', '#FFDDD8', '#FFDDD8', '#CFEBF3'];
const SPRING = 'cubic-bezier(.3,1.55,.45,1)';
// Advance widths of each digit in Baloo Bhaijaan 2, in em, for the rolling counters.
const DIGIT = { latn: [0.61, 0.39, 0.52, 0.52, 0.6, 0.52, 0.56, 0.48, 0.56, 0.56], arab: [0.34, 0.29, 0.57, 0.71, 0.53, 0.6, 0.52, 0.62, 0.62, 0.57] };
const FLOWERS = 18, PETALS = 26;
const KEY = 'holidaisy';

type Keep = Partial<Record<'share' | 'link' | 'notes' | 'image' | 'cal' | 'follow' | 'install' | 'ios' | 'how', boolean>>;
type State = Saved & {
  lang: Lang;
  sel: Day | null; month: number | null; lastOut: Day | null; keep: Keep; remind: boolean; weeks: number; night: boolean;
  tick: number; burst: number; dir: number; ready: boolean; w: number; h: number; sheet: string | null; tip: string | null; q: string; saved: boolean;
  mounted: boolean; today: Day; data: Record<string, Country>; schools: Record<string, School | null>; error: string | null;
};
type Br = { s: Day; e: Day; len: number; days: Day[]; leave: Day[]; all: Day[]; next: number; names: string[]; tog: Day[]; mateLeave: Day[] };

const localToday = () => { const d = new Date(); return toDay(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`); };
const sleep = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
const flagSrc = (code: string) => `${BASE}/flags/${code}.svg`;
const POPULAR = ['US', 'GB', 'DE', 'FR', 'ES', 'IT', 'NL', 'CA', 'AU', 'IN', 'AE', 'SA', 'EG', 'BR'];

/** Asks for one thing with a short wait, so a slow or blocked service never holds the page up. */
async function ask<T>(url: string, read: (text: string) => T | undefined): Promise<T | undefined> {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 1500);
  try { const r = await fetch(url, { signal: c.signal, credentials: 'omit' }); return r.ok ? read(await r.text()) : undefined; } catch { return undefined; } finally { clearTimeout(t); }
}

/** The visitor's country: from their connection, else their time zone, else their language settings. */
async function guessCountry(known: ReadonlySet<string>): Promise<string | undefined> {
  const ip = (await ask('https://api.country.is/', (t) => JSON.parse(t).country as string)) ?? (await ask('https://www.cloudflare.com/cdn-cgi/trace', (t) => /^loc=([A-Z]{2})$/m.exec(t)?.[1]));
  if (ip && known.has(ip)) return ip;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  type Zoned = Intl.Locale & { getTimeZones?: () => string[]; timeZones?: string[] };
  for (const c of known) { try { const l = new Intl.Locale(`und-${c}`) as Zoned; if ((l.getTimeZones?.() ?? l.timeZones)?.includes(tz)) return c; } catch { /* old browser */ } }
  return navigator.languages.map((l) => { try { return new Intl.Locale(l).maximize().region; } catch { return undefined; } }).find((x) => x && known.has(x));
}


export default class Holidaisy extends Component<Props, State> {
  root: HTMLDivElement | null = null;
  scroller: HTMLDivElement | null = null;
  far: SVGSVGElement | null = null;
  view: { curX: number; mid: number; xs: number[]; br: Br[] } | null = null;
  t?: ReturnType<typeof setTimeout>;
  st?: ReturnType<typeof setTimeout>;
  sync?: ReturnType<typeof setTimeout>;
  ro?: ResizeObserver;
  hand = false;
  // Set while showing a plan someone shared: it is not saved over this browser's own plan until the visitor changes something.
  quiet = false;
  dragged = false;
  bip: (Event & { prompt: () => Promise<void> }) | null = null;
  memo: { key: string; m: Model } | null = null;
  // Loaded files, kept outside state so they can be read the moment they arrive.
  cache: Record<string, Country> = {};

  constructor(p: Props) {
    super(p);
    this.cache[p.code] = p.country;
    this.state = {
      ...defaults(p.code, p.country, 'en', p.year), lang: 'en',
      sel: null, month: null, lastOut: null, keep: {}, remind: true, weeks: 6, night: true,
      tick: 0, burst: 0, dir: 1, ready: false, w: 1440, h: 900, sheet: null, tip: null, q: '', saved: false,
      mounted: false, today: p.today, data: { [p.code]: p.country }, schools: { [p.code]: p.school }, error: null,
    };
  }
  rootRef = (el: HTMLDivElement | null) => { this.root = el; };
  scrollRef = (el: HTMLDivElement | null) => { this.scroller = el; };
  farRef = (el: SVGSVGElement | null) => { this.far = el; };

  componentDidMount() {
    // iPhones otherwise jump back to the last scroll position once the page has its full height.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    this.setState({ mounted: true });
    const measure = () => { if (this.root) { const w = this.root.clientWidth, h = window.innerHeight; if (w !== this.state.w || h !== this.state.h) this.setState({ w, h }); } };
    measure();
    this.ro = new ResizeObserver(measure);
    if (this.root) this.ro.observe(this.root);
    window.addEventListener('beforeinstallprompt', this.onBip);
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('pointerdown', this.onDown);
    if (matchMedia('(display-mode: standalone)').matches) this.setState({ keep: { install: true } });
    this.restore();
  }
  componentWillUnmount() { clearTimeout(this.t); clearTimeout(this.st); clearTimeout(this.sync); this.ro?.disconnect(); window.removeEventListener('beforeinstallprompt', this.onBip); window.removeEventListener('keydown', this.onKey); window.removeEventListener('pointerdown', this.onDown); }
  componentDidUpdate(_: Props, old: State) {
    const S = this.state;
    this.paint();
    if (S.tick !== old.tick || S.w !== old.w || S.ready !== old.ready || S.lang !== old.lang) this.center(S.tick !== old.tick && S.lang === old.lang);
    if (this.settings(S) !== this.settings(old) || S.lang !== old.lang) { clearTimeout(this.sync); this.sync = setTimeout(() => this.persist(), 250); }
  }
  onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && (this.state.sheet || this.state.tip)) this.setState({ sheet: null, tip: null }); };
  // Tapping anywhere else closes an open explanation.
  onDown = (e: globalThis.PointerEvent) => { if (this.state.tip && !(e.target as Element).closest?.('.key')) this.setState({ tip: null }); };
  panel: HTMLElement | null = null;
  mouse = false;
  sky = SKY[0];
  /** The colour behind the page shows in the phone's own bars: sky at the top, the dark end of the footer at the bottom. */
  atEnd = false;
  endIo?: IntersectionObserver;
  paint() { document.body.style.backgroundColor = this.atEnd ? '#112145' : this.sky; }
  endRef = (el: HTMLDivElement | null) => {
    this.endIo?.disconnect();
    if (!el) return;
    this.endIo = new IntersectionObserver(([e]) => { this.atEnd = e.isIntersecting; this.paint(); }, { rootMargin: '0px 0px -60px 0px' });
    this.endIo.observe(el);
  };
  panelRef = (el: HTMLElement | null) => { this.panel = el; };
  onBip = (e: Event) => { e.preventDefault(); this.bip = e as State['keep'] & Event & { prompt: () => Promise<void> }; };

  /** Settings from the link win, then what this browser saved, then where the visitor is. The language is always the visitor's own. */
  async restore() {
    const p = this.props, known = new Set(p.places.map((x) => x.c));
    const fromLink = decode(location.hash);
    let saved: unknown = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { saved = null; }
    let next: Saved | undefined, first = false;
    const lang: Lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    const base = defaults(p.code, p.country, lang, p.year);
    const mine = !!saved && typeof saved === 'object';
    // Looking at a shared plan, or at another country than the saved one, keeps the visitor's own plan as it is.
    if (fromLink || (mine && !p.home && (saved as Saved).country !== p.code)) this.quiet = true;
    if (fromLink) next = clean({ ...(fromLink as object), country: p.code, lang }, base, known);
    else if (mine) {
      const s = saved as Record<string, unknown>;
      if (s.country === p.code || p.home) next = clean({ ...s, lang }, base, known);
    } else if (p.home) {
      // A first visit to the home page: the country from where they are.
      const region = await guessCountry(known);
      first = true;
      next = { ...base, country: region ?? FALLBACK[lang] };
    }
    next ??= base;
    if (!p.years.includes(next.year)) next.year = p.year;
    const today = localToday();
    if (next.country !== p.code) {
      const ok = await this.load(next.country, next.mate?.country);
      if (!ok) next = base;
      else { const c = this.cache[next.country]; if (!(saved && (saved as Saved).country === next.country) && !fromLink) next = { ...defaults(next.country, c, lang, next.year) }; }
    } else if (next.mate) await this.load(next.mate.country);
    // A first visit sees the logo finish drawing itself; after that the loading screen leaves as soon as the plan is in.
    if (first) await sleep(Math.max(0, 1500 - performance.now()));
    this.setState({ ...next, lang, today, tick: this.state.tick + 1 } as State, () => {
      document.documentElement.classList.add('up');
      this.t = setTimeout(() => this.setState({ ready: true }), 200);
    });
  }

  settings(S: State) { return JSON.stringify([S.country, S.region, S.year, S.budget, S.style, S.weekend, S.off, S.moved, S.blocked, S.school, S.area, S.mate]); }

  /** Saves to this browser and keeps the address bar on the right page, with the personal part after #. */
  persist() {
    const S = this.state, c = S.data[S.country], place = this.props.places.find((x) => x.c === S.country);
    if (!c || !place) return;
    const saved: Saved = { lang: S.lang, country: S.country, region: S.region, year: S.year, budget: S.budget, style: S.style, weekend: S.weekend, off: S.off, moved: S.moved, blocked: S.blocked, school: S.school, area: S.area, mate: S.mate };
    if (!this.quiet) try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private mode */ }
    const hash = encode(saved, defaults(S.country, c, S.lang, this.props.years[0]));
    history.replaceState(history.state, '', `${BASE}${pagePath(place.slug)}${hash ? '#' + hash : ''}`);
    const i = makeI18n(S.lang, S.country), m = this.memo?.m;
    if (m) document.title = `${i.s.seoTitle(S.lang === 'ar' ? place.a : place.n, S.year, m.used, m.total, i.num)} | ${i.s.logo}`;
    document.documentElement.lang = S.lang;
    document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  }
  link() {
    const S = this.state, place = this.props.places.find((x) => x.c === S.country)!;
    // A shared link always names its year, so it still shows the same plan after New Year.
    const hash = encode(S, defaults(S.country, S.data[S.country], S.lang, 0));
    return `${location.origin}${BASE}${pagePath(place.slug)}${hash ? '#' + hash : ''}`;
  }

  async load(...codes: (string | undefined)[]): Promise<boolean> {
    const need = codes.filter((c): c is string => !!c && !this.cache[c]);
    try {
      const got = await Promise.all(need.map(async (c) => {
        const r = await fetch(`${BASE}/data/${c}.json`);
        if (!r.ok) throw new Error(c);
        const country = (await r.json()) as Country;
        let school: School | null = null;
        if (this.props.schools.includes(c)) { const s = await fetch(`${BASE}/school/${c}.json`); school = s.ok ? ((await s.json()) as School) : null; }
        this.cache[c] = country;
        return [c, country, school] as const;
      }));
      if (got.length) this.setState((s) => ({ data: { ...s.data, ...Object.fromEntries(got.map((g) => [g[0], g[1]])) }, schools: { ...s.schools, ...Object.fromEntries(got.map((g) => [g[0], g[2]])) }, error: null }));
      return true;
    } catch {
      this.setState({ error: codes.find(Boolean) ?? null });
      return false;
    }
  }

  center(smooth: boolean) {
    const v = this.view;
    if (!this.scroller || !v) return;
    const left = v.curX - v.mid;
    if (Math.abs(this.scroller.scrollLeft - left) > 3) this.scroller.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });
  }
  // Flowers sink into the hill, the change happens underground, then they grow back.
  replant(patch: Partial<State>, stay = false, load?: string) {
    this.quiet = false;
    clearTimeout(this.t);
    this.setState({ ready: false, sheet: stay ? this.state.sheet : null });
    Promise.all([sleep(420), load ? this.load(load) : Promise.resolve(true)]).then(([, ok]) => {
      if (!ok) { this.setState({ ready: true }); return; }
      const c = load ? this.cache[load] : null;
      this.setState((s) => ({ ...(c && load ? defaults(load, c, s.lang, s.year) : {}), mate: s.mate, ...patch, tick: s.tick + 1 }) as State);
      this.t = setTimeout(() => this.setState({ ready: true }), 60);
    });
  }
  change(patch: Partial<State>) { this.quiet = false; this.setState((s) => ({ saved: false, tick: s.tick + 1, ...patch }) as State); }

  plan(S: State): Model | null {
    const c = S.data[S.country];
    if (!c) return null;
    const mateC = S.mate ? S.data[S.mate.country] ?? null : null;
    const school = S.schools[S.country] ?? null;
    const set: Settings = { country: S.country, region: S.region, year: S.year, budget: S.budget, style: S.style, weekend: S.weekend, off: S.off, moved: S.moved, blocked: S.blocked, school: S.school, area: S.area, mate: mateC ? S.mate : null };
    const key = JSON.stringify(set) + S.today + !!school + !!mateC;
    if (this.memo?.key !== key) this.memo = { key, m: build(set, c, school, S.today, mateC) };
    return this.memo.m;
  }

  vals() {
    const S = this.state, P = this.props, C = S.data[S.country], model = this.plan(S)!;
    const i18n = makeI18n(S.lang, S.country), L = i18n.s, ar = S.lang === 'ar', stack = S.w < 960, phone = S.w < 600, mid = stack && !phone, snug = !stack && S.w < 1200, low = !stack && S.h < 830;
    const num = (n: number) => i18n.num(n);
    const glyphs = Array.from({ length: 10 }, (_, d) => i18n.num(d));
    const dw = /[٠-٩]/.test(glyphs[1]) ? DIGIT.arab : DIGIT.latn;
    const dow = (d: Day) => (((d + 4) % 7) + 7) % 7, ms = (d: Day) => d * 864e5, mon = (d: Day) => new Date(ms(d)).getUTCMonth();
    const fShort = (d: Day) => i18n.date(d, { weekday: 'short', day: 'numeric', month: 'short' }), fDM = (d: Day) => i18n.date(d, { day: 'numeric', month: 'short' });
    const fLongR = (a: Day, b: Day) => i18n.range(a, b, { day: 'numeric', month: 'long' }), fMonth = (d: Day) => i18n.date(d, { month: 'long', year: 'numeric' });
    const fM = (d: Day) => i18n.date(d, { month: 'narrow' }), fW = (d: Day) => i18n.date(d, { weekday: 'short' }), fFull = (d: Day) => i18n.date(d, { weekday: 'long', day: 'numeric', month: 'long' });
    const cname = (code: string) => { const x = P.places.find((y) => y.c === code); return x ? (ar ? x.a : x.n) : code; };
    const hol = model.hol, Y = S.year, A0 = model.from, Z = model.to, B = S.budget, blocked = new Set(S.blocked);
    const kind = model.kind, school = model.schoolDays, schoolOn = model.schoolOn;
    const regions0 = C.regions ?? [];
    const RG = regions0.find((x) => x.id === S.region);
    const M = model.mate && S.mate ? { ...model.mate, name: S.mate.name.trim() || L.partner, C: model.mate.country } : null;

    const br: Br[] = model.breaks.map((b) => {
      const days = Array.from({ length: b.length }, (_, k) => b.start + k);
      return { s: b.start, e: b.end, len: b.length, days, leave: b.leave, all: [...b.leave, ...b.next], next: b.next.length, names: [...new Set(b.names.map(i18n.holiday))], tog: b.tog, mateLeave: b.mateLeave };
    });
    const used = model.used, total = model.total, together = model.together;
    const rows = holidayList(model, S).map((r) => ({
      name: i18n.holiday(r.row.n), on: r.on, has: r.choices.length > 0, date: r.choices.length ? '' : fShort(r.at),
      flip: () => this.change({ off: r.on ? [...S.off, r.key] : S.off.filter((k) => k !== r.key) }),
      opts: [...r.choices].sort((a, b) => a - b).map((d) => ({ t: fShort(d), on: d === r.at, bg: d === r.at ? (r.picked ? COL.hol : COL.maybe) : 'transparent', pick: () => this.change({ moved: { ...S.moved, [r.key]: d } }) })),
    }));

    const worth = (x: Br) => x.all.length ? x.len / x.all.length + (x.len >= 7 ? 10 : 0) : x.len / 100;
    let ci = 0;
    if (S.sel != null) br.forEach((x, i) => { if (Math.abs(x.s - S.sel!) < Math.abs(br[ci].s - S.sel!)) ci = i; });
    else br.forEach((x, i) => { if (worth(x) > worth(br[ci])) ci = i; });
    const cur: Br = br[ci] ?? { s: A0, e: A0 - 1, len: 0, days: [], leave: [], all: [], next: 0, names: [], tog: [], mateLeave: [] };
    const owner = new Map<Day, Br>(); br.forEach((x) => x.days.forEach((d) => owner.set(d, x)));
    // Show the month that holds most of the break.
    const inY = cur.days.filter((d) => d >= A0 && d <= Z);
    const home = inY.length ? (inY.filter((d) => mon(d) === mon(inY[0])).length * 2 >= inY.length ? mon(inY[0]) : mon(inY[inY.length - 1])) : Math.max(0, mon(Math.max(A0, S.today)));
    const m = S.month ?? home;
    const inMonth = (x: Br, i: number) => x.days.filter((d) => d >= A0 && d <= Z && mon(d) === i).length;
    // A month can be open without a break in it. Then nothing is selected and the title says so.
    const lone = S.month != null && !inMonth(cur, S.month);
    this.sky = SKY[m];
    const pickBreak = (x: Br) => () => this.dragged ? null : this.change({ sel: x.s, month: null, lastOut: null, burst: S.burst + 1, dir: x.s >= cur.s ? 1 : -1 });

    // Garden
    const H = phone ? 272 : stack ? 310 : Math.min(1080, Math.max(660, S.h)), panel = stack ? 0 : snug ? 392 : 440, k = phone ? .7 : stack ? .8 : low ? .74 : 1;
    const R = (n: number) => (24 + 9.5 * Math.sqrt(n)) * k;
    const slots = br.map((x) => R(x.len) * 2 + (stack ? 14 : 22) + (x.tog.length ? (stack ? 38 : 54) : 0)), sum = slots.reduce((a, b) => a + b, 0);
    const room = S.w - panel, padA = stack ? S.w / 2 : 70, padB = stack ? S.w / 2 : panel + 70;
    const stretch = stack || !br.length ? 0 : Math.max(0, (S.w - padA - padB - sum) / br.length);
    const W = Math.max(S.w, padA + sum + padB + stretch * br.length);
    const ground = H - (phone ? 58 : stack ? 70 : low ? 156 : 178), hill = (x: number) => ground + Math.sin(x / (stack ? 120 : 210) + 1.1) * (stack ? 9 : 20) - Math.sin(x / 71) * 4;
    let at = padA;
    const xs = slots.map((s) => { const x = at + (s + stretch) / 2; at += s + stretch; return ar ? W - x : x; });
    // A tall flower gets a shorter stem, so its head never grows past the top of the garden.
    const grown = stack ? 1.16 : 1.28;
    const stemOf = (i: number, len: number, x: number) => Math.min((82 + Math.min(len, 16) * 5 + (i % 3) * 16) * k, (hill(x) - (stack ? 18 : 24)) / grown - R(len) * 1.08);
    let path = `M0 ${hill(0).toFixed(1)}`;
    for (let x = 24; x <= W + 24; x += 24) path += `L${x} ${hill(x).toFixed(1)}`;
    // The garden and the long pickers only exist in the browser: they are hidden at first, and would make every page large.
    const flowers = !S.mounted ? [] : Array.from({ length: FLOWERS }, (_, i) => {
      const x = br[i] as Br | undefined, live = !!x && S.ready, on = !!x && x === cur && !lone, n = x ? x.len : 3, r = x ? R(n) : 30;
      const X = x ? xs[i] : (xs[xs.length - 1] ?? W / 2), stem = stemOf(i, n, X), w = Math.min(1, 2 * Math.PI * .7 / n * 1.35), t = x ? x.tog.length : 0;
      return {
        live: !!x, on, tab: x ? 0 : -1,
        label: x ? `${fLongR(x.s, x.e)}, ${L.off(n, num)}, ${L.book(x.leave.length, num)}${M && t ? ', ' + L.together(t, num) : ''}` : '',
        pos: `position: absolute; left: 0; top: 0; width: ${Math.round(r * 2)}px; height: ${Math.round(stem + r + 40)}px; margin-left: ${-Math.round(r)}px; margin-top: ${-Math.round(stem + r)}px; padding: 0; border: 0; background: none; cursor: pointer; z-index: ${on ? 3 : 2}; transform: translate(${X.toFixed(1)}px, ${(hill(X) - 4).toFixed(1)}px); visibility: ${x ? 'visible' : 'hidden'}; transition: transform .7s cubic-bezier(.3,1.1,.4,1), visibility 0s ${x ? 0 : .5}s`,
        grow: `position: absolute; left: 50%; bottom: 40px; width: 240px; height: 400px; margin-left: -120px; overflow: visible; transform-origin: 50% 100%; transform: scale(${live ? (on ? grown : 1) : 0}); transition: transform ${live ? .75 : .38}s ${live ? SPRING : 'ease-in'} ${S.tick ? 0 : S.ready ? i * 45 : i * 12}ms`,
        sway: `transform-origin: 120px 400px; animation: hSway ${5 + (i % 4) * .8}s ease-in-out ${-i * 1.3}s infinite`,
        stem: `transform: translate(120px, 402px) scaleY(${(stem / 200).toFixed(3)}); transition: transform .7s ${SPRING}`,
        l1: `transform: translate(120px, ${(400 - stem * .3).toFixed(0)}px) scale(${k}); transition: transform .7s ${SPRING}`,
        l2: `transform: translate(120px, ${(400 - stem * .44).toFixed(0)}px) scale(${-k}, ${k}); transition: transform .7s ${SPRING}`,
        head: `transform: translate(120px, ${(400 - stem).toFixed(0)}px) scale(${(r / 50).toFixed(3)}); transition: transform .7s ${SPRING}`,
        petals: Array.from({ length: PETALS }, (_, p) => { const there = p < n, a = ((there ? p : n - 1) - (n - 1) / 2) * 360 / n * (ar ? -1 : 1); return { fill: COL[x && there ? kind(x.days[p]) : 'hol'] ?? COL.hol, st: `transform: rotate(${a.toFixed(1)}deg) scale(${there ? w.toFixed(3) : 0}, ${there ? 1 : 0}); transition: transform .65s ${SPRING} ${p * 14}ms, fill .4s` }; }),
        twin: `transform: translate(${ar ? 120 - R(n) - 8 : 120 + R(n) + 8}px, 404px) scale(${live && t ? k : 0}); transform-origin: 0 0; transition: transform .7s ${SPRING} ${.25 + i * .04}s`,
        twinStem: `M0 0C${ar ? -4 : 4} ${(-stem * .25 / k).toFixed(0)} ${ar ? 4 : -4} ${(-stem * .45 / k).toFixed(0)} ${ar ? 10 : -10} ${(-stem * .58 / k).toFixed(0)}`,
        twinHead: `transform: translate(${ar ? 10 : -10}px, ${(-stem * .58 / k).toFixed(0)}px) scale(${(.5 + Math.sqrt(x ? t : 1) * .07).toFixed(3)})`, tn: x ? num(t) : '',
        twinPetals: Array.from({ length: PETALS }, (_, p) => { const there = p < t, a = ((there ? p : t - 1) - (t - 1) / 2) * 360 / Math.max(t, 1) * (ar ? -1 : 1); return { fill: COL[x && there && M ? M.kind(x.tog[p]) : 'hol'] ?? COL.hol, st: `transform: rotate(${a.toFixed(1)}deg) scale(${there ? Math.min(1, 2 * Math.PI * .7 / Math.max(t, 1) * 1.35).toFixed(3) : 0}, ${there ? 1 : 0}); transition: transform .65s ${SPRING} ${p * 14}ms` }; }),
        n: num(n), date: x ? fDM(x.s) : '',
        tag: `position: absolute; left: 50%; bottom: ${stack ? 6 : 4}px; transform: translateX(-50%); white-space: nowrap; font-size: ${phone ? .875 : .9375}rem; font-weight: ${on ? 700 : 500}; padding: 2px 10px; border-radius: 99px; background: ${on ? 'rgba(255,255,255,.92)' : 'transparent'}; opacity: ${live ? 1 : 0}; transition: opacity .3s, background .3s`,
        pick: x ? (on ? () => this.change({ month: null }) : pickBreak(x)) : () => {},
      };
    });
    const curX = xs[ci] ?? W / 2;
    this.view = { curX, mid: stack ? S.w / 2 : ar ? panel + room / 2 : room / 2, xs, br };
    const curTop = hill(curX) - stemOf(ci, cur.len, curX) * grown;
    const ab = S.tick % 2 ? 'A' : 'B';

    // Month
    const ws = weekStart(C.weekend), first = toDay(`${Y}-${String(m + 1).padStart(2, '0')}-01`), g0 = first - ((dow(first) - ws + 7) % 7);
    const cells = Array.from({ length: 42 }, (_, i) => {
      const d = g0 + i, isToday = d === S.today, sch = school.has(d), inM = mon(d) === m && d >= A0 && d <= Z, mine = owner.get(d) === cur && cur.len > 0, kd = kind(d), cut = blocked.has(d), o = owner.get(d);
      const act = cut ? () => this.change({ blocked: S.blocked.filter((x) => x !== d), lastOut: null, month: m })
        : mine && kd === 'lv' ? () => this.change({ blocked: [...S.blocked, d], lastOut: d, sel: cur.s, month: m })
        : o && !mine ? pickBreak(o) : () => {};
      const c = COL[kd];
      const mOff = !!M && M.off(d);
      return {
        n: num(new Date(ms(d)).getUTCDate()), act, sch, mOff, today: isToday, cut,
        mSt: mOff && M ? `position: absolute; top: 4px; inset-inline-end: 4px; width: 9px; height: 9px; border-radius: 50%; box-sizing: border-box; border: 2px solid #112145; background: ${COL[M.kind(d)] || '#fff'}; opacity: ${inM ? 1 : .35}` : '',
        schSt: `position: absolute; left: 22%; right: 22%; bottom: 5px; height: 3px; border-radius: 2px; background: #112145; opacity: ${inM ? .8 : .3}`,
        label: `${fFull(d)}${hol.has(d) ? `, ${i18n.holiday(hol.get(d)!.name)}` : ''}`,
        st: `position: relative; aspect-ratio: 1 / ${low ? .7 : phone ? .84 : .92}; min-width: 0; padding: 2px 0 0; border: 0; border-radius: ${phone ? .75 : .8125}rem; font-size: ${phone ? 1.0625 : 1.125}rem; font-weight: ${mine ? 800 : 500}; color: #112145; background: ${c ? (mine ? c : c + (kd === 'wk' ? '40' : '66')) : 'transparent'}; opacity: ${inM || mine ? 1 : .28}; cursor: ${cut || o ? 'pointer' : 'default'}; box-shadow: ${mine ? '0 0 0 2px #fff, 0 6px 12px -6px rgba(17,33,69,.35)' : isToday ? 'inset 0 0 0 2px #112145' : 'none'}; z-index: ${mine ? 1 : 0}; transition: background .3s, opacity .3s, box-shadow .3s; animation: ${mine ? `hPop${ab} .5s ${SPRING} ${Math.max(0, cur.days.indexOf(d)) * 38}ms backwards` : 'none'}`,
      };
    });
    const perMonth = Array.from({ length: 12 }, (_, i) => br.reduce((n, x) => n + inMonth(x, i), 0));
    // Before the page comes alive each counter holds just its digit, so the page text reads as the number.
    const roll = (n: number) => String(n).split('').map((ch) => { const c = +ch; return { g: S.mounted ? glyphs.map((x) => ({ c: x })) : [{ c: glyphs[c] }], box: `display: flex; justify-content: center; width: ${dw[c]}em; height: 1.1em; overflow: hidden; transition: width .5s ${SPRING}`, st: `flex: none; display: block; transform: translateY(${S.mounted ? (-c * 1.1).toFixed(1) : 0}em); transition: transform .9s cubic-bezier(.2,1.15,.35,1)` }; });
    const glass = 'background: linear-gradient(155deg, rgba(255,255,255,.78), rgba(255,255,255,.5)); -webkit-backdrop-filter: blur(22px) saturate(1.7); backdrop-filter: blur(22px) saturate(1.7); border: 1px solid rgba(255,255,255,.85); box-shadow: inset 0 1px 0 #fff, 0 24px 48px -24px rgba(17,33,69,.4)';
    const open = (id: string | null) => () => this.setState({ sheet: id, tip: null, q: '', keep: id === 'keep' ? { install: S.keep.install, follow: S.keep.follow } : S.keep });
    const go = (n: number) => () => {
      if (!br.length) return;
      const after = br.findIndex((x) => x.s > first), from = !lone ? ci : (after < 0 ? br.length : after) - (n > 0 ? 1 : 0);
      pickBreak(br[(from + n + br.length) % br.length])();
    };
    // Opening a month selects its biggest break, so the title, the flower and the calendar always agree.
    const pickMonth = (i: number) => {
      this.hand = false;
      const mid = toDay(`${Y}-${String(i + 1).padStart(2, '0')}-15`), gap = (x: Br) => Math.abs((x.s + x.e) / 2 - mid);
      const best = [...br].sort((a, b) => inMonth(b, i) - inMonth(a, i) || gap(a) - gap(b))[0];
      this.change({ sel: best ? best.s : null, month: i, lastOut: null, burst: S.burst + (best && inMonth(best, i) ? 1 : 0), dir: i >= m ? 1 : -1 });
    };
    const q = S.q.trim().toLowerCase();
    const sorted = P.places.map((c) => ({ id: c.c, name: cname(c.c), en: c.n })).sort((a, b) => a.name.localeCompare(b.name, S.lang));
    const places = S.sheet !== 'place' ? [] : [...sorted.filter((c) => c.id === S.country), ...sorted.filter((c) => c.id !== S.country)].filter((c) => !q || c.name.toLowerCase().includes(q) || c.en.toLowerCase().includes(q)).map((c) => ({
      id: c.id, name: c.name, flag: flagSrc(c.id), on: c.id === S.country,
      pick: () => (c.id === S.country ? this.setState({ sheet: null }) : this.pickCountry(c.id)),
    }));
    const regions = [{ id: '', name: L.whole }, ...[...regions0].sort((a, b) => a.name.localeCompare(b.name))];
    const sheet = (id: string) => { const on = S.sheet === id; return `position: fixed; z-index: 30; ${phone ? 'left: .625rem; right: .625rem; top: calc(max(.875rem, env(safe-area-inset-top)) + 3.625rem); max-height: min(36rem, calc(100dvh - 6rem))' : `inset-inline-end: ${stack ? 1.5 : 2.5}rem; top: ${stack ? 4.75 : 5.5}rem; width: 23rem; max-height: min(40rem, calc(100dvh - 7rem))`}; overflow: auto; overscroll-behavior: contain; box-sizing: border-box; padding: 0 1.25rem 1.25rem; border-radius: 1.75rem; background: rgba(255,250,244,.94); -webkit-backdrop-filter: blur(30px) saturate(1.6); backdrop-filter: blur(30px) saturate(1.6); border: 1px solid #fff; box-shadow: 0 40px 80px -30px rgba(17,33,69,.55); transform-origin: ${ar ? 'left' : 'right'} top; transform: ${on ? 'none' : 'translateY(-.75rem) scale(.96)'}; opacity: ${on ? 1 : 0}; visibility: ${on ? 'visible' : 'hidden'}; transition: transform .4s ${SPRING}, opacity .2s, visibility 0s ${on ? 0 : .3}s`; };
    const K = S.keep, mark = (key: keyof Keep) => this.setState((s) => ({ keep: { ...s.keep, [key]: true } }));
    const copy = (text: () => string, key: keyof Keep) => () => { navigator.clipboard?.writeText(text()).then(() => mark(key), () => mark(key)); };
    const where = `${cname(S.country)}${RG ? ` (${RG.name})` : ''}`;
    const noteText = () => [L.noteHead(where, num(Y)), `${L.h1a} ${num(used)}. ${L.h1b} ${num(total)} ${L.h1c}`.trim(), ...br.map((x) => `${fLongR(x.s, x.e)}: ${L.off(x.len, num)}, ${L.book(x.all.length, num)}`), this.link()].join('\n');
    const top = [...br].sort((a, b) => b.len - a.len).slice(0, 6).sort((a, b) => a.s - b.s);
    const cardHill = (x: number) => 236 + Math.sin(x / 38 + .6) * 7;
    let cp = 'M0 ' + cardHill(0).toFixed(1);
    for (let x = 10; x <= 250; x += 10) cp += 'L' + x + ' ' + cardHill(x).toFixed(1);
    const card = top.map((x, j) => {
      const X = ar ? 240 - (j + .5) * 240 / top.length : (j + .5) * 240 / top.length, rr = 9 + 3.3 * Math.sqrt(x.len), stem = 22 + Math.min(x.len, 16) * 3.4 + (j % 2) * 10, gy = cardHill(X);
      return {
        stem: `M${X.toFixed(1)} ${gy.toFixed(1)}C${(X - 4).toFixed(1)} ${(gy - stem * .4).toFixed(1)} ${(X + 4).toFixed(1)} ${(gy - stem * .7).toFixed(1)} ${X.toFixed(1)} ${(gy - stem).toFixed(1)}`,
        head: `translate(${X.toFixed(1)} ${(gy - stem).toFixed(1)}) scale(${(rr / 50).toFixed(3)})`, n: num(x.len),
        petals: x.days.map((d, p) => ({ fill: COL[kind(d)] ?? COL.hol, t: `rotate(${(((p - (x.len - 1) / 2) * 360 / x.len) * (ar ? -1 : 1)).toFixed(1)}) scale(${Math.min(1, 2 * Math.PI * .7 / x.len * 1.35).toFixed(3)} 1)` })),
      };
    });
    const cardA = `${L.h1a} ${num(used)}.`, cardB = `${L.h1b} ${num(total)} ${L.h1c}`.trim(), cardWhere = `${cname(S.country)} ${num(Y)}`, brand = L.logo;
    const act = (key: 'share' | 'link' | 'notes' | 'image', t: string, done: string, fn: () => void) => ({ t: K[key] ? done : t, ok: !!K[key], no: !K[key], bg: K[key] ? COL.wk : '#fff', fn, is_share: key === 'share', is_link: key === 'link', is_notes: key === 'notes', is_image: key === 'image' });
    const sch = S.schools[S.country] ?? null, area = schoolArea(S, sch);
    // Areas that do not line up with a holiday region need their own pick, such as French regions or Dutch school regions.
    const showAreas = schoolOn && !!sch && sch.areas.length > 0 && !(S.region && area === S.region);
    const zones = showAreas && sch ? sch.areas.map((a) => ({ t: a.name, on: a.id === area, pick: () => this.change({ area: a.id }) })) : [];
    const noSchoolDates = schoolOn && !!sch && !area && !sch.days['*'];
    const yi = P.years.indexOf(Y);
    const mateC = S.mate ? S.data[S.mate.country] : null;
    const keepBreaks = () => br.map((x) => ({ s: x.s, e: x.e, len: x.len, leave: x.leave, all: x.all, title: L.timeOff(x.names.join(L.and)), book: L.bookNow(x.names.join(L.and)), bookDays: L.bookDays(x.all.map(fShort).join(', ')) }));

    return {
      dir: L.dir, lang: S.lang, L, phone, en: !ar, ar, rootRef: this.rootRef, endRef: this.endRef, scrollRef: this.scrollRef, farRef: this.farRef,
      rootSt: `position: relative; overflow: clip; min-height: ${stack ? 'auto' : H + 'px'}; color: #112145; font-family: Rubik, 'Trebuchet MS', sans-serif; font-size: 1.0625rem; line-height: 1.4; background-color: ${SKY[m]}; transition: background-color 1.2s`,
      headSt: `position: relative; z-index: 5; display: flex; align-items: center; justify-content: space-between; padding: ${stack ? `max(.875rem, env(safe-area-inset-top)) ${mid ? '1.5rem' : '1rem'} 0` : '1.625rem 2.5rem 0'}; pointer-events: none`,
      logoSt: `display: block; width: ${phone ? (ar ? 6.5 : 7.75) : (ar ? 9.375 : 11.125)}rem; height: auto; pointer-events: auto`,
      round: `width: ${phone ? 3.125 : 3}rem; height: ${phone ? 3.125 : 3}rem; padding: 0; border-radius: 50%; display: grid; place-items: center; font-weight: 700; font-size: 1.0625rem; color: #112145; cursor: pointer; pointer-events: auto; ${glass}`,
      heroSt: `position: relative; z-index: ${S.tip ? 7 : 4}; pointer-events: none; padding: ${phone ? '.75rem 1rem 0' : mid ? '1.25rem 1.5rem 0' : low ? '.75rem 2.5rem 0' : '2.125rem 2.5rem 0'}`,
      flagBtn: phone ? `width: 3.125rem; height: 3.125rem; padding: 0; border-radius: 50%; display: grid; place-items: center; cursor: pointer; pointer-events: auto; ${glass}` : `height: 3rem; padding: 0 1rem 0 .625rem; border-radius: 1.5rem; display: flex; align-items: center; gap: .625rem; font-weight: 600; cursor: pointer; pointer-events: auto; ${glass}`,
      h1St: `margin: 0; font-family: 'Baloo Bhaijaan 2', Rubik, sans-serif; font-weight: 800; font-size: ${phone ? (M ? 2.5 : 2.875) : mid ? (M ? 3.5 : 4) : low || M ? 5.25 : 6.5}rem; line-height: 1.1; letter-spacing: ${ar ? 0 : '-.025em'}`,
      h1Label: `${L.h1a} ${num(used)}. ${`${L.h1b} ${num(total)} ${L.h1c}`.trim()}${M ? `. ${L.together(together, num)}` : ''}`, hasMate: !!M, hasNoMate: !M, c3: roll(together), togetherH: L.togetherH, a: roll(used), b: roll(total), hasOff: !ar,
      keys: ([['hol', L.hol], ['wk', L.wk], ['lv', L.lv], ...(rows.some((r) => r.has && r.on) ? [['maybe', L.maybe]] : []), ...(schoolOn ? [['school', L.schoolKey]] : []), ...(M ? [['mate', M.name]] : [])] as [string, string][]).map(([c, t]) => ({ c: COL[c], t, bar: c === 'school', ring: c === 'mate', petal: c !== 'school' && c !== 'mate',
        id: c, tip: c === 'mate' ? L.tipMate(t) : { hol: L.tipHol, wk: L.tipWk(phone ? L.plan : L.set), lv: L.tipLv, maybe: L.tipMaybe(phone ? L.plan : L.set), school: L.tipSchool }[c], open: S.tip === c,
        // A mouse opens it by pointing; fingers and the keyboard press to open and close.
        enter: (e: PointerEvent) => { if (e.pointerType === 'mouse') this.setState({ tip: c }); },
        leave: (e: PointerEvent) => { if (e.pointerType === 'mouse') this.setState({ tip: null }); },
        down: (e: PointerEvent) => { this.mouse = e.pointerType === 'mouse'; },
        press: (e: MouseEvent) => { if (e.detail && this.mouse) return; this.setState((s) => ({ tip: s.tip === c ? null : c })); },
      })),
      keysSt: `display: flex; flex-wrap: wrap; position: relative; width: fit-content; gap: 0 ${stack ? .75 : 1.375}rem; margin-top: ${stack ? 0 : .625}rem; font-size: ${phone ? .875 : stack ? .9375 : 1.0625}rem; font-weight: 500`,
      dockSt: phone ? 'position: relative; z-index: 6; margin: .875rem 1rem 0; display: flex; gap: .5rem' : mid ? `position: relative; z-index: 6; width: fit-content; margin: 1.25rem auto 0; padding: .5rem; border-radius: 1.75rem; display: flex; gap: .5rem; align-items: center; ${glass}` : `position: absolute; z-index: 6; inset-inline-start: 2.5rem; bottom: ${low ? 22 : 36}px; padding: .625rem; border-radius: 2rem; display: flex; gap: .625rem; align-items: center; ${glass}`,
      planSt: `flex: 1; min-width: 0; height: 3.125rem; padding: 2px 1rem 0; border: 0; border-radius: 1.5rem; display: flex; align-items: center; justify-content: space-between; gap: .5rem; font-size: .9375rem; font-weight: 600; cursor: pointer; ${glass}`, planT: L.planPill(L.styles[S.style], num(Y)),
      leaveSt: `display: flex; align-items: center; justify-content: space-between; height: ${phone ? 3.125 : 3.25}rem; border-radius: 1.5rem; flex: none; ${phone ? glass : 'background: rgba(255,255,255,.75)'}`,
      country: cname(S.country), closeTip: () => this.setState({ tip: null }), openPlace: open('place'), openSet: open('set'), closeSheet: open(null), budget: num(B), budgetKey: `animation: hBump${ab} .35s ${SPRING}`,
      less: () => this.change({ budget: Math.max(0, B - 1), lastOut: null }), more: () => this.change({ budget: Math.min(60, B + 1), lastOut: null }),
      styleWrap: `position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); height: ${phone ? 2.75 : 3.25}rem; border-radius: 1.375rem; background: rgba(255,255,255,.5); ${phone ? 'background: rgba(17,33,69,.07)' : mid ? 'width: 23rem' : snug ? 'width: 20rem' : 'width: 25rem'}`,
      styleThumb: `position: absolute; inset-inline-start: 0; top: 0; width: 33.333%; height: 100%; border-radius: 1.375rem; background: #112145; transform: translateX(${S.style * 100 * (ar ? -1 : 1)}%); transition: transform .45s ${SPRING}`,
      styleFs: S.w < 380 || snug ? .8125 : phone ? .875 : .9375, styles: L.styles.map((t, i) => ({ t, on: S.style === i, fg: S.style === i ? '#fff' : '#112145', pick: () => this.change({ style: i as 0 | 1 | 2, sel: null, month: null, lastOut: null }) })),
      gardenSt: stack ? `position: relative; z-index: 2; height: ${H}px; margin-top: ${phone ? -6 : -14}px` : 'position: absolute; inset: 0; z-index: 2',
      scrollSt: 'position: absolute; inset: 0; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; direction: ltr', H, W: Math.ceil(W), hillLine: path, hillFill: `${path}V${H + 4}H0Z`, worldSt: `position: relative; width: ${Math.ceil(W)}px; height: ${H}px`, flowers,
      farSt: `position: absolute; left: -10%; bottom: 0; width: 140%; height: ${stack ? 190 : 420}px; will-change: transform`,
      bits: Array.from({ length: 10 }, (_, i) => ({ o: `position: absolute; left: ${curX.toFixed(0)}px; top: ${curTop.toFixed(0)}px; z-index: 4; pointer-events: none; transform: rotate(${i * 36 + 12}deg)`, i: `display: block; width: 13px; height: 20px; margin: -10px 0 0 -6px; border-radius: 60% 60% 50% 50%; background: ${[COL.hol, COL.wk, COL.lv, COL.maybe][i % 4]}; opacity: 0; animation: ${S.burst && S.ready ? `hBit${S.burst % 2 ? 'A' : 'B'} .9s cubic-bezier(.15,.8,.3,1) ${i % 3 * 40}ms` : 'none'}` })),
      onScroll: (e: UIEvent<HTMLDivElement>) => {
        const el = e.currentTarget;
        if (this.far) this.far.style.transform = `translateX(${-el.scrollLeft * .06}px)`;
        if (!stack || !this.hand) return;
        clearTimeout(this.st);
        this.st = setTimeout(() => { this.hand = false; const v = this.view!; const c = el.scrollLeft + S.w / 2; let j = 0; v.xs.forEach((x, i) => { if (Math.abs(x - c) < Math.abs(v.xs[j] - c)) j = i; }); const b = v.br[j]; if (b) pickBreak(b)(); }, 160);
      },
      touch: () => { this.hand = true; }, wheel: (e: WheelEvent) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) this.hand = true; },
      grab: (e: PointerEvent<HTMLDivElement>) => {
        if (e.pointerType !== 'mouse') return;
        const el = e.currentTarget, x0 = e.clientX, l0 = el.scrollLeft;
        this.dragged = false;
        const mv = (v: globalThis.PointerEvent) => { if (Math.abs(v.clientX - x0) > 5) { this.dragged = true; this.hand = true; } if (this.dragged) el.scrollLeft = l0 + x0 - v.clientX; };
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); setTimeout(() => { this.dragged = false; }, 0); };
        window.addEventListener('pointermove', mv);
        window.addEventListener('pointerup', up);
      },
      panelSt: stack ? `position: relative; z-index: 4; margin: 0 auto; width: calc(100% - ${phone ? 1.25 : 3}rem); max-width: ${mid ? 46 : 34}rem; box-sizing: border-box; scroll-margin-top: 1rem; padding: ${phone ? '1rem .875rem .875rem' : '1.375rem 1.5rem 1.25rem'}; border-radius: ${phone ? 1.75 : 2.25}rem; ${glass.replace('.78', '.93').replace('.5)', '.8)')}` : `position: absolute; z-index: 5; inset-inline-end: 2.5rem; top: ${low ? 5.25 : 6.25}rem; width: ${snug ? 22 : 25}rem; box-sizing: border-box; padding: ${low ? '1rem 1.5rem' : '1.375rem 1.5rem 1.25rem'}; border-radius: 2.25rem; ${glass}`, mid, snug, panelRef: this.panelRef,
      groundSt: stack ? 'position: relative; z-index: 3; background: #FD606C; padding: 2px 0 1.5rem; margin-top: -2px' : '',
      has: br.length > 0, empty: !br.length,
      lone, range: lone ? i18n.date(first, { month: 'long' }) : !cur.len ? '' : new Date(ms(cur.s)).getUTCFullYear() !== new Date(ms(cur.e)).getUTCFullYear() ? `${fDM(cur.s)} – ${fDM(cur.e)}` : fLongR(cur.s, cur.e),
      offT: L.off(cur.len, num), bookT: L.book(cur.leave.length, num), why: lone ? L.noBreak : cur.names.join(L.and), costs: cur.leave.length > 0,
      chip: `padding: .3125rem ${phone ? .6875 : .875}rem .25rem; border-radius: 99px; white-space: nowrap; font-size: ${phone ? .875 : 1}rem`,
      titleSt: `animation: hSlide${S.dir > 0 !== ar ? 'R' : 'L'}${ab} .45s cubic-bezier(.2,.9,.3,1)`, prev: go(-1), next: go(1), arrow: ar ? 'transform: scaleX(-1)' : 'transform: none',
      month: fMonth(first), wd: Array.from({ length: 7 }, (_, i) => ({ t: fW(3 + ws + i) })), cells,
      gridSt: `display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: ${phone ? 4 : 5}px; animation: hSlide${S.dir > 0 !== ar ? 'R' : 'L'}${ab} .4s cubic-bezier(.2,.9,.3,1)`,
      rail: perMonth.map((n, i) => { const d = toDay(`${Y}-${String(i + 1).padStart(2, '0')}-01`); return { t: fM(d), label: fMonth(d), bar: `width: 12px; height: ${8 + n * 2}px; border-radius: 6px; background: ${i === m ? '#112145' : n ? COL.hol : 'rgba(17,33,69,.14)'}; transition: height .5s ${SPRING}, background .3s`, w: i === m ? 800 : 500, pick: () => pickMonth(i) }; }),
      tip: !lone && S.lastOut == null && cur.leave.length > 0, outed: S.lastOut != null, outT: S.lastOut != null ? L.out(fShort(S.lastOut)) : '',
      undo: () => this.change({ blocked: S.blocked.filter((x) => x !== S.lastOut), lastOut: null }),
      flipLang: () => this.replant({ lang: ar ? 'en' : 'ar', month: null }),
      scrim: `position: fixed; inset: 0; z-index: 20; border: 0; background: rgba(17,33,69,.28); opacity: ${S.sheet ? 1 : 0}; visibility: ${S.sheet ? 'visible' : 'hidden'}; transition: opacity .3s, visibility 0s ${S.sheet ? 0 : .3}s`,
      placeSheet: sheet('place'), setSheet: sheet('set'), q: S.q, type: (e: ChangeEvent<HTMLInputElement>) => this.setState({ q: e.target.value }), places, nobody: S.sheet === 'place' && !places.length,
      week: Array.from({ length: 7 }, (_, i) => (i + ws) % 7).map((i) => { const on = S.weekend.includes(i); return { t: fW(3 + i), on, bg: on ? COL.wk : 'rgba(17,33,69,.06)', flip: () => { const wk = on ? S.weekend.filter((x) => x !== i) : [...S.weekend, i]; if (wk.length < 4) this.change({ weekend: wk }); } }; }),
      holidays: rows,
      flag: flagSrc(S.country), regName: RG ? RG.name : '', hasReg: regions0.length > 0, regions, regionT: L.region, regId: S.region,
      pickRegion: (e: ChangeEvent<HTMLSelectElement>) => this.replant({ region: e.target.value, sel: null, month: null, blocked: [], off: [], moved: {}, lastOut: null, keep: {} }),
      years: P.years.map((y) => ({ t: num(y), on: y === Y, pick: () => { if (y !== Y) this.replant({ year: y, sel: null, month: null, blocked: [], lastOut: null, keep: {} }, true); } })),
      yearT: num(Y), flipYear: () => { if (P.years.length > 1) this.replant({ year: P.years[(yi + 1) % P.years.length], sel: null, month: null, blocked: [], lastOut: null, keep: {} }); },
      leftT: B - used > 0 ? L.left(B - used, num) : '', hasLeft: B - used > 0, nextT: cur.next ? L.nextY(cur.next, Y + 1, num) : '', hasNext: cur.next > 0,
      hasTog: !!M && cur.tog.length > 0, togT: M ? L.together(cur.tog.length, num) : '',
      mateBook: M && cur.mateLeave.length ? L.mateBooks(M.name, cur.mateLeave.length, num) : '', hasMateBook: !!M && cur.mateLeave.length > 0,
      mateSheet: sheet('mate'),
      openMate: () => { if (!S.mate) this.change({ mate: { name: '', country: S.country, region: S.region, budget: S.budget } }); this.setState({ sheet: 'mate', q: '' }); },
      mateInit: M ? (M.name.trim()[0] || '').toUpperCase() : '', mateName: S.mate ? S.mate.name : '',
      typeName: (e: ChangeEvent<HTMLInputElement>) => this.change({ mate: { ...S.mate!, name: e.target.value.slice(0, 24) } }),
      mateBudget: S.mate ? num(S.mate.budget) : '', mateLess: () => this.change({ mate: { ...S.mate!, budget: Math.max(0, S.mate!.budget - 1) } }), mateMore: () => this.change({ mate: { ...S.mate!, budget: Math.min(60, S.mate!.budget + 1) } }),
      removeMate: () => this.change({ mate: null, sheet: null }),
      matePlaces: S.mate && S.sheet === 'mate' ? sorted : [], mateCountry: S.mate?.country ?? '', mateFlag: flagSrc(S.mate?.country ?? S.country),
      pickMatePlace: (e: ChangeEvent<HTMLSelectElement>) => this.pickMate(e.target.value),
      mateHasReg: !!mateC && (mateC.regions ?? []).length > 0, mateRegion: S.mate?.region ?? '',
      mateRegions: mateC && S.mate ? [{ id: '', name: L.whole }, ...[...(mateC.regions ?? [])].sort((a, b) => a.name.localeCompare(b.name))] : [],
      pickMateRegion: (e: ChangeEvent<HTMLSelectElement>) => this.change({ mate: { ...S.mate!, region: e.target.value } }),
      openKeep: open('keep'), keepSheet: sheet('keep'), card, cardHill: cp + 'V300H0Z', cardSky: SKY[m], cardWhere, cardA, cardB, brand,
      acts: [
        act('share', L.share, L.copied, () => { const url = this.link(); if (navigator.share) navigator.share({ title: L.logo, text: cardA + ' ' + cardB, url }).then(() => mark('share'), () => {}); else navigator.clipboard?.writeText(url).then(() => mark('share')); }),
        act('link', L.link, L.copied, copy(() => this.link(), 'link')),
        act('notes', L.notes, L.copied, copy(noteText, 'notes')),
        act('image', L.image, L.savedImg, () => { drawCard({ sky: SKY[m], hill: cp + 'V300H0Z', flowers: card, a: cardA, b: cardB, where: cardWhere, brand, flag: flagSrc(S.country), rtl: ar }).then((b) => shareOrSave(`holidaisy-${S.country.toLowerCase()}-${Y}.png`, b, 'image/png')).then(() => mark('image'), () => {}); }),
      ],
      calT: K.cal ? L.added : L.cal, calBg: K.cal ? COL.wk : '#112145', calFg: K.cal ? '#112145' : '#fff',
      addCal: () => { const ics = planCalendar({ name: `${L.calName} ${where} ${Y}`, code: S.country, breaks: keepBreaks(), today: S.today, remind: S.remind, weeks: S.weeks, night: S.night, nightText: L.offTomorrow }); download(`holidaisy-${S.country.toLowerCase()}-${Y}.ics`, new Blob([ics], { type: 'text/calendar;charset=utf-8' })); mark('cal'); },
      remind: S.remind, flipRemind: () => this.setState({ remind: !S.remind }),
      weeks: [2, 4, 6, 8].map((n) => ({ t: L.weeks(n, num), on: S.weeks === n, pick: () => this.setState({ weeks: n }) })),
      night: S.night, flipNight: () => this.setState({ night: !S.night }),
      follow: !!K.follow,
      flipFollow: () => { if (!K.follow) location.href = `webcal://${location.host}${BASE}/cal/${S.country}${S.region ? '-' + S.region : ''}.ics`; this.setState({ keep: { ...S.keep, follow: !K.follow } }); },
      followNote: L.followNote(model.rows.some((r) => r.m)), followT: K.follow ? L.following : L.follow,
      install: () => { if (this.bip) { const p = this.bip; this.bip = null; p.prompt().then(() => mark('install')); } else mark(/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : 'how'); },
      hasSchool: !!sch, flipSchool: () => this.change({ school: !S.school }), schoolOn, isFR: showAreas, zones,
      schoolMsg: noSchoolDates ? L.pickArea : schoolOn && !!sch && area && !school.size ? L.noSchool : '', hasSchoolMsg: noSchoolDates || (schoolOn && !!sch && !!area && !school.size),
      below: {
        breaksT: L.breaksIn(cname(S.country), num(Y)), holidaysT: L.holidaysIn(cname(S.country), num(Y)),
        breaks: br.map((x) => ({
          id: x.s, on: x === cur, range: fLongR(x.s, x.e), off: L.off(x.len, num), book: L.book(x.all.length, num), n: num(x.len),
          petals: x.days.map((d, p) => ({ fill: COL[kind(d)] ?? COL.hol, t: `rotate(${(((p - (x.len - 1) / 2) * 360 / x.len) * (ar ? -1 : 1)).toFixed(1)}) scale(${Math.min(1, 2 * Math.PI * .7 / x.len * 1.35).toFixed(3)} 1)` })),
          pick: () => { pickBreak(x)(); this.panel?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: stack ? 'start' : 'center' }); },
        })),
        holidays: model.rows.filter((r) => r.d.startsWith(String(Y))).map((r) => ({ id: r.d + r.n, name: i18n.holiday(r.n), date: fShort(toDay(r.s ?? r.d)) })),
        popular: POPULAR.filter((c) => c !== S.country).map((c) => P.places.find((x) => x.c === c)).filter((x): x is Place => !!x).slice(0, 12).map((c) => ({ name: cname(c.c), flag: flagSrc(c.c), href: `${BASE}${pagePath(c.slug)}` })),
        langs: (['en', 'ar'] as const).map((l) => ({ id: l, name: l === 'ar' ? 'العربية' : 'English', on: l === S.lang, go: () => { if (l !== S.lang) this.replant({ lang: l, month: null }); } })),
        allT: L.allCountries(P.places.length, num), all: sorted.map((c) => ({ name: c.name, href: `${BASE}${pagePath(P.places.find((x) => x.c === c.id)!.slug)}` })),
        aboutT: P.home ? '' : L.about.title(cname(S.country), num(Y)),
        about: P.home ? [L.about.home(P.places.length, num)] : facts(i18n, {
          place: cname(S.country), year: Y, rows: model.rows, weekend: C.weekend, regions: regions0.length > 0 && !S.region, checked: !!C.checked,
          budget: B, used, total, breaks: br.map((x) => ({ s: x.s, e: x.e, len: x.len, leave: x.all.length, names: x.names })),
        }),
        installed: !!K.install, how: K.ios ? L.installIos : K.how ? L.installHow : '',
      },
      mounted: S.mounted,
      error: S.error, retry: () => { const c = S.error; this.setState({ error: null }); if (c) this.pickCountry(c); },
    };
  }

  pickCountry(code: string) {
    this.replant({ sel: null, month: null, blocked: [], off: [], moved: {}, lastOut: null, keep: {}, q: '', school: this.state.school, country: code }, false, code);
  }
  async pickMate(code: string) {
    if (!(await this.load(code))) return;
    const m = this.state.mate!, c = this.cache[code];
    this.change({ mate: { ...m, country: code, region: c.region ?? '', budget: code === m.country ? m.budget : TYPICAL_LEAVE[code] ?? 20 } });
  }

  render() {
    if (!this.state.data[this.state.country]) return null;
    const v = this.vals();
    return (
      <>
        <View v={v} />
        {v.error && (
          <div role="alert" style={{ position: 'fixed', zIndex: 40, insetInline: 16, bottom: 'max(16px, env(safe-area-inset-bottom))', maxWidth: 420, margin: '0 auto', padding: '14px 16px 12px 20px', borderRadius: 22, background: '#112145', color: '#fff', display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'Rubik, sans-serif', fontSize: 16 }}>
            <span style={{ flex: 1 }}>{v.L.loadError}</span>
            <button type="button" className="b" onClick={v.retry} style={{ height: 40, padding: '2px 16px 0', border: 0, borderRadius: 20, background: '#FCC00E', fontWeight: 600, cursor: 'pointer' }}>{v.L.retry}</button>
          </div>
        )}
        <Below v={v} />
      </>
    );
  }

}
export type V = ReturnType<Holidaisy['vals']>;
