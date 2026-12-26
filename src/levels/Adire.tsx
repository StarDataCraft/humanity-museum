import { useRef, useState } from 'react';
import type { PlayProps } from '../core/types';
import { Choice, Dial, Go, Hit, snapshot, useHintStage, usePhase } from '../ui/kit';
import { samples, unfold } from './logic';
import { soft, wood } from '../core/audio';

const DEEP = ['#6C8CCB', '#3F5FA8', '#263F80', '#141F4E'];
/** Marks are original: rings, dots and leaves, not named or ceremonial adire patterns. */
export const Motif = ({ i, s, c }: { i: number; s: number; c: string }) => { const r = Math.floor(i / 8), q = i % 8, k = (Math.min(r, 7 - r) * 4 + Math.min(q, 7 - q)) % 3;
  return <g transform={`translate(${q * s + s / 2} ${r * s + s / 2})`} fill="none" stroke={c} strokeWidth={s * .09}>
    {k === 0 && <><circle r={s * .36} /><circle r={s * .2} /><circle r={s * .06} fill={c} /></>}
    {k === 1 && <><path d={`M0 ${-s * .4}Q${s * .34} 0 0 ${s * .4}Q${-s * .34} 0 0 ${-s * .4}Z`} transform={`rotate(${(r < 4 ? 1 : -1) * (q < 4 ? -45 : 45)})`} /><circle r={s * .07} fill={c} /></>}
    {k === 2 && <>{[-1, 0, 1].flatMap(a => [-1, 0, 1].map(b => <circle key={`${a}${b}`} cx={a * s * .27} cy={b * s * .27} r={s * .075} fill={c} stroke="none" />))}</>}</g>; };
export const Cloth = ({ cells, depth, s = 44 }: { cells: number[]; depth: number; s?: number }) => <g><rect width={s * 8} height={s * 8} fill={DEEP[depth - 1]} />
  {[...Array(22).keys()].map(i => <path key={i} d={`M0 ${i * s * .37}H${s * 8}`} stroke="#fff" opacity=".05" strokeWidth="1.5" />)}
  {cells.map(i => <Motif key={i} i={i} s={s} c={depth > 2 ? '#DCE6F7' : '#F4F7FC'} />)}</g>;
export default function Adire({ tier, hint, solved, L, miss, good, done, keep, phase }: PlayProps) {
  const [free, setFree] = useState<boolean | null>(null), [q, setQ] = useState<number[]>([]), [dips, setDips] = useState(3), [open, setOpen] = useState(false);
  const svg = useRef<SVGSVGElement>(null), goal = samples[tier];
  const flip = (i: number) => { wood(); setQ(a => (a.includes(i) ? a.filter(x => x !== i) : [...a, i])); };
  const finish = () => { setOpen(true); setTimeout(() => keep(snapshot(svg.current), L('mine')), 80); done(L('opened')); };
  const dip = () => {
    soft(); if (free) { finish(); return; }
    const extra = q.filter(i => !goal.includes(i)).length, lack = goal.filter(i => !q.includes(i)).length;
    if (extra || lack) { setOpen(true); miss(extra && lack ? L('both') : extra ? L('tooMany') : L('tooFew')); return; } finish();
  };
  usePhase(phase, free === null ? 2 : free ? 1 : 0);
  useHintStage(hint, 4, () => { if (free === null) setFree(false); setOpen(false); if (!free) setQ(goal.slice(0, -1)); });
  useHintStage(hint, 5, () => { setFree(f => f ?? false); if (!free || !q.length) setQ(goal); if (!solved) finish(); });
  void good;
  if (free === null) return <><p className="ask">{L('way')}</p><div className="duo"><Choice onTap={() => setFree(false)}><svg viewBox="0 0 352 352" aria-hidden="true"><Cloth cells={unfold(goal)} depth={3} /></svg>{L('follow')}</Choice><Choice onTap={() => setFree(true)}><svg viewBox="0 0 352 352" aria-hidden="true"><rect width="352" height="352" fill="#EEF1F6" /><path d="M176 0V352M0 176H352" stroke="#3F5FA8" strokeWidth="4" strokeDasharray="14 12" /></svg>{L('own')}</Choice></div></>;
  if (open || solved) return <><svg ref={svg} className="stage" viewBox="0 0 352 352" role="img" aria-label={L('cloth')}><Cloth cells={unfold(q)} depth={dips} /></svg>
    {!solved && <><div className="beside"><svg viewBox="0 0 352 352" role="img" aria-label={L('sample')}><Cloth cells={unfold(goal)} depth={3} /></svg><p>{L('compare')}</p></div><Go onTap={() => setOpen(false)}>{L('refold')}</Go></>}</>;
  const s = 80;
  return <>
    {!free && <div className="beside"><svg viewBox="0 0 352 352" role="img" aria-label={L('sample')}><Cloth cells={unfold(goal)} depth={3} />{hint >= 2 && <path d="M176 0V352M0 176H352" stroke="#F0C66A" strokeWidth="5" />}{hint >= 2 && <rect x="3" y="3" width="172" height="172" fill="none" stroke="#F0C66A" strokeWidth="9" />}</svg><p>{L('folded')}</p></div>}
    <svg className="stage small" viewBox="0 0 336 336" role="group" aria-label={L('quarter')}>
      <rect width="336" height="336" fill="#C6CEDD" /><rect x="0" y="0" width="326" height="326" fill="#EEF1F6" /><path d="M326 4V336M4 326H336" stroke="#3F5FA8" strokeWidth="6" />
      {[...Array(16).keys()].map(i => { const on = q.includes(i), full = Math.floor(i / 4) * 8 + i % 4; return <Hit key={i} on={on} label={L('cell', { r: Math.floor(i / 4) + 1, c: i % 4 + 1 })} glow={!free && hint >= 3 && goal.includes(i) && !on} onTap={() => flip(i)}>
        <rect x={(i % 4) * s + 4} y={Math.floor(i / 4) * s + 4} width={s - 4} height={s - 4} fill={on ? '#D9C69A' : '#E2E7F0'} stroke="#9AA9C6" /><g transform={`translate(${(i % 4) * s - (full % 8) * s + 2} ${Math.floor(i / 4) * s - Math.floor(full / 8) * s + 2})`} opacity={on ? 1 : 0}><Motif i={full} s={s} c="#7E6330" /></g></Hit>; })}
    </svg>
    <Dial label={L('dips')} value={dips} min={1} max={4} show={L('d' + dips)} onChange={setDips} />
    <Go onTap={dip} off={!q.length} glow={!free && hint >= 3 && goal.length === q.length}>{L('dip')}</Go></>;
}
