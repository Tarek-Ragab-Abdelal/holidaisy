const T = {
  en: { tag: 'en-GB-u-ca-gregory', dir: 'ltr', other: 'ع', otherName: 'العربية', glyphs: '0123456789',
    h1a: 'Book', h1b: 'Get', h1c: 'off', hol: 'Holiday', wk: 'Weekend', lv: 'Your leave', maybe: 'May move',
    leave: 'Leave days', less: 'One day less', more: 'One day more', styles: ['Long weekends', 'About a week', 'Two weeks +'],
    tap: 'Can’t take a day? Tap it.', out: (d) => `${d} is out`, undo: 'Undo', prev: 'Earlier break', next: 'Later break',
    save: 'Add to calendar', saved: 'Added', place: 'Where do you work?', search: 'Search', nobody: 'No match', set: 'My days off', myw: 'My weekend', myh: 'Holidays I get',
    done: 'Done', keep: 'Keep this plan', share: 'Share', link: 'Copy link', copied: 'Copied', notes: 'To Notes', image: 'Save picture', savedImg: 'Saved',
    cal: 'Add to calendar', added: 'Added', remind: 'Remind me to book', weeks: (n, f) => `${f(n)} weeks`, night: 'Night before', follow: 'Follow date changes', following: 'Following',
    followNote: (m) => m ? 'Eid and other moving dates update in your calendar.' : 'New and moved holidays update in your calendar.', install: 'Add Holidaisy to your home screen', installed: 'On your home screen',
    school: 'School holidays', zone: (z) => `Zone ${z}`, whole: 'Whole country', region: 'Region', noSchool: 'No school dates for this region yet', pickRegion: 'Pick a region to see school dates',
    left: (n, f) => `${f(n)} left`, nextY: (n, y, f) => `+${f(n)} from ${f(y)}`, year: 'Year', schoolKey: 'School',
    credit: 'Holidays: date-holidays (CC BY-SA 4.0). School: OpenHolidays. Check dates with your employer.', cardTitle: 'My year', partner: 'Partner', mateT: 'Plan with someone', mateName: 'Their name', mateWhere: 'Where do they work?', remove: 'Remove', togetherH: 'together', together: (n, f) => `${f(n)} together`, mateBooks: (nm, n, f) => `${nm}: ${f(n)} to book`, none: 'No break fits. Add leave days or try another length.', off: (n, f) => `${f(n)} days off`, book: (n, f) => n ? `${f(n)} to book` : 'nothing to book', and: ' and ' },
  ar: { tag: 'ar-EG-u-ca-gregory-nu-arab', dir: 'rtl', other: 'EN', otherName: 'English', glyphs: '٠١٢٣٤٥٦٧٨٩',
    h1a: 'احجز', h1b: 'ارتَح', h1c: '', hol: 'عطلة رسمية', wk: 'نهاية الأسبوع', lv: 'من رصيدك', maybe: 'قد يتغيّر',
    leave: 'رصيد الإجازات', less: 'أنقص يومًا', more: 'أضف يومًا', styles: ['عطلة قصيرة', 'حوالي أسبوع', 'أسبوعان فأكثر'],
    tap: 'يوم لا يناسبك؟ اضغط عليه.', out: (d) => `استبعدنا ${d}`, undo: 'تراجع', prev: 'العطلة السابقة', next: 'العطلة التالية',
    save: 'أضف إلى التقويم', saved: 'تمت الإضافة', place: 'أين تعمل؟', search: 'ابحث', nobody: 'لا نتائج', set: 'أيام راحتي', myw: 'نهاية أسبوعي', myh: 'العطلات التي أحصل عليها',
    done: 'تم', keep: 'احفظ خطتك', share: 'شارك', link: 'انسخ الرابط', copied: 'نُسخ', notes: 'إلى الملاحظات', image: 'احفظ الصورة', savedImg: 'حُفظت',
    cal: 'أضف إلى التقويم', added: 'أُضيفت', remind: 'ذكّرني بالحجز قبلها بـ', weeks: (n, f) => n === 2 ? 'أسبوعان' : `${f(n)} أسابيع`, night: 'قبلها بليلة', follow: 'تابع تغيّر المواعيد', following: 'تتابعها الآن',
    followNote: (m) => m ? 'تتحدّث مواعيد العيد وغيرها في تقويمك وحدها.' : 'تظهر العطلات الجديدة والمعدّلة في تقويمك وحدها.', install: 'أضف هوليديزي إلى الشاشة الرئيسية', installed: 'على شاشتك الرئيسية',
    school: 'الإجازات المدرسية', zone: (z) => `المنطقة ${z}`, whole: 'كل البلد', region: 'المنطقة', noSchool: 'لا مواعيد مدرسية لهذه المنطقة بعد', pickRegion: 'اختر منطقة لترى المواعيد المدرسية',
    left: (n, f) => n === 1 ? 'بقي يوم' : n === 2 ? 'بقي يومان' : n < 11 ? `بقي ${f(n)} أيام` : `بقي ${f(n)} يومًا`, nextY: (n, y, f) => `+${f(n)} من ${f(y)}`, year: 'السنة', schoolKey: 'مدرسة',
    credit: 'العطلات: date-holidays (CC BY-SA 4.0). المدارس: OpenHolidays. تأكّد من المواعيد مع جهة عملك.', cardTitle: 'سنتي', partner: 'الشريك', mateT: 'خطّط مع شخص', mateName: 'الاسم', mateWhere: 'أين يعمل الطرف الآخر؟', remove: 'إزالة', togetherH: 'معًا', together: (n, f) => `${f(n)} معًا`, mateBooks: (nm, n, f) => `من رصيد ${nm}: ${n === 1 ? 'يوم' : n === 2 ? 'يومان' : f(n) + ' أيام'}`, none: 'لا توجد عطلة مناسبة. زِد رصيدك أو غيّر المدة.',
    off: (n, f) => n === 1 ? 'يوم راحة' : n === 2 ? 'يوما راحة' : n < 11 ? `${f(n)} أيام راحة` : `${f(n)} يوم راحة`,
    book: (n, f) => !n ? 'بدون حجز' : n === 1 ? 'احجز يومًا' : n === 2 ? 'احجز يومين' : n < 11 ? `احجز ${f(n)} أيام` : `احجز ${f(n)} يومًا`, and: ' و' },
};
const COL = { hol: '#FCC00E', wk: '#8EDAC8', lv: '#FD606C', maybe: '#FCCD9B', school: '#112145' };
const SKY = ['#CFEBF3', '#CFEBF3', '#D5F2E6', '#D5F2E6', '#D5F2E6', '#FFE9C7', '#FFE9C7', '#FFE9C7', '#FFDDD8', '#FFDDD8', '#FFDDD8', '#CFEBF3'];
const SPRING = 'cubic-bezier(.3,1.55,.45,1)';
const DIGIT = {"en": [0.61, 0.39, 0.52, 0.52, 0.6, 0.52, 0.56, 0.48, 0.56, 0.56], "ar": [0.34, 0.29, 0.57, 0.71, 0.53, 0.6, 0.52, 0.62, 0.62, 0.57]};
const FLOWERS = 18, PETALS = 26;

