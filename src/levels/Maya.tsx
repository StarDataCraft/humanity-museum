import { useState } from 'react';
import type { PlayProps } from '../core/types';
import { Stage, useHintStage, usePhase } from '../ui/kit';
import { countsFor, glyph } from './logic';
import { pluck, soft, wood } from '../core/audio';

export const Num = ({ n, y }: { n: number; y: number }) => { const { bars, dots } = glyph(n); return n === 0
  ? <g transform={`translate(270 ${y})`}><ellipse rx="42" ry="20" fill="#EADFC6" stroke="#4A3A24" strokeWidth="3" /><path d="M-30 -6Q0 8 30 -6M-20 8Q0 18 20 8" stroke="#4A3A24" strokeWidth="3" fill="none" /></g>
  : <g>{[...Array(bars).keys()].map(i => <rect key={i} x="222" y={y + 26 - i * 17} width="96" height="12" rx="5" fill="#B5432E" stroke="#4A2016" strokeWidth="2" className="settle" />)}{[...Array(dots).keys()].map(i => <circle key={'d' + i} cx={270 + (i - (dots - 1) / 2) * 25} cy={y + 24 - bars * 17 + (bars ? 0 : 6)} r="9" fill="#B5432E" stroke="#4A2016" strokeWidth="2" className="settle" />)}</g>; };
const Bean = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y}) rotate(${(x * 7 + y * 3) % 60 - 30})`}><ellipse rx="8" ry="5.4" fill="#6B3D22" stroke="#371C0D" /><path d="M-5 0H5" stroke="#A97549" strokeWidth="1.3" /></g>;
export default function Maya({ tier, hint, solved, L, miss, good, done, phase }: PlayProps) {
  const jobs = countsFor(tier), two = jobs.some(j => j > 19);
  const [k, setK] = useState(0), [v, setV] = useState([0, 0]);
  const target = jobs[Math.min(k, 2)], value = v[0] + v[1] * 20, sacks = Math.floor(target / 20), loose = target % 20;
  const add = (lvl: 0|1, n: number) => {
    wood(); const nv = [...v]; nv[lvl] += n;
    if (lvl === 0 && nv[0] >= 20) { if (!two) { miss(L('toomany')); return; } nv[0] -= 20; nv[1] += 1; soft(); good(L('carry')); }
    else if (n === 1 && nv[lvl] % 5 === 0) { soft(); good(L('fiveBar')); }
    if (nv[1] > 19) return; setV(nv);
  };
  const offer = () => {
    if (value !== target) { miss(value < target ? L('less') : L('more')); return; }
    pluck(420); if (k === 2) done(L('traded')); else { setK(k + 1); setV([0, 0]); good(L('right', { n: target })); }
  };
  usePhase(phase, 0, k);
  useHintStage(hint, 4, () => setV([loose - (loose % 5), sacks]));
  useHintStage(hint, 5, () => { setK(2); setV([jobs[2] % 20, Math.floor(jobs[2] / 20)]); if (!solved) done(L('traded')); });
  return <>
    <Stage w={360} h={310} label={L('stall')}>
      <rect width="360" height="310" fill="#D9C59A" /><path d="M0 0H180V310H0Z" fill="#E9DBB6" /><path d="M0 0H360V24H0Z" fill="#1E6B57" /><path d="M0 24L15 36L30 24L45 36L60 24L75 36L90 24L105 36L120 24L135 36L150 24L165 36L180 24L195 36L210 24L225 36L240 24L255 36L270 24L285 36L300 24L315 36L330 24L345 36L360 24" fill="#E0A83A" />
      {[0, 1, 2].map(i => <circle key={i} cx={20 + i * 22} cy="54" r="7" fill={i < k || solved ? '#1E6B57' : 'none'} stroke="#1E6B57" strokeWidth="2.4" />)}
      {[...Array(sacks).keys()].map(i => <g key={i} transform={`translate(${34 + (i % 3) * 52} ${116 + Math.floor(i / 3) * 56})`}><path d="M-20 20Q-26 -10 -8 -16L-12 -26H12L8 -16Q26 -10 20 20Z" fill="#B98F56" stroke="#6B4A24" strokeWidth="2" /><path d="M-9 -16H9" stroke="#6B4A24" strokeWidth="4" /><text y="13" fontSize="18" fontWeight="700" textAnchor="middle" fill="#3A2412">20</text></g>)}
      {[...Array(loose).keys()].map(i => <Bean key={i} x={24 + (i % 5) * 29 + (Math.floor(i / 5) % 2) * 6} y={(sacks > 3 ? 226 : sacks ? 178 : 110) + Math.floor(i / 5) * 24} />)}
      <rect x="196" y="48" width="148" height="248" rx="6" fill="#CDB98E" stroke="#8C7344" strokeWidth="3" />
      {two && <><path d="M196 172H344" stroke="#8C7344" strokeWidth="3" /><text x="206" y="74" fontSize="18" fill="#4A3A24">×20</text><text x="206" y="198" fontSize="18" fill="#4A3A24">×1</text><Num n={v[1]} y={112} /><Num n={v[0]} y={238} /></>}
      {!two && <Num n={v[0]} y={176} />}
      {(tier === 0 || hint >= 2) && <text x="90" y="298" fontSize="22" fontWeight="700" textAnchor="middle" fill="#3A2412">{target}</text>}
    </Stage>
    {!solved && <><div className="acts">
      {two && <><button type="button" className={`act${hint >= 3 && v[1] < sacks ? ' glow' : ''}`} onClick={() => add(1, 1)}>{L('dot20')}</button><button type="button" className="act" onClick={() => add(1, 5)}>{L('bar20')}</button></>}
      <button type="button" className={`act${hint >= 3 && v[0] < loose && loose - v[0] < 5 ? ' glow' : ''}`} onClick={() => add(0, 1)}>{L('dot')}</button><button type="button" className={`act${hint >= 3 && loose - v[0] >= 5 ? ' glow' : ''}`} onClick={() => add(0, 5)}>{L('bar')}</button>
      <button type="button" className="act" onClick={() => { wood(); setV([0, 0]); }}>{L('clear')}</button><button type="button" className={`act strong${hint >= 3 && value === target ? ' glow' : ''}`} onClick={offer} disabled={!value}>{L('offer')}</button></div></>}
  </>;
}
