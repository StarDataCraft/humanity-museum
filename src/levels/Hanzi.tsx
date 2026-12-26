import { useMemo, useState } from 'react';
import type { PlayProps } from '../core/types';
import { Choice, useHintStage, usePhase } from '../ui/kit';
import { builds, pictures, rng, sameParts, shuffle } from './logic';
import { pluck, wood } from '../core/audio';

/** Simplified redrawings after the general shapes of early (oracle-bone and bronze) forms. */
export const Old = ({ c }: { c: string }) => <g fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">{({
  '日': <><path d="M50 18Q80 20 80 50T50 82T20 50T50 18Z" /><path d="M44 50H56" /></>,
  '月': <><path d="M34 14Q76 24 70 56Q66 78 44 88Q54 66 48 46Q44 28 34 14Z" /><path d="M56 46V60" /></>,
  '山': <path d="M8 82H92M14 80Q24 42 32 40T46 74Q48 22 54 18T66 72Q72 46 78 46T88 80" />,
  '水': <><path d="M56 10Q36 28 50 46T44 90" /><path d="M26 24V34M22 52V62M28 76V84M74 20V30M78 46V56M70 70V80" /></>,
  '木': <path d="M50 10V90M50 46Q28 42 24 18M50 46Q72 42 76 18M50 62Q32 66 24 88M50 62Q68 66 76 88" />,
  '人': <path d="M58 12Q62 34 52 44Q44 66 42 90M52 44Q38 50 28 66" />,
} as Record<string, JSX.Element>)[c]}</g>;
export default function Hanzi({ tier, seed, hint, solved, L, miss, good, done, say, phase: tell }: PlayProps) {
  const old = useMemo(() => shuffle(pictures, rng(seed)).slice(0, [4, 5, 6][tier]), [seed, tier]);
  const now = useMemo(() => shuffle(old, rng(seed + 3)), [old]);
  const jobs = builds.slice(0, [2, 4, 5][tier]);
  const parts = useMemo(() => shuffle(['日', '月', '木', '人', ...(tier ? ['女', '子'] : [])], rng(seed + 8)), [seed, tier]);
  const [held, setHeld] = useState<string | null>(null), [match, setMatch] = useState<string[]>([]), [k, setK] = useState(0), [mix, setMix] = useState<string[]>([]);
  const phase = match.length < old.length ? 0 : 1, job = jobs[Math.min(k, jobs.length - 1)];
  const join = (c: string) => {
    if (!held) { miss(L('oldFirst')); return; }
    if (held !== c) { miss(L('m_' + held)); return; }
    pluck(300 + match.length * 40); const m = [...match, c]; setMatch(m); setHeld(null); if (m.length === old.length) say(L('nowBuild')); else good(L('is_' + c));
  };
  const add = (c: string) => {
    wood(); const m = [...mix, c]; if (m.length < job.parts.length) { setMix(m); return; }
    if (!sameParts(m, job.parts)) { setMix([]); miss(L('t_' + job.key)); return; }
    setMix([]); const n = k + 1; setK(n); if (n === jobs.length) done(L('b_' + job.key)); else good(L('b_' + job.key));
  };
  usePhase(tell, phase, k);
  useHintStage(hint, 4, () => { if (phase === 0) setMatch(old.slice(0, -1)); else setMix(job.parts.slice(0, -1)); });
  useHintStage(hint, 5, () => { setMatch(old); setK(jobs.length); if (!solved) done(L('b_' + jobs[jobs.length - 1].key)); });
  if (phase === 0) { const goal = held ?? old.find(o => !match.includes(o)); return <>
    <p className="ask">{L('oldRow')}</p><div className="glyphs">{old.map(c => <Choice key={c} on={held === c} off={match.includes(c)} glow={hint >= 3 && !held && c === goal} onTap={() => { wood(); setHeld(c); }} label={L('old', { d: L('d_' + c) })}><svg viewBox="0 0 100 100" aria-hidden="true"><Old c={c} /></svg></Choice>)}</div>
    <p className="ask">{L('newRow')}</p><div className="glyphs">{now.map(c => <Choice key={c} off={match.includes(c)} glow={hint >= 3 && !!held && c === held} onTap={() => join(c)} label={c}><span className="han" lang="zh">{c}</span></Choice>)}</div></>; }
  return <><div className="built" aria-live="polite">{solved ? jobs.map(b => <span key={b.made} className="han" lang="zh">{b.made}</span>) : <>{job.parts.map((_, i) => <span key={i} className={`slot han${mix[i] ? ' full' : ''}`} lang="zh">{mix[i] ?? ''}</span>)}</>}</div>
    {!solved && <><p className="claim">{L('q_' + job.key)}</p><div className="glyphs">{parts.map(c => <Choice key={c} glow={hint >= 3 && job.parts.includes(c) && mix.filter(x => x === c).length < job.parts.filter(x => x === c).length} onTap={() => add(c)} label={`${c}, ${L('is_' + c)}`}><span className="han" lang="zh">{c}</span><small>{L('w_' + c)}</small></Choice>)}</div>
      {mix.length > 0 && <button type="button" className="act quiet" onClick={() => setMix([])}>{L('clear')}</button>}
      {k > 0 && <p className="readout"><span className="han small" lang="zh">{jobs[k - 1].made}</span></p>}</>}</>;
}
