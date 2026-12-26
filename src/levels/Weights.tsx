import { useState } from 'react';
import type { PlayProps } from '../core/types';
import { Choice, Stage, useHintStage, usePhase } from '../ui/kit';
import { goodsFor, weightSet } from './logic';
import { pluck, wood } from '../core/audio';

export const Cube = ({ x, y, v }: { x: number; y: number; v: number }) => { const s = 15 + Math.cbrt(v) * 9; return <g transform={`translate(${x} ${y})`}>
  <path d={`M${-s / 2} ${-s}H${s / 2}V0H${-s / 2}Z`} fill="#A79C8B" stroke="#4A4035" strokeWidth="2" /><path d={`M${-s / 2} ${-s}L${-s / 2 + 7} ${-s - 7}H${s / 2 + 7}L${s / 2} ${-s}ZM${s / 2} ${-s}L${s / 2 + 7} ${-s - 7}V-7L${s / 2} 0Z`} fill="#C9BFAE" stroke="#4A4035" strokeWidth="2" /><path d={`M${-s / 2 + 2} ${-s * .7}Q0 ${-s * .85} ${s / 2 - 2} ${-s * .62}M${-s / 2 + 2} ${-s * .3}Q0 ${-s * .45} ${s / 2 - 2} ${-s * .24}`} stroke="#756A59" strokeWidth="2" fill="none" /></g>; };
const Goods = ({ k }: { k: number }) => k === 0 ? <g>{[...Array(9).keys()].map(i => <ellipse key={i} cx={-28 + (i % 5) * 14 + (i > 4 ? 7 : 0)} cy={i > 4 ? -20 : -8} rx="8" ry="6.5" fill={i % 2 ? '#C0432A' : '#D9683E'} stroke="#7C2416" />)}</g>
  : k === 1 ? <g fill="#EDE3CC" stroke="#8C7B5A" strokeWidth="2"><path d="M-34 0Q-28 -30 4 -30Q30 -28 34 0Z" /><path d="M-20 -6Q-10 -22 10 -20M-6 -4Q4 -14 20 -12" fill="none" /></g>
  : <g><path d="M-28 0Q-34 -28 -14 -34L-18 -44H18L14 -34Q34 -28 28 0Z" fill="#C98A4B" stroke="#6B4322" strokeWidth="2" /><path d="M-26 -18Q0 -10 26 -18" stroke="#6B4322" strokeWidth="3" fill="none" /></g>;
export const Balance = ({ tilt, goods, on }: { tilt: number; goods: number; on: number[] }) => { const t = Math.max(-13, Math.min(13, tilt)), a = t * Math.PI / 180, lx = 180 - 124 * Math.cos(a), ly = 78 - 124 * Math.sin(a), rx = 180 + 124 * Math.cos(a), ry = 78 + 124 * Math.sin(a);
  const pan = (x: number, y: number) => <g><path d={`M${x} ${y}L${x - 50} ${y + 124}M${x} ${y}L${x + 50} ${y + 124}`} stroke="#4A4035" strokeWidth="2.4" /><path d={`M${x - 58} ${y + 124}H${x + 58}Q${x + 48} ${y + 146} ${x} ${y + 146}T${x - 58} ${y + 124}Z`} fill="#B4713C" stroke="#5A3418" strokeWidth="2.4" /></g>;
  let px = rx - 34;
  return <g><path d="M174 300V72H186V300Z" fill="#6B4322" /><path d="M120 306Q180 284 240 306Z" fill="#6B4322" /><g style={{ transition: 'transform .5s' }}><path d={`M${lx} ${ly}L${rx} ${ry}`} stroke="#8C5A33" strokeWidth="10" strokeLinecap="round" /></g><circle cx="180" cy="78" r="9" fill="#C0432A" />
    {pan(lx, ly)}{pan(rx, ry)}<g transform={`translate(${lx} ${ly + 124})`}><Goods k={goods} /></g>
    {on.map(v => { const s = 15 + Math.cbrt(v) * 9, x = px + s / 2 - 10; px += s + 1; return <Cube key={v} x={x} y={ry + 124} v={v} />; })}</g>; };
export default function Weights({ tier, hint, solved, L, miss, good, done, say, phase }: PlayProps) {
  const jobs = goodsFor(tier), set = weightSet(tier);
  const [k, setK] = useState(0), [on, setOn] = useState<number[]>([]), [ask, setAsk] = useState(false);
  const sum = on.reduce((a, b) => a + b, 0), target = jobs[Math.min(k, 2)], next = set[set.length - 1] * 2;
  const solve = (n: number) => set.filter(v => n & v);
  const toggle = (v: number) => { wood(); setOn(o => (o.includes(v) ? o.filter(x => x !== v) : [...o, v].sort((a, b) => b - a))); };
  const weigh = () => {
    if (sum !== target) { miss(sum < target ? L('light') : L('heavy')); return; }
    pluck(440); if (k < 2) { setK(k + 1); setOn([]); good(L('level')); } else { setAsk(true); say(L('notice')); }
  };
  const answer = (v: number) => { if (v !== next) { miss(L('double')); return; } done(L('pattern', { n: next })); };
  usePhase(phase, ask ? 1 : 0, k);
  useHintStage(hint, 4, () => { if (!ask) setOn(solve(target).slice(1)); });
  useHintStage(hint, 5, () => { setK(2); setOn(solve(jobs[2])); setAsk(true); if (!solved) done(L('pattern', { n: next })); });
  return <>
    <Stage w={360} h={312} label={L('scale', { side: L(sum === target ? 'even' : sum < target ? 'left' : 'right') })}>
      <rect width="360" height="312" fill="none" /><path d="M0 300H360V312H0Z" fill="#8C7B62" />
      {[0, 1, 2].map(i => <circle key={i} cx={20 + i * 22} cy="18" r="7" fill={i < k || ask ? '#C0432A' : 'none'} stroke="#8C3B2A" strokeWidth="2.4" />)}
      <Balance tilt={(sum - target) * (sum ? 1.4 : 3)} goods={Math.min(k, 2)} on={on} /></Stage>
    {!solved && (!ask ? <><p className="ask">{L('put', { goods: L('g' + k) })}</p><div className="tray">{set.map(v => <Choice key={v} on={on.includes(v)} glow={hint >= 3 && solve(target).includes(v) && !on.includes(v)} onTap={() => toggle(v)} label={L('stone', { n: v })}><svg viewBox="-28 -56 64 62" aria-hidden="true"><Cube x={0} y={0} v={v} /></svg><span aria-hidden="true">{v}</span></Choice>)}</div>
      <button type="button" className={`go${hint >= 3 && sum === target ? ' glow' : ''}`} onClick={weigh} disabled={!on.length}>{L('weigh')}</button></>
      : <><p className="ask">{L('series', { list: set.join(', ') })}</p><div className="tray three">{[next - 2, next, next + set[set.length - 1]].map(v => <Choice key={v} glow={hint >= 3 && v === next} onTap={() => answer(v)}><strong className="big">{v}</strong></Choice>)}</div></>)}
  </>;
}
