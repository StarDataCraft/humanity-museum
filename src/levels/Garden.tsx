import { useRef, useState } from 'react';
import type { PlayProps } from '../core/types';
import { Choice, Hit, snapshot, useHintStage, usePhase } from '../ui/kit';
import { WATER, gardenWalk, type Plant } from './logic';
import { pluck, wood } from '../core/audio';

export const Green = ({ p, thirsty }: { p: Plant; thirsty?: boolean }) => <g opacity={thirsty ? .5 : 1}>{({
  cypress: <g><path d="M35 58V64" stroke="#5B3B22" strokeWidth="5" /><path d="M35 6Q50 34 44 58H26Q20 34 35 6Z" fill="#2B5B45" /><path d="M35 14Q41 36 38 56M31 30Q28 42 30 54" stroke="#1D4433" strokeWidth="2" fill="none" /></g>,
  plane: <g><path d="M35 40V64" stroke="#7A5A3C" strokeWidth="7" /><g fill="#6E9A4A"><circle cx="35" cy="22" r="17" /><circle cx="19" cy="32" r="14" /><circle cx="51" cy="32" r="14" /></g><g fill="#8FB85F"><circle cx="30" cy="18" r="6" /><circle cx="48" cy="28" r="5" /><circle cx="17" cy="29" r="5" /></g></g>,
  pomegranate: <g><path d="M35 40V64" stroke="#6B4A2E" strokeWidth="5" /><ellipse cx="35" cy="28" rx="22" ry="18" fill="#4E8452" />{[[24, 24], [38, 18], [46, 32], [31, 36]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="5.6" fill="#C0392B" /><path d={`M${x - 2.4} ${y - 5}L${x} ${y - 9}L${x + 2.4} ${y - 5}`} fill="#C0392B" /></g>)}</g>,
  rose: <g><path d="M22 62Q24 44 20 34M35 62V28M48 62Q46 46 51 36" stroke="#3F7048" strokeWidth="3.4" fill="none" />{[[20, 30], [35, 22], [51, 33]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="10" fill="#D9738A" /><path d={`M${x - 5} ${y}a5 5 0 1 1 6 5a7 7 0 0 1 -7 -5`} fill="none" stroke="#A63C58" strokeWidth="2" /></g>)}<path d="M26 50q-8-2-9 4M42 48q9-2 9 5" stroke="#3F7048" strokeWidth="4" fill="none" /></g>,
  pavilion: <g><path d="M8 24L35 6L62 24V29H8Z" fill="#2F7F8C" /><path d="M12 29H58V62H12Z" fill="#F2E3C2" /><path d="M18 62V42A8 8 0 0 1 34 42V62ZM36 62V42A8 8 0 0 1 52 42V62Z" fill="#8C4A3A" /><path d="M8 26H62" stroke="#C99A3B" strokeWidth="3" /></g>,
} as Record<Plant, JSX.Element>)[p]}</g>;
const PLANTS: Plant[] = ['plane', 'cypress', 'pomegranate', 'rose', 'pavilion'];
export const Bed = ({ water, plants, walk }: { water: number[]; plants: Record<number, Plant>; walk?: ReturnType<typeof gardenWalk> }) => <g>
  <rect width="370" height="370" fill="#C9B98A" /><rect x="6" y="6" width="358" height="358" fill="none" stroke="#7E5A3A" strokeWidth="6" />
  {[...Array(25).keys()].map(i => { const x = 10 + (i % 5) * 70, y = 10 + Math.floor(i / 5) * 70, w = water.includes(i);
    return <g key={i} transform={`translate(${x} ${y})`}><rect x="2" y="2" width="66" height="66" fill={w ? '#4E9BB0' : (Math.floor(i / 5) + i) % 2 ? '#A9BF7C' : '#B4C889'} />
      {w && <path d="M10 26q8-7 16 0t16 0t16 0M10 46q8-7 16 0t16 0t16 0" stroke="#CFE7EA" strokeWidth="2.4" fill="none" />}
      {walk && !walk.shade.has(i) && !w && <rect x="2" y="2" width="66" height="66" fill="#F6C94C" opacity=".34" />}
      {walk?.shade.has(i) && <rect x="2" y="2" width="66" height="66" fill="#1F4A4A" opacity=".3" />}
      {plants[i] && <Green p={plants[i]} thirsty={walk?.thirsty.includes(i)} />}</g>; })}</g>;
