'use client';
// Everything under the garden: the breaks, the holidays (swiped on phones, a grid on desktop) and the footer.
import type { ReactNode } from 'react';
import type { V } from './Holidaisy.tsx';
import { LOGO_AR, LOGO_EN } from './logos.ts';

const PETAL = 'M0 -10C-13 -20 -21 -27 -21 -38A21 16 0 0 1 21 -38C21 -27 13 -20 0 -10Z';

const REPO = 'https://github.com/Tarek-Ragab-Abdelal/holidaisy';
const Out = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noopener">{children}</a>;

const Row = ({ title, kind, children }: { title: string; kind: string; children: ReactNode }) => (
  <section className="row">
    <h2>{title}</h2>
    <ul className={`sc strip ${kind}`}>{children}</ul>
  </section>
);

export function Below({ v }: { v: V }) {
  const { L, below: b } = v;
  return (
    <div className="below" dir={v.dir} lang={v.lang}>
      <div className="rows">
        <Row title={b.breaksT} kind="breaks">
          {b.breaks.map((x) => (
            <li key={x.id}>
              <button type="button" className="b card brk" aria-pressed={x.on} onClick={x.pick}>
                <svg aria-hidden="true" viewBox="-54 -54 108 108">{x.petals.map((p, i) => <path key={i} d={PETAL} fill={p.fill} transform={p.t} />)}<circle r="21" fill="#fff" /><text y="8.5" textAnchor="middle" fill="#112145" style={{ font: "800 24px 'Baloo Bhaijaan 2', sans-serif" }}>{x.n}</text></svg>
                <span><b>{x.range}</b><span>{x.off}, {x.book}</span></span>
              </button>
            </li>
          ))}
        </Row>
        <Row title={b.holidaysT} kind="holidays">
          {b.holidays.map((h) => (
            <li key={h.id} className="card hol"><b>{h.date}</b><span>{h.name}</span></li>
          ))}
        </Row>
        <section className="facts">
          {b.aboutT ? <h2>{b.aboutT}</h2> : null}
          {b.about.map((t, i) => <p key={i}>{t}</p>)}
        </section>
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
          <details className="every">
            <summary>{b.allT}<svg aria-hidden="true" className="fold" width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M1.5 1.5L6 6L10.5 1.5" /></svg></summary>
            <ul>{b.all.map((c) => <li key={c.href}><a href={c.href}>{c.name}</a></li>)}</ul>
          </details>
          <div className="more">
            <div role="group" aria-label={L.language}>
              <h2>{L.language}</h2>
              <div className="seg">{b.langs.map((l) => <button key={l.id} type="button" lang={l.id} aria-pressed={l.on} onClick={l.go}>{l.name}</button>)}</div>
            </div>
            <div role="group" aria-label={L.yearFoot}>
              <h2>{L.year}</h2>
              <div className="seg">{v.years.map((y) => <button key={y.t} type="button" aria-pressed={y.on} onClick={y.pick}>{y.t}</button>)}</div>
            </div>
          </div>
        </div>
        <div className="maker" ref={v.endRef}>
          <svg aria-hidden="true" className="edge" viewBox="0 0 1600 60" preserveAspectRatio="none"><path d="M0 20C260 56 520 50 820 26S1340 4 1600 30V60H0Z" fill="#112145" /></svg>
          <div className="deep">
            {/* A daisy in a coffee cup */}
            <svg aria-hidden="true" className="cup" viewBox="0 0 120 170">
              <path d="M58 112C55 92 62 78 58 58" fill="none" stroke="#33AE97" strokeWidth="6" strokeLinecap="round" />
              <path d="M59 92C70 76 88 76 96 80C90 94 74 100 59 92Z" fill="#33AE97" />
              <g transform="translate(58 46)">{Array.from({ length: 9 }, (_, n) => <path key={n} d={PETAL} transform={`rotate(${n * 40}) scale(.62 1)`} fill={['#FCC00E', '#FD606C', '#8EDAC8'][n % 3]} />)}<circle r="13" fill="#fff" /></g>
              <path d="M88 118h8a15 15 0 0 1 0 30h-12" fill="none" stroke="#fff" strokeWidth="7" />
              <path d="M22 106H90V132A30 30 0 0 1 60 162H52A30 30 0 0 1 22 132Z" fill="#fff" />
            </svg>
            <div className="me">
              <h2>{L.madeBy}</h2>
              <p>{L.madeText}</p>
              <a className="coffee" href="https://buymeacoffee.com/tarekragab" target="_blank" rel="noopener">{L.coffee}</a>
            </div>
            <ul className="links">
              <li><Out href="https://tarekragab.com">{L.mySite}</Out></li>
              <li><Out href="https://www.linkedin.com/in/tarek-ragab/">LinkedIn</Out></li>
              <li><Out href={REPO}>{L.code}</Out></li>
              <li><Out href={`${REPO}/issues/new`}>{L.report}</Out></li>
            </ul>
            <p className="credit">
              {L.credHol}: <Out href="https://github.com/commenthol/date-holidays">date-holidays</Out> (<Out href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</Out>). {L.credSchool}: <Out href="https://www.openholidaysapi.org">OpenHolidays</Out>. {L.credFlags}: <Out href="https://github.com/HatScripts/circle-flags">circle-flags</Out> (MIT). {L.check}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
