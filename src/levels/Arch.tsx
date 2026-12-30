import { useState } from 'react';
import type { PlayProps } from '../core/types';
import { Go, Stage, pts, useHintStage } from './kit';
import { archStep, stones, type ArchAct, type ArchState } from './logic';
import { drum, wood } from '../core/audio';

const CX = 180, CY = 270, R1 = 92, R2 = 142;
export function wedge(i: number, n: number, r1 = R1, r2 = R2, gap = 1): [number, number][] {
  const a0 = Math.PI - (i * Math.PI) / n - gap / r1, a1 = Math.PI - ((i + 1) * Math.PI) / n + gap / r1;
  const p = (r: number, a: number): [number, number] => [CX + r * Math.cos(a), CY - r * Math.sin(a)];
  return [p(r1, a0), p(r2, a0), p(r2, a1), p(r1, a1)];
}
const TONE = ['#D9C6A3', '#CDB88F', '#E1D0B0'];
export const ArchArt = ({ n = 9 }) => <g>{[...Array(n).keys()].map(i => <polygon key={i} points={pts(wedge(i, n))} fill={i === (n - 1) / 2 ? '#B9764E' : TONE[i % 3]} stroke="#5B4A33" strokeWidth="2" />)}
  {[30, 280].map(x => <g key={x}><rect x={x + (x < 100 ? 8 : -8)} y={CY} width="50" height="110" fill="#CDB88F" stroke="#5B4A33" strokeWidth="2" /><path d={`M${x + (x < 100 ? 8 : -8)} ${CY + 36}h50M${x + (x < 100 ? 8 : -8)} ${CY + 72}h50`} stroke="#5B4A33" strokeWidth="2" /></g>)}</g>;
export default function Arch({ tier, hint, solved, L, miss, good, done }: PlayProps) {
  const n = stones(tier), half = (n - 1) / 2;
  const [s, setS] = useState<ArchState>({ frame: false, left: 0, right: 0, key: false });
  const [stands, setStands] = useState(false), [cart, setCart] = useState(0), [fall, setFall] = useState<number[]>([]);
  const placed = (i: number) => (i < half ? i < s.left : i > half ? n - 1 - i < s.right : s.key);
  const act = (a: ArchAct) => {
    const x = archStep(s, a, n);
    const drop = (l: number[]) => { setFall(l); l.forEach((_, i) => drum(.25 + i * .09)); setTimeout(() => setFall([]), 1500); };
    if (fall.length) return;
    if (x.why === 'early' && a === 'release' && s.left + s.right > 0) { drop([...Array(n).keys()].filter(placed)); miss(L('crash')); return; }
    if (x.why === 'noframe') drop([a === 'left' ? s.left : a === 'right' ? n - 1 - s.right : half]);
    if (x.why) { miss(L(x.why)); return; }
    wood(); setS(x.s); if (x.stands) { setStands(true); good(L('stands')); } else good();
  };
  const roll = () => { const c = cart + 1; setCart(c); drum(); if (c >= 3) done(L('strong')); else good(L('press')); };
  useHintStage(hint, 4, () => { if (!stands) setS({ frame: true, left: half, right: half, key: false }); });
  useHintStage(hint, 5, () => { setS({ frame: false, left: half, right: half, key: true }); setStands(true); setCart(3); if (!solved) done(L('strong')); });
  const next: ArchAct = !s.frame ? 'frame' : s.left < half && s.left <= s.right ? 'left' : s.right < half ? 'right' : !s.key ? 'key' : 'release';
  return <>
    <Stage w={360} h={396} y={64} label={L('site')}>
      <path d="M0 340Q90 318 180 332T360 322V400H0Z" fill="#B8A67E" /><path d="M0 380H360V400H0Z" fill="#7FA0A6" />
      {[38, 272].map(x => <g key={x}><rect x={x} y={CY} width="50" height="112" fill="#CDB88F" stroke="#5B4A33" strokeWidth="2" /><path d={`M${x} ${CY + 37}h50M${x} ${CY + 74}h50`} stroke="#5B4A33" strokeWidth="2" /></g>)}
      {s.frame && fall.length < 2 && <g className="settle" fill="none" stroke="#8A5A34" strokeWidth="9"><path d={`M${CX - 84} ${CY}A84 84 0 0 1 ${CX + 84} ${CY}Z`} fill="#C99B69" fillOpacity=".5" /><path d={`M${CX} ${CY}V${CY - 82}M${CX - 58} ${CY - 58}L${CX} ${CY}L${CX + 58} ${CY - 58}`} strokeWidth="6" /></g>}
      <g>{[...Array(n).keys()].map(i => fall.includes(i) ? <polygon key={'f' + i} className="tumble" style={{ ['--k' as string]: (i - half) * 3 + 2, animationDelay: `${Math.abs(i - half) * 60}ms` }} points={pts(wedge(i, n))} fill={i === half ? '#B9764E' : TONE[i % 3]} stroke="#5B4A33" strokeWidth="2" /> : placed(i) ? <polygon key={i} className="settle" points={pts(wedge(i, n))} fill={i === half ? '#B9764E' : TONE[i % 3]} stroke="#5B4A33" strokeWidth="2" /> :
        s.frame && <polygon key={i} points={pts(wedge(i, n))} fill="none" stroke="#7A6748" strokeWidth="1.6" strokeDasharray="4 5" />)}</g>
      {stands && <g><path d="M10 122H350" stroke="#5B4A33" strokeWidth="7" /><path d="M42 126V268M318 126V268M96 126V152M264 126V152" stroke="#CDB88F" strokeWidth="10" /></g>}
      {cart > 0 && <g className="settle" transform="translate(180 118)"><path d="M-34 -30H34L28 -8H-28Z" fill="#9C4A2B" /><circle cx="-18" r="10" cy="-6" fill="#5B3A20" /><circle cx="18" cy="-6" r="10" fill="#5B3A20" />{[...Array(cart).keys()].map(i => <circle key={i} cx={-20 + i * 20} cy="-38" r="10" fill="#D9C6A3" stroke="#5B4A33" />)}</g>}
      {cart > 0 && <g fill="none" stroke="#9C2F1E" strokeWidth={3 + cart * 1.6} strokeLinecap="round" opacity=".85"><path d={`M172 138A${(R1 + R2) / 2} ${(R1 + R2) / 2} 0 0 0 63 ${CY}V${CY + 86}`} /><path d={`M188 138A${(R1 + R2) / 2} ${(R1 + R2) / 2} 0 0 1 297 ${CY}V${CY + 86}`} /><path d={`M53 ${CY + 74}L63 ${CY + 90}L73 ${CY + 74}M287 ${CY + 74}L297 ${CY + 90}L307 ${CY + 74}`} /></g>}
    </Stage>
    {!solved && (stands ? <Go onTap={roll} glow>{L('cart')}</Go> : <div className="acts">
      <button type="button" className={`act${hint >= 3 && next === 'left' ? ' glow' : ''}`} onClick={() => act('left')}>{L('left')}</button>
      <button type="button" className={`act${hint >= 3 && next === 'right' ? ' glow' : ''}`} onClick={() => act('right')}>{L('right')}</button>
      <button type="button" className={`act${hint >= 3 && next === 'frame' ? ' glow' : ''}`} onClick={() => act('frame')}>{L('frame')}</button>
      <button type="button" className={`act${hint >= 3 && next === 'key' ? ' glow' : ''}`} onClick={() => act('key')}>{L('key')}</button>
      <button type="button" className={`act span${hint >= 3 && next === 'release' ? ' glow' : ''}`} onClick={() => act('release')}>{L('release')}</button></div>)}
  </>;
}
