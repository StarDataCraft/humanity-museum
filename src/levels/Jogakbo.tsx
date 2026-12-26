import { useRef, useState } from 'react';
import type { PlayProps } from '../core/types';
import { Hit, snapshot, useHintStage } from '../ui/kit';
import { wood } from '../core/audio';

type Patch = { x: number; y: number; w: number; h: number; c: number };
export const RAMIE = ['#F3EFE2', '#C9DDE0', '#7FA8BF', '#33608C', '#E3A2A4', '#C24A4F', '#E5C25A', '#8FAE84', '#4B3F5E'];
export const START: Patch[] = [{ x: 0, y: 0, w: 200, h: 210, c: 1 }, { x: 200, y: 0, w: 160, h: 360, c: 0 }, { x: 0, y: 210, w: 200, h: 150, c: 4 }];
export const SAMPLE_CLOTH: Patch[] = [{ x: 0, y: 0, w: 120, h: 90, c: 1 }, { x: 120, y: 0, w: 80, h: 150, c: 5 }, { x: 0, y: 90, w: 120, h: 120, c: 2 }, { x: 120, y: 150, w: 80, h: 60, c: 6 }, { x: 200, y: 0, w: 160, h: 130, c: 0 }, { x: 200, y: 130, w: 70, h: 230, c: 3 }, { x: 270, y: 130, w: 90, h: 110, c: 7 }, { x: 270, y: 240, w: 90, h: 120, c: 4 }, { x: 0, y: 210, w: 200, h: 70, c: 4 }, { x: 0, y: 280, w: 90, h: 80, c: 8 }, { x: 90, y: 280, w: 110, h: 80, c: 1 }];
export const Patches = ({ list }: { list: Patch[] }) => <g>{list.map(p => <g key={`${p.x}-${p.y}`}><rect x={p.x} y={p.y} width={p.w} height={p.h} fill={RAMIE[p.c]} />
  {[...Array(Math.ceil(p.w / 9)).keys()].map(i => <path key={i} d={`M${p.x + i * 9} ${p.y}V${p.y + p.h}`} stroke="#fff" opacity=".17" strokeWidth="1.2" />)}{[...Array(Math.ceil(p.h / 9)).keys()].map(i => <path key={'h' + i} d={`M${p.x} ${p.y + i * 9}H${p.x + p.w}`} stroke="#000" opacity=".06" strokeWidth="1.2" />)}</g>)}
  {list.map(p => <g key={`s${p.x}-${p.y}`} fill="none"><rect x={p.x} y={p.y} width={p.w} height={p.h} stroke="#2E3A4A" opacity=".5" strokeWidth="5" /><rect x={p.x} y={p.y} width={p.w} height={p.h} stroke="#FBF9F2" strokeWidth="1.6" strokeDasharray="5 4" /></g>)}</g>;
export default function Jogakbo({ tier, hint, solved, L, miss, good, done, keep }: PlayProps) {
  const [list, setList] = useState(START), [sel, setSel] = useState(0), [past, setPast] = useState<Patch[][]>([]);
  const svg = useRef<SVGSVGElement>(null), need = [6, 8, 10][tier], p = list[sel], enough = list.length >= need, wide = p.w >= p.h, cuttable = Math.max(p.w, p.h) >= 80;
  const largest = list.reduce((a, q, i) => (Math.max(q.w, q.h) > Math.max(list[a].w, list[a].h) ? i : a), 0);
  const put = (n: Patch[]) => { wood(); setPast([...past, list].slice(-20)); setList(n); };
  const cut = (dir: 'v'|'h') => {
    const len = dir === 'v' ? p.w : p.h; if (len < 80) { miss(L('small')); return; }
    const a = Math.round(len * [.5, .4, .6][list.length % 3] / 10) * 10, other = (p.c + 3) % RAMIE.length;
    const [m, n]: Patch[] = dir === 'v' ? [{ ...p, w: a }, { ...p, x: p.x + a, w: len - a, c: other }] : [{ ...p, h: a }, { ...p, y: p.y + a, h: len - a, c: other }];
    put([...list.slice(0, sel), m, n, ...list.slice(sel + 1)]); setSel(sel + 1); good();
  };
  const finish = () => { setTimeout(() => keep(snapshot(svg.current), L('mine')), 60); done(L('sewn')); };
  useHintStage(hint, 4, () => put(SAMPLE_CLOTH.slice()));
  useHintStage(hint, 5, () => { setList(SAMPLE_CLOTH); if (!solved) finish(); });
  return <>
    <svg ref={svg} className="stage" viewBox="-8 -8 376 376" role="group" aria-label={L('cloth')}><rect x="-8" y="-8" width="376" height="376" fill="#33608C" /><Patches list={list} />
      {!solved && list.map((q, i) => <Hit key={`${q.x}-${q.y}-${q.w}-${q.h}`} on={i === sel} glow={hint >= 3 && !enough && !cuttable && i === largest} label={L('patch', { n: i + 1, c: L('c' + q.c) })} onTap={() => { wood(); setSel(i); }}><rect data-ui="" x={q.x + 4} y={q.y + 4} width={q.w - 8} height={q.h - 8} fill="#fff" fillOpacity=".01" stroke={i === sel ? '#1D2733' : 'none'} strokeWidth="6" /></Hit>)}</svg>
    {!solved && <><div className="swatches">{RAMIE.map((c, i) => <button key={c} type="button" aria-label={L('c' + i)} aria-pressed={p.c === i} style={{ background: c }} onClick={() => put(list.map((q, k) => (k === sel ? { ...q, c: i } : q)))} />)}</div>
      <div className="acts"><button type="button" className={`act${hint >= 3 && !enough && cuttable && wide ? ' glow' : ''}`} onClick={() => cut('v')}>{L('down')}</button><button type="button" className={`act${hint >= 3 && !enough && cuttable && !wide ? ' glow' : ''}`} onClick={() => cut('h')}>{L('across')}</button>
        <button type="button" className="act" disabled={!past.length} onClick={() => { setList(past[past.length - 1]); setPast(past.slice(0, -1)); setSel(0); }}>{L('undo')}</button>
        <button type="button" className={`act strong${list.length >= need ? ' glow' : ''}`} disabled={list.length < need} onClick={finish}>{list.length < need ? L('more', { n: need - list.length }) : L('finish')}</button></div></>}
  </>;
}
