import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { chime, soft, tada, wood } from '../core/audio';
import { askToKeep, newId, put, type Memory } from '../core/db';
import { go, goBack } from '../core/router';
import { get, set, useSave } from '../core/store';
import { Hit, snapshot } from '../levels/kit';
import { items } from '../life/items';
import { DECADES, scenes, type SceneDef } from '../life/scenes';
import { sceneWords } from '../words/scenes';
import { Cloth } from './Art';
import { Story, useMemory } from './Mine';
import { Rec } from './Rec';
import { Icon, Page, Stage, Tap, fill, useWords } from './ui';

export const scene = (id?: string) => scenes.find(s => s.id === id);
export const useSceneWords = () => sceneWords[useSave().lang];
type Put = Record<number, string>;
const alive = (id: string, d: number) => items[id].span[0] <= d && items[id].span[1] >= d;

/** The place itself. Every spot can hold one thing. */
function Place({ def, put: on, ghost, spot, label, mark, gone, r }: { def: SceneDef; put: Put; ghost?: Put; spot?: (i: number) => (() => void) | undefined; label: string; mark?: number[]; gone?: number; r?: React.Ref<SVGSVGElement> }) {
  const w = useWords(), sw = useSceneWords(), c = 60 * def.scale, way = Object.keys(on).map(Number).sort((a, b) => def.spots[a][1] - def.spots[b][1]);
  return <svg ref={r} className="stage place" viewBox={`0 0 ${def.w} ${def.h}`} role="group" aria-label={label}>{def.ground}
    {def.path && way.length > 1 && <path d={'M' + way.map(i => `${def.spots[i][0] + 30} ${def.spots[i][1] + 34}`).join('L')} fill="none" stroke="#A8482A" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 14" />}
    {def.spots.map(([x, y], i) => { const what = on[i], g = what ? undefined : ghost?.[i], tap = spot?.(i), show = what ?? g; if (!show && !tap) return null;
      const body = <>{!what && !g && <rect width={c} height={c} rx="8" fill="#fff" fillOpacity=".32" stroke="#2B2620" strokeWidth="1.8" strokeDasharray="6 6" data-ui="" />}{show && <g className={gone === i ? 'poof' : what ? 'settle' : ''} opacity={what ? 1 : .4} data-ui={what ? undefined : ''}><rect width={c} height={c} fill="#fff" fillOpacity=".01" /><g transform={`scale(${def.scale})`}>{items[show].art}</g></g>}{mark?.includes(i) && <g data-ui=""><circle cx={c - 6} cy="8" r="13" fill="#2F6E3A" stroke="#fff" strokeWidth="2.5" /><path d={`M${c - 12} 8l4 5 8-9`} fill="none" stroke="#fff" strokeWidth="3" /></g>}</>;
      return tap ? <Hit key={i} label={show ? sw.items[show] : w.sc.free} on={!!what} onTap={tap} transform={`translate(${x} ${y})`}>{body}</Hit> : <g key={i} transform={`translate(${x} ${y})`}>{body}</g>; })}</svg>;
}
const Tray = ({ list, held, on }: { list: string[]; held?: string; on: (x: string) => void }) => { const sw = useSceneWords(); return <div className="shelfrow">{list.map(x => <button key={x} type="button" className={`thing${held === x ? ' on' : ''}`} aria-pressed={held === x} onClick={() => on(x)}><svg viewBox="0 0 60 60" aria-hidden="true">{items[x].art}</svg><span>{sw.items[x].replace(/^the /, '')}</span></button>)}</div>; };

export const SceneThumb = ({ def }: { def: SceneDef }) => <svg viewBox={`0 0 ${def.w} ${def.h}`} aria-hidden="true">{def.ground}{def.spots.slice(0, 7).map(([a, b], i) => { const it = def.slots ? def.slots[i]?.[1] ?? def.slots[i]?.[0] : i % 3 === 1 && i > 3 ? '' : def.items[i]; return it ? <g key={i} transform={`translate(${a} ${b}) scale(${def.scale})`}>{items[it].art}</g> : null; })}</svg>;

/** Build a place from memory, then hide one untrue thing in it. */
export function Build({ def }: { def: SceneDef }) {
  const w = useWords(), sw = useSceneWords(), t = sw.scenes[def.id], room = def.kind === 'room';
  const [on, setOn] = useState<Put>({}), [held, setHeld] = useState<string>(), [dec, setDec] = useState(3), [step, setStep] = useState<'make'|'lie'>('make'), [lie, setLie] = useState<[number, string]>(), [who, setWho] = useState(get().owner), [note, setNote] = useState(''), [pic, setPic] = useState(''), svg = useRef<SVGSVGElement>(null);
  useEffect(() => { scrollTo(0, 0); }, [step]);
  const d = DECADES[dec], n = Object.keys(on).length, free = def.spots.map((_, i) => i).filter(i => !on[i]);
  const ghost: Put = room ? Object.fromEntries(def.slots!.map((l, i) => [i, l.find(x => alive(x, d))]).filter(([, x]) => x)) as Put : {};
  const drop = (i: number) => { wood(); setNote(''); if (on[i]) { const m = { ...on }; delete m[i]; setOn(m); return; } const x = room ? ghost[i] : held; if (!x) { setNote(w.sc.tapPlace); return; } setOn({ ...on, [i]: x }); setHeld(undefined); };
  const lies: [number, string][] = room ? free.flatMap(i => def.slots![i].map(x => [i, x] as [number, string])) : def.items.filter(x => !Object.values(on).includes(x)).map((x, k) => [free[(k * 5 + n) % Math.max(1, free.length)], x] as [number, string]);
  const save = async (withLie: boolean, picture: string) => {
    if (withLie && !who.trim()) { setNote(w.sc.needName); return; }
    const m: Memory = { id: newId(), made: new Date().toISOString(), title: t.title, text: '', who: who.trim(), when: room ? fill(w.sc.year, { d }) : '', where: '', scene: 'place', place: def.id, decade: room ? d : undefined, placed: Object.entries(on).map(([i, x]) => [+i, x]), lies: withLie && lie ? [lie[1]] : [], picture, played: !withLie };
    if (withLie && lie) m.placed!.push(lie);
    try { await put('memories', m); void askToKeep(); if (m.who) set({ owner: m.who }); chime(); go((withLie ? 'find-' : 'mine-') + m.id); } catch { setNote(w.saveFail); }
  };
  if (step === 'make') return <Page cls="mine" read={`${t.title}. ${t.start} ${t.asks.join(' ')}`}><h1>{t.title}</h1><p>{t.start}</p>
    {room && <div className="years"><button type="button" className="btn" aria-label={w.less} disabled={!dec} onClick={() => { soft(); setDec(dec - 1); }}>−</button><strong role="status">{fill(w.sc.year, { d })}</strong><button type="button" className="btn" aria-label={w.more} disabled={dec === DECADES.length - 1} onClick={() => { soft(); setDec(dec + 1); }}>+</button></div>}
    <Place r={svg} def={def} put={on} ghost={ghost} label={t.title} spot={i => (room && !on[i] && !ghost[i] ? undefined : () => drop(i))} />
    <p className="small" role="status">{note || (n > 1 ? w.sc.back : room ? w.sc.tapHad : w.sc.tapPlace)}</p>
    {!room && <Tray list={def.items.filter(x => !Object.values(on).includes(x))} held={held} on={x => { wood(); setNote(''); setHeld(held === x ? undefined : x); }} />}
    <div className="foot"><button type="button" className="btn main wide" disabled={n < 3} onClick={() => { if (!free.length) { setNote(w.sc.full); return; } setPic(snapshot(svg.current)); setNote(''); setStep('lie'); }}>{n < 3 ? w.sc.trickNeed : w.sc.trick}</button>{n > 0 && <button type="button" className="btn quiet" onClick={() => void save(false, snapshot(svg.current))}>{w.sc.noTrick}</button>}</div></Page>;
  return <Page cls="mine" read={`${w.sc.lieTitle} ${w.sc.lieNote}`} back={'scene-' + def.id}><h1>{w.sc.lieTitle}</h1><p>{w.sc.lieNote}</p>
    {lie && <Place def={def} put={{ ...on, [lie[0]]: lie[1] }} label={t.title} />}
    <Tray list={[...new Set(lies.map(x => x[1]))]} held={lie?.[1]} on={x => { wood(); setLie(lies.find(y => y[1] === x)); }} />
    {lie && <><label className="field"><span>{w.sc.name}</span><input id="owner" value={who} onChange={e => setWho(e.target.value)} /></label>{note && <p role="alert" className="alert">{note}</p>}<button type="button" className="btn main wide" onClick={() => void save(true, pic)}>{w.sc.cover}</button></>}
    <button type="button" className="btn quiet" onClick={() => { setLie(undefined); setStep('make'); }}>{w.back}</button></Page>;
}

/** Someone who was not there holds the phone, and looks for the lie. Every true thing they tap is a story waiting. */
export function Find({ id }: { id: string }) {
  const { m, setM } = useMemory(id); if (m === undefined) return <div className="page mine" />; if (!m) { goBack(); return null; }
  return m.scene === 'letter' ? <Open m={m} setM={setM} /> : <Hunt m={m} setM={setM} />;
}
type P = { m: Memory; setM: (m: Memory) => void };
function Hunt({ m, setM }: P) {
  const w = useWords(), sw = useSceneWords(), def = scene(m.place)!, title = fill(w.sc.of, { who: m.who, title: sw.scenes[def.id].title }), [step, setStep] = useState<'pass'|'look'|'tell'>('pass'), [real, setReal] = useState<number[]>([]), [last, setLast] = useState(-1);
  const on = useMemo(() => Object.fromEntries(m.placed ?? []) as Put, [m.placed]), lie = m.lies?.[0] ?? '', at = +(Object.entries(on).find(([, x]) => x === lie)?.[0] ?? -1);
  useEffect(() => { scrollTo(0, 0); }, [step === 'pass']); // eslint-disable-line
  if (step === 'pass') return <Page cls="mine centre" read={`${fill(w.sc.hid, { who: m.who })} ${w.sc.passOn}`}><h1>{fill(w.sc.hid, { who: m.who })}</h1><Stage label={w.lift}><Tap label={w.lift} onTap={() => { chime(); setStep('look'); }}><Cloth id="chart" c="#1F5F8A" f="#164766" /></Tap></Stage><p>{w.sc.passOn}</p><button type="button" className="btn main wide" onClick={() => { chime(); setStep('look'); }}>{w.lift}</button></Page>;
  const tap = (i: number) => { if (step === 'tell') return; if (i === at) { tada(); setStep('tell'); const x = { ...m, played: true }; setM(x); void put('memories', x).catch(() => undefined); return; } soft(); setLast(i); setReal(r => (r.includes(i) ? r : [...r, i])); };
  const told = step === 'tell', said = told ? fill(w.sc.got, { thing: sw.items[lie] }) : last >= 0 ? fill(w.sc.real, { who: m.who, thing: sw.items[on[last]] }) : '';
  return <Page cls="mine" read={`${title}. ${said || w.sc.find}`}><p className="small">{title}{m.when && ` · ${m.when}`}</p><h1>{told ? said : w.sc.find}</h1>
    <Place def={def} put={on} label={title} mark={real} gone={told ? at : undefined} spot={told ? undefined : i => (on[i] ? () => tap(i) : undefined)} />
    {!told && said && <p className="aha" role="status" key={last}>{said}</p>}
    {told && <><p><strong>{!real.length ? w.sc.once : real.length === 1 ? fill(w.sc.time, { who: m.who }) : fill(w.sc.times, { who: m.who, n: real.length })}</strong></p><Story m={m} qs={sw.scenes[def.id].asks} onSaved={x => { setM(x); go('mine-' + x.id); }} /></>}</Page>;
}

/* ---------- a letter ---------- */
const Env = ({ children }: { children?: ReactNode }) => <g><path d="M30 70H330V250H30Z" fill="#F7F0DC" stroke="#2B2620" strokeWidth="3" /><path d="M30 250L150 150M330 250L210 150" stroke="#2B2620" strokeWidth="2" /><path d="M30 70L180 182L330 70" fill="#EFE4C6" stroke="#2B2620" strokeWidth="3" strokeLinejoin="round" /><g className="wax"><path d="M180 146q18-6 27 9 14 9 8 25 2 18-15 22-11 13-26 5-18 3-24-14-13-12-4-27 5-20 34-20z" fill="#A3301F" /><circle cx="181" cy="176" r="19" fill="none" stroke="#7A2016" strokeWidth="3" /><path d="M181 186q-13-9-11-15 5-7 11 0 6-7 11 0 2 6-11 15z" fill="#7A2016" /></g>{children}</g>;
export function Letter() {
  const w = useWords(), sw = useSceneWords(), t = sw.scenes.letter, [to, setTo] = useState(''), [who, setWho] = useState(get().owner), [text, setText] = useState(''), [audio, setAudio] = useState<Blob>(), [note, setNote] = useState('');
  const save = async () => {
    if (!text.trim() && !audio) { setNote(w.sc.needText); return; } if (!who.trim()) { setNote(w.sc.needName); return; }
    const m: Memory = { id: newId(), made: new Date().toISOString(), title: fill(w.sc.letterFor, { to: to.trim() || '…' }), text, who: who.trim(), when: '', where: '', to: to.trim(), scene: 'letter', audio, audioType: audio?.type, played: false };
    try { await put('memories', m); void askToKeep(); set({ owner: m.who }); chime(); go('find-' + m.id); } catch { setNote(w.saveFail); }
  };
  return <Page cls="mine" read={`${t.title}. ${t.start}`}><h1>{t.title}</h1><p>{t.start}</p>
    <label className="field"><span>{w.sc.to}</span><input id="to" value={to} onChange={e => setTo(e.target.value)} /></label><Rec audio={audio} on={setAudio} note={false} />
    <label className="field"><span>{w.sc.words}</span><textarea id="letter" rows={6} value={text} onChange={e => setText(e.target.value)} /></label>
    <details><summary>{w.sc.opener}</summary><div className="list">{sw.openers.map(o => <button key={o} type="button" className="btn row" onClick={() => { wood(); setText(x => (x ? x + '\n' : '') + o.replace(/…+/, ' ').trimEnd() + (o.endsWith('……') ? '，' : ' ')); }}>{o}</button>)}</div></details>
    <label className="field"><span>{w.sc.from}</span><input id="owner" value={who} onChange={e => setWho(e.target.value)} /></label>{note && <p role="alert" className="alert">{note}</p>}<button type="button" className="btn main wide" onClick={() => void save()}>{w.sc.seal}</button></Page>;
}
function Open({ m, setM }: P) {
  const w = useWords(), [go1, setGo] = useState(false);
  const open = () => { chime(); setGo(true); setTimeout(() => { const x = { ...m, played: true }; setM(x); void put('memories', x).catch(() => undefined).then(() => go('mine-' + m.id)); }, 900); };
  return <Page cls="mine centre" read={`${m.title}. ${fill(w.sc.letterFrom, { who: m.who })}. ${w.sc.open}`}><h1>{m.title}</h1><p>{fill(w.sc.letterFrom, { who: m.who })}</p><Stage label={w.sc.open} cls={go1 ? 'opening' : ''}><Tap label={w.sc.open} onTap={open}><Env /></Tap></Stage><button type="button" className="btn main wide" onClick={open}>{w.sc.open}</button></Page>;
}
export const Envelope = () => <svg viewBox="0 0 360 300" aria-hidden="true"><Env /></svg>;
void Icon;
