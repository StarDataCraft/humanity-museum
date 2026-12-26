import { useState } from 'react';
import type { PlayProps } from '../core/types';
import { Go, Stage, useHintStage } from '../ui/kit';
import { budgetFor, islandAnswer, islandDay, type Kit } from './logic';
import { pluck, wood } from '../core/audio';

export const IslandArt = ({ sun = 2, wind = 2, store = 1, night = false }) => <g><rect width="360" height="190" fill={night ? '#243B5C' : '#BFE0EA'} />{night ? <path d="M300 30a18 18 0 1 0 14 30a22 22 0 0 1 -14 -30Z" fill="#F4E9C4" /> : <circle cx="304" cy="42" r="20" fill="#F2B53C" />}<path d="M0 140H360V190H0Z" fill={night ? '#1A3A56' : '#4F9DB5'} /><path d="M18 152Q60 92 150 96T344 150Q180 178 18 152Z" fill="#7FA462" /><path d="M18 152Q180 178 344 150L336 158Q180 186 28 160Z" fill="#D9C08A" />
  {[150, 178, 206].map((x, i) => <g key={x}><rect x={x} y={114 + i * 5} width="22" height="18" fill="#F4ECDA" stroke="#2A3B45" /><path d={`M${x - 3} ${114 + i * 5}L${x + 11} ${102 + i * 5}L${x + 25} ${114 + i * 5}Z`} fill="#C2563A" stroke="#2A3B45" /><rect x={x + 8} y={120 + i * 5} width="7" height="7" fill={night ? '#F7D774' : '#6C8B98'} /></g>)}
  {[...Array(Math.min(sun, 7)).keys()].map(i => <path key={i} d={`M${44 + i * 16} ${146 - i * 4}l5-13h12l-4 13z`} fill="#22456B" stroke="#DCEBF0" strokeWidth="1.4" />)}
  {[...Array(Math.min(wind, 7)).keys()].map(i => { const x = 248 + (i % 4) * 24, y = 128 + Math.floor(i / 4) * 14 + (i % 4) * 4; return <g key={i} stroke="#F7FAFA" strokeWidth="3" strokeLinecap="round"><path d={`M${x} ${y}V${y - 46}`} /><g className="turbine" style={{ transformOrigin: `${x}px ${y - 46}px` }}><path d={`M${x} ${y - 46}V${y - 64}M${x} ${y - 46}L${x + 15} ${y - 37}M${x} ${y - 46}L${x - 15} ${y - 37}`} /></g></g>; })}
  {[...Array(Math.min(store, 7)).keys()].map(i => <g key={i}><rect x={150 + i * 15} y="146" width="12" height="16" rx="2" fill="#3F7F6B" stroke="#17352D" /><rect x={153 + i * 15} y="143" width="6" height="3" fill="#17352D" /></g>)}</g>;
const KEYS = ['sun', 'wind', 'store'] as const;
export default function Island({ tier, hint, solved, L, miss, good, done }: PlayProps) {
  const budget = budgetFor(tier), best = islandAnswer(tier)!;
  const [kit, setKit] = useState<Kit>({ sun: 1, wind: 1, store: 0, shift: false }), [ran, setRan] = useState(false);
  const used = kit.sun + kit.wind + kit.store, day = islandDay(kit, tier), H = 15;
  const change = (key: 'sun'|'wind'|'store', d: number) => { if (d > 0 && used >= budget) { miss(L('budget')); return; } wood(); setRan(false); setKit(k => ({ ...k, [key]: Math.max(0, k[key] + d) })); };
  const run = () => { setRan(true); pluck(392); const i = day.findIndex(p => p.short > 0); if (i >= 0) miss(L('dark', { t: L('t' + i), n: day[i].short })); else done(L('lit')); };
  useHintStage(hint, 4, () => setKit({ ...best, store: Math.max(0, best.store - 1) }));
  useHintStage(hint, 5, () => { setKit(best); setRan(true); if (!solved) done(L('lit')); }); void good;
  return <>
    <Stage w={360} h={350} y={14} label={L('view')}>
      <IslandArt sun={kit.sun} wind={kit.wind} store={kit.store} /><rect y="190" width="360" height="160" fill="#F2F7F8" />
      {day.map((p, i) => { const x = 14 + i * 86; return <g key={i}><text x={x + 38} y="342" fontSize="17" textAnchor="middle" fill="#17303B">{L('t' + i)}</text>
        {[...Array(p.need).keys()].map(j => { const direct = Math.min(p.need, p.made), src = j < direct ? 'made' : j < direct + p.fromStore ? 'store' : 'short'; return <rect key={j} x={x + 6} y={320 - (j + 1) * H} width="36" height={H - 2.5} rx="2" fill={src === 'made' ? '#E9A92E' : src === 'store' ? '#3F7F6B' : 'none'} stroke={src === 'short' ? '#A3341F' : 'none'} strokeWidth="2.4" strokeDasharray="5 3" />; })}
        {[...Array(p.held).keys()].map(j => <rect key={'h' + j} x={x + 50} y={320 - (j + 1) * 11} width="16" height="9" fill="#3F7F6B" opacity=".55" />)}
        {ran && p.short === 0 && <path d={`M${x + 16} ${304 - p.need * H}l6 7l12-14`} stroke="#1E6B3E" strokeWidth="5" fill="none" />}</g>; })}
      <path d="M8 321H352" stroke="#17303B" strokeWidth="2.5" />
    </Stage>
    <div className="key"><span><i style={{ background: '#E9A92E' }} />{L('kMade')}</span><span><i style={{ background: '#3F7F6B' }} />{L('kStore')}</span><span><i className="gap" />{L('kShort')}</span></div>
    {!solved && <><div className="steppers">{KEYS.map(k => <div key={k} className={hint >= 3 && kit[k] !== best[k] ? 'glow' : ''} data-way={hint >= 3 ? (kit[k] > best[k] ? 'less' : 'more') : undefined}><span>{L(k)}</span><button type="button" aria-label={L('fewer', { k: L(k) })} onClick={() => change(k, -1)}>−</button><strong>{kit[k]}</strong><button type="button" aria-label={L('add', { k: L(k) })} onClick={() => change(k, 1)}>+</button></div>)}</div>
      <button type="button" className={`act line${kit.shift ? ' on' : ''}${hint >= 3 && best.shift !== kit.shift ? ' glow' : ''}`} aria-pressed={kit.shift} onClick={() => { setRan(false); setKit({ ...kit, shift: !kit.shift }); }}><span>{L('shift')}</span><span>{L(kit.shift ? 'yes' : 'no')}</span></button>
      <Go onTap={run}>{L('run', { n: budget - used })}</Go></>}
  </>;
}