export const SAMPLE: Record<number, Plant> = { 0: 'cypress', 1: 'rose', 3: 'rose', 4: 'cypress', 6: 'plane', 8: 'pomegranate', 16: 'pomegranate', 18: 'plane', 20: 'cypress', 21: 'rose', 23: 'rose', 24: 'cypress', 12: 'pavilion' };
export default function Garden({ tier, hint, solved, L, miss, good, done, keep, say, phase }: PlayProps) {
  const [plan, setPlan] = useState<string | null>(null), [held, setHeld] = useState<Plant>('plane');
  const [plants, setPlants] = useState<Record<number, Plant>>({}), [walked, setWalked] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const water = plan ? WATER[plan] : [], need = [4, 6, 8][tier], count = Object.keys(plants).length;
  const walk = walked ? gardenWalk(water, plants) : undefined;
  const tap = (i: number) => {
    if (solved) return; setWalked(false);
    if (water.includes(i) && held !== 'pavilion') { miss(L('inWater')); return; }
    wood(); setPlants(p => { const n = { ...p }; if (n[i] === held) delete n[i]; else n[i] = held; return n; });
  };
  const stroll = () => {
    setWalked(true); pluck(392); const w = gardenWalk(water, plants);
    if (w.thirsty.length) { say(L('dry', { n: w.thirsty.length })); return; }
    if (w.shade.size < (tier === 0 ? 1 : 3)) { say(L('hot')); return; }
    good(L('lovely'));
  };
  const finish = () => { setWalked(false); setTimeout(() => keep(snapshot(svg.current), L('mine')), 60); done(L('open')); };
  usePhase(phase, plan ? 0 : 1);
  useHintStage(hint, 4, () => { if (!plan) setPlan('cross'); setPlants(p => ({ 0: 'cypress', 6: 'plane', 18: 'plane', ...p })); });
  useHintStage(hint, 5, () => { setPlan('cross'); setPlants(SAMPLE); if (!solved) finish(); });
  if (!plan) return <><p className="ask">{L('water')}</p><div className="trio">{Object.keys(WATER).map(k => <Choice key={k} onTap={() => setPlan(k)}><svg viewBox="0 0 370 370" aria-hidden="true"><Bed water={WATER[k]} plants={{}} /></svg>{L(k)}</Choice>)}</div></>;
  return <>
    <svg ref={svg} className="stage" viewBox="0 0 370 370" role="group" aria-label={L('plot')}>
      <Bed water={water} plants={plants} walk={walk} />
      {!solved && [...Array(25).keys()].map(i => <Hit key={i} label={L('cell', { r: Math.floor(i / 5) + 1, c: i % 5 + 1, what: plants[i] ? L(plants[i]) : L(water.includes(i) ? 'wet' : 'empty') })} glow={hint >= 3 && !count && i === 6} onTap={() => tap(i)}><rect x={12 + (i % 5) * 70} y={12 + Math.floor(i / 5) * 70} width="66" height="66" fill="#fff" fillOpacity=".01" /></Hit>)}
    </svg>
    {!solved && <><div className="tray five">{PLANTS.map(p => <Choice key={p} on={held === p} onTap={() => setHeld(p)} label={L(p)}><svg viewBox="0 0 70 70" aria-hidden="true"><Green p={p} /></svg></Choice>)}</div>
      <div className="acts"><button type="button" className="act" onClick={stroll} disabled={!count}>{L('walk')}</button><button type="button" className={`act strong${count >= need ? ' glow' : ''}`} disabled={count < need} onClick={finish}>{count < need ? L('more', { n: need - count }) : L('finish')}</button></div></>}
  </>;
}
