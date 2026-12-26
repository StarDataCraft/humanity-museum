import { useMemo, useState } from 'react';
import type { PlayProps } from '../core/types';
import { Choice, Hit, Stage, polar, useHintStage } from '../ui/kit';
import { rng, rose, roseGaps, shuffle } from './logic';
import { pluck } from '../core/audio';

const GLASS: Record<string, string> = { blue: '#2A56B0', ruby: '#B3202C', violet: '#6B3FA0', gold: '#E0A526', green: '#2F8A57' };
const C = 180;
const petal = (i: number) => {
  const a = i * 45, [x1, y1] = polar(C, C, 40, a - 18), [x2, y2] = polar(C, C, 92, a - 20), [x3, y3] = polar(C, C, 92, a + 20), [x4, y4] = polar(C, C, 40, a + 18), [tx, ty] = polar(C, C, 122, a);
  return `M${x1} ${y1}L${x2} ${y2}Q${tx} ${ty} ${x3} ${y3}L${x4} ${y4}A40 40 0 0 0 ${x1} ${y1}Z`;
};
const round = (i: number) => polar(C, C, 134, i * 45 + 22.5);
/** Uneven glass: a few lighter streaks and bubbles, as in hand-made panes. */
const Streaks = ({ x, y }: { x: number; y: number }) => <g fill="#fff" opacity=".2" pointerEvents="none"><ellipse cx={x - 5} cy={y - 6} rx="3" ry="13" transform={`rotate(24 ${x} ${y})`} /><circle cx={x + 8} cy={y + 6} r="2.4" /><circle cx={x + 2} cy={y + 13} r="1.5" /></g>;
export function RoseArt({ colour = (_r: 'petal'|'round', i: number) => (_r === 'petal' ? (i % 2 ? 'ruby' : 'blue') : i % 2 ? 'green' : 'gold') as string | null }) {
  return <g>
    {[...Array(8).keys()].map(i => { const c = colour('petal', i), [x, y] = polar(C, C, 72, i * 45); return <g key={i}><path d={petal(i)} fill={c ? GLASS[c] : '#0D0C11'} />{c && <Streaks x={x} y={y} />}</g>; })}
    {[...Array(8).keys()].map(i => { const c = colour('round', i), [x, y] = round(i); return <g key={i}><circle cx={x} cy={y} r="27" fill={c ? GLASS[c] : '#0D0C11'} />{c && <Streaks x={x} y={y} />}</g>; })}
    {[...Array(8).keys()].map(i => { const [x, y] = polar(C, C, 142, i * 45); return <circle key={i} cx={x} cy={y} r="12" fill="#C9DDE8" />; })}
    <circle cx={C} cy={C} r="33" fill="#E0A526" /><path d="M180 154L187 173L206 180L187 187L180 206L173 187L154 180L173 173Z" fill="#B3202C" />
    <g fill="none" stroke="#17151B" strokeWidth="6" strokeLinejoin="round">
      {[...Array(8).keys()].map(i => <path key={i} d={petal(i)} />)}
      {[...Array(8).keys()].map(i => { const [x, y] = round(i); return <circle key={i} cx={x} cy={y} r="27" />; })}
      {[...Array(8).keys()].map(i => { const [x, y] = polar(C, C, 142, i * 45); return <circle key={i} cx={x} cy={y} r="12" />; })}
      <circle cx={C} cy={C} r="35" /></g></g>;
}
export default function RoseWindow({ tier, seed, hint, solved, L, miss, good, done }: PlayProps) {
  const panes = useMemo(() => rose(tier), [tier]);
  const gaps = useMemo(() => roseGaps(tier, rng(seed)), [tier, seed]);
  const [set, setSet] = useState<number[]>([]);
  const [held, setHeld] = useState<string | null>(null);
  const kinds = useMemo(() => shuffle([...new Set(panes.map(p => p.ring + ':' + p.colour))], rng(seed + 5)), [tier, seed]);
  const open = gaps.filter(g => !set.includes(g));
  const left = (k: string) => open.filter(g => panes[g].ring + ':' + panes[g].colour === k).length;
  const place = (g: number) => {
    if (!held) { miss(L('takeFirst')); return; }
    const [ring, colour] = held.split(':'), p = panes[g];
    if (p.ring !== ring) { miss(L('shape')); return; }
    if (p.colour !== colour) { miss(L('across')); return; }
    pluck(260 + set.length * 40); const s = [...set, g]; setSet(s);
    if (s.length === gaps.length) done(L('light')); else good();
    if (left(held) <= 1) setHeld(null);
  };
  useHintStage(hint, 4, () => { const s = [...set, ...open.slice(0, Math.floor(open.length / 2))]; setSet(s); });
  useHintStage(hint, 5, () => { setSet(gaps); if (!solved) done(L('light')); });
  const colour = (ring: 'petal'|'round', i: number) => { const k = panes.findIndex(p => p.ring === ring && p.i === i); return open.includes(k) ? null : panes[k].colour; };
  const first = held ? open.find(g => panes[g].ring + ':' + panes[g].colour === held) : undefined;
  return <>
    <Stage label={L('window')} style={{ background: solved ? 'radial-gradient(circle, #6a5a48, #25222B 70%)' : undefined }}>
      <circle cx={C} cy={C} r="174" fill="#6E675C" /><circle cx={C} cy={C} r="165" fill="#17151B" />
      {[...Array(24).keys()].map(i => { const [a, b] = polar(C, C, 165, i * 15), [c, d] = polar(C, C, 174, i * 15); return <path key={i} d={`M${a} ${b}L${c} ${d}`} stroke="#4B463E" strokeWidth="2" />; })}
      <RoseArt colour={colour} />
      {!solved && open.map(g => { const p = panes[g], glow = hint >= 3 && g === first;
        const [x, y] = p.ring === 'round' ? round(p.i) : [0, 0];
        return <Hit key={g} glow={glow} label={L(p.ring === 'petal' ? 'gapPetal' : 'gapRound', { n: p.i + 1 })} onTap={() => place(g)}>
          {p.ring === 'petal' ? <path d={petal(p.i)} fill="#0D0C11" stroke="#CFC6B4" strokeWidth="2.5" strokeDasharray="6 5" /> : <circle cx={x} cy={y} r="27" fill="#0D0C11" stroke="#CFC6B4" strokeWidth="2.5" strokeDasharray="6 5" />}</Hit>; })}
    </Stage>
    {!solved && <div className="tray">{kinds.map(k => { const [ring, c] = k.split(':'), n = left(k);
      return <Choice key={k} on={held === k} off={!n} glow={hint >= 3 && !!open.length && !held && k === panes[open[0]].ring + ':' + panes[open[0]].colour} onTap={() => setHeld(k)} label={L('piece', { colour: L(c), shape: L(ring), n })}>
        <svg viewBox={ring === 'petal' ? '138 66 84 84' : '0 0 64 64'} aria-hidden="true">{ring === 'petal' ? <path d={petal(0)} fill={GLASS[c]} stroke="#17151B" strokeWidth="3" /> : <circle cx="32" cy="32" r="26" fill={GLASS[c]} stroke="#17151B" strokeWidth="3" />}</svg><span aria-hidden="true">{n}</span></Choice>; })}</div>}
  </>;
}
