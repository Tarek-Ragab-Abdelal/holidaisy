// The approved canvas design (design/source/body.txt), converted to JSX. Values come from Holidaisy.vals().
import { Fragment } from 'react';
import { css } from './css.ts';
import { LOGO_AR, LOGO_EN } from './logos.ts';
import type { V } from './Holidaisy.tsx';

const Switch = ({ on, label, flip }: { on: boolean; label: string; flip: () => void }) => <button type="button" role="switch" className="sw" aria-checked={on} aria-label={label} onClick={flip}><span></span></button>;
type Pick = { t: string; on: boolean; pick: () => void; bg?: string };
const Choice = ({ label, items, wrap }: { label: string; items: Pick[]; wrap?: boolean }) => (
  <div role="group" aria-label={label} className={wrap ? 'choice wrap' : 'choice'}>{items.map((x) => <button key={x.t} type="button" aria-pressed={x.on} onClick={x.pick} style={x.bg ? { background: x.bg } : undefined}>{x.t}</button>)}</div>
);

export function View({ v }: { v: V }) {
  const lengths = (
<div role="group" aria-label={v.L.length} style={css(v.styleWrap)}><span aria-hidden="true" style={css(v.styleThumb)}></span>{v.styles.map((s, s_i) => (<Fragment key={s_i}><button type="button" aria-pressed={s.on} onClick={s.pick} style={css(`position: relative; border: 0; background: none; padding: 2px 0 0; font-size: ${v.styleFs}rem; font-weight: 600; white-space: nowrap; cursor: pointer; color: ${s.fg}; transition: color .3s`)}>{s.t}</button></Fragment>))}</div>
  );
  return (
<>
<div ref={v.rootRef} dir={v.dir} lang={v.lang} style={css(v.rootSt)}>
<svg ref={v.farRef} aria-hidden="true" viewBox="0 0 1600 420" preserveAspectRatio="none" style={css(v.farSt)}><path d="M0 170C220 20 420 20 640 120S1050 190 1230 60S1500 10 1600 50V420H0Z" fill="#fff" fillOpacity=".55"></path><path d="M0 250C260 120 480 170 700 215S1160 120 1340 165S1540 185 1600 150V420H0Z" fill="#FCCD9B"></path></svg>

<header style={css(v.headSt)}>
{v.en ? (<><svg viewBox="0 12 1450 532" role="img" aria-label="Holidaisy" style={css(v.logoSt)} dangerouslySetInnerHTML={{ __html: LOGO_EN }} /></>) : null}
{v.ar ? (<><svg viewBox="0 0 1330 640" role="img" aria-label="هوليديزي" style={css(v.logoSt)} dangerouslySetInnerHTML={{ __html: LOGO_AR }} /></>) : null}
<div style={css("display: flex; gap: .5rem")}>
<button type="button" className="b" aria-haspopup="dialog" aria-label={`${v.L.place} ${v.country}`} onClick={v.openPlace} style={css(v.flagBtn)}><span aria-hidden="true" style={css("flex: none; display: block; width: 1.75rem; height: 1.75rem; border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 1.5px rgba(17,33,69,.12)")}><img src={v.flag} alt="" width="28" height="28" decoding="async" style={css("display: block; width: 100%; height: 100%")} /></span>{v.phone ? null : (<><span style={css("min-width: 0; max-width: 12rem; text-align: start; line-height: 1.1")}><span style={css("display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis")}>{v.country}</span>{v.regName ? (<span style={css("display: block; font-size: .8125rem; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis")}>{v.regName}</span>) : null}</span><svg aria-hidden="true" width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round"><path d="M1.500 1.500L6 6L10.500 1.500"></path></svg></>)}</button>
<button type="button" className="b" aria-label={v.L.mateT} onClick={v.openMate} style={css(v.round)}>{v.hasMate ? (<><span style={css("display: flex; align-items: center")}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="8" cy="5.500" r="3"></circle><path d="M2.500 15c0-3.300 2.500-5 5.500-5s5.500 1.700 5.500 5" strokeLinecap="round"></path></svg><span style={css("width: 1.5rem; height: 1.5rem; margin-inline-start: -2px; border-radius: 50%; background: #112145; color: #fff; display: grid; place-items: center; font-size: 0.8125rem; font-weight: 700")}>{v.mateInit}</span></span></>) : null}{v.hasNoMate ? (<><svg aria-hidden="true" width="24" height="22" viewBox="0 0 24 22" fill="none" stroke="currentColor" strokeWidth="2.100" strokeLinecap="round"><circle cx="9" cy="7" r="3.600"></circle><path d="M2 20c0-4 3-6.300 7-6.300s7 2.300 7 6.300M19 6v7M15.500 9.500h7"></path></svg></>) : null}</button>
<button type="button" className="b" aria-label={v.L.otherName} onClick={v.flipLang} style={css(v.round)}>{v.L.other}</button>
{v.phone ? null : (<button type="button" className="b" aria-label={v.L.set} onClick={v.openSet} style={css(v.round)}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M2 6.500H8M14 6.500H20M2 15.500H6M12 15.500H20"></path><circle cx="11" cy="6.500" r="2.800"></circle><circle cx="9" cy="15.500" r="2.800"></circle></svg></button>)}
</div>
</header>

<div style={css(v.heroSt)}>
<h1 style={css(v.h1St)}><span className="vh">{v.h1Label}</span><span aria-hidden="true">
<span style={css("display: flex; gap: .22em")}>{v.L.h1a}<span dir="ltr" style={css("display: flex")}>{v.a.map((d, d_i) => (<Fragment key={d_i}><span style={css(d.box)}><span style={css(d.st)}>{d.g.map((g, g_i) => (<Fragment key={g_i}><span style={css("display: block; height: 1.1em; text-align: center")}>{g.c}</span></Fragment>))}</span></span></Fragment>))}</span></span>
<span style={css("display: flex; gap: .22em; margin-top: -.14em")}>{v.L.h1b}<span dir="ltr" style={css("display: flex")}>{v.b.map((d, d_i) => (<Fragment key={d_i}><span style={css(d.box)}><span style={css(d.st)}>{d.g.map((g, g_i) => (<Fragment key={g_i}><span style={css("display: block; height: 1.1em; text-align: center")}>{g.c}</span></Fragment>))}</span></span></Fragment>))}</span>{v.hasOff ? (<><span>{v.L.h1c}</span></>) : null}</span>
{v.hasMate ? (<><span style={css("display: flex; align-items: center; gap: .22em; margin-top: -.14em; animation: hSlideRA .5s cubic-bezier(.2,.9,.3,1)")}><span dir="ltr" style={css("display: flex")}>{v.c3.map((d, d_i) => (<Fragment key={d_i}><span style={css(d.box)}><span style={css(d.st)}>{d.g.map((g, g_i) => (<Fragment key={g_i}><span style={css("display: block; height: 1.1em; text-align: center")}>{g.c}</span></Fragment>))}</span></span></Fragment>))}</span>{v.togetherH}</span></>) : null}
</span></h1>
<div style={css(v.keysSt)}>{v.keys.map((c) => (<span key={c.id} className="key" onPointerEnter={c.enter} onPointerLeave={c.leave}>
<button type="button" aria-expanded={c.open} aria-describedby={c.open ? 'tip' : undefined} onPointerDown={c.down} onClick={c.press}>{c.petal ? (<><svg aria-hidden="true" width="13" height="18" viewBox="-25 -51 50 40"><path d="M0 -12C-13 -22 -25 -30 -25 -44A25 22 0 0 1 25 -44C25 -30 13 -22 0 -12Z" fill={c.c} stroke="#fff" strokeWidth="3"></path></svg></>) : null}{c.ring ? (<><span aria-hidden="true" style={css("display: block; width: 0.6875rem; height: 0.6875rem; box-sizing: border-box; border-radius: 50%; border: 2.500px solid #112145; background: #fff")}></span></>) : null}{c.bar ? (<><span aria-hidden="true" style={css("display: block; width: 0.875rem; height: 0.25rem; border-radius: 2px; background: #112145")}></span></>) : null}<span className="term">{c.t}</span></button>
{c.open ? (<span role="tooltip" id="tip" className="tip" onClick={v.closeTip}>{c.tip}</span>) : null}
</span>))}</div>
</div>

<div style={css(v.dockSt)}>
{v.phone ? null : (<button type="button" className="b" aria-label={v.L.year} onClick={v.flipYear} style={css("flex: none; height: 3.25rem; padding: 2px 0.875rem 0; border: 0; border-radius: 1.375rem; background: rgba(255,255,255,.75); display: flex; align-items: center; gap: 0.375rem; font: 800 1.25rem/1 'Baloo Bhaijaan 2', sans-serif; cursor: pointer")}>{v.yearT}<svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 5h9L8.500 2.500M12 9H3l2.500 2.500"></path></svg></button>)}
<div role="group" aria-label={v.L.leave} style={css(v.leaveSt)}>
<button type="button" className="b" aria-label={v.L.less} onClick={v.less} style={css("width: 3rem; height: 3.25rem; border: 0; background: none; font-size: 1.625rem; cursor: pointer")}>−</button>
<output aria-label={v.L.leave} style={css("min-width: 2.375rem; text-align: center; font: 800 1.625rem/1 'Baloo Bhaijaan 2', sans-serif")}><span style={css("display: inline-block")}><span style={css(`display: inline-block; ${v.budgetKey}`)}>{v.budget}</span></span>{v.hasLeft ? (<><span style={css("display: block; margin-top: 2px; font: 500 0.75rem/1 Rubik, sans-serif; white-space: nowrap")}>{v.leftT}</span></>) : null}</output>
<button type="button" className="b" aria-label={v.L.more} onClick={v.more} style={css("width: 3rem; height: 3.25rem; border: 0; background: none; font-size: 1.625rem; cursor: pointer")}>+</button>
</div>
{v.phone ? (<button type="button" className="b" aria-haspopup="dialog" onClick={v.openSet} style={css(v.planSt)}><span style={css("min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis")}>{v.planT}</span><svg aria-hidden="true" width="18" height="18" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" style={css("flex: none")}><path d="M2 6.500H8M14 6.500H20M2 15.500H6M12 15.500H20"></path><circle cx="11" cy="6.500" r="2.800"></circle><circle cx="9" cy="15.500" r="2.800"></circle></svg></button>) : lengths}
</div>

<section style={css(v.gardenSt)}>
<div ref={v.scrollRef} className="sc" onScroll={v.onScroll} onTouchStart={v.touch} onWheel={v.wheel} onPointerDown={v.grab} style={css(v.scrollSt)}>
<div style={css(v.worldSt)}>
<svg aria-hidden="true" width={v.W} height={v.H} style={css("position: absolute; inset: 0; z-index: 1; pointer-events: none; overflow: visible")}><path d={v.hillFill} fill="#FD606C" style={css("transition: d .6s")}></path><path d={v.hillLine} fill="none" stroke="#fff" strokeWidth="9" style={css("transition: d .6s")}></path></svg>
{v.flowers.map((f, f_i) => (<Fragment key={f_i}>
<button type="button" className="fl" aria-label={f.label} aria-pressed={f.on} tabIndex={f.tab} onClick={f.pick} style={css(f.pos)}>
<span style={css(f.grow)}><svg aria-hidden="true" width="240" height="400" viewBox="0 0 240 400" style={css("display: block; overflow: visible")}>
<g style={css(f.sway)}>
<g style={css(f.twin)}><path d={f.twinStem} fill="none" stroke="#1F8F7C" strokeWidth="5" strokeLinecap="round"></path><g style={css(f.twinHead)}>{f.twinPetals.map((p, p_i) => (<Fragment key={p_i}><path d="M0 -10C-13 -20 -21 -27 -21 -38A21 16 0 0 1 21 -38C21 -27 13 -20 0 -10Z" fill={p.fill} style={css(p.st)}></path></Fragment>))}<circle r="21" fill="#112145"></circle><text y="9" textAnchor="middle" fill="#fff" style={css("font: 800 26px 'Baloo Bhaijaan 2', sans-serif")}>{f.tn}</text></g></g>
<g style={css(f.stem)}><path d="M0 0C-9 -60 9 -130 0 -200" fill="none" stroke="#1F8F7C" strokeWidth="7" vectorEffect="non-scaling-stroke" strokeLinecap="round"></path></g>
<g style={css(f.l1)}><path d="M0 0C6 -26 30 -32 46 -26C42 -6 20 6 0 0Z" fill="#33AE97"></path></g>
<g style={css(f.l2)}><path d="M0 0C6 -26 30 -32 46 -26C42 -6 20 6 0 0Z" fill="#33AE97"></path></g>
<g style={css(f.head)} className="hd">{f.petals.map((p, p_i) => (<Fragment key={p_i}><path d="M0 -10C-13 -20 -21 -27 -21 -38A21 16 0 0 1 21 -38C21 -27 13 -20 0 -10Z" fill={p.fill} style={css(p.st)}></path></Fragment>))}<circle r="21" fill="#fff"></circle><text y="8.500" textAnchor="middle" fill="#112145" style={css("font: 800 24px 'Baloo Bhaijaan 2', sans-serif")}>{f.n}</text></g>
</g></svg></span>
<span className="tg" style={css(f.tag)}>{f.date}</span>
</button>
</Fragment>))}
{v.bits.map((c, c_i) => (<Fragment key={c_i}><span aria-hidden="true" style={css(c.o)}><span style={css(c.i)}></span></span></Fragment>))}
</div></div>
</section>

<div style={css(v.groundSt)}>
<section ref={v.panelRef} className={v.mid ? "two" : v.snug ? "snug" : undefined} style={css(v.panelSt)}>
{v.has ? (<>
<div style={css("display: flex; align-items: center; gap: 0.5rem")}>
<button type="button" className="b" aria-label={v.L.prev} onClick={v.prev} style={css("flex: none; width: 2.75rem; height: 2.75rem; border: 0; border-radius: 50%; background: rgba(255,255,255,.8); display: grid; place-items: center; cursor: pointer")}><svg aria-hidden="true" width="12" height="18" viewBox="0 0 12 18" fill="none" stroke="currentColor" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round" style={css(v.arrow)}><path d="M9.500 2L2.500 9L9.500 16"></path></svg></button>
<div aria-live="polite" style={css("flex: 1; min-width: 0; overflow: hidden; text-align: center")}><div style={css(v.titleSt)}>
<div style={css("font: 800 1.75rem/1.15 'Baloo Bhaijaan 2', sans-serif")}>{v.range}</div>
<div style={css("font-size: 1rem; font-weight: 500")}>{v.why}</div>
</div></div>
<button type="button" className="b" aria-label={v.L.next} onClick={v.next} style={css("flex: none; width: 2.75rem; height: 2.75rem; border: 0; border-radius: 50%; background: rgba(255,255,255,.8); display: grid; place-items: center; cursor: pointer")}><svg aria-hidden="true" width="12" height="18" viewBox="0 0 12 18" fill="none" stroke="currentColor" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round" style={css(v.arrow)}><path d="M2.500 2L9.500 9L2.500 16"></path></svg></button>
</div>
<div style={css("display: flex; flex-wrap: wrap; justify-content: center; gap: 0.375rem; margin-top: 0.625rem; min-height: 2rem; font-weight: 600")}>{v.lone ? null : (<><span style={css(`${v.chip}; background: #fff`)}>{v.offT}</span>{v.costs ? (<><span style={css(`${v.chip}; background: #FD606C`)}>{v.bookT}</span></>) : null}{v.hasTog ? (<><span style={css(`${v.chip}; background: #112145; color: #fff`)}>{v.togT}</span></>) : null}{v.hasMateBook ? (<><span style={css(`${v.chip}; background: #fff; box-shadow: inset 0 0 0 2px #FD606C`)}>{v.mateBook}</span></>) : null}{v.hasNext ? (<><span style={css(`${v.chip}; background: #FCCD9B`)}>{v.nextT}</span></>) : null}</>)}</div>
</>) : null}
{v.empty ? (<><p style={css("margin: 0.75rem 0; text-align: center; font-weight: 500")}>{v.L.none}</p></>) : null}
<div className="month"><div style={css(v.gridSt)}>
<div style={css("grid-column: 1 / -1; font-weight: 700; font-size: 1.125rem; text-align: start; padding: 0 0.375rem")}>{v.month}</div>
{v.wd.map((d, d_i) => (<Fragment key={d_i}><span style={css("text-align: center; font-size: 0.8125rem; font-weight: 500; white-space: nowrap; overflow: hidden")}>{d.t}</span></Fragment>))}
{v.cells.map((d, d_i) => (<Fragment key={d_i}><button type="button" aria-label={d.label} onClick={d.act} style={css(d.st)}>{d.n}{d.mOff ? (<><span aria-hidden="true" style={css(d.mSt)}></span></>) : null}{d.sch ? (<><span aria-hidden="true" style={css(d.schSt)}></span></>) : null}{d.cut ? (<><svg aria-hidden="true" viewBox="0 0 40 40" style={css("position: absolute; inset: 0; width: 100%; height: 100%")}><path d="M9 31L31 9" stroke="#FD606C" strokeWidth="4" strokeLinecap="round"></path></svg></>) : null}</button></Fragment>))}
</div></div>
<div style={css("display: flex; align-items: flex-end; height: 4.375rem; margin-top: 2px")}>{v.rail.map((r, r_i) => (<Fragment key={r_i}><button type="button" aria-label={r.label} onClick={r.pick} style={css(`flex: 1; min-width: 0; height: 4.375rem; padding: 0; border: 0; background: none; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 0.25rem; font-size: 0.875rem; font-weight: ${r.w}; cursor: pointer`)}><span style={css(r.bar)}></span>{r.t}</button></Fragment>))}</div>
<div style={css("min-height: 1.875rem; margin: 0.625rem 0; text-align: center; font-size: 0.9375rem; font-weight: 500")}>{v.tip ? (<><span>{v.L.tap}</span></>) : null}{v.outed ? (<><span role="status">{v.outT} <button type="button" onClick={v.undo} style={css("height: 1.875rem; margin-inline-start: 0.375rem; padding: 1px 0.875rem 0; border: 0; border-radius: 6.1875rem; background: #112145; color: #fff; font-weight: 600; cursor: pointer")}>{v.L.undo}</button></span></>) : null}</div>
<button type="button" className="b" onClick={v.openKeep} style={css("width: 100%; height: 3.375rem; padding: 2px 0 0; border: 0; border-radius: 1.375rem; background: #112145; color: #fff; font-size: 1.125rem; font-weight: 600; cursor: pointer")}>{v.L.keep}</button>
</section>
</div>

{/* The sheets are drawn once the page is running: they start closed, and their words would make every country page read alike. */}
{v.mounted ? (<>
<button type="button" aria-label={v.L.done} onClick={v.closeSheet} style={css(v.scrim)}></button>
<section role="dialog" className="sheet" aria-label={v.L.place} style={css(v.placeSheet)}>
<div className="top"><h2>{v.L.place}</h2><button type="button" className="b x" aria-label={v.L.done} onClick={v.closeSheet}><svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M2 2l10 10M12 2L2 12"></path></svg></button></div>
<input type="search" className="field" aria-label={v.L.search} placeholder={v.L.search} value={v.q} onChange={v.type} />
{v.hasReg && !v.q ? (<label className="pickrow"><span>{v.regionT}</span><select className="field" value={v.regId} onChange={v.pickRegion}>{v.regions.map((g) => (<option key={g.id} value={g.id}>{g.name}</option>))}</select></label>) : null}
<ul className="places">{v.places.map((c) => (<li key={c.id}><button type="button" aria-current={c.on ? 'true' : undefined} onClick={c.pick}><img src={c.flag} alt="" width="26" height="26" loading="lazy" decoding="async" /><span>{c.name}</span>{c.on ? (<svg aria-hidden="true" width="18" height="18" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 11.500l4 4 8-9"></path></svg>) : null}</button></li>))}</ul>
{v.nobody ? (<p style={css("margin: 1rem 0 0")}>{v.L.nobody}</p>) : null}
</section>
<section role="dialog" className="sheet" aria-label={v.L.set} style={css(v.setSheet)}>
<div className="top"><h2>{v.phone ? v.L.plan : v.L.set}</h2><button type="button" className="b" onClick={v.closeSheet} style={css("height: 2.75rem; padding: 2px 1.25rem 0; border: 0; border-radius: 1.375rem; background: #112145; color: #fff; font-weight: 600; cursor: pointer")}>{v.L.done}</button></div>
{v.phone ? (<div className="box">
<h3>{v.L.length}</h3>{lengths}
{v.years.length > 1 ? (<div className="line"><h3>{v.L.year}</h3><Choice label={v.L.year} items={v.years} /></div>) : null}
</div>) : null}
<div className="box">
<h3>{v.L.myw}</h3>
<div className="week">{v.week.map((d) => (<button key={d.t} type="button" aria-pressed={d.on} onClick={d.flip} style={{ background: d.bg }}>{d.t}</button>))}</div>
</div>
{v.hasSchool ? (<div className="box">
<div className="line"><h3>{v.L.school}</h3><Switch on={v.schoolOn} label={v.L.school} flip={v.flipSchool} /></div>
{!v.isFR ? null : v.zones.length < 7 ? <Choice wrap label={v.L.area} items={v.zones} /> : (<select className="field" aria-label={v.L.area} value={v.zones.findIndex((z) => z.on)} onChange={(e) => v.zones[+e.target.value]?.pick()}><option value={-1} disabled>{v.L.area}</option>{v.zones.map((z, i) => (<option key={z.t} value={i}>{z.t}</option>))}</select>)}
{v.hasSchoolMsg ? (<p>{v.schoolMsg}</p>) : null}
</div>) : null}
<div className="box">
<h3>{v.L.myh}</h3>
<ul className="hols">{v.holidays.map((h, i) => (<li key={i} className={h.on ? undefined : 'no'}>
<div><b>{h.name}</b>{h.has ? <Choice wrap label={h.name} items={h.opts} /> : <span>{h.date}</span>}</div>
<Switch on={h.on} label={h.name} flip={h.flip} />
</li>))}</ul>
</div>
</section>
<section role="dialog" className="sheet" aria-label={v.L.mateT} style={css(v.mateSheet)}>
<div className="top"><h2>{v.L.mateT}</h2><button type="button" className="b" onClick={v.closeSheet} style={css("height: 2.75rem; padding: 2px 1.25rem 0; border: 0; border-radius: 1.375rem; background: #112145; color: #fff; font-weight: 600; cursor: pointer")}>{v.L.done}</button></div>
<div style={css("display: flex; gap: 0.625rem; align-items: center")}><span aria-hidden="true" style={css("flex: none; width: 3.25rem; height: 3.25rem; border-radius: 50%; background: #112145; color: #fff; display: grid; place-items: center; font: 800 1.5rem/1 'Baloo Bhaijaan 2', sans-serif")}>{v.mateInit}</span><input type="text" aria-label={v.L.mateName} placeholder={v.L.mateName} value={v.mateName} onChange={v.typeName} style={css("flex: 1; min-width: 0; height: 3.25rem; box-sizing: border-box; padding: 2px 1.125rem 0; border: 2px solid #112145; border-radius: 1.375rem; background: #fff; font-size: 1.125rem")} /></div>
<h3 style={css("margin: 1.25rem 0 0.5rem; font-size: 1.0625rem; font-weight: 600")}>{v.L.mateWhere}</h3>
<div style={css("display: flex; align-items: center; gap: .625rem")}><img src={v.mateFlag} alt="" width="30" height="30" decoding="async" style={css("flex: none; width: 2rem; height: 2rem; margin: 0 .625rem; border-radius: 50%")} /><select className="field" aria-label={v.L.mateWhere} value={v.mateCountry} onChange={v.pickMatePlace}>{v.matePlaces.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}</select></div>
{v.mateHasReg ? (<label className="pickrow"><span>{v.regionT}</span><select className="field" value={v.mateRegion} onChange={v.pickMateRegion}>{v.mateRegions.map((g) => (<option key={g.id} value={g.id}>{g.name}</option>))}</select></label>) : null}
<div style={css("display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; margin-top: 1.25rem")}><span style={css("font-size: 1.0625rem; font-weight: 600")}>{v.L.leave}</span><div role="group" aria-label={v.L.leave} style={css("display: flex; align-items: center; height: 3.25rem; border-radius: 1.375rem; background: rgba(255,255,255,.85)")}><button type="button" className="b" aria-label={v.L.less} onClick={v.mateLess} style={css("width: 3rem; height: 3.25rem; border: 0; background: none; font-size: 1.625rem; cursor: pointer")}>−</button><output style={css("min-width: 2.375rem; text-align: center; font: 800 1.625rem/1 'Baloo Bhaijaan 2', sans-serif")}>{v.mateBudget}</output><button type="button" className="b" aria-label={v.L.more} onClick={v.mateMore} style={css("width: 3rem; height: 3.25rem; border: 0; background: none; font-size: 1.625rem; cursor: pointer")}>+</button></div></div>
<button type="button" className="b" onClick={v.removeMate} style={css("width: 100%; height: 3rem; margin-top: 1.375rem; padding: 2px 0 0; border: 0; border-radius: 1.25rem; background: none; box-shadow: inset 0 0 0 2px rgba(17,33,69,.2); font-size: 1rem; font-weight: 600; cursor: pointer")}>{v.L.remove}</button>
</section>
<section role="dialog" className="sheet" aria-label={v.L.keep} style={css(v.keepSheet)}>
<div className="top"><h2>{v.L.keep}</h2><button type="button" className="b" onClick={v.closeSheet} style={css("height: 2.75rem; padding: 2px 1.25rem 0; border: 0; border-radius: 1.375rem; background: #112145; color: #fff; font-weight: 600; cursor: pointer")}>{v.L.done}</button></div>
<div style={css("display: flex; gap: 1rem; align-items: center")}>
<div style={css(`flex: none; position: relative; width: 10.5rem; height: 13.125rem; border-radius: 1.375rem; overflow: hidden; background: ${v.cardSky}; box-shadow: 0 1.125rem 1.875rem -1.125rem rgba(17,33,69,.5)`)}>
<svg aria-hidden="true" viewBox="0 0 240 300" style={css("position: absolute; inset: 0; width: 100%; height: 100%")}><path d={v.cardHill} fill="#FD606C"></path>{v.card.map((f, f_i) => (<Fragment key={f_i}><path d={f.stem} fill="none" stroke="#1F8F7C" strokeWidth="3" strokeLinecap="round"></path><g transform={f.head}>{f.petals.map((p, p_i) => (<Fragment key={p_i}><path d="M0 -10C-13 -20 -21 -27 -21 -38A21 16 0 0 1 21 -38C21 -27 13 -20 0 -10Z" fill={p.fill} transform={p.t}></path></Fragment>))}<circle r="21" fill="#fff"></circle><text y="8.500" textAnchor="middle" fill="#112145" style={css("font: 800 24px 'Baloo Bhaijaan 2', sans-serif")}>{f.n}</text></g></Fragment>))}</svg>
<div style={css("position: absolute; inset-inline: 0.875rem; top: 0.75rem; font: 800 1.4375rem/1.05 'Baloo Bhaijaan 2', sans-serif")}>{v.cardA}<br />{v.cardB}</div>
<div style={css("position: absolute; inset-inline: 0.75rem; bottom: 0.5625rem; display: flex; align-items: center; justify-content: space-between; gap: 0.375rem; color: #fff; font-size: 0.6875rem; font-weight: 600")}><span style={css("display: flex; align-items: center; gap: 0.3125rem")}><span aria-hidden="true" style={css("flex: none; display: block; width: 0.875rem; height: 0.875rem; border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 1.5px rgba(17,33,69,.12)")}><img src={v.flag} alt="" width="14" height="14" loading="lazy" decoding="async" style={css("display: block; width: 100%; height: 100%")} /></span>{v.cardWhere}</span><span style={css("font: 800 0.8125rem/1 'Baloo Bhaijaan 2', sans-serif")}>{v.brand}</span></div>
</div>
<div style={css("flex: 1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.875rem 0.375rem")}>{v.acts.map((a, a_i) => (<Fragment key={a_i}><button type="button" className="b" onClick={a.fn} style={css("display: flex; flex-direction: column; align-items: center; gap: 0.375rem; padding: 0; border: 0; background: none; font-size: 0.875rem; font-weight: 600; cursor: pointer")}><span style={css(`width: 3.5rem; height: 3.5rem; border-radius: 50%; display: grid; place-items: center; background: ${a.bg}; box-shadow: 0 0.5rem 1rem -0.625rem rgba(17,33,69,.45); transition: background .3s`)}>{a.no ? (<><svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{a.is_share ? (<><path d="M11 3v11M7 7l4-4 4 4M5 11v7a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-7"></path></>) : null}{a.is_link ? (<><path d="M9.500 12.500a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M12.500 9.500a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"></path></>) : null}{a.is_notes ? (<><path d="M6 3h7l4 4v12H6zM13 3v4h4M9 11h5M9 15h5"></path></>) : null}{a.is_image ? (<><path d="M4 5h14v12H4zM4 14l4-4 4 4 2-2 4 4"></path><circle cx="14.500" cy="8.500" r="1.300"></circle></>) : null}</svg></>) : null}{a.ok ? (<><svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" style={css("animation: hPopA .45s cubic-bezier(.3,1.55,.45,1)")}><path d="M5 11.500l4 4 8-9"></path></svg></>) : null}</span>{a.t}</button></Fragment>))}</div>
</div>
<button type="button" className="b" onClick={v.addCal} style={css(`width: 100%; height: 3.375rem; margin-top: 1.375rem; padding: 2px 0 0; border: 0; border-radius: 1.375rem; background: ${v.calBg}; color: ${v.calFg}; font-size: 1.125rem; font-weight: 600; cursor: pointer`)}>{v.calT}</button>
<div className="box">
<div className="line"><h3>{v.L.remind}</h3><Switch on={v.remind} label={v.L.remind} flip={v.flipRemind} /></div>
{v.remind ? <Choice wrap label={v.L.remind} items={v.weeks} /> : null}
<div className="line"><h3>{v.L.night}</h3><Switch on={v.night} label={v.L.night} flip={v.flipNight} /></div>
</div>
<div className="box">
<div className="line"><h3>{v.followT}</h3><Switch on={v.follow} label={v.L.follow} flip={v.flipFollow} /></div>
<p>{v.followNote}</p>
</div>
</section>
</>) : null}
</div>


</>
  );
}
