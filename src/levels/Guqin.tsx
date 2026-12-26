import { useState } from 'react';
import type { PlayProps } from '../core/types';
import { Dial, Hit, Stage, useHintStage } from '../ui/kit';
import { harmonic, marksFor, rings } from './logic';
import { pluck } from '../core/audio';

const X0 = 24, LEN = 312, at = (k: number) => X0 + (k / 24) * LEN;
export const GuqinArt = ({ marks = [3, 4, 4.8, 6, 8, 9.6, 12, 14.4, 16, 18, 19.2, 20, 21] }: { marks?: number[] }) => <g>
  <path d="M6 128Q8 92 40 90H128Q140 100 152 90H250Q262 100 274 90H336Q352 96 354 128Q352 160 336 166H274Q262 156 250 166H152Q140 156 128 166H40Q8 164 6 128Z" fill="#3B1F18" stroke="#7A3B22" strokeWidth="3" />
  <path d="M40 98H330M40 158H330" stroke="#6B3524" strokeWidth="2" opacity=".7" />
  {[...Array(6).keys()].map(i => <path key={i} d={`M${X0} ${122 + i * 6}H${X0 + LEN}`} stroke="#C9B48A" strokeWidth=".9" opacity=".6" />)}
  {marks.map(k => <circle key={k} cx={at(k)} cy="107" r={k === 12 ? 6.5 : 5} fill="#D8F0E8" stroke="#8FB8AE" />)}</g>;
export default function Guqin({ tier, seed, hint, solved, L, miss, good, done }: PlayProps) {
  const goal = marksFor(tier);
  const [k, setK] = useState(2 + (seed % 3) * 3), [found, setFound] = useState<number[]>([]), [last, setLast] = useState<number | null>(null);
  const play = (p = k) => { setLast(p); const n = harmonic(p); pluck(110 * (rings(p) ? n : 1.37), rings(p)); };
  const move = (p: number) => { setK(p); play(p); };
  const mark = () => {
    if (found.includes(k)) { miss(L('again')); return; }
    if (!goal.includes(k)) { miss(rings(k) ? L('faint') : L('dull')); return; }
    const f = [...found, k]; setFound(f); play(k); if (f.length === goal.length) done(L('all')); else good(L('clear', { n: harmonic(k) }));
  };
  useHintStage(hint, 4, () => setFound(f => [...new Set([...f, ...goal.slice(0, -1)])]));
  useHintStage(hint, 5, () => { setFound(goal); setK(12); setLast(12); if (!solved) done(L('all')); });
  const n = last === null ? 0 : harmonic(last), clear = last !== null && rings(last), amp = clear ? 44 / Math.sqrt(n) + 6 : 4;
  const wave = (sign: number) => { let d = ''; for (let i = 0; i <= 120; i++) { const x = i / 120; d += `${i ? 'L' : 'M'}${(X0 + x * LEN).toFixed(1)} ${(250 + sign * amp * Math.sin(Math.PI * x * (clear ? n : 1.37 * 5))).toFixed(1)}`; } return d; };
  return <>
    <Stage w={360} h={328} y={18} label={L('instrument')}>
      <GuqinArt marks={solved ? undefined : found} />
      {!solved && [...Array(12).keys()].map(i => <Hit key={i} label={L('touch', { n: i * 2 + 1 })} onTap={() => move(Math.min(23, i * 2 + 1))}><rect x={X0 + i * 26} y="86" width="26" height="84" fill="#fff" fillOpacity=".01" /></Hit>)}
      {!solved && <g pointerEvents="none"><path d={`M${at(k)} 122V60`} stroke="#F2D9C0" strokeWidth="3" /><path d={`M${at(k) - 11} 28Q${at(k) - 12} 62 ${at(k)} 70Q${at(k) + 12} 62 ${at(k) + 11} 28Z`} fill="#E3B493" stroke="#8C5A3C" strokeWidth="2" /><path d={`M${at(k) - 6} 58Q${at(k)} 52 ${at(k) + 6} 58L${at(k) + 4} 66H${at(k) - 4}Z`} fill="#F7E3D3" /></g>}
      <g key={`${last}-${found.length}`}><path d={wave(1)} className={clear ? 'hum' : ''} fill="none" stroke={clear ? '#BFE8DC' : '#8F7F76'} strokeWidth="3.4" /><path d={wave(-1)} fill="none" stroke={clear ? '#BFE8DC' : '#8F7F76'} strokeWidth="1.8" opacity=".5" /></g>
      {clear && [...Array(n + 1).keys()].map(i => <circle key={i} cx={X0 + (i / n) * LEN} cy="250" r="5" fill="#F2B45A" />)}
      {hint >= 3 && !solved && goal.filter(g => !found.includes(g)).slice(0, 2).map(g => <path key={g} d={`M${at(g)} 176l-7 14h14Z`} fill="#F2B45A" />)}
      <text x="180" y="318" textAnchor="middle" fontSize="20" fill="#EDE3D0">{last === null ? L('quiet') : clear ? L('loops', { n }) : L('muffled')}</text>
    </Stage>
    {!solved && <><Dial label={L('finger')} value={k} min={1} max={23} onChange={move} ends={[L('toLeft'), L('toRight')]} />
      <div className="acts"><button type="button" className="act" onClick={() => play()}>{L('pluck')}</button><button type="button" className={`act strong${hint >= 3 && goal.includes(k) && !found.includes(k) ? ' glow' : ''}`} onClick={mark}>{L('inlay', { n: found.length, m: goal.length })}</button></div></>}
  </>;
}
