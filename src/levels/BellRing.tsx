import { useEffect, useMemo, useRef, useState } from 'react';
import type { PlayProps } from '../core/types';
import { Dial, Hit, Stage, polar, useHintStage } from '../ui/kit';
import { BELL, bellGaps, rng } from './logic';
import { bell, drum, wood } from '../core/audio';

export const BellArt = () => <g><path d="M44 20Q60 12 76 20L98 96Q60 116 22 96Z" fill="#6B6A66" stroke="#2B1A12" strokeWidth="4" /><path d="M66 26L82 94" stroke="#A9A79F" strokeWidth="6" /><ellipse cx="60" cy="97" rx="38" ry="11" fill="#2B1A12" /><path d="M60 16V2" stroke="#2B1A12" strokeWidth="8" /></g>;
export default function BellRing({ tier, seed, hint, solved, L, miss, good, done }: PlayProps) {
  const gaps = useMemo(() => bellGaps(tier, rng(seed)), [tier, seed]);
  const [mine, setMine] = useState<number[]>([]), [beat, setBeat] = useState(-1), [mode, setMode] = useState<'off'|'master'|'mine'>('off'), [speed, setSpeed] = useState(2);
  const known = BELL.flatMap((v, i) => (v && !gaps.includes(i) ? [i] : []));
  const ref = useRef({ mine, mode }); ref.current = { mine, mode };
  useEffect(() => {
    if (mode === 'off') { setBeat(-1); return; }
    let i = 0; const tick = () => {
      const on = ref.current.mode === 'master' ? !!BELL[i] : known.includes(i) || ref.current.mine.includes(i);
      setBeat(i); if (i % 3 === 0) drum(); if (on) bell(i === 0); i = (i + 1) % 12;
    };
    tick(); const id = setInterval(tick, [520, 400, 300, 220][speed]); return () => clearInterval(id);
  }, [mode, speed]);
  useEffect(() => { if (solved) setMode('master'); return () => setMode('off'); }, [solved]);
  const flip = (i: number) => { if (known.includes(i)) return; if (mode === 'off') wood(); setMine(m => (m.includes(i) ? m.filter(x => x !== i) : [...m, i])); };
  const check = () => {
    const extra = mine.filter(i => !gaps.includes(i)), lack = gaps.filter(i => !mine.includes(i));
    if (!extra.length && !lack.length) done(L('together')); else miss(extra.length ? L('extra', { n: extra.length }) : L('lack', { n: lack.length }));
  };
  useHintStage(hint, 4, () => setMine(gaps.slice(0, -1)));
  useHintStage(hint, 5, () => { setMine(gaps); if (!solved) done(L('together')); }); void good;
  return <>
    <Stage w={360} h={360} label={L('ring')}>
      <circle cx="180" cy="180" r="176" fill="#8C2F1B" /><circle cx="180" cy="180" r="88" fill="#F2D38B" stroke="#2B1A12" strokeWidth="4" />
      {[0, 3, 6, 9].map(i => { const [a, b] = polar(180, 180, 90, i * 30), [c, d] = polar(180, 180, 100, i * 30); return <path key={i} d={`M${a} ${b}L${c} ${d}`} stroke="#F2D38B" strokeWidth="10" strokeLinecap="round" />; })}
      <g transform="translate(126 118)"><BellArt /></g>
      {beat >= 0 && (() => { const [x, y] = polar(180, 180, 82, beat * 30); return <circle cx={x} cy={y} r="7" fill="#1F5C4D" />; })()}
      {BELL.map((_, i) => { const [x, y] = polar(180, 180, 134, i * 30), k = known.includes(i), m = mine.includes(i), on = mode === 'master' ? !!BELL[i] && beat === i : beat === i && (k || m);
        return <Hit key={i} off={k || solved} on={m} glow={hint >= 3 && gaps.includes(i) && !m} label={L('spot', { n: i + 1 })} onTap={() => flip(i)}>
          <circle cx={x} cy={y} r={on ? 32 : 28} fill={on ? '#FFF6DC' : k ? '#E8B23E' : m || (solved && BELL[i]) ? '#4FA38C' : '#5E1D10'} stroke={k ? '#2B1A12' : '#F2D38B'} strokeWidth="3" strokeDasharray={k || m ? undefined : '6 5'} />
          <text x={x} y={y + 8} textAnchor="middle" fontSize="22" fontWeight="700" fill={k || m || on ? '#2B1A12' : '#F2D38B'}>{i + 1}</text></Hit>; })}
    </Stage>
    <div className="acts"><button type="button" className={`act${mode === 'master' ? ' on' : ''}`} onClick={() => setMode(mode === 'master' ? 'off' : 'master')}>{mode === 'master' ? L('stop') : L('hear')}</button>
      <button type="button" className={`act${mode === 'mine' ? ' on' : ''}`} onClick={() => setMode(mode === 'mine' ? 'off' : 'mine')}>{mode === 'mine' ? L('stop') : L('hearMine')}</button></div>
    <Dial label={L('speed')} value={speed} min={0} max={3} show={L('v' + speed)} onChange={setSpeed} />
    {!solved && <button type="button" className={`go${hint >= 3 && gaps.length === mine.length && gaps.every(g => mine.includes(g)) ? ' glow' : ''}`} onClick={check} disabled={!mine.length}>{L('join')}</button>}
  </>;
}
