import { useState } from 'react';
import type { PlayProps } from '../core/types';
import { Hit, Stage, useHintStage } from '../ui/kit';
import { ROADS, journeys, roadsFrom, route, type Oasis } from './logic';
import { wood } from '../core/audio';

const AT: Record<Oasis, [number, number]> = { guzang: [326, 292], dunhuang: [272, 226], loulan: [210, 210], turfan: [236, 116], miran: [212, 284], kucha: [168, 130], aksu: [128, 158], khotan: [142, 306], yarkand: [98, 268], kashgar: [84, 206], ferghana: [58, 134], samarkand: [26, 196] };
export const Camel = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-22 0L-20 -16Q-24 -28 -12 -28Q-10 -40 -4 -28Q2 -28 5 -40Q9 -28 14 -28Q18 -28 20 -36L22 -46L32 -46L31 -39L26 -38Q26 -18 17 -16L18 0H13L12 -14H-13L-16 0Z" fill="#7B4A22" stroke="#3A2110" strokeWidth="1.4" /><path d="M-10 -29H9V-18H-10Z" fill="#B3392B" /></g>;
export default function Caravan({ tier, seed, hint, solved, L, miss, good, done }: PlayProps) {
  const j = journeys[tier][seed % 2];
  const [path, setPath] = useState<{ at: Oasis; w: number }[]>([{ at: 'guzang', w: j.cap }]);
  const { at, w } = path[path.length - 1], next = roadsFrom(at, j), plan = route(j, at, w) ?? [];
  const step = (to: Oasis, d: number) => {
    if (d > w) { miss(L('dry', { d, w })); return; }
    wood(); setPath([...path, { at: to, w: j.dry.includes(to) ? w - d : j.cap }]);
    if (to === 'samarkand') done(L('home')); else if (!route(j, to, j.dry.includes(to) ? w - d : j.cap)) miss(L('stuck', { place: L(to) })); else good(L('n_' + to));
  };
  const back = () => { if (path.length > 1) { wood(); setPath(path.slice(0, -1)); } };
  const run = (upto: number) => { let cur = path; const full = route(j)!; cur = [{ at: 'guzang', w: j.cap }]; for (const o of full.slice(1, upto)) { const p = cur[cur.length - 1], d = roadsFrom(p.at, j).find(r => r.to === o)!.d; cur = [...cur, { at: o, w: j.dry.includes(o) ? p.w - d : j.cap }]; } setPath(cur); };
  useHintStage(hint, 4, () => run(Math.ceil(route(j)!.length * .7)));
  useHintStage(hint, 5, () => { run(99); if (!solved) done(L('home')); });
  return <>
    <Stage w={360} h={350} label={L('map')}>
      <rect width="360" height="350" fill="#E8CFA0" /><path d="M110 190Q170 172 236 170Q262 200 236 252Q180 276 118 250Q96 222 110 190Z" fill="#F4E3BC" />
      {[...Array(9).keys()].map(i => <path key={i} d={`M${126 + (i % 3) * 38} ${198 + Math.floor(i / 3) * 20}q8-7 16 0t16 0`} stroke="#D0AE70" strokeWidth="2.4" fill="none" />)}
      {[[20, 90], [60, 78], [104, 92], [150, 74], [196, 60], [60, 316], [100, 332], [180, 338], [240, 330], [290, 340]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x - 20} ${y + 14}L${x} ${y - 14}L${x + 20} ${y + 14}Z`} fill="#A98B62" stroke="#7B5E3A" strokeWidth="1.4" />)}
      {ROADS.map(([a, b, d]) => { const shut = j.shut.some(([x, y]) => x === a && y === b), [x1, y1] = AT[a], [x2, y2] = AT[b], on = path.some((p, i) => i && ((p.at === a && path[i - 1].at === b) || (p.at === b && path[i - 1].at === a)));
        return <g key={a + b}><path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={on ? '#B3392B' : '#6E5230'} strokeWidth={on ? 6 : 3} strokeDasharray={on ? undefined : '3 7'} strokeLinecap="round" opacity={shut ? .25 : 1} />{shut ? <path d={`M${(x1 + x2) / 2 - 9} ${(y1 + y2) / 2 - 9}l18 18m0-18l-18 18`} stroke="#6B3A2A" strokeWidth="4" /> : <g><circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} r="11" fill="#F4E3BC" stroke="#6E5230" /><text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 6} fontSize="17" fontWeight="700" textAnchor="middle" fill="#3A2110">{d}</text></g>}</g>; })}
      {(Object.keys(AT) as Oasis[]).map(o => { const [x, y] = AT[o], n = next.find(r => r.to === o), dry = j.dry.includes(o);
        const body = <g><circle cx={x} cy={y} r={o === 'samarkand' || n ? 15 : 10} fill={o === at ? '#B3392B' : dry ? '#C9A46A' : '#1F7A8C'} stroke={dry ? '#6B3A2A' : '#F8EED6'} strokeWidth="3" strokeDasharray={dry ? '4 3' : undefined} />{o === 'samarkand' && <path d={`M${x - 8} ${y + 6}V${y - 2}Q${x} ${y - 14} ${x + 8} ${y - 2}V${y + 6}Z`} fill="#F8EED6" />}</g>;
        return n && !solved ? <Hit key={o} glow={hint >= 3 && plan[1] === o} label={L('go', { place: L(o), d: n.d })} onTap={() => step(o, n.d)}><circle cx={x} cy={y} r="26" fill="#fff" fillOpacity=".01" />{body}</Hit> : <g key={o}>{body}</g>; })}
      <Camel x={AT[at][0]} y={AT[at][1] - 10} s={.8} />
      <g transform="translate(14 14)">{[...Array(j.cap).keys()].map(i => <path key={i} d={`M${i * 27 + 3} 6H${i * 27 + 19}L${i * 27 + 22} 14Q${i * 27 + 24} 34 ${i * 27 + 11} 34T${i * 27} 14Z`} fill={i < w ? '#1F7A8C' : 'none'} stroke="#3A2110" strokeWidth="2.4" />)}</g>
    </Stage>
    {!solved && <><p className="readout">{L('here', { place: L(at), w })}{j.dry.includes(at) ? ' ' + L('noWater') : ''}</p>
      <div className="list">{next.filter(r => path.length < 2 || path[path.length - 2].at !== r.to).map(r => <button key={r.to} type="button" className={`act line${hint >= 3 && plan[1] === r.to ? ' glow' : ''}`} onClick={() => step(r.to, r.d)}><span>{L(r.to)}</span><span>{L('days', { d: r.d })}{j.dry.includes(r.to) ? ' · ' + L('wellDry') : ''}</span></button>)}
        {path.length > 1 && <button type="button" className="act line quiet" onClick={back}>{L('back')}</button>}</div></>}
  </>;
}
