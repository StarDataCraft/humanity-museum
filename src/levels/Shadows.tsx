import { useState } from 'react';
import type { PlayProps } from '../core/types';
import { Choice, Dial, Go, Stage, useHintStage, usePhase } from '../ui/kit';
import { scenesFor, shadowScale, type Puppet } from './logic';
import { drum, soft } from '../core/audio';

/** Original leather-puppet silhouettes for the mouse-deer fables. Each stands on 0,0. */
export const Figure = ({ p, fill = '#1A0C06', holes = '#F6C468' }: { p: Puppet; fill?: string; holes?: string }) => p === 'kancil'
  ? <g><path d="M-26 0L-24 -22Q-36 -34 -28 -46Q-14 -56 8 -50Q16 -66 14 -78Q8 -92 14 -98Q20 -92 20 -84Q26 -96 32 -92Q32 -84 26 -78Q40 -74 42 -66Q34 -60 28 -60Q28 -42 18 -30L20 0H13L8 -26Q-4 -22 -14 -26L-18 0Z" fill={fill} /><g fill={holes}><circle cx="24" cy="-72" r="2.6" /><circle cx="-16" cy="-42" r="2.4" /><circle cx="-6" cy="-43" r="2.4" /><circle cx="4" cy="-42" r="2.4" /><path d="M-22 -34q12 6 26 1l-1 3q-13 5 -26 -1z" /><path d="M14 -56l6 2-3 12-6-2z" /></g></g>
  : p === 'croc' ? <g><path d="M-62 -4Q-50 -18 -34 -20L-28 -30L-20 -22L-12 -33L-4 -24L4 -34L12 -24Q18 -32 26 -26Q44 -30 64 -18L60 -14L54 -18L48 -13L42 -17L36 -12Q48 -6 60 -8L56 -1Q38 4 22 -2L24 8H14L10 0H-16L-18 8H-28L-26 -4Q-42 -6 -62 -4Z" fill={fill} /><g fill={holes}><circle cx="24" cy="-21" r="2.8" /><circle cx="-22" cy="-13" r="2.6" /><circle cx="-10" cy="-14" r="2.6" /><circle cx="2" cy="-14" r="2.6" /><path d="M-40 -11l8-3 1 3-8 3z" /></g></g>
  : <g><path d="M-6 0L-4 -26Q-34 -22 -34 -46Q-46 -66 -22 -76Q-16 -100 4 -98Q28 -98 26 -74Q46 -64 34 -44Q32 -22 5 -26L7 0Z" fill={fill} /><g fill={holes}><path d="M0 -84Q8 -72 0 -60Q-8 -72 0 -84ZM-20 -60Q-10 -52 -18 -40Q-28 -50 -20 -60ZM20 -60Q28 -50 18 -40Q10 -52 20 -60ZM0 -50Q6 -42 0 -34Q-6 -42 0 -50Z" /></g></g>;
export default function Shadows({ tier, hint, solved, L, miss, good, done, phase }: PlayProps) {
  const scenes = scenesFor(tier);
  const [k, setK] = useState(0), [pos, setPos] = useState([5, 5]), [cur, setCur] = useState(0);
  const sc = scenes[Math.min(k, 2)], X = sc.goal.length === 2 ? [122, 250] : [180];
  const ok = (i: number) => Math.abs(pos[i] - sc.goal[i][1]) <= (tier === 0 ? 1 : 0);
  const show = () => {
    const bad = sc.goal.findIndex((_, i) => !ok(i)); if (bad >= 0) { setCur(bad); miss(L(pos[bad] > sc.goal[bad][1] ? 'nearer' : 'farther', { p: L(sc.goal[bad][0]) })); return; }
    drum(); soft(); if (k === 2) done(L('applause')); else { setK(k + 1); setPos([5, 5]); setCur(0); good(L('a_' + sc.id)); }
  };
  usePhase(phase, 0, k);
  useHintStage(hint, 4, () => setPos(sc.goal.map(g => Math.max(1, g[1] - 1)).concat(5).slice(0, 2)));
  useHintStage(hint, 5, () => { setK(2); setPos(scenes[2].goal.map(g => g[1]).concat(5).slice(0, 2)); if (!solved) done(L('applause')); });
  const S = (n: number) => shadowScale(n) * .82;
  return <>
    <Stage w={360} h={390} label={L('screen')}>
      <rect width="360" height="390" fill="#2A140C" /><rect x="8" y="8" width="344" height="236" fill="#F6C468" stroke="#8C2F1B" strokeWidth="8" /><circle cx="180" cy="110" r="120" fill="#FBE0A0" opacity=".75" /><path d="M12 226H348" stroke="#8C2F1B" strokeWidth="6" /><path d="M12 214q14-8 28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0" stroke="#A8662A" strokeWidth="3" fill="none" />
      <clipPath id="scr"><rect x="12" y="12" width="336" height="228" /></clipPath><g clipPath="url(#scr)">
        {sc.goal.map(([p, g], i) => <g key={'g' + i} transform={`translate(${X[i]} 222) scale(${S(g)})`} opacity=".5"><g stroke="#B3392B" strokeWidth={4 / S(g)} strokeDasharray={`${7 / S(g)} ${6 / S(g)}`} fill="none"><Figure p={p} fill="none" holes="none" /></g></g>)}
        {sc.goal.map(([p], i) => <g key={i} transform={`translate(${X[i]} 222) scale(${S(pos[i])})`} opacity={Math.min(.95, .6 + pos[i] * .04)}><Figure p={p} fill={ok(i) && hint >= 3 ? '#1F4A3A' : undefined} /></g>)}</g>
      <g><path d="M0 252H360V390H0Z" fill="#1A0C06" /><path d="M46 330L344 262V382Z" fill="#F6C468" opacity=".16" /><path d="M344 258V384" stroke="#FBE0A0" strokeWidth="7" /><path d="M34 336h22l-4 12h-14z" fill="#C98A3E" /><path d="M46 334Q36 322 46 306Q56 322 46 334Z" fill="#F9A63A" />
        {sc.goal.map(([p], i) => { const x = 60 + pos[i] * 27; return <g key={i} opacity={i === cur ? 1 : .6}><path d={`M${x} 346V382`} stroke="#C98A3E" strokeWidth="3" /><g transform={`translate(${x} 346) scale(.42)`}><Figure p={p} fill={i === cur ? '#E08A3E' : '#9A6A3E'} holes="#1A0C06" /></g></g>; })}</g>
    </Stage>
    {!solved && <>{sc.goal.length === 2 && <div className="acts">{sc.goal.map(([p], i) => <Choice key={i} wide on={cur === i} glow={hint >= 3 && !ok(i) && cur !== i && ok(cur)} onTap={() => setCur(i)}>{L(p)}</Choice>)}</div>}
      <Dial label={L('move', { p: L(sc.goal[cur][0]) })} value={pos[cur]} min={1} max={10} ends={[L('lamp'), L('cloth')]} onChange={n => setPos(o => o.map((x, i) => (i === cur ? n : x)))} />
      <Go onTap={show} glow={hint >= 3 && sc.goal.every((_, i) => ok(i))}>{L('perform')}</Go></>}
  </>;
}
