import { useMemo, useState } from 'react';
import type { PlayProps } from '../core/types';
import { Hit, Stage, useHintStage } from '../ui/kit';
import { rng, tileShape, tileTarget, tilesDone } from './logic';
import { wood } from '../core/audio';

/** One square holds a quarter of an eight-pointed star and a quarter of a cross. */
export function QuarterTile({ s }: { s: number }) {
  const a = s * Math.SQRT1_2, b = s - a;
  const star = `0,0 ${s},0 ${a},${b} ${a},${a} ${b},${a} 0,${s}`;
  return <g>
    <rect width={s} height={s} fill="#3E9C9A" />
    <g fill="none" stroke="#1C4A6B" strokeWidth={s * .022}>
      <path d={`M${s} ${s * .45}A${s * .55} ${s * .55} 0 0 0 ${s * .45} ${s}`} />
      <path d={`M${s} ${s * .74}A${s * .26} ${s * .26} 0 0 0 ${s * .74} ${s}`} fill="#EFE4CB" />
      <path d={`M${s} ${s}L${s * .8} ${s * .8}`} /></g>
    <polygon points={star} fill="#EFE4CB" stroke="#14294D" strokeWidth={s * .04} strokeLinejoin="round" />
    <g fill="none" stroke="#8A5524" strokeWidth={s * .024}>
      <path d={`M${s * .62} 0A${s * .62} ${s * .62} 0 0 1 0 ${s * .62}`} stroke="#1F4E8C" strokeWidth={s * .035} />
      <path d={`M${s * .5} 0Q${s * .4} ${s * .16} ${s * .22} 0M0 ${s * .5}Q${s * .16} ${s * .4} 0 ${s * .22}`} fill="#C08A48" />
      <path d={`M${s * .1} ${s * .1}Q${s * .42} ${s * .18} ${s * .44} ${s * .44}Q${s * .18} ${s * .42} ${s * .1} ${s * .1}Z`} fill="#8A5524" />
      <path d={`M${s * .16} 0A${s * .16} ${s * .16} 0 0 1 0 ${s * .16}V0Z`} fill="#1F4E8C" stroke="none" /></g>
    {[.76, .86].map(k => <g key={k} fill="#8A5524"><circle cx={s * k} cy={s * .05} r={s * .016} /><circle cx={s * .05} cy={s * k} r={s * .016} /></g>)}
  </g>;
}
export default function StarTile({ tier, seed, hint, solved, L, miss, good, done }: PlayProps) {
  const { rows, cols } = tileShape(tier), n = rows * cols, s = 336 / cols;
  const target = useMemo(() => [...Array(n).keys()].map(i => tileTarget(Math.floor(i / cols), i % cols)), [n]);
  const start = useMemo(() => { const r = rng(seed); return target.map((t, i) => (i === 0 || (tier === 0 && i === 1) ? t : (t + 1 + Math.floor(r() * 3)) % 4)); }, [seed, n]);
  const [turns, setTurns] = useState(start); // may exceed 3 so that turning is always clockwise
  const fixed = (i: number) => i === 0 || (tier === 0 && i === 1);
  const check = (t: number[]) => { if (tilesDone(t.map(x => x % 4), cols)) done(L('whole')); };
  const turn = (i: number) => {
    if (solved) return; wood();
    const t = turns.map((x, k) => (k === i ? x + 1 : x)); setTurns(t);
    if (t[i] % 4 === target[i]) good(); 
    check(t);
  };
  const settle = (keep: number) => { const t = turns.map((x, i) => (i < keep ? x + ((target[i] - x % 4 + 4) % 4) : x)); setTurns(t); check(t); };
  useHintStage(hint, 4, () => settle(Math.ceil(n / 2)));
  useHintStage(hint, 5, () => settle(n));
  const wrong = turns.findIndex((x, i) => x % 4 !== target[i]);
  void miss;
  return <Stage w={360} h={s * rows + 24} label={L('panel')}>
    <rect width="360" height={s * rows + 24} fill="#0E1E3A" />
    {turns.map((x, i) => {
      const cx = 12 + (i % cols + .5) * s, cy = 12 + (Math.floor(i / cols) + .5) * s;
      return <Hit key={i} off={fixed(i) || solved} glow={hint >= 3 && i === wrong} label={L('tile', { r: Math.floor(i / cols) + 1, c: i % cols + 1 })} onTap={() => turn(i)} transform={`translate(${cx} ${cy})`}>
        <g className="spin" style={{ transform: `rotate(${x * 90}deg)` }}><g transform={`translate(${-s / 2} ${-s / 2})`}><QuarterTile s={s} /></g></g>
        {!solved && <rect x={-s / 2 + 1} y={-s / 2 + 1} width={s - 2} height={s - 2} fill="none" stroke={fixed(i) ? '#EFE4CB' : '#0E1E3A'} strokeWidth={fixed(i) ? 3 : 2} />}
      </Hit>;
    })}
  </Stage>;
}
