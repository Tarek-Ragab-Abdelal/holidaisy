'use client';
// Everything under the garden: two folding rows of cards (breaks, holidays) and the footer.
// The text is in the page's HTML, folded or not, because search engines read it.
import { useRef, type ReactNode } from 'react';
import type { V } from './Holidaisy.tsx';
import { LOGO_AR, LOGO_EN } from './logos.ts';

const PETAL = 'M0 -10C-13 -20 -21 -27 -21 -38A21 16 0 0 1 21 -38C21 -27 13 -20 0 -10Z';
const Chevron = ({ d }: { d: string }) => <svg aria-hidden="true" width="12" height="18" viewBox="0 0 12 18" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;

function Row({ title, open, back, on, rtl, children }: { title: string; open: boolean; back: string; on: string; rtl: boolean; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const move = (n: number) => () => ref.current?.scrollBy({ left: n * (rtl ? -1 : 1) * ref.current.clientWidth * .8, behavior: 'smooth' });
  return (
    <details className="row" open={open}>
      <summary><h2>{title}</h2><svg aria-hidden="true" className="fold" width="14" height="9" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M1.5 1.5L6 6L10.5 1.5" /></svg></summary>
      <div className="strip">
        <button type="button" className="b nudge" aria-label={back} onClick={move(-1)}><Chevron d="M9.5 2L2.5 9L9.5 16" /></button>
        <ul ref={ref} className="sc">{children}</ul>
        <button type="button" className="b nudge" aria-label={on} onClick={move(1)}><Chevron d="M2.5 2L9.5 9L2.5 16" /></button>
      </div>
    </details>
  );
}

export function Below({ v }: { v: V }) {
  const { L, below: b } = v;
  return (
    <div className="below" dir={v.dir} lang={v.lang}>
      <div className="rows">
        <Row title={b.breaksT} open={false} back={L.back} on={L.onward} rtl={v.ar}>
          {b.breaks.map((x) => (
            <li key={x.id}>
              <button type="button" className="b card brk" aria-pressed={x.on} onClick={x.pick}>
                <svg aria-hidden="true" viewBox="-54 -54 108 108">{x.petals.map((p, i) => <path key={i} d={PETAL} fill={p.fill} transform={p.t} />)}<circle r="21" fill="#fff" /><text y="8.5" textAnchor="middle" fill="#112145" style={{ font: "800 24px 'Baloo Bhaijaan 2', sans-serif" }}>{x.n}</text></svg>
                <span><b>{x.range}</b><span>{x.off}, {x.book}</span></span>
              </button>
            </li>
          ))}
        </Row>
        <Row title={b.holidaysT} open back={L.back} on={L.onward} rtl={v.ar}>
          {b.holidays.map((h) => (
            <li key={h.id} className="card hol"><b>{h.date}</b><span>{h.name}</span></li>
          ))}
        </Row>
      </div>
      <footer className="foot">
        <svg aria-hidden="true" className="edge" viewBox="0 0 1600 60" preserveAspectRatio="none"><path d="M0 34C220 2 420 8 700 30S1180 58 1600 16V60H0Z" fill="#FCCD9B" /><path d="M0 34C220 2 420 8 700 30S1180 58 1600 16" fill="none" stroke="#fff" strokeWidth="7" vectorEffect="non-scaling-stroke" /></svg>
        <div className="soil">
          <section className="about">
            <svg viewBox={v.ar ? '0 0 1330 640' : '0 12 1450 532'} role="img" aria-label={L.logo} dangerouslySetInnerHTML={{ __html: v.ar ? LOGO_AR : LOGO_EN }} />
            <p>{L.footLine}</p>
            {!b.installed && <button type="button" className="b install" onClick={v.install}><svg aria-hidden="true" width="16" height="20" viewBox="0 0 18 22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 1.5h12v19H3zM9 5.500v7M6 10l3 3 3-3" /></svg>{L.install}</button>}
            <p role="status" className="how">{b.how}</p>
          </section>
          <nav aria-label={L.popular}>
            <h2>{L.popular}</h2>
            <ul className="pop">{b.popular.map((c) => <li key={c.href}><a href={c.href}><img src={c.flag} alt="" width="22" height="22" loading="lazy" decoding="async" />{c.name}</a></li>)}</ul>
          </nav>
          <nav aria-label={L.language} className="more">
            <h2>{L.language}</h2>
            <ul>{b.langs.map((l) => <li key={l.href}><a href={l.href} lang={l.id} hrefLang={l.id} aria-current={l.on ? 'true' : undefined} onClick={l.go}>{l.name}</a></li>)}</ul>
            <h2>{L.year}</h2>
            <ul>{b.years.map((y) => <li key={y.href}><a href={y.href} aria-current={y.on ? 'true' : undefined}>{y.t}</a></li>)}</ul>
          </nav>
          <details className="every">
            <summary>{b.allT}<svg aria-hidden="true" className="fold" width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M1.5 1.5L6 6L10.5 1.5" /></svg></summary>
            <ul>{b.all.map((c) => <li key={c.href}><a href={c.href}>{c.name}</a></li>)}</ul>
          </details>
          <p className="credit">{L.credit}</p>
        </div>
      </footer>
    </div>
  );
}
