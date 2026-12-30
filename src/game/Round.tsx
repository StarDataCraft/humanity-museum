import { useEffect, useState } from 'react';
import { chime, roll, soft, tada, wood } from '../core/audio';
import { go, goBack } from '../core/router';
import { set, useSave } from '../core/store';
import type { ObjId } from '../words/en';
import { Chart, Cloth, Dodeca, Goggles, Incense, Khipu, KhipuNear, Maze, OnEnd, Thing, World } from './Art';
import type { Thing as T } from './objects';
import { nextUp } from './order';
import { tries } from './Tries';
import { Heart, NextToday } from './Museum';
import { Talk } from './Rec';
import { Icon, Page, Stage, Tap, fill, tint, useWords } from './ui';

type Step = 'cloth'|'glance'|'hands'|'wait'|'tell';
type Act = 'turn'|'near'|'try';
const Back = ({ id, k }: { id: ObjId; k: number }) => id === 'goggles' ? <OnEnd back /> : id === 'chart' ? <g className="spin" style={{ transform: `rotate(${k * 90}deg)`, transformOrigin: '180px 152px' }}><Chart /></g> : id === 'incense' ? <Incense open /> : id === 'khipu' ? <Khipu spread /> : <Dodeca a={.5 + k * .75} b={.35 + k * .3} />;
const Near = ({ id }: { id: ObjId }) => id === 'goggles' ? <g transform="rotate(-78 180 150) translate(-250 -210) scale(2.5)"><Goggles /></g> : id === 'chart' ? <g transform="translate(-260 -480) scale(3.2)"><Chart /></g> : id === 'incense' ? <g transform="translate(-20 -20) scale(1.5)"><Maze near /></g> : id === 'khipu' ? <KhipuNear /> : <Dodeca a={.2} b={.55} s={150} cy={150} />;