class Component extends DCLogic {
  state = { lang: START.lang, country: 'EG', budget: 21, weekend: [5, 6], style: 1, sel: null, month: null, blocked: [], lastOut: null, off: {}, moved: {}, year: 2027, mate: null, region: DATA.EG.def, school: false, zone: 'C', keep: {}, remind: true, weeks: 6, night: true, tick: 0, burst: 0, dir: 1, ready: false, w: START.w, h: START.h, sheet: null, q: '', saved: false, swap: false };
  root = null; scroller = null; far = null;
  rootRef = (el) => { this.root = el; };
  scrollRef = (el) => { this.scroller = el; };
  farRef = (el) => { this.far = el; };

  componentDidMount() {
    this.measure = () => { if (this.root) { const w = this.root.clientWidth, h = window.innerHeight; if (w !== this.state.w || h !== this.state.h) this.setState({ w, h }); } };
    this.measure();
    if (window.ResizeObserver) { this.ro = new ResizeObserver(this.measure); this.ro.observe(this.root); }
    this.t = setTimeout(() => { this.center(false); this.setState({ ready: true }); }, 450);
  }
  componentWillUnmount() { clearTimeout(this.t); clearTimeout(this.st); if (this.ro) this.ro.disconnect(); }
  componentDidUpdate(_, old) {
    const S = this.state;
    if (S.tick !== old.tick || S.w !== old.w || S.ready !== old.ready || S.lang !== old.lang) this.center(S.tick !== old.tick && S.lang === old.lang);
  }
  center(smooth) {
    const v = this.view; if (!this.scroller || !v) return;
    const left = v.curX - v.mid;
    if (Math.abs(this.scroller.scrollLeft - left) > 3) this.scroller.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });
  }
  // Flowers sink into the hill, the change happens underground, then they grow back
  replant(patch, stay) {
    clearTimeout(this.t);
    this.setState({ ready: false, sheet: stay ? this.state.sheet : null });
    this.t = setTimeout(() => { this.setState({ ...patch, tick: this.state.tick + 1 }); this.t = setTimeout(() => this.setState({ ready: true }), 60); }, 420);
  }
  change(patch) { this.setState({ saved: false, tick: this.state.tick + 1, ...patch }); }

  renderVals() {
    const S = this.state, C = DATA[S.country], L = T[S.lang], ar = S.lang === 'ar', phone = S.w < 1160, wide = phone && S.w > 600, low = !phone && S.h < 830;
    const day = (s) => Date.UTC(2000 + +s.slice(0, 2), +s.slice(2, 4) - 1, +s.slice(4, 6)) / 864e5;
    const dow = (d) => (((d + 4) % 7) + 7) % 7, ms = (d) => d * 864e5, mon = (d) => new Date(ms(d)).getUTCMonth();
    const num = (n) => String(n).replace(/\d/g, (c) => L.glyphs[c]);
    const fmt = (o) => new Intl.DateTimeFormat(L.tag, { ...o, timeZone: 'UTC' });
    const fShort = fmt({ weekday: 'short', day: 'numeric', month: 'short' }), fDM = fmt({ day: 'numeric', month: 'short' }), fLong = fmt({ day: 'numeric', month: 'long' }), fMonth = fmt({ month: 'long', year: 'numeric' }), fM = fmt({ month: 'narrow' }), fW = fmt({ weekday: 'short' }), fFull = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
    const hn = (h) => ar ? h[5] : h[1];

    // Holidays with this person's dates
    const hol = new Map();
    const RG = (C.regions || []).find((x) => x.id === S.region), drop = new Set(RG ? RG.drop : []);
    const Y = S.year, yy = String(Y).slice(2), ny = String(Y + 1).slice(2);
    const rows = C.h.filter((_, i) => !drop.has(i)).concat(RG ? RG.add : []).map((h, i) => {
      const base = day(h[0]), expected = h[4] ? day(h[4]) : base, at = S.moved[i] ?? expected, on = !S.off[i];
      const opts = h[4] ? [base, expected] : h[3] ? [base - 1, base, base + 1] : [];
      if (on) for (let k = 0; k < h[2]; k++) hol.set(at + k, { name: hn(h), maybe: opts.length > 0 && S.moved[i] === undefined });
      return { name: hn(h), on, year: new Date(ms(base)).getUTCFullYear(), date: opts.length ? '' : fShort.format(ms(at)), has: opts.length > 0,
        knob: on ? (ar ? -20 : 20) : 0, track: on ? '#112145' : 'rgba(17,33,69,.22)', dim: on ? 1 : .5,
        flip: () => this.change({ off: { ...S.off, [i]: on } }),
        opts: opts.map((d) => ({ t: fShort.format(ms(d)), on: d === at, bg: d === at ? (S.moved[i] === undefined ? COL.maybe : COL.hol) : 'rgba(255,255,255,.7)', pick: () => this.change({ moved: { ...S.moved, [i]: d } }) })) };
    });

    // Exact search for the most days off beyond the leave spent
    const schoolOn = S.school && !!C.school, sKey = S.country === 'FR' ? S.zone : S.region, sRows = C.school && C.school[sKey] || [], school = new Set();
    if (schoolOn) sRows.forEach(([a, b]) => { for (let d = day(a); d <= day(b); d++) school.add(d); });
    const A0 = day(yy + '0101'), Z = day(yy + '1231'), ZX = day(ny + '0112'), B = S.budget, blocked = new Set(S.blocked);
    const [min, max] = [[3, 5], [3, 10], [12, 24]][S.style];
    const plan = (hol, free, B, blocked, bonus) => {
    let A = A0, guard = 0;
    while (free(A) && free(A - 1) && guard++ < 10) A--;
    const N = ZX - A + 1, best = [], pick = [];
    for (let i = 0; i < N + 2; i++) { best.push(new Float64Array(B + 1)); pick.push(new Int32Array(B + 1)); }
    for (let i = N - 1; i >= 0; i--) for (let b = 0; b <= B; b++) {
      const f = A + i;
      let top = free(f) ? -1 : best[i + 1][b], ch = 0, cost = 0, nx = 0, sc = 0, has = false;
      if (f > Z) { best[i][b] = 0; continue; }
      for (let l = f; l - f < 40; l++) {
        sc += bonus.get(l) || 0;
        if (free(l)) { if (hol.has(l)) has = true; }
        else if (l > Z) { nx++; if (nx > 3 || blocked.has(l)) break; }
        else { cost++; if (cost > b || blocked.has(l)) break; }
        if (free(l + 1)) continue;
        const len = l - f + 1;
        if ((cost || nx) && len > max) break;
        if ((cost || nx) && (!has || len < min)) continue;
        const v = (has ? len + len * len * 1e-5 : 0) + sc - (cost + nx) * 1.01 + best[Math.min(l + 2 - A, N)][b - cost];
        if (v > top) { top = v; ch = len; }
      }
      best[i][b] = top; pick[i][b] = ch;
    }
      const br = [];
    for (let i = 0, b = B; i < N;) {
      const len = pick[i][b];
      if (!len) { i++; continue; }
      const days = Array.from({ length: len }, (_, k) => A + i + k), all = days.filter((d) => !free(d)), leave = all.filter((d) => d <= Z), next = all.length - leave.length;
      const names = [...new Set(days.filter((d) => hol.has(d)).map((d) => hol.get(d).name))];
      if (names.length) br.push({ s: A + i, e: A + i + len - 1, len, days, leave, all, next, names });
      b -= leave.length; i += len + 1;
    }
    return br;
    };
    const free = (d) => hol.has(d) || S.weekend.includes(dow(d));
    const bonusA = new Map(); school.forEach((d) => bonusA.set(d, .3));
    let br = plan(hol, free, B, blocked, bonusA), M = null;
    if (S.mate) {
      const CB = DATA[S.mate.country], RGB = (CB.regions || []).find((x) => x.id === S.mate.region), dropB = new Set(RGB ? RGB.drop : []), holB = new Map();
      CB.h.filter((_, i) => !dropB.has(i)).concat(RGB ? RGB.add : []).forEach((h) => { const at = h[4] ? day(h[4]) : day(h[0]); for (let k = 0; k < h[2]; k++) holB.set(at + k, { name: hn(h) }); });
      const freeB = (d) => holB.has(d) || CB.w.includes(dow(d)), aOff = new Map(), bOff = new Map(bonusA);
      for (let d = A0 - 12; d <= ZX; d++) if (free(d)) aOff.set(d, .6);
      br.forEach((x) => x.days.forEach((d) => aOff.set(d, .6)));
      const brB = plan(holB, freeB, S.mate.budget, new Set(), aOff), daysB = new Set(brB.flatMap((x) => x.days)), spentB = new Set(brB.flatMap((x) => x.all));
      for (let d = A0 - 12; d <= ZX; d++) if (freeB(d) || daysB.has(d)) bOff.set(d, (bOff.get(d) || 0) + .6);
      br = plan(hol, free, B, blocked, bOff);
      const off = (d) => freeB(d) || daysB.has(d);
      M = { off, kind: (d) => spentB.has(d) ? 'lv' : holB.has(d) ? 'hol' : freeB(d) ? 'wk' : '', spent: spentB, name: S.mate.name.trim() || L.partner, C: CB, RG: RGB };
    }
    br.forEach((x) => { x.tog = M ? x.days.filter((d) => M.off(d)) : []; });
    const used = br.reduce((n, x) => n + x.leave.length, 0), total = br.reduce((n, x) => n + x.len, 0), together = br.reduce((n, x) => n + x.tog.length, 0);
    const worth = (x) => x.all.length ? x.len / x.all.length + (x.len >= 7 ? 10 : 0) : x.len / 100;
    let ci = 0;
    if (S.sel != null) br.forEach((x, i) => { if (Math.abs(x.s - S.sel) < Math.abs(br[ci].s - S.sel)) ci = i; });
    else br.forEach((x, i) => { if (worth(x) > worth(br[ci])) ci = i; });
    const cur = br[ci] ?? { s: A0, e: A0 - 1, len: 0, days: [], leave: [], all: [], next: 0, names: [] };
    const owner = new Map(); br.forEach((x) => x.days.forEach((d) => owner.set(d, x)));
    const spent = new Set(br.flatMap((x) => x.all));
    const kind = (d) => spent.has(d) ? 'lv' : hol.has(d) ? (hol.get(d).maybe ? 'maybe' : 'hol') : free(d) ? 'wk' : '';
    // Show the month that holds most of the break
    const inY = cur.days.filter((d) => d >= A0 && d <= Z), home = inY.length ? (inY.filter((d) => mon(d) === mon(inY[0])).length * 2 >= inY.length ? mon(inY[0]) : mon(inY[inY.length - 1])) : 0;
    const m = S.month ?? home;
    const pickBreak = (x) => () => this.dragged ? null : this.change({ sel: x.s, month: null, lastOut: null, burst: S.burst + 1, dir: x.s >= cur.s ? 1 : -1 });

    // Garden
    const H = phone ? 336 : Math.min(1080, Math.max(700, S.h)), panel = phone ? 0 : 440, k = phone ? .8 : low ? .74 : 1;
    const R = (n) => (24 + 9.5 * Math.sqrt(n)) * k;
    br.forEach((x) => { x.tog = M ? x.days.filter((d) => M.off(d)) : []; });
    const slots = br.map((x) => R(x.len) * 2 + (phone ? 14 : 22) + (x.tog.length ? (phone ? 38 : 54) : 0)), sum = slots.reduce((a, b) => a + b, 0);
    const room = S.w - panel, padA = phone ? S.w / 2 : 70, padB = phone ? S.w / 2 : panel + 70;
    const stretch = phone || !br.length ? 0 : Math.max(0, (S.w - padA - padB - sum) / br.length);
    const W = Math.max(S.w, padA + sum + padB + stretch * br.length);
    const ground = H - (phone ? 70 : low ? 156 : 178), hill = (x) => ground + Math.sin(x / (phone ? 120 : 210) + 1.1) * (phone ? 9 : 20) - Math.sin(x / 71) * 4;
    let at = padA; const xs = slots.map((s) => { const x = at + (s + stretch) / 2; at += s + stretch; return ar ? W - x : x; });
    let path = `M0 ${hill(0).toFixed(1)}`; for (let x = 24; x <= W + 24; x += 24) path += `L${x} ${hill(x).toFixed(1)}`;
    const flowers = Array.from({ length: FLOWERS }, (_, i) => {
      const x = br[i], live = !!x && S.ready, on = x === cur && !!x, n = x ? x.len : 3, r = x ? R(n) : 30, stem = (82 + Math.min(n, 16) * 5 + (i % 3) * 16) * k;
      const X = x ? xs[i] : (xs[xs.length - 1] ?? W / 2), w = Math.min(1, 2 * Math.PI * .7 / n * 1.35);
      return { live: !!x, label: x ? `${fLong.formatRange(ms(x.s), ms(x.e))}, ${L.off(n, num)}, ${L.book(x.leave.length, num)}${M && x.tog.length ? ', ' + L.together(x.tog.length, num) : ''}` : '', on, tab: x ? 0 : -1,
        pos: `position: absolute; left: 0; top: 0; width: ${Math.round(r * 2)}px; height: ${Math.round(stem + r + 40)}px; margin-left: ${-Math.round(r)}px; margin-top: ${-Math.round(stem + r)}px; padding: 0; border: 0; background: none; cursor: pointer; z-index: ${on ? 3 : 2}; transform: translate(${X.toFixed(1)}px, ${(hill(X) - 4).toFixed(1)}px); visibility: ${x ? 'visible' : 'hidden'}; transition: transform .7s cubic-bezier(.3,1.1,.4,1), visibility 0s ${x ? 0 : .5}s`,
        grow: `position: absolute; left: 50%; bottom: 40px; width: 240px; height: 400px; margin-left: -120px; overflow: visible; transform-origin: 50% 100%; transform: scale(${live ? (on ? (phone ? 1.16 : 1.28) : 1) : 0}); transition: transform ${live ? .75 : .38}s ${live ? SPRING : 'ease-in'} ${S.tick ? 0 : S.ready ? i * 45 : i * 12}ms`,
        sway: `transform-origin: 120px 400px; animation: hSway ${5 + (i % 4) * .8}s ease-in-out ${-i * 1.3}s infinite`,
        stem: `transform: translate(120px, 402px) scaleY(${(stem / 200).toFixed(3)}); transition: transform .7s ${SPRING}`,
        l1: `transform: translate(120px, ${(400 - stem * .3).toFixed(0)}px) scale(${k}); transition: transform .7s ${SPRING}`, l2: `transform: translate(120px, ${(400 - stem * .44).toFixed(0)}px) scale(${-k}, ${k}); transition: transform .7s ${SPRING}`,
        head: `transform: translate(120px, ${(400 - stem).toFixed(0)}px) scale(${(r / 50).toFixed(3)}); transition: transform .7s ${SPRING}`,
        petals: Array.from({ length: PETALS }, (_, p) => { const there = p < n, a = ((there ? p : n - 1) - (n - 1) / 2) * 360 / n * (ar ? -1 : 1); return { fill: COL[x && there ? kind(x.days[p]) : 'hol'] ?? COL.hol, st: `transform: rotate(${a.toFixed(1)}deg) scale(${there ? w.toFixed(3) : 0}, ${there ? 1 : 0}); transition: transform .65s ${SPRING} ${p * 14}ms, fill .4s` }; }),
        twin: `transform: translate(${ar ? 120 - R(n) - 8 : 120 + R(n) + 8}px, 404px) scale(${live && x.tog.length ? k : 0}); transform-origin: 0 0; transition: transform .7s ${SPRING} ${.25 + i * .04}s`,
        twinStem: `M0 0C${ar ? -4 : 4} ${(-stem * .25 / k).toFixed(0)} ${ar ? 4 : -4} ${(-stem * .45 / k).toFixed(0)} ${ar ? 10 : -10} ${(-stem * .58 / k).toFixed(0)}`,
        twinHead: `transform: translate(${ar ? 10 : -10}px, ${(-stem * .58 / k).toFixed(0)}px) scale(${(.5 + Math.sqrt(x ? x.tog.length : 1) * .07).toFixed(3)})`, tn: x ? num(x.tog.length) : '',
        twinPetals: Array.from({ length: PETALS }, (_, p) => { const t = x ? x.tog.length : 0, there = p < t, a = ((there ? p : t - 1) - (t - 1) / 2) * 360 / Math.max(t, 1) * (ar ? -1 : 1); return { fill: COL[x && there && M ? M.kind(x.tog[p]) : 'hol'] ?? COL.hol, st: `transform: rotate(${a.toFixed(1)}deg) scale(${there ? Math.min(1, 2 * Math.PI * .7 / Math.max(t, 1) * 1.35).toFixed(3) : 0}, ${there ? 1 : 0}); transition: transform .65s ${SPRING} ${p * 14}ms` }; }),
        n: num(n), date: x ? fDM.format(ms(x.s)) : '', tag: `position: absolute; left: 50%; bottom: ${phone ? 6 : 4}px; transform: translateX(-50%); white-space: nowrap; font-size: ${phone ? 14 : 15}px; font-weight: ${on ? 700 : 500}; padding: 2px 10px; border-radius: 99px; background: ${on ? 'rgba(255,255,255,.92)' : 'transparent'}; opacity: ${live ? 1 : 0}; transition: opacity .3s, background .3s`,
        pick: x ? (on ? () => this.change({ month: null }) : pickBreak(x)) : () => {} };
    });
    const curX = xs[ci] ?? W / 2;
    this.view = { curX, mid: phone ? S.w / 2 : ar ? panel + room / 2 : room / 2, xs, br };
    const curTop = hill(curX) - (82 + Math.min(cur.len, 16) * 5 + (ci % 3) * 16) * k * (phone ? 1.16 : 1.28);
    const ab = S.tick % 2 ? 'A' : 'B';

    // Month
    const first = Date.UTC(Y, m, 1) / 864e5, ws = C.ws, g0 = first - ((dow(first) - ws + 7) % 7);
    const cells = Array.from({ length: 42 }, (_, i) => {
      const d = g0 + i, isToday = d === Math.floor(Date.now() / 864e5), sch = school.has(d), inM = mon(d) === m && d >= A0 && d <= Z, mine = owner.get(d) === cur && cur.len > 0, kd = kind(d), cut = blocked.has(d), o = owner.get(d), nxt = d > Z && spent.has(d);
      const act = cut ? () => this.change({ blocked: S.blocked.filter((x) => x !== d), lastOut: null, month: m })
        : mine && kd === 'lv' ? () => this.change({ blocked: [...S.blocked, d], lastOut: d, sel: cur.s, month: m })
        : o && !mine ? pickBreak(o) : () => {};
      const c = COL[kd];
      const mOff = !!M && M.off(d);
      return { n: num(new Date(ms(d)).getUTCDate()), act, sch, mOff, mSt: mOff ? `position: absolute; top: 4px; inset-inline-end: 4px; width: 9px; height: 9px; border-radius: 50%; box-sizing: border-box; border: 2px solid #112145; background: ${COL[M.kind(d)] || '#fff'}; opacity: ${inM ? 1 : .35}` : '', today: isToday, schSt: `position: absolute; left: 22%; right: 22%; bottom: 5px; height: 3px; border-radius: 2px; background: #112145; opacity: ${inM ? .8 : .3}`, label: `${fFull.format(ms(d))}${hol.has(d) ? `, ${hol.get(d).name}` : ''}`, cut,
        st: `position: relative; aspect-ratio: 1 / ${low ? .7 : .92}; min-width: 0; padding: 2px 0 0; border: 0; border-radius: 13px; font-size: 18px; font-weight: ${mine ? 800 : 500}; color: #112145; background: ${c ? (mine ? c : c + (kd === 'wk' ? '40' : '66')) : 'transparent'}; opacity: ${inM || mine ? 1 : .28}; cursor: ${cut || o ? 'pointer' : 'default'}; box-shadow: ${mine ? '0 0 0 2px #fff, 0 6px 12px -6px rgba(17,33,69,.35)' : isToday ? 'inset 0 0 0 2px #112145' : 'none'}; z-index: ${mine ? 1 : 0}; transition: background .3s, opacity .3s, box-shadow .3s; animation: ${mine ? `hPop${ab} .5s ${SPRING} ${Math.max(0, cur.days.indexOf(d)) * 38}ms backwards` : 'none'}` };
    });
    const perMonth = Array.from({ length: 12 }, (_, i) => br.reduce((n, x) => n + x.days.filter((d) => d >= A0 && d <= Z && mon(d) === i).length, 0));
    const roll = (n) => String(n).split('').map((c) => ({ box: `display: flex; justify-content: center; width: ${DIGIT[S.lang][c]}em; height: 1.1em; overflow: hidden; transition: width .5s ${SPRING}`, st: `flex: none; display: block; transform: translateY(${(-c * 1.1).toFixed(1)}em); transition: transform .9s cubic-bezier(.2,1.15,.35,1)` }));
    const flag = (id) => FLAGS[id].map(([d, f]) => ({ d, f }));
    const glass = 'background: linear-gradient(155deg, rgba(255,255,255,.78), rgba(255,255,255,.5)); -webkit-backdrop-filter: blur(22px) saturate(1.7); backdrop-filter: blur(22px) saturate(1.7); border: 1px solid rgba(255,255,255,.85); box-shadow: inset 0 1px 0 #fff, 0 24px 48px -24px rgba(17,33,69,.4)';
    const open = (id) => () => this.setState({ sheet: id, q: '', keep: id === 'keep' ? {} : S.keep });
    const go = (n) => () => br.length && pickBreak(br[(ci + n + br.length) % br.length])();
    const q = S.q.trim().toLowerCase();
    const places = Object.entries(DATA).map(([id, c]) => ({ id, name: ar ? c.ar : c.name })).filter((c) => !q || c.name.toLowerCase().includes(q)).sort((a, b) => a.name.localeCompare(b.name, S.lang))
      .map((c) => ({ name: c.name, flag: flag(c.id), bg: c.id === S.country ? COL.hol : 'rgba(255,255,255,.65)', pick: () => c.id === S.country ? (C.regions.length ? null : this.setState({ sheet: null })) : this.replant({ country: c.id, budget: DATA[c.id].b, weekend: DATA[c.id].w, region: DATA[c.id].def, sel: null, month: null, blocked: [], off: {}, moved: {}, lastOut: null, keep: {}, q: '' }, DATA[c.id].regions.length > 0) }));
    const regions = [{ id: '', name: L.whole }, ...[...(C.regions || [])].sort((a, b) => a.name.localeCompare(b.name))].filter((x) => !q || x.name.toLowerCase().includes(q) || C.regions.length === 0)
      .map((x) => ({ name: x.name, bg: x.id === S.region ? COL.hol : 'rgba(255,255,255,.65)', pick: () => x.id === S.region ? this.setState({ sheet: null }) : this.replant({ region: x.id, sel: null, month: null, blocked: [], off: {}, moved: {}, lastOut: null, keep: {} }) }));
    const sheet = (id) => { const on = S.sheet === id; if ((id === 'keep' || id === 'mate') && !phone) id = 'set'; return `position: fixed; z-index: 30; ${phone ? 'left: 10px; right: 10px; top: 72px; max-width: 560px; margin: 0 auto; max-height: min(680px, calc(100vh - 92px))' : `${(id === 'place') !== ar ? 'left' : 'right'}: 40px; ${id === 'place' ? 'bottom: 124px' : 'top: 88px'}; width: 420px; max-height: min(640px, 76vh)`}; overflow: auto; box-sizing: border-box; padding: 24px; border-radius: 32px; background: rgba(255,250,244,.88); -webkit-backdrop-filter: blur(30px) saturate(1.6); backdrop-filter: blur(30px) saturate(1.6); border: 1px solid #fff; box-shadow: 0 40px 80px -30px rgba(17,33,69,.55); transform: ${on ? 'none' : `translateY(${id === 'set' || phone ? -24 : 40}px) scale(.96)`}; opacity: ${on ? 1 : 0}; visibility: ${on ? 'visible' : 'hidden'}; transition: transform .45s ${SPRING}, opacity .25s, visibility 0s ${on ? 0 : .3}s`; };
    const touch = () => { this.hand = true; };
    const K = S.keep, mark = (k) => this.setState({ keep: { ...S.keep, [k]: true } });
    const copy = (t, k) => () => { try { navigator.clipboard.writeText(t).catch(() => {}); } catch (e) {} mark(k); };
    const link = `https://holidaisy.app/#${S.country}${S.region ? '-' + S.region : ''}/${Y}/${B}/${S.style}${S.blocked.length ? '/x' + S.blocked.join('.') : ''}`;
    const fRange = (x) => fLong.formatRange(ms(x.s), ms(x.e));
    const noteText = [`Holidaisy ${C.name} ${Y}`, `${L.h1a} ${num(used)}. ${L.h1b} ${num(total)} ${L.h1c}`.trim(), ...br.map((x) => `${fRange(x)}: ${L.off(x.len, num)}, ${L.book(x.all.length, num)}`), link].join('\n');
    const top = [...br].sort((a, b) => b.len - a.len).slice(0, 6).sort((a, b) => a.s - b.s);
    const cardHill = (x) => 236 + Math.sin(x / 38 + .6) * 7;
    let cp = 'M0 ' + cardHill(0).toFixed(1); for (let x = 10; x <= 250; x += 10) cp += 'L' + x + ' ' + cardHill(x).toFixed(1);
    const card = top.map((x, j) => { const X = (ar ? 240 - (j + .5) * 240 / top.length : (j + .5) * 240 / top.length), rr = 9 + 3.3 * Math.sqrt(x.len), stem = 22 + Math.min(x.len, 16) * 3.4 + (j % 2) * 10, gy = cardHill(X);
      return { stem: `M${X.toFixed(1)} ${gy.toFixed(1)}C${(X - 4).toFixed(1)} ${(gy - stem * .4).toFixed(1)} ${(X + 4).toFixed(1)} ${(gy - stem * .7).toFixed(1)} ${X.toFixed(1)} ${(gy - stem).toFixed(1)}`,
        head: `translate(${X.toFixed(1)} ${(gy - stem).toFixed(1)}) scale(${(rr / 50).toFixed(3)})`, n: num(x.len),
        petals: x.days.map((d, p) => ({ fill: COL[kind(d)] ?? COL.hol, t: `rotate(${(((p - (x.len - 1) / 2) * 360 / x.len) * (ar ? -1 : 1)).toFixed(1)}) scale(${Math.min(1, 2 * Math.PI * .7 / x.len * 1.35).toFixed(3)} 1)` })) }; });
    const sw = (on) => ({ track: on ? '#112145' : 'rgba(17,33,69,.22)', knob: `transform: translateX(${on ? (ar ? -20 : 20) : 0}px)` });
    const act = (k, t, done, fn) => ({ t: K[k] ? done : t, ok: !!K[k], no: !K[k], bg: K[k] ? COL.wk : '#fff', fn, ['is_' + k]: true });
    const zones = ['A', 'B', 'C'].map((z) => ({ t: L.zone(z), bg: S.zone === z ? COL.hol : 'rgba(255,255,255,.7)', pick: () => this.change({ zone: z }) }));
    return {
      dir: L.dir, lang: S.lang, L, phone, desk: !phone, en: !ar, ar, rootRef: this.rootRef, scrollRef: this.scrollRef, farRef: this.farRef,
      rootSt: `position: relative; overflow: hidden; min-height: ${phone ? 'auto' : H + 'px'}; color: #112145; font-family: Rubik, 'Trebuchet MS', sans-serif; font-size: 17px; line-height: 1.4; background-color: ${SKY[m]}; transition: background-color 1.2s`,
      headSt: `position: relative; z-index: 5; display: flex; align-items: center; justify-content: space-between; padding: ${phone ? '14px 16px 0' : '26px 40px 0'}; pointer-events: none`,
      logoSt: `display: block; width: ${phone ? (ar ? 108 : 132) : (ar ? 150 : 178)}px; height: auto; pointer-events: auto`,
      round: `width: 48px; height: 48px; padding: 0; border-radius: 50%; display: grid; place-items: center; font-weight: 700; font-size: 17px; color: #112145; cursor: pointer; pointer-events: auto; ${glass}`,
      heroSt: `position: relative; z-index: 4; pointer-events: none; padding: ${phone ? '14px 18px 0' : low ? '12px 40px 0' : '34px 40px 0'}`,
      h1St: `margin: 0; font-family: 'Baloo Bhaijaan 2', Rubik, sans-serif; font-weight: 800; font-size: ${phone ? (S.mate ? 50 : 58) : low || S.mate ? 84 : 104}px; line-height: 1.1; letter-spacing: ${ar ? 0 : '-.025em'}`,
      h1Label: `${L.h1a} ${num(used)}. ${L.h1b} ${num(total)} ${L.h1c}${M ? `. ${L.together(together, num)}` : ''}`, hasMate: !!M, hasNoMate: !M, c3: roll(together), togetherH: L.togetherH, a: roll(used), b: roll(total), glyphs: L.glyphs.split('').map((c) => ({ c })), hasOff: !ar,
      keys: [['hol', L.hol], ['wk', L.wk], ['lv', L.lv], ...(rows.some((r) => r.has && r.on) ? [['maybe', L.maybe]] : []), ...(schoolOn ? [['school', L.schoolKey]] : []), ...(M ? [['mate', M.name]] : [])].map(([c, t]) => ({ c: COL[c], t, bar: c === 'school', ring: c === 'mate', petal: c !== 'school' && c !== 'mate' })),
      keysSt: `display: flex; flex-wrap: wrap; gap: ${phone ? '4px 12px' : '6px 22px'}; margin-top: ${phone ? 8 : 18}px; font-size: ${phone ? (ar ? 13.5 : 14) : 17}px; font-weight: 500`,
      dockSt: phone ? `position: relative; z-index: 6; margin: 16px ${wide ? 'auto' : '12px'} 0; max-width: 560px; box-sizing: border-box; padding: 8px; border-radius: 28px; display: flex; flex-wrap: wrap; gap: 8px; ${glass}` : `position: absolute; z-index: 6; inset-inline-start: 40px; bottom: ${low ? 22 : 36}px; padding: 10px; border-radius: 32px; display: flex; gap: 10px; align-items: center; ${glass}`,
      placeSt: `flex: ${phone ? '1 1 100%' : '1 1 auto'}; height: 52px; padding: 2px 20px 0; border: 0; border-radius: 22px; background: rgba(255,255,255,.75); font-size: 18px; font-weight: 600; display: flex; align-items: center; justify-content: space-between; gap: 12px; cursor: pointer`,
      leaveSt: `display: flex; align-items: center; justify-content: space-between; height: 52px; border-radius: 22px; background: rgba(255,255,255,.75); flex: ${phone ? '1 1 auto' : 'none'}`, country: ar ? C.ar : C.name, openPlace: open('place'), openSet: open('set'), closeSheet: open(null), budget: num(B), budgetKey: `animation: hBump${ab} .35s ${SPRING}`,
      less: () => this.change({ budget: Math.max(0, B - 1), lastOut: null }), more: () => this.change({ budget: Math.min(40, B + 1), lastOut: null }),
      styleWrap: `position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); height: 52px; border-radius: 22px; background: rgba(255,255,255,.5); ${phone ? 'flex: 1 1 100%' : 'width: 400px'}`,
      styleThumb: `position: absolute; inset-inline-start: 0; top: 0; width: 33.333%; height: 100%; border-radius: 22px; background: #112145; transform: translateX(${S.style * 100 * (ar ? -1 : 1)}%); transition: transform .45s ${SPRING}`,
      styleFs: S.w < 380 ? 12.5 : phone ? 14 : 15, styles: L.styles.map((t, i) => ({ t, on: S.style === i, fg: S.style === i ? '#fff' : '#112145', pick: () => this.change({ style: i, sel: null, month: null, lastOut: null }) })),
      gardenSt: phone ? `position: relative; z-index: 2; height: ${H}px; margin-top: -14px` : 'position: absolute; inset: 0; z-index: 2',
      scrollSt: 'position: absolute; inset: 0; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; direction: ltr', H, W: Math.ceil(W), hillLine: path, hillFill: `${path}V${H + 4}H0Z`, worldSt: `position: relative; width: ${Math.ceil(W)}px; height: ${H}px`, flowers,
      farSt: `position: absolute; left: -10%; bottom: 0; width: 140%; height: ${phone ? 190 : 420}px; will-change: transform`,
      bits: Array.from({ length: 10 }, (_, i) => ({ o: `position: absolute; left: ${curX.toFixed(0)}px; top: ${curTop.toFixed(0)}px; z-index: 4; pointer-events: none; transform: rotate(${i * 36 + 12}deg)`, i: `display: block; width: 13px; height: 20px; margin: -10px 0 0 -6px; border-radius: 60% 60% 50% 50%; background: ${[COL.hol, COL.wk, COL.lv, COL.maybe][i % 4]}; opacity: 0; animation: ${S.burst && S.ready ? `hBit${S.burst % 2 ? 'A' : 'B'} .9s cubic-bezier(.15,.8,.3,1) ${i % 3 * 40}ms` : 'none'}` })),
      onScroll: (e) => { const el = e.currentTarget; if (this.far) this.far.style.transform = `translateX(${-el.scrollLeft * .06}px)`;
        if (!phone || !this.hand) return; clearTimeout(this.st); this.st = setTimeout(() => { this.hand = false; const c = el.scrollLeft + S.w / 2; let j = 0; this.view.xs.forEach((x, i) => { if (Math.abs(x - c) < Math.abs(this.view.xs[j] - c)) j = i; }); const v = this.view.br[j]; if (v) pickBreak(v)(); }, 160); },
      touch, wheel: (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) this.hand = true; },
      grab: (e) => { if (e.pointerType !== 'mouse') return; const el = e.currentTarget, x0 = e.clientX, l0 = el.scrollLeft; this.dragged = false;
        const mv = (v) => { if (Math.abs(v.clientX - x0) > 5) { this.dragged = true; this.hand = true; } if (this.dragged) el.scrollLeft = l0 + x0 - v.clientX; };
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); setTimeout(() => { this.dragged = false; }, 0); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); },
      panelSt: phone ? `position: relative; z-index: 4; margin: 0 ${wide ? 'auto' : '12px'}; max-width: 560px; box-sizing: border-box; padding: 18px 16px 16px; border-radius: 34px; ${glass.replace('.78', '.93').replace('.5)', '.8)')}` : `position: absolute; z-index: 5; inset-inline-end: 40px; top: ${low ? 84 : 100}px; width: 400px; box-sizing: border-box; padding: ${low ? '16px 24px' : '22px 24px 20px'}; border-radius: 36px; ${glass}`,
      groundSt: phone ? 'position: relative; z-index: 3; background: #FD606C; padding: 2px 0 22px; margin-top: -2px' : '',
      has: br.length > 0, empty: !br.length, range: !cur.len ? '' : new Date(ms(cur.s)).getUTCFullYear() !== new Date(ms(cur.e)).getUTCFullYear() ? `${fDM.format(ms(cur.s))} – ${fDM.format(ms(cur.e))}` : fLong.formatRange(ms(cur.s), ms(cur.e)), offT: L.off(cur.len, num), bookT: L.book(cur.leave.length, num), why: cur.names.join(L.and), costs: cur.leave.length > 0, chip: `padding: ${phone ? '5px 11px 4px' : '5px 14px 4px'}; border-radius: 99px; white-space: nowrap; font-size: ${phone ? 15 : 16}px`,
      titleSt: `animation: hSlide${S.dir > 0 !== ar ? 'R' : 'L'}${ab} .45s cubic-bezier(.2,.9,.3,1)`, prev: go(-1), next: go(1), arrow: ar ? 'transform: scaleX(-1)' : 'transform: none',
      month: fMonth.format(Date.UTC(Y, m, 1)), wd: Array.from({ length: 7 }, (_, i) => ({ t: fW.format(ms(3 + ws + i)) })), cells,
      gridSt: `display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px; animation: hSlide${S.dir > 0 !== ar ? 'R' : 'L'}${ab} .4s cubic-bezier(.2,.9,.3,1)`,
      rail: perMonth.map((n, i) => ({ t: fM.format(Date.UTC(Y, i, 1)), label: fMonth.format(Date.UTC(Y, i, 1)), bar: `width: 12px; height: ${8 + n * 2}px; border-radius: 6px; background: ${i === m ? '#112145' : n ? COL.hol : 'rgba(17,33,69,.14)'}; transition: height .5s ${SPRING}, background .3s`, w: i === m ? 800 : 500, pick: () => this.setState({ month: i, dir: i >= m ? 1 : -1, tick: S.tick + 1 }) })),
      tip: S.lastOut == null && cur.leave.length > 0, outed: S.lastOut != null, outT: S.lastOut != null ? L.out(fShort.format(ms(S.lastOut))) : '', undo: () => this.change({ blocked: S.blocked.filter((x) => x !== S.lastOut), lastOut: null }),
      save: () => this.setState({ saved: true }), saveT: S.saved ? L.saved : L.save, saved: S.saved, unsaved: !S.saved, saveBg: S.saved ? COL.wk : '#112145', saveFg: S.saved ? '#112145' : '#fff',
      flipLang: () => this.replant({ lang: ar ? 'en' : 'ar', month: null }),
      scrim: `position: fixed; inset: 0; z-index: 20; border: 0; background: rgba(17,33,69,.28); opacity: ${S.sheet ? 1 : 0}; visibility: ${S.sheet ? 'visible' : 'hidden'}; transition: opacity .3s, visibility 0s ${S.sheet ? 0 : .3}s`,
      placeSheet: sheet('place'), setSheet: sheet('set'), q: S.q, type: (e) => this.setState({ q: e.target.value }), places, nobody: !places.length,
      week: Array.from({ length: 7 }, (_, i) => (i + ws) % 7).map((i) => { const on = S.weekend.includes(i); return { t: fW.format(ms(3 + i)), on, bg: on ? COL.wk : 'rgba(255,255,255,.7)', flip: () => { const w = on ? S.weekend.filter((x) => x !== i) : [...S.weekend, i]; if (w.length < 4) this.change({ weekend: w }); } }; }),
      holidays: rows.filter((r) => r.year === Y),
      flag: flag(S.country), regName: RG ? RG.name : (C.regions.length ? L.whole : ''), hasReg: C.regions.length > 0, regions, regionT: L.region,
      yearT: num(Y), flipYear: () => this.replant({ year: Y === 2027 ? 2028 : 2027, sel: null, month: null, blocked: [], lastOut: null, keep: {} }),
      leftT: B - used > 0 ? L.left(B - used, num) : '', hasLeft: B - used > 0, nextT: cur.next ? L.nextY(cur.next, Y + 1, num) : '', hasNext: cur.next > 0, hasTog: !!M && cur.tog.length > 0, togT: M ? L.together(cur.tog.length, num) : '', mateBook: M && cur.days.filter((d) => M.spent.has(d)).length ? L.mateBooks(M.name, cur.days.filter((d) => M.spent.has(d)).length, num) : '', hasMateBook: !!M && cur.days.some((d) => M.spent.has(d)),
      mateSheet: sheet('mate'), openMate: () => { if (!S.mate) this.change({ mate: { name: '', country: S.country, region: S.region, budget: C.b } }); this.setState({ sheet: 'mate', q: '' }); },
      mateInit: M ? (M.name.trim()[0] || '').toUpperCase() : '', mateName: S.mate ? S.mate.name : '', typeName: (e) => this.change({ mate: { ...S.mate, name: e.target.value } }),
      mateBudget: S.mate ? num(S.mate.budget) : '', mateLess: () => this.change({ mate: { ...S.mate, budget: Math.max(0, S.mate.budget - 1) } }), mateMore: () => this.change({ mate: { ...S.mate, budget: Math.min(40, S.mate.budget + 1) } }),
      removeMate: () => this.change({ mate: null, sheet: null }),
      matePlaces: S.mate ? Object.entries(DATA).map(([id, c]) => ({ id, name: ar ? c.ar : c.name })).sort((a, b) => a.name.localeCompare(b.name, S.lang)).map((c) => ({ name: c.name, flag: flag(c.id), bg: c.id === S.mate.country ? COL.hol : 'rgba(255,255,255,.65)', pick: () => this.change({ mate: { ...S.mate, country: c.id, region: DATA[c.id].def, budget: c.id === S.mate.country ? S.mate.budget : DATA[c.id].b } }) })) : [],
      mateHasReg: !!M && M.C.regions.length > 0, mateRegions: M ? [{ id: '', name: L.whole }, ...[...M.C.regions].sort((a, b) => a.name.localeCompare(b.name))].map((x) => ({ name: x.name, bg: x.id === S.mate.region ? COL.hol : 'rgba(255,255,255,.65)', pick: () => this.change({ mate: { ...S.mate, region: x.id } }) })) : [],
      openKeep: open('keep'), keepSheet: sheet('keep'), card, cardHill: cp + 'V300H0Z', cardSky: SKY[m], cardWhere: `${ar ? C.ar : C.name} ${num(Y)}`, cardA: `${L.h1a} ${num(used)}.`, cardB: `${L.h1b} ${num(total)} ${L.h1c}`.trim(), brand: ar ? 'هوليديزي' : 'Holidaisy',
      acts: [act('share', L.share, L.copied, () => { try { navigator.share && navigator.share({ title: 'Holidaisy', text: noteText.split('\n')[1], url: link }).catch(() => {}); } catch (e) {} mark('share'); }), act('link', L.link, L.copied, copy(link, 'link')), act('notes', L.notes, L.copied, copy(noteText, 'notes')), act('image', L.image, L.savedImg, () => mark('image'))],
      calT: K.cal ? L.added : L.cal, calBg: K.cal ? COL.wk : '#112145', calFg: K.cal ? '#112145' : '#fff', addCal: () => mark('cal'),
      remind: S.remind, remSw: sw(S.remind), flipRemind: () => this.setState({ remind: !S.remind }), weeks: [2, 4, 6, 8].map((n) => ({ t: L.weeks(n, num), bg: S.weeks === n ? COL.hol : 'rgba(255,255,255,.7)', pick: () => this.setState({ weeks: n }) })),
      nightSw: { ...sw(S.night), on: S.night }, flipNight: () => this.setState({ night: !S.night }),
      follow: !!K.follow, followSw: sw(!!K.follow), flipFollow: () => this.setState({ keep: { ...S.keep, follow: !K.follow } }), followNote: L.followNote(C.moving), followT: K.follow ? L.following : L.follow,
      installT: K.install ? L.installed : L.install, install: () => mark('install'),
      hasSchool: !!C.school, schoolSw: sw(S.school), flipSchool: () => this.change({ school: !S.school }), schoolOn, isFR: schoolOn && S.country === 'FR', zones,
      schoolMsg: schoolOn && S.country !== 'FR' && !sRows.length ? (S.region ? L.noSchool : L.pickRegion) : '', hasSchoolMsg: schoolOn && S.country !== 'FR' && !sRows.length,
    };
  }
}
