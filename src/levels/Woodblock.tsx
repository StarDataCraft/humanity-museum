import { useMemo, useRef, useState } from 'react';
import type { PlayProps } from '../core/types';
import { Choice, Go, Stage, snapshot, useHintStage, usePhase } from './kit';
import { blocksFor, rng, shuffle, startOffset, type Block } from './logic';
import { wood, soft } from '../core/audio';

export type Hour = 'dawn'|'noon'|'night';
const INK: Record<Hour, Record<string, string>> = {
  dawn: { sky: '#EBC3A0', band: '#CF7B62', sun: '#BE3B2A', sea: '#6C97A6', deep: '#3E6F86', hill: '#4C6650', line: '#26303A' },
  noon: { sky: '#D5E0D6', band: '#6D9FB4', sun: '#D99A34', sea: '#4F86A0', deep: '#2A5C7C', hill: '#557A4C', line: '#22303F' },
  night: { sky: '#6E80A6', band: '#26355E', sun: '#EFE6C4', sea: '#3A5A86', deep: '#1E3560', hill: '#2C4040', line: '#141B28' },
};
/** An original coastal view, drawn as separate blocks the way a printer would receive them. */
export function PrintLayer({ b, hour, merged }: { b: Block; hour: Hour; merged?: boolean }) {
  const c = INK[hour];
  if (b === 'sky') return <g>
    <rect x="20" y="20" width="260" height="190" fill={c.sky} />
    {[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x="20" y={20 + i * 9} width="260" height="9" fill={c.band} opacity={0.95 - i * 0.16} />)}
    {merged && <circle cx="205" cy="112" r="27" fill={c.sun} />}</g>;
  if (b === 'sun') return <circle cx="205" cy="112" r="27" fill={c.sun} />;
  if (b === 'sea') return <g>
    <path d="M20 205H280V360H20Z" fill={c.sea} />
    <path d="M20 250Q60 240 100 250T180 250T280 246V360H20Z" fill={c.deep} opacity=".55" />
    <path d="M20 300Q70 286 120 300T220 300T280 296V360H20Z" fill={c.deep} opacity=".8" />
    {merged && <PrintLayer b="hill" hour={hour} />}</g>;
  if (b === 'hill') return <g fill={c.hill}>
    <path d="M150 206Q190 176 226 190Q256 176 280 188V206Z" opacity=".65" />
    <path d="M20 232Q70 222 104 262Q128 292 116 360H20Z" />
    <path d="M52 172Q28 168 34 154Q48 142 66 150Q84 140 98 152Q104 166 84 170Q70 176 52 172Z" />
    <path d="M86 210Q70 204 80 194Q98 186 118 194Q136 196 130 208Q108 216 86 210Z" /></g>;
  return <g fill="none" stroke={c.line} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="20" y="20" width="260" height="340" />
    <path d="M150 206Q190 176 226 190Q256 176 280 188M20 206H280" />
    <path d="M20 232Q70 222 104 262Q128 292 116 360M52 262q14 6 20 20M36 290q20 6 26 26M80 300q12 10 12 30" />
    <path d="M66 236Q58 208 70 188Q76 172 66 160M69 196Q84 190 92 200M64 214Q50 204 44 184" strokeWidth="4" />
    <path d="M52 172Q28 168 34 154Q48 142 66 150Q84 140 98 152Q104 166 84 170Q70 176 52 172ZM86 210Q70 204 80 194Q98 186 118 194Q136 196 130 208Q108 216 86 210Z" />
    <path d="M176 268Q200 280 232 266L226 280H184ZM204 268V226M204 228Q226 240 224 260H204M204 232Q190 244 190 260H204" />
    <path d="M128 318q14-9 28 0t28 0t28 0M196 340q12-8 24 0t24 0M140 236h26M236 234h22" strokeWidth="1.6" /></g>;
}
export function PrintArt({ hour = 'dawn' as Hour }) {
  return <g><rect width="300" height="380" fill="#F2EAD6" />{(['sky', 'sun', 'sea', 'hill', 'key'] as Block[]).map(b => <PrintLayer key={b} b={b} hour={hour} />)}</g>;
}
const STEP = 9;
export default function Woodblock({ tier, seed, hint, solved, L, miss, good, done, keep, phase, say }: PlayProps) {
  const r = useMemo(() => rng(seed), [seed]);
  const order = blocksFor(tier);
  const offs = useMemo(() => order.map(() => startOffset(tier, r)), [seed, tier]);
  const [hour, setHour] = useState<Hour | null>(null);
  const [n, setN] = useState(0);
  const [held, setHeld] = useState<Block | null>(null);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const rack = useMemo(() => shuffle(order, r), [seed, tier]);
  const [laid, setLaid] = useState<{ x: number; y: number }[]>([]), crooked = laid[n - 1] && (laid[n - 1].x !== 0 || laid[n - 1].y !== 0), at = (b: Block) => { const l = laid[order.indexOf(b)]; return l ? `translate(${l.x * STEP} ${l.y * STEP})` : undefined; };
  const svg = useRef<SVGSVGElement>(null);
  const cur = order[n];
  const merged = (b: Block) => (b === 'sky' && !order.includes('sun')) || (b === 'sea' && !order.includes('hill'));

  const take = (b: Block) => {
    if (b !== cur) { miss(n === 0 ? L('linesFirst') : L('paleFirst')); return; }
    wood(); setHeld(b); setOff(offs[n]); good(L('slide'));
  };
  const rub = () => {
    const k = n + 1, bent = !!(off.x || off.y), any = bent || laid.some(l => l.x || l.y); setLaid(l => [...l.slice(0, n), off]); setN(k); setHeld(null); soft();
    if (k === order.length) { setTimeout(() => keep(snapshot(svg.current), L('mine')), 60); done(L(any ? 'only' : 'printed')); } else if (bent) say(L('beside')); else good(L('clean'));
  };
  const redo = () => { wood(); setN(n - 1); setLaid(l => l.slice(0, n - 1)); setHeld(order[n - 1]); setOff(laid[n - 1]); };
  const nudge = (x: number, y: number) => { wood(); setOff(o => ({ x: Math.max(-5, Math.min(5, o.x + x)), y: Math.max(-5, Math.min(5, o.y + y)) })); };
  usePhase(phase, !hour ? 2 : held ? 1 : 0, n);
  useHintStage(hint, 4, () => { if (!hour) setHour('dawn'); if (!solved && n < order.length) { if (!held) setHeld(cur); setOff({ x: 0, y: 0 }); } });
  useHintStage(hint, 5, () => { if (!hour) setHour('dawn'); setHeld(null); setN(order.length); if (!solved) { setTimeout(() => keep(snapshot(svg.current), L('mine')), 80); done(L('printed')); } });

  if (!hour) return <>
    <p className="ask">{L('chooseHour')}</p>
    <div className="trio">{(['dawn', 'noon', 'night'] as Hour[]).map(h =>
      <Choice key={h} onTap={() => setHour(h)}><svg viewBox="0 0 300 380" aria-hidden="true"><PrintArt hour={h} /></svg>{L(h)}</Choice>)}</div></>;
  const near = held && !off.x && !off.y;
  return <>
    <svg ref={svg} className="stage tall" viewBox="0 0 300 380" role="img" aria-label={L('sheet')}>
      <rect width="300" height="380" fill="#F2EAD6" />
      {order.slice(0, n).filter(b => b !== 'key').map(b => <g key={b} transform={at(b)}><PrintLayer b={b} hour={hour} merged={merged(b)} /></g>)}
      {held && held !== 'key' && <g transform={`translate(${off.x * STEP} ${off.y * STEP})`} opacity=".78" data-ui=""><PrintLayer b={held} hour={hour} merged={merged(held)} /></g>}
      {(n > 0) && <g transform={at('key')}><PrintLayer b="key" hour={hour} /></g>}
      {held === 'key' && <g transform={`translate(${off.x * STEP} ${off.y * STEP})`} data-ui=""><PrintLayer b="key" hour={hour} /></g>}
      {held && <g data-ui="" fill="none" strokeWidth="5">
        <path d="M14 338V366H42M150 368H184" stroke="#22303F" />
        <g transform={`translate(${off.x * STEP} ${off.y * STEP})`}><path d="M14 338V366H42M150 368H184" stroke={near && (tier < 2 || hint >= 3) ? '#2E7D4F' : '#BE3B2A'} strokeDasharray={near ? undefined : '7 5'} /></g></g>}
    </svg>
    {!solved && (held ? <div className="pad" dir="ltr">
      <button type="button" className={hint >= 3 && off.y > 0 ? 'glow' : ''} aria-label={L('up')} onClick={() => nudge(0, -1)}>↑</button>
      <button type="button" className={hint >= 3 && off.x > 0 ? 'glow' : ''} aria-label={L('left')} onClick={() => nudge(-1, 0)}>←</button>
      <Go onTap={rub} glow={hint >= 3 && !off.x && !off.y}>{L('rub')}</Go>
      <button type="button" className={hint >= 3 && off.x < 0 ? 'glow' : ''} aria-label={L('right')} onClick={() => nudge(1, 0)}>→</button>
      <button type="button" className={hint >= 3 && off.y < 0 ? 'glow' : ''} aria-label={L('down')} onClick={() => nudge(0, 1)}>↓</button>
    </div> : <>{crooked && <button type="button" className="act" onClick={redo}>{L('redo')}</button>}<p className="ask">{L('nextBlock')}</p><div className="tray">{rack.filter(b => !order.slice(0, n).includes(b)).map(b =>
      <Choice key={b} glow={hint >= 3 && b === cur} onTap={() => take(b)} label={L('b_' + b)}>
        <svg viewBox="0 0 300 380" aria-hidden="true"><rect width="300" height="380" fill="#D8BE93" /><PrintLayer b={b} hour={hour} merged={merged(b)} /></svg></Choice>)}</div></>)}
  </>;
}
