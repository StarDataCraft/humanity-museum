import { useMemo, useState } from 'react';
import type { PlayProps } from '../core/types';
import { Choice, Go, Hit, useHintStage, usePhase } from './kit';
import { rng, shuffle } from './logic';
import { drum, pluck, wood } from '../core/audio';

const Spider = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><g stroke="#1D1D1D" strokeWidth="3.6" fill="none" strokeLinecap="round"><path d="M-8 -4L-24 -16L-32 0M-9 0L-26 -4L-32 14M-8 5L-22 10L-24 24M8 -4L24 -16L32 0M9 0L26 -4L32 14M8 5L22 10L24 24" /></g><ellipse rx="14" ry="12" fill="#1D1D1D" /><circle cy="-14" r="8" fill="#1D1D1D" /><circle cx="-3" cy="-15" r="2" fill="#F0E2C0" /><circle cx="3" cy="-15" r="2" fill="#F0E2C0" /></g>;
const Pot = ({ x, y, s = 1, broken }: { x: number; y: number; s?: number; broken?: boolean }) => <g transform={`translate(${x} ${y}) scale(${s})`}>{broken ? <g fill="#A8482A" stroke="#1D1D1D" strokeWidth="2"><path d="M-26 0Q-24 -20 -8 -16L-4 -4L-12 2ZM6 0L12 -18Q28 -14 24 2ZM-4 6L6 -2L10 8Z" /></g> : <><path d="M-20 -10Q-28 18 0 20T20 -10L12 -20H-12Z" fill="#A8482A" stroke="#1D1D1D" strokeWidth="2.4" /><path d="M-22 0L-14 -7L-6 0L2 -7L10 0L18 -7L23 0" fill="none" stroke="#F0E2C0" strokeWidth="2.6" /></>}</g>;
const Tree = () => <g><path d="M92 150Q100 80 90 0H126Q114 80 128 150Z" fill="#5E4526" /><path d="M96 40Q60 36 50 12M118 50Q150 44 158 20" stroke="#5E4526" strokeWidth="9" fill="none" /><g fill="#3F6B45"><circle cx="46" cy="10" r="22" /><circle cx="160" cy="16" r="22" /><circle cx="108" cy="0" r="30" /></g></g>;
/** Paper-cut scenes, original to this game. */
export const Scene = ({ k }: { k: string }) => <g><rect width="200" height="150" fill="#F0E2C0" />{({
  gather: <><Pot x={100} y={96} s={1.9} /><Spider x={42} y={60} s={.9} /><g fill="#D9942E" stroke="#1D1D1D" strokeWidth="1.4">{[[86, 30], [108, 18], [128, 36], [100, 44], [150, 22]].map(([x, y]) => <path key={x} d={`M${x} ${y - 9}L${x + 3} ${y - 3}L${x + 9} ${y}L${x + 3} ${y + 3}L${x} ${y + 9}L${x - 3} ${y + 3}L${x - 9} ${y}L${x - 3} ${y - 3}Z`} />)}</g></>,
  hide: <><Tree /><Spider x={36} y={120} /><Pot x={74} y={122} s={.8} /></>,
  belly: <><Tree /><Pot x={104} y={92} s={.9} /><Spider x={104} y={118} s={.9} /><path d="M78 72Q70 90 80 110M132 72Q140 90 130 110" stroke="#C2442D" strokeWidth="4" fill="none" /></>,
  child: <><Tree /><Pot x={104} y={52} s={.6} /><Spider x={104} y={74} s={.7} /><Spider x={34} y={124} s={.62} /><path d="M48 104Q60 84 80 86" stroke="#1D1D1D" strokeWidth="3" strokeDasharray="5 6" fill="none" /></>,
  back: <><Tree /><Spider x={104} y={36} s={.85} /><Pot x={104} y={66} s={.8} /></>,
  fall: <><Tree /><Spider x={104} y={24} s={.7} /><Pot x={154} y={96} s={.9} /><path d="M128 34Q152 50 154 70" stroke="#C2442D" strokeWidth="4" strokeDasharray="3 7" fill="none" /></>,
  rain: <><g stroke="#33608C" strokeWidth="3">{[...Array(14).keys()].map(i => <path key={i} d={`M${10 + i * 14} ${6 + (i * 23) % 40}l-6 16`} />)}</g><path d="M0 118Q60 100 110 116T200 108V150H0Z" fill="#5A93A8" /><Pot x={60} y={108} s={.9} broken /><g fill="#D9942E" stroke="#1D1D1D" strokeWidth="1.4">{[90, 120, 150, 180].map((x, i) => <circle key={x} cx={x} cy={118 + (i % 2) * 14} r="6" />)}</g></>,
} as Record<string, JSX.Element>)[k]}</g>;
const ORDER = [['gather', 'belly', 'child', 'fall', 'rain'], ['gather', 'hide', 'belly', 'child', 'fall', 'rain'], ['gather', 'hide', 'belly', 'child', 'back', 'fall', 'rain']];
const STARS: [number, number][] = [[86, 30], [108, 18], [128, 36], [100, 44], [150, 22]];
const star = (x: number, y: number) => `M${x} ${y - 9}L${x + 3} ${y - 3}L${x + 9} ${y}L${x + 3} ${y + 3}L${x} ${y + 9}L${x - 3} ${y + 3}L${x - 9} ${y}L${x - 3} ${y - 3}Z`;
/** The pages that move: put wisdom in the pot, try to climb, call up to him, climb again, let go. */
function Living({ k, n }: { k: string; n: number }) {
  if (k === 'gather') return <g><rect width="200" height="150" fill="#F0E2C0" /><Pot x={100} y={96} s={1.9} /><Spider x={42} y={60} s={.9} /></g>;
  if (k === 'belly') return <g><rect width="200" height="150" fill="#F0E2C0" /><Tree /><g key={n} className={n ? 'slipback' : ''}><Pot x={104} y={102} s={.9} /><Spider x={104} y={126} s={.9} /></g></g>;
  if (k === 'back') return <g><rect width="200" height="150" fill="#F0E2C0" /><Tree /><g className={n ? 'climb' : ''}><Spider x={104} y={104} s={.85} /><Pot x={104} y={132} s={.8} /></g></g>;
  if (k === 'fall') return n ? <Scene k="fall" /> : <g><rect width="200" height="150" fill="#F0E2C0" /><Tree /><Spider x={104} y={24} s={.7} /><Pot x={132} y={34} s={.8} /></g>;
  return <Scene k={k} />;
}
export default function Ananse({ tier, seed, hint, solved, L, miss, good, done, say, phase: tell }: PlayProps) {
  const order = ORDER[tier]; const mixed = useMemo(() => shuffle(order, rng(seed + 2)), [seed, tier]);
  const [page, setPage] = useState(0), [n, setN] = useState(0), [stars, setStars] = useState<number[]>([]), [line, setLine] = useState<string[]>([]), [phase, setPhase] = useState<0|1|2>(0), [end, setEnd] = useState('');
  const next = order[line.length], turn = (p: number) => { setPage(p); setN(0); setStars([]); };
  const put = (s: string) => { if (s !== next) { miss(L('before', { a: L('c_' + s) })); return; } wood(); const l = [...line, s]; setLine(l); if (l.length === order.length) { setPhase(2); say(L('choose')); } else good(); };
  const choose = (e: string) => { pluck(392); setEnd(e); done(L('e_' + e)); };
  usePhase(tell, phase);
  useHintStage(hint, 4, () => { if (phase < 1) { turn(order.length - 1); setN(9); } else if (phase < 2) setLine(order.slice(0, -2)); });
  useHintStage(hint, 5, () => { setPhase(2); setLine(order); if (!solved) choose('river'); });
  if (phase === 0) { const s = order[page], need = ({ gather: 5, belly: 3, child: 1, back: 1, fall: 1 } as Record<string, number>)[s] ?? 0, ready = s === 'gather' ? stars.length >= 5 : n >= need, glow = hint >= 3;
    const climb = () => { const k = n + 1; setN(k); if (s === 'back') { [330, 392, 494, 587].forEach((f, i) => setTimeout(() => pluck(f), i * 180)); say(L('up_ok')); } else { wood(); drum(.45); say(L('slip' + Math.min(3, k))); } };
    const last = page + 1 === order.length;
    return <><svg className="stage" viewBox="0 0 200 150" role="group" aria-label={L('c_' + s)}><Living k={s} n={n} />
        {s === 'gather' && STARS.map(([x, y], i) => !stars.includes(i) && <Hit key={i} label={L('star')} glow={glow} onTap={() => { pluck(392 + stars.length * 70); setStars([...stars, i]); if (stars.length === 4) say(L('potfull')); }}><circle cx={x} cy={y} r="15" fill="#fff" fillOpacity=".01" /><path d={star(x, y)} fill="#D9942E" stroke="#1D1D1D" strokeWidth="1.4" /></Hit>)}
        {s === 'fall' && !n && <Hit label={L('letgo')} glow={glow} onTap={() => { setN(1); drum(.3); drum(.5); }}><rect x="108" y="10" width="48" height="50" fill="#fff" fillOpacity=".01" /></Hit>}</svg>
      <p className="tale">{L(s === 'child' && !ready ? 't_below' : 't_' + s)}</p>
      {s === 'gather' && !ready && <p className="ask">{L('do_gather')}</p>}{s === 'fall' && !ready && <p className="ask">{L('do_fall')}</p>}
      {(s === 'belly' || s === 'back') && !ready && <Go onTap={climb} glow={glow}>{L('climb')}</Go>}
      {s === 'child' && !ready && <><p className="ask">{L('do_child')}</p><div className="list">{['more', 'behind', 'lunch'].map(a => <button key={a} type="button" className={`act${glow && a === 'behind' ? ' glow' : ''}`} onClick={() => { if (a === 'behind') { setN(1); good(L('a_behind')); } else say(L('a_' + a)); }}>{L('say_' + a)}</button>)}</div></>}
      <div className="acts"><button type="button" className="act" disabled={!page} onClick={() => turn(page - 1)}>{L('prev')}</button>{!last ? <button type="button" className={`act strong${ready ? ' glow' : ''}`} onClick={() => turn(page + 1)}>{L('next')}</button> : <button type="button" className="act strong glow" onClick={() => { setPhase(tier === 2 ? 1 : 2); say(L(tier === 2 ? 'order' : 'choose')); }}>{L(tier === 2 ? 'retell' : 'ending')}</button>}</div></>; }
  if (phase === 1) return <><ol className="filmstrip">{order.map((_, i) => <li key={i} className={line[i] ? 'full' : ''}>{line[i] ? <svg viewBox="0 0 200 150" role="img" aria-label={L('c_' + line[i])}><Scene k={line[i]} /></svg> : <span>{i + 1}</span>}</li>)}</ol>
    <div className="scenes">{mixed.filter(s => !line.includes(s)).map(s => <Choice key={s} glow={hint >= 3 && s === next} onTap={() => put(s)}><svg viewBox="0 0 200 150" aria-hidden="true"><Scene k={s} /></svg><span>{L('c_' + s)}</span></Choice>)}</div>
    <button type="button" className="act quiet" onClick={() => { setPhase(0); turn(0); }}>{L('hearAgain')}</button></>;
  return <><svg className="stage" viewBox="0 0 200 150" role="img" aria-label={L('c_rain')}><Scene k="rain" /></svg>
    {!solved ? <div className="list">{['river', 'share', 'laugh'].map(e => <button key={e} type="button" className="act line" onClick={() => choose(e)}>{L('o_' + e)}</button>)}</div> : <blockquote>{L('e_' + (end || 'river'))}</blockquote>}</>;
}
