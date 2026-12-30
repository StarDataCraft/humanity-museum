import { useMemo, useState } from 'react';
import type { PlayProps } from '../core/types';
import { Choice, Go, Stage, useHintStage } from './kit';
import { restsOn, rng, shuffle, timbers, type Timber } from './logic';
import { drum, wood } from '../core/audio';

const W = '#B4713C', D = '#6E3D1E', G = '#3F7466', B = '#2F5C86';
const block = (x: number, y: number, w = 26) => <path key={x} d={`M${x - w / 2} ${y - 18}H${x + w / 2}V${y - 7}L${x + w / 2 - 5} ${y}H${x - w / 2 + 5}L${x - w / 2} ${y - 7}Z`} fill={G} stroke="#1F2B28" strokeWidth="1.6" />;
const arm = (y: number, half: number) => <path d={`M${180 - half} ${y - 22}H${180 + half}V${y - 12}Q${180 + half - 4} ${y} ${180 + half - 26} ${y}H${180 - half + 26}Q${180 - half + 4} ${y} ${180 - half} ${y - 12}Z`} fill={W} stroke="#3A2112" strokeWidth="1.8" />;
export function TimberPart({ p, tier }: { p: Timber | 'post'; tier: number }) {
  const tall = tier > 0; const y2 = tall ? 178 : 0;
  switch (p) {
    case 'post': return <g><rect x="156" y="296" width="48" height="104" fill={D} /><path d="M166 296V400M184 296V400" stroke="#53290F" strokeWidth="2" /><rect x="60" y="306" width="240" height="22" fill={W} stroke="#3A2112" strokeWidth="1.8" /></g>;
    case 'cap': return <path d="M150 256H210V280L200 296H160L150 280Z" fill={G} stroke="#1F2B28" strokeWidth="1.8" />;
    case 'jut': return <g><rect x="168" y="232" width="24" height="30" rx="5" fill={B} stroke="#1D2A38" strokeWidth="1.8" /><circle cx="180" cy="247" r="5" fill="#E8DFC8" /></g>;
    case 'arm1': return <g>{arm(258, 70)}</g>;
    case 'blocks1': return <g>{[122, 180, 238].map(x => block(x, 236))}</g>;
    case 'arm2': return arm(218, 112);
    case 'blocks2': return <g>{[80, 130, 180, 230, 280].map(x => block(x, 196))}</g>;
    case 'beam': return tall ? <g><rect x="36" y={y2 - 26} width="288" height="26" fill={W} stroke="#3A2112" strokeWidth="1.8" /><path d={`M60 ${y2 - 13}H300`} stroke="#E3C08D" strokeWidth="3" strokeDasharray="16 12" /></g>
      : <g><rect x="36" y="192" width="288" height="26" fill={W} stroke="#3A2112" strokeWidth="1.8" /><path d="M60 205H300" stroke="#E3C08D" strokeWidth="3" strokeDasharray="16 12" /></g>;
    case 'roof': { const y = tall ? 152 : 192; return <g>
      <path d={`M10 ${y - 4}Q60 ${y - 16} 180 ${y - 16}T350 ${y - 4}L336 ${y - 22}Q250 ${y - 48} 214 ${y - 104}H146Q110 ${y - 48} 24 ${y - 22}Z`} fill="#4A5557" stroke="#22292B" strokeWidth="2" />
      {[...Array(9).keys()].map(i => <path key={i} d={`M${152 + i * 7} ${y - 102}Q${120 + i * 15} ${y - 50} ${34 + i * 36.5} ${y - 14}`} fill="none" stroke="#2C3537" strokeWidth="2.4" />)}
      {[...Array(10).keys()].map(i => <circle key={i} cx={30 + i * 33} cy={y - 11} r="5" fill="#7B8583" stroke="#22292B" strokeWidth="1.4" />)}
      <rect x="138" y={y - 114} width="84" height="12" rx="3" fill="#39433F" /></g>; }
  }
}
const VIEW: Record<Timber, string> = { cap: '130 236 100 72', jut: '140 212 80 66', arm1: '96 220 168 52', blocks1: '96 200 168 52', arm2: '56 180 248 56', blocks2: '56 160 248 52', beam: '24 140 312 90', roof: '0 30 360 180' };
export default function TimberLevel({ tier, seed, hint, solved, L, miss, good, done }: PlayProps) {
  const list = timbers(tier);
  const rack = useMemo(() => shuffle(list, rng(seed)), [seed, tier]);
  const [up, setUp] = useState(0);
  const [shake, setShake] = useState(false);
  const [drop, setDrop] = useState<Timber | null>(null), all = up === list.length;
  const add = (p: Timber) => {
    if (p !== list[up]) { setDrop(p); drum(.5); setTimeout(() => setDrop(null), 1300); const need = restsOn(p, tier); miss(L('needs_' + (need && list.indexOf(need) >= up ? need : 'cap'))); return; }
    wood(); setUp(up + 1); good(up + 1 === list.length ? L('ready') : undefined);
  };
  const test = () => { drum(); drum(0.3); drum(0.6); setShake(true); setTimeout(() => { setShake(false); done(L('held')); }, 1800); };
  useHintStage(hint, 4, () => setUp(u => Math.max(u, Math.min(list.length - 1, u + 2))));
  useHintStage(hint, 5, () => { setUp(list.length); if (!solved) done(L('held')); });
  return <>
    <Stage w={360} h={384} y={tier ? 30 : 70} label={L('frame')}>
      <rect width="360" height="400" fill="none" />
      <path d="M0 372Q80 362 180 372T360 368V400H0Z" fill="#B9B4A2" />
      <g fill="none" stroke="#8D8A7D" strokeWidth="1.6" strokeDasharray="4 6" opacity={hint >= 3 ? 1 : .55}>{!all && <g className="ghost"><TimberPart p={list[up]} tier={tier} /></g>}</g>
      <TimberPart p="post" tier={tier} />
      {drop && <g key={drop} className="tumble" style={{ ['--k' as string]: 4 }}><TimberPart p={drop} tier={tier} /></g>}
      {list.slice(0, up).map((p, i) => <g key={p} className={shake ? 'sway' : 'settle'} style={{ ['--k' as string]: i + 1, transformOrigin: '180px 296px' }}><TimberPart p={p} tier={tier} /></g>)}
    </Stage>
    {!solved && (all ? <Go onTap={test} off={shake} glow>{L('test')}</Go> : <div className="tray wide-tray">{rack.filter(p => list.indexOf(p) >= up).map(p =>
      <Choice key={p} glow={hint >= 3 && p === list[up]} onTap={() => add(p)} label={L(p)}><svg viewBox={VIEW[p]} aria-hidden="true">{p === 'beam' || p === 'roof' ? <TimberPart p={p} tier={1} /> : <TimberPart p={p} tier={2} />}</svg></Choice>)}</div>)}
  </>;
}
