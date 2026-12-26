import { useState } from 'react';
import type { PlayProps } from '../core/types';
import { Choice, Dial, Go, useHintStage, usePhase } from '../ui/kit';
import { snapshot, Pic } from '../ui/kit';
import { soft } from '../core/audio';

export const Case = ({ c }: { c: string }) => ({
  ship: <g><path d="M18 74Q20 96 60 96T104 70L98 68L94 74Z" fill="#8C5A33" stroke="#3A2412" strokeWidth="2" /><path d="M40 78l12 0M62 78h14M32 86h14M56 87h16M80 84h10" stroke="#E9C98F" strokeWidth="4" /><path d="M58 72V16" stroke="#3A2412" strokeWidth="4" /><path d="M30 24H86Q92 44 86 60H30Q38 42 30 24Z" fill="#EDE3CF" stroke="#3A2412" strokeWidth="2" /><path d="M31 36H88M32 48H88" stroke="#5A4A78" strokeWidth="3" /></g>,
  shrine: <g><path d="M28 60H92V92H28Z" fill="#E3BE86" stroke="#5A3D1E" strokeWidth="2" /><path d="M40 60V96M60 60V96M80 60V96" stroke="#5A3D1E" strokeWidth="4" /><path d="M14 60L34 28H86L106 60Z" fill="#A98B52" stroke="#5A3D1E" strokeWidth="2" /><path d="M34 32L22 12M86 32L98 12M30 28L42 10M90 28L78 10" stroke="#5A3D1E" strokeWidth="4" />{[44, 54, 64, 74].map(x => <ellipse key={x} cx={x} cy="27" rx="4" ry="5" fill="#D9B45A" stroke="#5A3D1E" />)}</g>,
  mosque: <g><path d="M10 96V52H110V96Z" fill="#C08A55" stroke="#6B4322" strokeWidth="2" />{[24, 52, 80].map(x => <path key={x} d={`M${x} 96V34Q${x + 8} 20 ${x + 16} 34V96Z`} fill="#D09A64" stroke="#6B4322" strokeWidth="2" />)}{[24, 52, 80].flatMap(x => [44, 58, 72].map(y => <path key={`${x}${y}`} d={`M${x + 1} ${y}h-6M${x + 15} ${y}h6`} stroke="#4A2E16" strokeWidth="3" />))}<path d="M56 96V82H64V96" fill="#4A2E16" /></g>,
  recipe: <g><path d="M22 14H86L98 26V100H22Z" fill="#F5EEDC" stroke="#6B5A3A" strokeWidth="2" /><path d="M34 32H76M34 44H86M34 56H82M34 68H86M34 80H64" stroke="#5A4A78" strokeWidth="3" /><path d="M44 54l22 6M70 76q8 8 16 0" stroke="#B3392B" strokeWidth="3" fill="none" /><circle cx="78" cy="88" r="8" fill="#C98A4B" opacity=".5" /></g>,
  you: <g><circle cx="36" cy="48" r="13" fill="#D9A77A" stroke="#4A2E16" strokeWidth="2" /><path d="M20 96Q20 64 36 64T52 96Z" fill="#C24A4F" stroke="#4A2E16" strokeWidth="2" /><circle cx="78" cy="32" r="16" fill="#C9966B" stroke="#4A2E16" strokeWidth="2" /><path d="M62 32Q60 14 78 14T94 32Q88 22 78 22T62 32Z" fill="#D8D8D8" stroke="#4A2E16" strokeWidth="2" /><path d="M54 96Q54 52 78 52T102 96Z" fill="#33608C" stroke="#4A2E16" strokeWidth="2" /></g>,
} as Record<string, JSX.Element>)[c];
const WHY = ['stuff', 'shape', 'use', 'care', 'name'];
export default function SameThing({ tier, hint, solved, L, say, done, keep, phase }: PlayProps) {
  const cases = ['ship', 'shrine', 'mosque', 'recipe', 'you'].slice(0, [3, 4, 5][tier]);
  const [k, setK] = useState(0), [v, setV] = useState(3), [why, setWhy] = useState<string[]>([]), [stage, setStage] = useState<0|1>(0), [log, setLog] = useState<{ c: string; v: number; why: string[] }[]>([]);
  const c = cases[Math.min(k, cases.length - 1)];
  const listen = () => { soft(); setStage(1); say(L('v_' + c)); };
  const settle = () => {
    const l = [...log, { c, v, why }]; setLog(l); setWhy([]); setV(3); setStage(0);
    if (k + 1 < cases.length) { setK(k + 1); say(L('nextCase')); } else { setK(k + 1); done(L('thanks')); setTimeout(() => { const s = document.querySelector<SVGSVGElement>('#line-svg'); keep(snapshot(s), L('mine')); }, 120); }
  };
  usePhase(phase, 0, k);
  useHintStage(hint, 4, () => { if (!why.length) setWhy(['care']); });
  useHintStage(hint, 5, () => { if (!solved) { setLog(l => (l.length ? l : [{ c, v, why }])); setK(cases.length); done(L('thanks')); } });
  if (solved || k >= cases.length) return <svg id="line-svg" className="stage" viewBox="0 0 360 340" role="img" aria-label={L('yourLine')}><rect width="360" height="340" fill="#F1ECE2" /><path d="M30 300H330" stroke="#5A4A78" strokeWidth="5" strokeLinecap="round" />{[1, 2, 3, 4, 5].map(i => <circle key={i} cx={30 + (i - 1) * 75} cy="300" r="6" fill="#5A4A78" />)}
    {log.map((e, i) => { const at = 30 + (e.v - 1) * 75, up = log.slice(0, i).filter(x => x.v === e.v).length; return <g key={e.c} transform={`translate(${Math.min(290, Math.max(4, at - 32))} ${222 - up * 68}) scale(.56)`}><Case c={e.c} /></g>; })}</svg>;
  return <>
    <div className="case"><Pic size={190} vb="0 0 120 108"><Case c={c} /></Pic><p>{L('s_' + c)}</p></div>
    <Dial label={L('is')} value={v} min={1} max={5} onChange={setV} ends={[L('same'), L('other')]} show={L('p' + v)} />
    {stage === 0 ? <><p className="ask">{L('why')}</p><div className="tags">{WHY.map(w => <Choice key={w} wide on={why.includes(w)} onTap={() => setWhy(a => (a.includes(w) ? a.filter(x => x !== w) : [...a, w]))}>{L(w)}</Choice>)}</div><Go onTap={listen} off={!why.length}>{L('listen')}</Go></>
      : <><blockquote>{L('v_' + c)}</blockquote><Go onTap={settle}>{L('settle')}</Go></>}
  </>;
}
