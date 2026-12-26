import { useMemo, useState } from 'react';
import type { PlayProps } from '../core/types';
import { Choice, Go, Hit, Stage, polar, useHintStage, usePhase } from '../ui/kit';
import { rng, starRound } from './logic';
import { pluck, wood } from '../core/audio';

const HX = (h: number) => 44 + h * 68;
export const Canoe = ({ x = 180, y = 330, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#0B1826" strokeWidth="2" strokeLinejoin="round">
  <path d="M-6 0L-10 -96Q34 -70 40 -8Z" fill="#C2763E" /><path d="M-6 -20Q14 -24 36 -16M-8 -48Q10 -50 28 -42" fill="none" stroke="#7C4320" /><path d="M-8 4V-100" stroke="#6B4425" strokeWidth="5" />
  <path d="M-74 2Q-60 22 0 22T74 0Q80 -8 84 -18Q76 -2 60 4H-54Q-72 0 -82 -16Q-80 -6 -74 2Z" fill="#7C4320" /><path d="M-60 24Q-46 38 6 38T66 24" fill="#5A3018" /><path d="M-44 6V28M0 8V32M44 6V28" stroke="#C2763E" strokeWidth="4" /></g>;
const Star = ({ x, y, r = 7 }: { x: number; y: number; r?: number }) => <g><circle cx={x} cy={y} r={r * 2.4} fill="#F0C66A" opacity=".16" /><path d={`M${x} ${y - r * 1.5}L${x + r * .4} ${y - r * .4}L${x + r * 1.5} ${y}L${x + r * .4} ${y + r * .4}L${x} ${y + r * 1.5}L${x - r * .4} ${y + r * .4}L${x - r * 1.5} ${y}L${x - r * .4} ${y - r * .4}Z`} fill="#FBE9B8" /></g>;

export default function StarNav({ tier, seed, hint, solved, L, miss, good, done, say, phase: tell }: PlayProps) {
  const legs = [2, 3, 4][tier], goal = 1 + (seed % 3);
  const swell = useMemo(() => 1 + Math.floor(rng(seed + 9)() * 7), [seed]); // eighths of a turn
  const birds = useMemo(() => { const r = rng(seed + 4); const h = Math.floor(r() * 4); return { home: h, others: [0, 1, 2, 3].filter(x => x !== h) }; }, [seed]);
  const [leg, setLeg] = useState(0), [turn, setTurn] = useState((swell + 3) % 8), [birdsDone, setBirds] = useState(false);
  const stars = useMemo(() => starRound(goal, rng(seed * 7 + leg), [3, 4, 5][tier]), [leg, seed, tier]);
  const phase = leg < legs ? 'stars' : leg === legs ? 'cloud' : 'birds';
  const starPick = (s: { house: number; height: number }) => {
    if (s.house !== goal) { miss(L('wrongHouse')); return; }
    if (s.height > 1) { miss(L('tooHigh')); return; }
    pluck(330 + leg * 60); const n = leg + 1; setLeg(n); if (n === legs) say(L('cloudy')); else good(L('nextStar'));
  };
  const hold = () => { if (turn !== swell) { miss(L('swellOff')); return; } setLeg(l => l + 1); wood(); say(L('dusk')); };
  const follow = (d: number) => { if (d !== birds.home) { miss(L('birdsOff')); return; } setBirds(true); done(L('landfall')); };
  usePhase(tell, phase === 'stars' ? 0 : phase === 'cloud' ? 1 : 2);
  useHintStage(hint, 4, () => { if (phase === 'stars') setLeg(Math.max(leg, legs - 1)); else if (phase === 'cloud') setTurn(swell); });
  useHintStage(hint, 5, () => { setLeg(legs + 1); setBirds(true); if (!solved) done(L('landfall')); });
  const Boat = ({ t, r = 44 }: { t: number; r?: number }) => <g transform={`rotate(${t * 45})`}><path d={`M0 ${-r}Q${r * .42} 0 ${r * .22} ${r * .8}H${-r * .22}Q${-r * .42} 0 0 ${-r}Z`} fill="#7C4320" stroke="#F0C66A" strokeWidth="2.5" /><path d={`M0 ${-r}V${-r * 1.4}M${-r * .14} ${-r * 1.22}L0 ${-r * 1.44}L${r * .14} ${-r * 1.22}`} stroke="#F0C66A" strokeWidth="3" fill="none" /></g>;
  const Waves = ({ x, y, w, n = 5 }: { x: number; y: number; w: number; n?: number }) => <g stroke="#5E93AD" strokeWidth="4" fill="none" strokeLinecap="round">{[...Array(n).keys()].map(i => <path key={i} d={`M${x - w / 2} ${y + (i - (n - 1) / 2) * w / n}q${w / 8} -9 ${w / 4} 0t${w / 4} 0t${w / 4} 0t${w / 4} 0`} />)}</g>;
  if (phase === 'birds') return <>
    <Stage w={360} h={360} label={L('duskView')}>
      <rect width="360" height="360" fill={solved ? '#F2C98C' : '#D98F6A'} /><circle cx="180" cy="180" r="160" fill="#2C6A86" /><circle cx="180" cy="180" r="160" fill="none" stroke="#F4E3C1" strokeWidth="3" />
      <g transform="translate(180 180)"><Boat t={solved ? birds.home * 2 : 0} r={34} /></g>
      {[0, 1, 2, 3].map(d => { const [x, y] = polar(180, 180, 112, d * 90 + 45), flock = d === birds.home;
        return <Hit key={d} off={solved} glow={hint >= 3 && flock} label={L(flock ? 'flock' : ['oneBird', 'floating', 'emptySea'][birds.others.indexOf(d)])} onTap={() => follow(d)}>
          <circle cx={x} cy={y} r="46" fill="#1D5069" stroke="#F4E3C1" strokeWidth="1.6" />
          {birdsDone && flock && <path d={`M${x - 34} ${y + 22}Q${x - 10} ${y - 16} ${x + 6} ${y - 4}Q${x + 22} ${y - 12} ${x + 36} ${y + 22}Z`} fill="#4F7A3E" />}
          <g transform={`translate(${x} ${y})`} stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round">{flock ? <g transform={`rotate(${d * 90 + 45})`}>{[[0, -18], [-17, 0], [17, 0], [0, 12]].map(([a, b]) => <path key={`${a}${b}`} d={`M${a - 9} ${b + 6}L${a} ${b - 3}L${a + 9} ${b + 6}`} />)}</g>
            : birds.others.indexOf(d) === 0 ? <path d="M-10 0q5-8 10 0q5-8 10 0" /> : birds.others.indexOf(d) === 1 ? <path d="M-20 6h40M-10 0q4-7 9 0M4 0q4-7 9 0" /> : <path d="M-22 -4q11-8 22 0t22 0M-22 10q11-8 22 0t22 0" stroke="#5E93AD" />}</g></Hit>; })}
    </Stage></>;
  if (phase === 'cloud') return <>
    <Stage w={360} h={360} label={L('cloudView')}>
      <rect width="360" height="360" fill="#1A2C3A" /><Waves x={150} y={210} w={300} n={8} />
      <g transform="translate(150 210)"><g className="spin" style={{ transform: 'none' }}><Boat t={turn} r={66} /></g></g>
      {(hint >= 3) && <g transform="translate(150 210)" opacity=".4"><Boat t={swell} r={66} /></g>}
      <g><rect x="236" y="10" width="116" height="116" rx="58" fill="#0F2236" stroke="#F0C66A" strokeWidth="3" /><Waves x={294} y={68} w={92} /><g transform="translate(294 68)"><Boat t={swell} r={28} /></g></g>
      <path d="M10 40Q30 10 70 24Q100 6 130 26Q170 20 176 48Q170 66 130 62H40Q8 64 10 40Z" fill="#54697A" /></Stage>
    <div className="acts"><button type="button" className="act" onClick={() => { wood(); setTurn((turn + 7) % 8); }}>{L('port')}</button><button type="button" className="act" onClick={() => { wood(); setTurn((turn + 1) % 8); }}>{L('starboard')}</button><button type="button" className={`act strong span${hint >= 3 && turn === swell ? ' glow' : ''}`} onClick={hold}>{L('hold')}</button></div></>;
  return <Stage w={360} h={380} label={L('nightView')}>
    <rect width="360" height="380" fill="#0F2236" />
    {[...Array(46).keys()].map(i => <circle key={i} cx={(i * 83) % 356 + 2} cy={(i * 47) % 236 + 4} r={i % 5 ? 1.1 : 1.9} fill="#9FB4C8" opacity=".7" />)}
    <path d="M0 262H360V380H0Z" fill="#17405A" /><path d="M0 262H360" stroke="#6FA0B8" strokeWidth="2.5" />
    {[0, 1, 2, 3, 4].map(h => <g key={h}><path d={`M${HX(h) - 32} 262V252M${HX(h) + 32} 262V252`} stroke="#6FA0B8" strokeWidth="2" />{h === goal && <g><path d={`M${HX(h) - 22} 262Q${HX(h) - 8} 240 ${HX(h) + 2} 250Q${HX(h) + 12} 244 ${HX(h) + 22} 262Z`} fill="#F0C66A" opacity=".85" /><path d={`M${HX(h)} 268V282M${HX(h) - 7} 276L${HX(h)} 268L${HX(h) + 7} 276`} stroke="#F0C66A" strokeWidth="3" fill="none" /></g>}</g>)}
    {(hint >= 3 || tier === 0) && <rect x={HX(goal) - 33} y="150" width="66" height="112" fill="#F0C66A" opacity=".1" />}
    {stars.map((s, i) => { const x = HX(s.house) + (s.height === 2 ? 20 : s.height === 1 ? 6 : 0), y = [216, 168, 76][s.height], ok = s.house === goal && s.height < 2;
      return <Hit key={`${leg}-${i}`} glow={hint >= 3 && ok} label={L('starAt', { h: s.house + 1, u: L('up' + s.height) })} onTap={() => starPick(s)}><circle cx={x} cy={y} r="29" fill="#fff" fillOpacity=".01" /><Star x={x} y={y} /></Hit>; })}
    <path d="M20 300q20-8 40 0t40 0M250 312q20-8 40 0t40 0M30 352q20-8 40 0t40 0M240 356q20-8 40 0t40 0" stroke="#3E7590" strokeWidth="3" fill="none" />
    <Canoe x={180 + (HX(goal) - 180) * .4 * (leg / legs)} y={342} s={.86} />
    {[...Array(legs).keys()].map(i => <circle key={i} cx={20 + i * 22} cy="20" r="7" fill={i < leg ? '#F0C66A' : 'none'} stroke="#F0C66A" strokeWidth="2" />)}
  </Stage>;
}
void Choice; void Go;
