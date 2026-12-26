import { useMemo, useState } from 'react';
import type { PlayProps } from '../core/types';
import { Go, Hit, Stage, useHintStage } from '../ui/kit';
import { PART_RIGHT, partsFor, rng, type Part } from './logic';
import { wood } from '../core/audio';

type Look = Record<Part, number>;
const OK: Look = { ...PART_RIGHT };
/** Original figures of farm workers, drawn on the conventions of New Kingdom tomb painting. */
export function Figure({ look = OK, skin = '#A44F2E', x = 0, y = 0, s = 1, load = 'sheaf' }: { look?: Look; skin?: string; x?: number; y?: number; s?: number; load?: 'sheaf'|'basket'|'none' }) {
  const line = '#3A1D12', k = look.size === 1 ? s : s * .68, dy = look.size === 1 ? 0 : 340 * s * .32;
  return <g transform={`translate(${x} ${y + dy}) scale(${k})`} stroke={line} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
    {look.legs === 1 ? <g fill={skin}><path d="M60 214L44 262L34 322H62V314L52 310L66 266L82 214ZM86 214L98 264L100 322H132V314L114 308L114 262L112 214Z" /></g>
      : <g fill={skin}><path d="M58 214L62 322H82L84 214ZM92 214L96 322H116L116 214Z" /><path d="M56 322H84L80 332H60ZM94 322H122L118 332H98Z" /></g>}
    <path d="M52 168H116L126 238H46Z" fill="#F5EEDC" /><path d="M52 168L46 238M70 176L68 236M86 176V236M102 176L108 236" strokeWidth="1.4" opacity=".55" /><path d="M50 166H118V176H50Z" fill="#2E7A83" />
    {look.chest === 0 ? <g fill={skin}><path d="M36 92L132 92L116 166H54Z" /><path d="M36 92Q26 104 30 132L44 172L56 166L46 128L52 104Z" /><path d="M132 92Q146 100 150 124L160 142L172 130L160 104Q148 88 132 92Z" /></g>
      : <g fill={skin}><path d="M66 92H104Q112 128 104 166H66Q58 128 66 92Z" /><path d="M78 96Q70 130 80 176L94 172L90 132L94 98Z" /></g>}
    <path d="M72 78H96V94H72Z" fill={skin} />
    {look.head === 1 ? <g><path d="M60 40Q62 14 90 14Q112 16 112 40L122 54L113 58Q116 70 106 76L92 80Q66 82 60 62Z" fill={skin} /><path d="M112 36Q110 8 82 8Q52 10 50 44L48 88H74L76 56L84 40Z" fill="#1E1A1C" /><path d="M104 66H114" /></g>
      : <g><path d="M56 40Q56 12 84 12T112 40Q114 78 84 82Q54 78 56 40Z" fill={skin} /><path d="M56 48Q46 8 84 6T112 48L122 88H106L104 34H64L62 88H46Z" fill="#1E1A1C" /><path d="M84 48V60M76 68H92" /></g>}
    {look.head === 1 ? (look.eye === 0 ? <g><path d="M84 44Q94 36 106 44Q94 52 84 44Z" fill="#F8F3E6" /><circle cx="95" cy="44" r="4" fill="#1E1A1C" /><path d="M82 34Q94 28 107 35M84 44L74 46" strokeWidth="3.4" /></g>
      : <g><path d="M98 38L108 44L98 50Z" fill="#F8F3E6" /><circle cx="103" cy="44" r="2.6" fill="#1E1A1C" /></g>)
      : <g fill="#F8F3E6"><path d="M66 44Q73 38 80 44Q73 50 66 44ZM88 44Q95 38 102 44Q95 50 88 44Z" /><circle cx="73" cy="44" r="2.6" fill="#1E1A1C" /><circle cx="95" cy="44" r="2.6" fill="#1E1A1C" /></g>}
    {look.chest === 0 && <path d="M58 92Q84 122 112 92" fill="none" stroke="#2E7A83" strokeWidth="9" />}
    {look.chest === 0 && load === 'sheaf' && <g><path d="M160 138L178 40M166 140L192 48M154 138L164 40" stroke="#B98A2E" strokeWidth="4" />{[[178, 40], [192, 48], [164, 40]].map(([a, b]) => <ellipse key={a} cx={a} cy={b - 10} rx="6" ry="16" fill="#E0B24A" strokeWidth="1.6" />)}</g>}
    {look.chest === 0 && load === 'basket' && <g><path d="M146 138H194L184 170H156Z" fill="#D9A441" /><path d="M150 148H190M153 158H187" strokeWidth="1.6" /><circle cx="160" cy="132" r="8" fill="#5B2A5E" /><circle cx="174" cy="129" r="8" fill="#5B2A5E" /><circle cx="184" cy="135" r="7" fill="#5B2A5E" /></g>}
  </g>;
}
const ZONE: Record<Part, [number, number, number, number]> = { head: [166, 62, 116, 78], eye: [206, 84, 64, 50], chest: [156, 146, 178, 72], legs: [160, 286, 134, 80], size: [150, 60, 190, 330] };
export default function Egypt({ tier, seed, hint, solved, L, miss, good, done }: PlayProps) {
  const parts = partsFor(tier);
  const start = useMemo(() => { const r = rng(seed), l = { ...OK }; parts.forEach((p, i) => { l[p] = i === 0 || r() < .85 ? 1 - OK[p] : OK[p]; }); if (tier === 2) l.size = 0; return l; }, [seed, tier]);
  const [look, setLook] = useState<Look>(start);
  const [cur, setCur] = useState<Part>(parts[0]);
  const swap = (p: Part) => { if (solved) return; wood(); setCur(p); setLook(l => ({ ...l, [p]: 1 - l[p] })); };
  const compare = () => { const bad = parts.find(p => look[p] !== OK[p]); if (bad) { setCur(bad); miss(L('see_' + bad)); } else done(L('restored')); };
  useHintStage(hint, 4, () => setLook(l => { const n = { ...l }; parts.slice(0, Math.ceil(parts.length / 2)).forEach(p => { n[p] = OK[p]; }); return n; }));
  useHintStage(hint, 5, () => { setLook(OK); if (!solved) done(L('restored')); });
  const wrong = parts.find(p => look[p] !== OK[p]); void good;
  return <>
    <Stage w={360} h={420} label={L('wall')}>
      <rect width="360" height="420" fill="#EBD9B4" />
      <path d="M0 0H360V20H0ZM0 396H360V420H0Z" fill="#2E7A83" /><path d="M0 20H360M0 396H360" stroke="#A44F2E" strokeWidth="6" />
      {[...Array(18).keys()].map(i => <path key={i} d={`M${i * 20 + 2} 418V404L${i * 20 + 10} 400L${i * 20 + 18} 404V418`} fill={i % 2 ? '#D9A441' : '#A44F2E'} />)}
      {[60, 126, 192].map(y => <rect key={y} x="8" y={y} width="7" height="42" fill="none" stroke="#A44F2E" strokeWidth="1.4" opacity=".5" />)}
      <Figure skin="#D8A25E" x={6} y={128} s={.78} load="basket" />
      <Figure look={look} x={140} y={56} s={1} />
      <g fill="none" stroke="#B79B6A" strokeWidth="1.6" opacity=".7" pointerEvents="none"><path d="M352 60L336 92L350 120L330 168M150 48L158 74L148 96M296 392L306 352L292 330" /></g>
      {!solved && parts.filter(p => p !== 'size').map(p => { const [a, b, c, d] = ZONE[p]; const small = look.size !== 1; return <Hit key={p} label={L('turn_' + p)} glow={hint >= 3 && wrong === p} on={cur === p} onTap={() => swap(p)}>
        <g transform={small ? `translate(140 ${56 + 108.8}) scale(.68) translate(-140 -56)` : undefined}><rect x={a} y={b} width={c} height={d} rx="6" fill="#fff" fillOpacity=".01" stroke="#1F6F78" strokeWidth={cur === p ? 3.5 : 2} strokeDasharray="7 6" /></g></Hit>; })}
    </Stage>
    {!solved && <div className="acts">
      {parts.map(p => <button key={p} type="button" className={`act${hint >= 3 && wrong === p ? ' glow' : ''}`} onClick={() => swap(p)}>{L('turn_' + p)}</button>)}
      <button type="button" className={`act strong span${hint >= 3 && !wrong ? ' glow' : ''}`} onClick={compare}>{L('compare')}</button></div>}
  </>;
}
