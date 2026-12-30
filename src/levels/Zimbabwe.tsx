import { useState } from 'react';
import type { PlayProps } from '../core/types';
import { Choice, Go, useHintStage, usePhase } from './kit';
import { claims, statements, type Find } from './logic';
import { pluck, wood } from '../core/audio';

export const Relic = ({ f }: { f: Find }) => ({
  wall: <g stroke="#4B4A45" strokeWidth="1.6">{[0, 1, 2, 3, 4, 5].map(r => [...Array(6).keys()].map(c => <rect key={`${r}${c}`} x={(c * 20) - (r % 2 ? 10 : 0)} y={18 + r * 13} width="19" height="12" fill={(r * 5 + c) % 3 ? '#A5A298' : '#BDB9AC'} />))}<path d="M0 18L10 8L20 18L30 8L40 18L50 8L60 18L70 8L80 18L90 8L100 18" fill="none" strokeWidth="4" /></g>,
  pot: <g><path d="M20 44Q10 92 50 94T80 44L70 30H30Z" fill="#6B4430" stroke="#2E1D14" strokeWidth="2.4" /><ellipse cx="50" cy="30" rx="20" ry="5" fill="#2E1D14" /><path d="M22 54L32 44L42 54L52 44L62 54L72 44L79 54" fill="none" stroke="#D9B48C" strokeWidth="3" /></g>,
  celadon: <g><path d="M12 60Q30 20 62 28L92 48Q88 80 58 86Q30 84 12 60Z" fill="#8FB59B" stroke="#4E6B5A" strokeWidth="2.4" /><path d="M30 58Q44 42 58 52T82 56M34 70Q50 60 66 70" stroke="#5F8A72" strokeWidth="3" fill="none" /><path d="M12 60L62 28L92 48" stroke="#D9DDD2" strokeWidth="5" fill="none" /></g>,
  beads: <g>{[[22, 40, '#2F6FA8'], [44, 30, '#C0432A'], [66, 38, '#E0B23E'], [82, 56, '#2F6FA8'], [68, 74, '#3E8C62'], [44, 78, '#C0432A'], [24, 64, '#E0B23E'], [48, 54, '#2F6FA8']].map(([x, y, c]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r="10" fill={c as string} stroke="#2A2A2A" /><circle cx={x} cy={y} r="3" fill="#EDE8DC" /></g>)}</g>,
  spindle: <g><circle cx="50" cy="54" r="32" fill="#B87B52" stroke="#5E3A22" strokeWidth="2.4" /><circle cx="50" cy="54" r="7" fill="#EDE8DC" stroke="#5E3A22" strokeWidth="2.4" />{[0, 45, 90, 135, 180, 225, 270, 315].map(a => <path key={a} d="M50 34V26" transform={`rotate(${a} 50 54)`} stroke="#5E3A22" strokeWidth="3" />)}</g>,
  bones: <g fill="#EFE6D0" stroke="#7C6B4A" strokeWidth="2.4"><path d="M16 34Q10 24 20 22Q26 14 32 26L72 60Q86 56 84 68Q88 78 76 76Q68 82 66 70L26 38Q16 42 16 34Z" /><path d="M60 24Q80 14 88 34Q82 28 70 34Z" /><path d="M20 74Q28 62 44 72L40 84H24Z" /></g>,
} as Record<Find, JSX.Element>)[f];
const FINDS: Find[] = ['celadon', 'pot', 'spindle', 'wall', 'beads', 'bones'];
export default function Zimbabwe({ tier, hint, solved, L, miss, good, done, say, phase }: PlayProps) {
  const [seen, setSeen] = useState<Find[]>([]), [k, setK] = useState(-1), [sel, setSel] = useState<Find[]>([]), [open, setOpen] = useState<string[]>([]), [q, setQ] = useState(0);
  const last = statements.slice(0, [1, 2, 4][tier] + (tier === 0 ? 1 : 0)), many = [1, 2, 3][tier];
  const look = (f: Find) => { pluck(290 + FINDS.indexOf(f) * 45); setSeen(s => [...new Set([...s, f])]); say(L('i_' + f)); };
  const c = claims[Math.max(0, Math.min(k, 2))];
  const pickFind = (f: Find) => { wood(); setSel(s => (s.includes(f) ? s.filter(x => x !== f) : [...s.slice(-1), f])); };
  const weigh = () => {
    const bad = sel.find(f => !c.needs.includes(f)); if (bad || sel.length < 2) { miss(bad ? L('weak', { f: L(bad) }) : L('two')); return; }
    good(L('ok_' + c.id)); setSel([]); setK(k + 1);
  };
  const judge = (isOpen: boolean) => { const s = last[q]; if (s.open !== isOpen) { miss(L('r_' + s.id)); return; } setOpen(o => [...o, s.id]); if (q + 1 === last.length) done(L('honest')); else { good(L('r_' + s.id)); setQ(q + 1); } };
  usePhase(phase, k < 0 ? 0 : k < many ? 1 : 2, k < many ? k : q);
  useHintStage(hint, 4, () => { if (k < 0) { setSeen(FINDS); setK(0); } else if (k < many) setSel([c.needs[0]]); });
  useHintStage(hint, 5, () => { setK(many); setQ(last.length - 1); setSeen(FINDS); if (!solved) done(L('honest')); });
  if (k < 0) return <><div className="finds">{FINDS.map(f => <Choice key={f} on={seen.includes(f)} glow={hint >= 3 && !seen.includes(f)} onTap={() => look(f)}><svg viewBox="0 0 100 100" aria-hidden="true"><Relic f={f} /></svg><span>{L(f)}</span></Choice>)}</div>
    <Go onTap={() => { setK(0); say(L('begin')); }} off={seen.length < 6} glow={seen.length === 6}>{seen.length < 6 ? L('look', { n: 6 - seen.length }) : L('ready')}</Go></>;
  if (k < many) return <><p className="claim">{L('c_' + c.id)}</p><div className="finds">{FINDS.map(f => <Choice key={f} on={sel.includes(f)} glow={hint >= 3 && c.needs.includes(f) && !sel.includes(f)} onTap={() => pickFind(f)}><svg viewBox="0 0 100 100" aria-hidden="true"><Relic f={f} /></svg><span>{L(f)}</span></Choice>)}</div><Go onTap={weigh} off={!sel.length}>{L('support')}</Go></>;
  const s = last[q];
  return <><svg className="stage" viewBox="0 0 360 190" role="img" aria-label={L('walls')}><rect width="360" height="190" fill="#CFE0E4" /><path d="M0 130Q90 104 180 126T360 118V190H0Z" fill="#8FA06A" /><path d="M30 166Q30 70 180 66T330 166Q180 190 30 166Z" fill="#A5A298" stroke="#4B4A45" strokeWidth="2" />{[0, 1, 2, 3, 4].map(i => <path key={i} d={`M${34 + i * 2} ${148 - i * 16}Q180 ${168 - i * 18} ${326 - i * 2} ${148 - i * 16}`} fill="none" stroke="#7C7A70" strokeWidth="2" />)}<path d="M214 100Q218 34 232 30Q246 34 250 100Z" fill="#BDB9AC" stroke="#4B4A45" strokeWidth="2" />{[46, 58, 70, 82].map(y => <path key={y} d={`M218 ${y}H246`} stroke="#7C7A70" strokeWidth="2" />)}</svg>
    {!solved && <><p className="claim">{L(s.id)}</p><div className="acts"><button type="button" className={`act${hint >= 3 && !s.open ? ' glow' : ''}`} onClick={() => judge(false)}>{L('strong')}</button><button type="button" className={`act${hint >= 3 && s.open ? ' glow' : ''}`} onClick={() => judge(true)}>{L('stillOpen')}</button></div></>}{void open}</>;
}