export function Round({ t }: { t: T }) {
  const w = useWords(), o = w.objects[t.id], save = useSave();
  const [step, setStep] = useState<Step>('cloth'), [who, setWho] = useState(0), [trail, setTrail] = useState<number[][]>([[]]), [act, setAct] = useState<Act | null>(null), [k, setK] = useState(0), [seen, setSeen] = useState<Act[]>([]), [tried, setTried] = useState(false);
  const all = trail.every(g => g.length), Try = tries[t.id];
  useEffect(() => { scrollTo(0, 0); }, [step]);
  useEffect(() => { if (step !== 'wait') return; roll(); const id = setTimeout(() => { tada(); set({ found: { ...save.found, [t.id]: Date.now() } }); setStep('tell'); }, 1500); return () => clearTimeout(id); }, [step]); // eslint-disable-line
  const guess = (i: number) => { wood(); setTrail(tr => tr.map((g, j) => (j === who && last(g) !== i ? [...g, i] : g))); };
  const use = (a: Act) => { soft(); setAct(a); setK(x => (a === 'turn' ? x + 1 : x)); setSeen(s => [...new Set([...s, a])]); };
  const S = tint(t), next = nextUp(t.id, save.found);

  if (step === 'cloth') return <Page style={S} read={`${w.under} ${w.underNote}`} cls="centre"><h1>{w.under}</h1><Stage label={w.lift}><Tap label={w.lift} onTap={() => { chime(); setStep('glance'); }}><Cloth id={t.id} c={t.cloth} f={t.fold} /></Tap></Stage><p>{w.underNote}</p><button type="button" className="btn main wide" onClick={() => { chime(); setStep('glance'); }}>{w.lift}</button></Page>;

  if (step === 'glance') return <Page style={S} read={`${o.look} ${w.glance} ${t.order.map(i => o.guesses[i]).join('. ')}`}>
    <Stage label={o.look} cls="rise">{t.id === 'goggles' ? <OnEnd /> : <Thing id={t.id} />}</Stage><p className="small">{o.look}</p><h2>{w.glance}</h2>
    {trail.length > 1 && <Who trail={trail} who={who} setWho={setWho} names={i => fill(w.guesser, { n: i + 1 })} label={w.whose} />}
    <div className="list">{t.order.map(i => <button key={i} type="button" className={`btn guess${last(trail[who]) === i ? ' on' : ''}`} aria-pressed={last(trail[who]) === i} onClick={() => guess(i)}><span>{o.guesses[i]}</span><span className="tokens">{trail.map((g, j) => last(g) === i && <i key={j} className={'tk k' + j}>{j + 1}</i>)}</span></button>)}</div>
    {trail.length < 4 && <button type="button" className="btn quiet" onClick={() => { setTrail([...trail, []]); setWho(trail.length); }}>+ {w.addGuesser}</button>}
    <button type="button" className="btn main wide" disabled={!all} onClick={() => setStep('hands')}>{w.picked}</button></Page>;

  if (step === 'hands') return <Page style={S} read={act ? o[act].join('. ') : w.hands}>
    {act === 'try' ? <><h2>{o.try[1]}</h2><Try label={o.alt} onDone={() => setTried(true)} />{tried && <p className="aha" role="status">{o.tryDone}</p>}</>
      : <><h2>{act ? o[act][0] : w.hands}</h2><Stage label={act ? o[act][1] : o.look}>{act === 'near' ? <><clipPath id="near"><rect width="360" height="300" rx="10" /></clipPath><g clipPath="url(#near)"><Near id={t.id} /></g></> : act === 'turn' ? <Back id={t.id} k={k} /> : t.id === 'goggles' ? <OnEnd /> : <Thing id={t.id} />}</Stage>{act && <p role="status">{o[act][1]}</p>}</>}
    <div className="three acts">{(['turn', 'near', 'try'] as Act[]).map(a => <button key={a} type="button" className={`btn${act === a ? ' on' : ''}${a === 'try' && !tried && seen.length > 1 && act !== 'try' ? ' call' : ''}`} aria-pressed={act === a} onClick={() => use(a)}>{o[a][0]}{(a === 'try' ? tried : seen.includes(a)) ? ' ✓' : ''}</button>)}</div>
    <div className="foot"><button type="button" className="btn main wide" disabled={!tried} onClick={() => setStep('wait')}>{tried ? w.ready : w.tryFirst}</button><div className="two"><button type="button" className="btn quiet" onClick={() => setStep('glance')}>{w.changed}</button><button type="button" className="btn quiet" onClick={() => setStep('wait')}>{w.just}</button></div></div></Page>;

  if (step === 'wait') return <div className="page wait" style={S} role="status"><p>{w.wait}</p></div>;

  return <Page style={S} read={`${o.line} ${o.name}. ${o.where}. ${o.more} ${w.trueStory}. ${o.know} ${o.home}`} cls="tell">
    <Stage label={o.line} cls="world"><World id={t.id} /></Stage><h1 className="line">{o.line}</h1><p className="small">{o.name} · {o.where}</p>
    <ul className="trail">{trail.map((g, j) => g.length > 0 && <li key={j}>{trail.length > 1 && <i className={'tk k' + j}>{j + 1}</i>}<span>{w.youSaid}{save.lang === 'zh' ? '：' : ': '}{g.length > 1 ? fill(w.firstThen, { a: o.guesses[g[0]], b: o.guesses[last(g)!] }) : fill(w.only, { a: o.guesses[g[0]] })}{t.truth !== null && last(g) === t.truth && <strong> {w.hit}</strong>}{t.truth === null && <strong> {w.noOne}</strong>}</span></li>)}</ul>
    <p>{o.more}</p>
    {t.truth === null && <label className="field"><span>{w.theoryAsk}</span><textarea id="theory" rows={2} value={save.theory} onChange={e => set({ theory: e.target.value })} /><small>{w.theoryNote}</small></label>}
    <details><summary>{w.trueStory}</summary><p>{o.know}</p><p className="small">{w.drawn}</p><ul className="src">{t.sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a></li>)}</ul></details>
    <section className="bridge"><p>{w.turn}</p><h2>{o.home}</h2><Talk id={t.id} title={o.name} ask={o.home} /><button type="button" className="btn wide" onClick={() => go('mine')}><Icon n="camera" />{w.mineTitle}</button></section>
    <Heart id={t.id} /><NextToday id={t.id} />
    <button type="button" className="btn main wide" onClick={() => (next ? go(next) : goBack())}>{next ? w.next : w.cabinet}</button>{next && <button type="button" className="btn quiet" onClick={() => goBack()}>{w.cabinet}</button>}</Page>;
}
export const last = (g: number[]): number | undefined => g[g.length - 1];
export function Who({ trail, who, setWho, names, label }: { trail: number[][]; who: number; setWho: (n: number) => void; names: (i: number) => string; label: string }) {
  return <div className="who" role="group" aria-label={label}>{trail.map((_, i) => <button key={i} type="button" className={`btn${who === i ? ' on' : ''}`} aria-pressed={who === i} onClick={() => setWho(i)}><i className={'tk k' + i}>{i + 1}</i>{names(i)}</button>)}</div>;
}
