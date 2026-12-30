import { useMemo, useRef, useState } from 'react';
import type { PlayProps } from '../core/types';
import { snapshot, useHintStage } from './kit';
import { CLOTH_W, clothRow, rng, rowChoices } from './logic';
import { wood } from '../core/audio';

export const YARN = ['#B4272F', '#EAB63F', '#1F3F63', '#F4E7CC'];
const NAMES = ['red', 'gold', 'blue', 'white'];
const Row = ({ row, y, h, x = 24, w = 312 }: { row: number[]; y: number; h: number; x?: number; w?: number }) => {
  const c = w / row.length;
  return <g>{row.map((v, i) => <g key={i}><rect x={x + i * c} y={y} width={c + .4} height={h + .4} fill={YARN[v]} />
    <path d={`M${x + i * c + 2} ${y + h * .3}h${c - 4}M${x + i * c + 2} ${y + h * .68}h${c - 4}`} stroke="#000" opacity=".16" strokeWidth="1.6" /></g>)}</g>;
};
export const WovenArt = ({ rows = 12, tier = 2 as const, h = 26 }) => <g>{[...Array(rows).keys()].map(r => <Row key={r} row={clothRow(tier, r)} y={r * h} h={h} x={0} w={312} />)}</g>;
export default function Weaving({ tier, seed, hint, solved, L, miss, good, done, keep }: PlayProps) {
  const base = 6, total = base + [3, 5, 6][tier], start = seed % 8, h = 24;
  const [woven, setWoven] = useState(base);
  const svg = useRef<SVGSVGElement>(null);
  const opts = useMemo(() => rowChoices(tier, start + woven, rng(seed + woven * 17)), [woven, seed, tier]);
  const right = clothRow(tier, start + woven).join();
  const height = total * h + 60;
  const finishUp = () => { setTimeout(() => keep(snapshot(svg.current), L('mine')), 80); done(L('finished')); };
  const [odd, setOdd] = useState<number[] | null>(null);
  const choose = (o: number[]) => {
    if (odd) return;
    if (o.join() !== right) { setOdd(o); wood(); setTimeout(() => setOdd(null), 1300); miss(L('step')); return; }
    wood(); const k = woven + 1; setWoven(k); if (k === total) finishUp(); else good();
  };
  useHintStage(hint, 4, () => setWoven(w => Math.max(w, total - 1)));
  useHintStage(hint, 5, () => { setWoven(total); if (!solved) finishUp(); });
  const says = (o: number[]) => o.map(v => L(NAMES[v])).filter((v, i, a) => v !== a[i - 1]).join(', ');
  return <>
    <svg ref={svg} className="stage" viewBox={`0 0 360 ${height}`} role="img" aria-label={L('loom')}>
      <rect width="360" height={height} fill="#5A1A25" />
      {[...Array(40).keys()].map(i => <path key={i} d={`M${26 + i * 7.9} 14V${height - 14}`} stroke="#F4E7CC" strokeWidth="1.3" opacity=".75" />)}
      <rect x="8" y="6" width="344" height="13" rx="6" fill="#8C5A33" /><rect x="8" y={height - 19} width="344" height="13" rx="6" fill="#8C5A33" />
      {[...Array(woven).keys()].map(r => <g key={r} className={r === woven - 1 && r >= base ? 'throw' : ''}><Row row={clothRow(tier, start + r)} y={height - 22 - (r + 1) * h} h={h} /></g>)}
      {odd && <g className="odd" data-ui=""><Row row={odd} y={height - 22 - (woven + 1) * h} h={h} /></g>}
      {!solved && <rect data-ui="" x="22" y={height - 23 - (woven + 1) * h} width="316" height={h} fill="none" stroke="#F4E7CC" strokeWidth="2.5" strokeDasharray="7 5" />}
    </svg>
    {!solved && <><p className="ask">{L('which')}</p><div className="strips">{opts.map(o => <button key={o.join()} type="button" className={`strip${hint >= 3 && o.join() === right ? ' glow' : ''}`} aria-label={says(o)} onClick={() => choose(o)}>
      <svg viewBox="0 0 312 30" preserveAspectRatio="none" aria-hidden="true"><Row row={o} y={0} h={30} x={0} w={312} /></svg></button>)}</div></>}
  </>;
}
void CLOTH_W;
