import { useCallback, useEffect, useRef, useState } from 'react';
import { suggestTier } from '../core/adaptive';
import { chime, roll, soft, tada, wood } from '../core/audio';
import { all, put, type Creation, type Memory } from '../core/db';
import { STAGES, hintStart, hintStep } from '../core/hints';
import { go } from '../core/router';
import { speak, stop } from '../core/speech';
import { get, set, useSave } from '../core/store';
import type { Tier } from '../core/types';
import { engines } from '../levels';
import { ExpArt } from '../levels/ExpArt';
import { fold, mixed, type Level as Lv } from '../levels/meta';
import { sourcesFor, wordsFor } from '../words/levels';
import { Cloth } from './Art';
import { nextUp } from './order';
import { Icon, Page, Speech, fill, tint, useWords } from './ui';

export const Pic = ({ id, svg }: { id: string; svg?: string }) => svg ? <img className="art" alt="" src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`} /> : <ExpArt id={id} />;
export function useMade() { const [m, setM] = useState<Record<string, Creation>>({}); const load = () => { void all<Creation>('creations').then(l => setM(Object.fromEntries(l.map(c => [c.id, c])))).catch(() => undefined); }; useEffect(load, []); return { made: m, load }; }

/** Guess, then find out by doing it, then hear the story. */
export function Level({ l }: { l: Lv }) {
  const w = useWords(), s = useSave(), x = wordsFor(s.lang, l.id), suggested = suggestTier(s.tier, s.help[l.skill]);
  const [step, setStep] = useState<'ask'|'play'|'wait'|'tell'>(s.found[l.id] ? 'tell' : 'ask'), [pick, setPick] = useState<number | null>(null), [tier, setTier] = useState<Tier>(suggested), [seed, setSeed] = useState(() => 1 + Math.floor(Math.random() * 9000));
  useEffect(() => { scrollTo(0, 0); return stop; }, [step, seed]);
  useEffect(() => { chime(); }, []); // the cloth comes off
  useEffect(() => { if (step !== 'wait') return; if (!l.open) roll(); const id = setTimeout(() => { if (!l.open) tada(); set({ found: { ...get().found, [l.id]: Date.now() } }); setStep('tell'); }, l.open ? 0 : 1100); return () => clearTimeout(id); }, [step]); // eslint-disable-line
  const start = () => { setSeed(n => n + 1); setStep('play'); }, S = tint(l.theme), order = mixed(l.id);
  if (step === 'play') return <Run key={seed} l={l} tier={tier} seed={seed} onDone={() => setStep('wait')} onAgain={start} onLeave={() => setStep('ask')} />;
  if (step === 'wait') return l.open ? null : <div className="page wait" style={S} role="status"><p>{w.lv.done}</p></div>;
  if (step === 'tell') return <Tell l={l} pick={pick} onAgain={() => { setPick(null); setStep('ask'); }} />;
  return <Page style={S} read={`${x.setting}. ${x.q} ${order.map(i => x.opts[i]).join('. ')}. ${w.lv.first}`} cls="askpage">
    <div className="reveal"><Pic id={l.id} /><svg className="lifted" viewBox="0 0 360 300" preserveAspectRatio="none" aria-hidden="true"><Cloth id={'up' + l.id} c={l.theme.accent} f={fold(l.theme.accent)} /></svg></div>
    <p className="small">{x.setting}</p><h1 className="q">{x.q}</h1>
    <div className="list">{order.map(i => <button key={i} type="button" className={`btn guess${pick === i ? ' on' : ''}`} aria-pressed={pick === i} onClick={() => { wood(); setPick(i); }}>{x.opts[i]}</button>)}</div>
    <p className="small first">{w.lv.first}</p>
    <div className="foot"><button type="button" className="btn main wide" disabled={pick === null} onClick={start}>{w.lv.go}</button>
      <div className="tiers" role="group" aria-label={w.lv.how}><span>{w.lv.how}</span><div className="three">{([0, 1, 2] as Tier[]).map(i => <button key={i} type="button" className={`btn${tier === i ? ' on' : ''}`} aria-pressed={tier === i} onClick={() => { setTier(i); set({ tier: i, help: { ...s.help, [l.skill]: [] } }); }}>{w.lv.tiers[i]}</button>)}</div></div>
      <button type="button" className="btn quiet" onClick={() => setStep('wait')}>{w.lv.see}</button></div></Page>;
}

type Msg = { text: string; kind: 'say'|'miss'|'good'|'help'|'done' };
function Run({ l, tier, seed, onDone, onAgain, onLeave }: { l: Lv; tier: Tier; seed: number; onDone: () => void; onAgain: () => void; onLeave: () => void }) {
  const w = useWords(), s = useSave(), x = wordsFor(s.lang, l.id), Engine = engines[l.id];
  const [h, setH] = useState(hintStart), [msg, setMsg] = useState<Msg>({ text: '', kind: 'say' }), [solved, setSolved] = useState(false), [n, setN] = useState(0), [part, setPart] = useState(0), where = useRef('0:0'), used = useRef(0);
  const L = useCallback((k: string, v: Record<string, string|number> = {}) => { const t = x.labels[k]; if (t === undefined) { console.error('missing label', l.id, k); return '??' + k; } return fill(t, v); }, [l.id, s.lang]); // eslint-disable-line
  const phase = (p: number, r = 0) => { const k = p + ':' + r; if (k === where.current) return; where.current = k; setPart(p); setH(o => ({ ...o, stage: 0, misses: 0, offered: false })); };
  const show = (text: string, kind: Msg['kind']) => { setMsg({ text, kind }); setN(i => i + 1); };
  const done = (text?: string) => { if (solved) return; setSolved(true); tada(); show(text ?? x.line, 'done'); set({ help: { ...get().help, [l.skill]: [...(get().help[l.skill] ?? []), Math.max(used.current, h.stage)].slice(-4) } }); };
  const help = () => { const y = hintStep(h, 'ask'); setH(y); used.current = Math.max(used.current, y.stage); soft(); if (!solved) show(x.labels[`h${part}_${y.stage}`] ?? x.hints[y.stage - 1], 'help'); };
  const goal = x.labels['goal' + part] ?? x.objective;
  const read = () => speak([goal, ...[...document.querySelectorAll('.play main .ask, .play main .claim, .play main .tale, .play main blockquote, .play main .case p, .play main .readout, .play main .beside p')].map(e => e.textContent ?? ''), msg.text].filter(Boolean).join(' '));
  return <div className="play" style={tint(l.theme)} data-solved={solved ? '1' : '0'}><Speech />
    <header><button type="button" className="chip" onClick={onLeave}><Icon n="back" />{w.back}</button><button type="button" className="chip" onClick={read}><Icon n="listen" />{w.listen}</button></header>
    <main><h1 className="goal">{goal}</h1>
      <Engine phase={phase} tier={tier} seed={seed} hint={h.stage} solved={solved} L={L} say={t => show(t, 'say')}
        miss={t => { show(t ?? w.lv.look, 'miss'); setH(o => hintStep(o, 'miss')); }}
        good={t => { show(t ?? w.lv.nice[n % w.lv.nice.length], 'good'); setH(o => hintStep(o, 'good')); }} done={done}
        keep={(svg, title) => { if (svg) void put('creations', { id: l.id, title, svg, made: new Date().toISOString() }).catch(() => undefined); }} /></main>
    <footer className="dock">
      <div className={`msg ${msg.kind}${msg.text ? '' : ' none'}`} role="status" aria-live="polite" key={n}>{msg.kind === 'help' && <small>{fill(w.lv.stage, { n: h.stage })}</small>}{msg.text && <p>{msg.text}</p>}</div>
      {solved ? <div className="dockrow"><button type="button" className="go" onClick={onDone}>{l.open ? w.lv.story : w.lv.done}</button></div>
        : h.offered ? <div className="dockrow"><span>{w.lv.offer}</span><button type="button" className="act strong" onClick={help}>{w.lv.yes}</button><button type="button" className="act" onClick={() => setH(o => hintStep(o, 'later'))}>{w.lv.later}</button></div>
        : <div className="dockrow"><button type="button" className="act help" onClick={help} disabled={h.stage >= STAGES}><Icon n="help" />{h.stage ? w.lv.more : w.lv.help}</button><button type="button" className="act" onClick={onAgain} aria-label={w.lv.restart}><Icon n="again" /></button></div>}
    </footer></div>;
}

function Tell({ l, pick, onAgain }: { l: Lv; pick: number | null; onAgain: () => void }) {
  const w = useWords(), s = useSave(), x = wordsFor(s.lang, l.id), { made } = useMade(), next = nextUp(l.id, s.found), colon = s.lang === 'zh' ? '：' : ': ', quote = (i: number) => (s.lang === 'zh' ? `“${x.opts[i]}”。` : `“${x.opts[i]}”.`);
  const [text, setText] = useState(''), [kept, setKept] = useState(false), [writing, setWriting] = useState(false), id = 'answer-' + l.id;
  useEffect(() => { void all<Memory>('memories').then(m => { const a = m.find(y => y.id === id); if (a) { setText(a.text); setWriting(true); setKept(true); } }).catch(() => undefined); }, [id]);
  const keep = () => { void put('memories', { id, made: new Date().toISOString(), title: x.title, prompt: x.reflection, text: text.trim(), who: s.owner, when: '', where: '', scene: 'answer' }).then(() => setKept(true)).catch(() => undefined); };
  return <Page style={tint(l.theme)} read={`${x.line} ${x.title}. ${x.setting}. ${x.context} ${x.explanation} ${x.reflection}`} cls="tell">
    <div className="reveal open"><Pic id={l.id} svg={made[l.id]?.svg} /></div>{made[l.id] && <p className="small">{w.lv.yours}</p>}
    <h1 className="line">{x.line}</h1><p className="small">{x.title} · {x.setting}</p>
    {(pick !== null || !l.open) && <p className="trail">{pick !== null && <>{w.youSaid}{colon}{quote(pick)} </>}<strong>{l.open ? w.lv.open : pick === 0 ? w.hit : <>{w.lv.was}{colon}{quote(0)}</>}</strong></p>}
    <p>{x.context}</p><p>{x.explanation}</p>
    <details><summary>{w.lv.notes}</summary><dl className="kinds">{x.notes.map(([k, t]) => <div key={t}><dt>{w.lv.kinds[k]}</dt><dd>{t}</dd></div>)}</dl><ul className="src">{sourcesFor(l.id).map(y => <li key={y.name}>{y.url ? <a href={y.url} target="_blank" rel="noopener noreferrer">{y.name}</a> : <span>{y.name}</span>}{!y.checked && <small> ({w.lv.further})</small>}</li>)}</ul></details>
    <section className="bridge"><p>{w.turn}</p><h2>{x.reflection}</h2>
      {writing ? <><textarea rows={3} aria-label={x.reflection} value={text} onChange={e => { setText(e.target.value); setKept(false); }} /><button type="button" className="btn" disabled={!text.trim() || kept} onClick={keep}>{kept ? w.lv.kept : w.keep}</button><p className="small">{w.lv.writeNote}</p></> : <button type="button" className="btn wide" onClick={() => setWriting(true)}>{w.lv.write}</button>}
      <button type="button" className="btn wide" onClick={() => go('mine')}><Icon n="camera" />{w.lv.other}</button></section>
    <button type="button" className="btn main wide" onClick={() => go(next)}>{next ? w.next : w.cabinet}</button><div className="two"><button type="button" className="btn quiet" onClick={onAgain}>{w.lv.again}</button><button type="button" className="btn quiet" onClick={() => go('')}>{w.cabinet}</button></div></Page>;
}
