import { useMemo, useState } from 'react';
import type { PlayProps } from '../core/types';
import { Choice, Go, Hit, Stage, useHintStage, usePhase } from '../ui/kit';
import { bySea, rng, table, type Thing } from './logic';
import { pluck, wood } from '../core/audio';

/** Each object is drawn around 0,0 and stands on its base. */
export function Obj({ t }: { t: Thing }) {
  switch (t) {
    case 'bowl': return <g><path d="M-44 -40Q-40 0 -14 0H14Q40 0 44 -40Z" fill="#EEF1EE" /><path d="M-44 -40Q-42 -16 -30 -7Q-32 -24 -34 -40Z" fill="#B9C6CE" /><ellipse cy="-40" rx="44" ry="10" fill="#CBD6DC" /><g fill="none" stroke="#2B4F9A" strokeWidth="2.4"><path d="M-22 -24q6-10 12 0t12 0t12 0M-4 -14q4-6 8 0M-16 -5H16" /><circle cx="-14" cy="-14" r="3" /><circle cx="18" cy="-13" r="3" /></g><g fill="#C94A2B"><circle cx="-14" cy="-46" r="10" /><circle cx="8" cy="-49" r="11" fill="#D9742B" /><circle cx="24" cy="-44" r="8" /></g></g>;
    case 'lemon': return <g><ellipse cy="-19" rx="26" ry="19" fill="#F1C933" /><path d="M-26 -19Q-20 -36 0 -38Q-14 -26 -14 -4Q-24 -8 -26 -19Z" fill="#F7E9A8" /><path d="M16 -8Q42 4 30 20Q14 34 26 46" fill="none" stroke="#F1C933" strokeWidth="9" strokeLinecap="round" /><path d="M18 -6Q42 6 31 20Q17 34 28 45" fill="none" stroke="#FBF1C4" strokeWidth="3" /></g>;
    case 'glass': return <g><path d="M-24 -96Q-30 -56 -14 -46H14Q30 -56 24 -96Z" fill="#9DB47C" opacity=".55" /><path d="M-26 -74Q-26 -54 -14 -47H14Q26 -54 26 -74Z" fill="#D8C46A" opacity=".8" /><path d="M-12 -46H12L16 -16H-16Z" fill="#7E9A62" opacity=".85" /><path d="M-26 0Q-24 -14 -14 -16H14Q24 -14 26 0Z" fill="#8FAA72" /><g fill="#C9D9AC"><circle cx="-6" cy="-32" r="3" /><circle cx="6" cy="-32" r="3" /><circle cy="-24" r="3" /></g><path d="M-18 -90Q-22 -72 -16 -60" stroke="#fff" strokeWidth="4" fill="none" opacity=".7" /></g>;
    case 'watch': return <g><circle cy="-22" r="22" fill="#C99A3B" /><circle cy="-22" r="16" fill="#F6F0DF" /><path d="M0 -22V-33M0 -22L8 -18" stroke="#2A211B" strokeWidth="2.6" /><path d="M0 -44Q30 -50 26 -14Q22 14 40 26" fill="none" stroke="#3E6EA5" strokeWidth="7" /></g>;
    case 'bread': return <g><path d="M-42 -6Q-46 -36 -12 -38Q36 -40 42 -12Q42 0 24 0H-28Q-42 0 -42 -6Z" fill="#B9793A" /><path d="M-24 -32L-10 -14M-2 -36L12 -16M20 -32L32 -14" stroke="#E9C58A" strokeWidth="6" strokeLinecap="round" /></g>;
    case 'pepper': return <g><path d="M-30 -4L30 -46L36 -16L-14 6Z" fill="#E9DEC2" /><path d="M-20 -7L30 -36M-10 0L34 -22" stroke="#B9A987" strokeWidth="1.6" /><g fill="#2B211B">{[[-30, 2], [-38, 6], [-24, 8], [-44, 0], [-34, 12], [-18, 3]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.4" />)}</g></g>;
    case 'tulip': return <g><path d="M0 0Q-6 -46 2 -74" stroke="#5C7A3E" strokeWidth="5" fill="none" /><path d="M-2 -10Q-34 -26 -30 -62Q-10 -44 -2 -10Z" fill="#6E8F4B" /><path d="M-18 -92Q-22 -68 2 -66Q26 -68 22 -94Q14 -84 10 -98Q2 -88 -4 -100Q-8 -86 -18 -92Z" fill="#F2E8D6" /><path d="M2 -66Q-4 -80 -4 -98M4 -66Q12 -80 12 -94M-6 -68Q-14 -78 -14 -88M10 -68Q18 -78 19 -88" stroke="#A8263A" strokeWidth="4" fill="none" /></g>;
    case 'grapes': return <g>{[[-20, -34], [-4, -38], [12, -36], [-24, -20], [-8, -23], [8, -22], [22, -24], [-14, -8], [2, -8], [16, -9]].map(([x, y]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r="10" fill="#4E3166" /><circle cx={x - 3} cy={y - 3} r="3" fill="#A48CBF" /></g>)}<path d="M0 -44Q4 -60 18 -62" stroke="#6E5A34" strokeWidth="4" fill="none" /></g>;
    case 'knife': return <g><path d="M-48 2L6 -14L10 -6L-40 8Z" fill="#C9CFD0" /><path d="M6 -15L46 -28L50 -18L10 -5Z" fill="#23262A" /><path d="M14 -14L46 -25" stroke="#D9A441" strokeWidth="2.4" /></g>;
    case 'nuts': return <g>{[[-22, -10], [0, -13], [20, -9]].map(([x, y], i) => <g key={x}><ellipse cx={x} cy={y} rx="13" ry="11" fill={i === 1 ? '#A5703C' : '#8C5A2E'} /><path d={`M${x - 11} ${y}Q${x} ${y - 6} ${x + 11} ${y}`} stroke="#5B3818" strokeWidth="1.8" fill="none" /></g>)}</g>;
    case 'shell': return <g><path d="M-34 -4Q-40 -34 -8 -42Q30 -44 34 -16Q34 2 8 2Q-22 4 -34 -4Z" fill="#EAD9C0" /><path d="M30 -14Q10 -4 -14 -8Q8 -14 14 -26Q30 -26 30 -14Z" fill="#D98C7A" /><path d="M-26 -10Q-26 -30 -6 -36M-16 -12Q-14 -26 2 -30" stroke="#9A6B45" strokeWidth="3.4" fill="none" /></g>;
  }
}
const SPOT: [number, number, number][] = [[84, 250, 1], [186, 236, 1.05], [282, 252, 1], [122, 316, .95], [226, 322, .95], [306, 330, .9]];
const Room = () => <g><rect width="360" height="400" fill="#3A2D22" /><path d="M0 0H360V210H0Z" fill="#5A4632" /><path d="M0 0L150 0L0 170Z" fill="#8A7048" opacity=".45" />
  <path d="M0 212H360V400H0Z" fill="#23372F" /><path d="M0 212H360" stroke="#C9A968" strokeWidth="4" strokeDasharray="4 8" /><path d="M200 252Q290 236 360 262V400H150Q160 300 200 252Z" fill="#E9E2D0" /><path d="M214 270Q220 330 200 398M262 258Q270 330 262 398M316 262Q318 330 330 398" stroke="#B8AF9A" strokeWidth="2.4" fill="none" /></g>;
export const TableArt = () => <g><Room />{(['bowl', 'glass', 'watch', 'bread', 'lemon', 'pepper'] as Thing[]).map((t, i) => <g key={t} transform={`translate(${SPOT[i][0]} ${SPOT[i][1]}) scale(${SPOT[i][2]})`}><Obj t={t} /></g>)}</g>;

export default function DutchTable({ tier, seed, hint, solved, L, miss, good, done, say, phase: tell }: PlayProps) {
  const { there, shelf } = useMemo(() => table(tier, rng(seed)), [tier, seed]);
  const [phase, setPhase] = useState<0|1|2>(0);
  const [met, setMet] = useState<Thing[]>([]), [sea, setSea] = useState<Thing[]>([]), [back, setBack] = useState<Thing[]>([]);
  const meet = (t: Thing) => { pluck(300 + there.indexOf(t) * 50); setMet(m => (m.includes(t) ? m : [...m, t])); say(L('o_' + t)); };
  const seaList = there.filter(t => bySea.includes(t));
  const ask = (t: Thing) => {
    if (!bySea.includes(t)) { miss(L('near', { thing: L(t) })); return; }
    wood(); const s = [...new Set([...sea, t])]; setSea(s); good(L('far', { thing: L(t) }));
    if (s.length === seaList.length) setTimeout(() => { setPhase(2); say(L('setAgain')); }, 1300);
  };
  const put = (t: Thing) => {
    if (!there.includes(t)) { miss(L('notHere', { thing: L(t) })); return; }
    wood(); const b = [...back, t]; setBack(b); if (b.length === there.length) done(L('together')); else good();
  };
  usePhase(tell, phase);
  useHintStage(hint, 4, () => { if (phase === 0) setMet(there); else if (phase === 1) { setSea(seaList); setPhase(2); } else setBack(b => [...new Set([...b, ...there.slice(0, there.length - 1)])]); });
  useHintStage(hint, 5, () => { setPhase(2); setBack(there); if (!solved) done(L('together')); });
  const shown = phase === 2 ? back : there;
  return <>
    <Stage w={360} h={392} y={96} label={L('scene')}><Room />
      {there.map((t, i) => { const [x, y, s] = SPOT[i], body = <g transform={`scale(${s})`}><Obj t={t} /></g>;
        if (!shown.includes(t)) return hint >= 3 ? <g key={t} transform={`translate(${x} ${y})`} opacity=".28" style={{ filter: 'grayscale(1)' }}>{body}</g> : <ellipse key={t} cx={x} cy={y} rx="30" ry="7" fill="#000" opacity=".28" />;
        return <Hit key={t} off={phase !== 0 || solved} label={L(t)} on={met.includes(t)} glow={phase === 0 && hint >= 3 && !met.includes(t)} onTap={() => meet(t)} transform={`translate(${x} ${y})`}><ellipse rx="34" ry="7" cy="2" fill="#000" opacity=".3" /><rect x="-36" y="-66" width="72" height="72" fill="#fff" fillOpacity=".01" />{body}
          {phase === 0 && <circle cx="32" cy="12" r="6" fill={met.includes(t) ? '#D9A441' : 'none'} stroke="#F0E4CC" strokeWidth="2" />}</Hit>; })}
    </Stage>
    {!solved && phase === 0 && <Go onTap={() => { setPhase(1); say(L('interlude')); }} off={met.length < there.length} glow={met.length === there.length}>{met.length < there.length ? L('look', { n: there.length - met.length }) : L('ready')}</Go>}
    {!solved && phase === 1 && <div className="tray">{there.map(t => <Choice key={t} on={sea.includes(t)} glow={hint >= 3 && bySea.includes(t) && !sea.includes(t)} onTap={() => ask(t)} label={L(t)}><svg viewBox="-55 -105 110 130" aria-hidden="true"><Obj t={t} /></svg></Choice>)}</div>}
    {!solved && phase === 2 && <div className="tray">{shelf.filter(t => !back.includes(t)).map(t => <Choice key={t} glow={hint >= 3 && there.includes(t)} onTap={() => put(t)} label={L(t)}><svg viewBox="-55 -105 110 130" aria-hidden="true"><Obj t={t} /></svg></Choice>)}</div>}
  </>;
}
