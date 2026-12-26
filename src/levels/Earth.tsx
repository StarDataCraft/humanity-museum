import { useState } from 'react';
import type { PlayProps } from '../core/types';
import { Dial, Go, Stage, polar, useHintStage, usePhase } from '../ui/kit';
import { SHADOW, wedges } from './logic';
import { soft } from '../core/audio';

export default function Earth({ tier, hint, solved, L, miss, good, done, say, phase: tell }: PlayProps) {
  const step = [1.8, 1.2, .6][tier];
  const [a, setA] = useState(0), [phase, setPhase] = useState<0|1>(0), [n, setN] = useState(1);
  const hit = Math.abs(a - SHADOW) < .05, big = a * 3.6; // the drawing exaggerates the curve so it can be seen
  const jump = [10, 5, 5][tier];
  const record = () => { if (!hit) { miss(a < SHADOW ? L('short') : L('long')); return; } soft(); setPhase(1); say(L('slice')); };
  const measure = () => { if (n !== wedges) { miss(n < wedges ? L('few') : L('many')); return; } done(L('answer')); };
  usePhase(tell, phase);
  useHintStage(hint, 4, () => { if (phase === 0) setA(SHADOW); else setN(40); });
  useHintStage(hint, 5, () => { setA(SHADOW); setPhase(1); setN(50); if (!solved) done(L('answer')); });
  const D = 210, cx = 270, y0 = 250, th = big * Math.PI / 180, R = th > .001 ? D / th : 1e6;
  const bx = th > .001 ? cx - R * Math.sin(th) : cx - D, by = th > .001 ? y0 + R - R * Math.cos(th) : y0;
  const h = 62, tx = bx - h * Math.sin(th), ty = by - h * Math.cos(th);
  const sh = (deg: number) => h * Math.tan(deg * 3.6 * Math.PI / 180);
  const along = (d: number): [number, number] => [bx - d * Math.cos(th), by + d * Math.sin(th)];
  if (phase === 0) { const [sx, sy] = along(sh(a)), [mx, my] = along(sh(SHADOW)); return <>
    <Stage w={360} h={380} label={L('twoCities')}>
      <rect width="360" height="400" fill="#F3E3BC" />
      {[...Array(10).keys()].map(i => <path key={i} d={`M${18 + i * 36} 0V${i * 36 + 18 > 340 ? 250 : 190}`} stroke="#E08A2E" strokeWidth="2.6" opacity=".55" strokeDasharray="2 9" strokeLinecap="round" />)}
      <path d={th > .001 ? `M${cx - R * Math.sin(th * 1.5)} ${y0 + R - R * Math.cos(th * 1.5)}A${R} ${R} 0 0 1 ${cx + R * Math.sin(Math.min(th * .5, 1))} ${y0 + R - R * Math.cos(Math.min(th * .5, 1))}L360 400H0Z` : `M0 ${y0}H360V400H0Z`} fill="#C99A52" stroke="#7A5524" strokeWidth="3" />
      <path d={`M${cx} ${y0}V${y0 - h}`} stroke="#3A2A1A" strokeWidth="7" strokeLinecap="round" />
      <path d={`M${bx} ${by}L${tx} ${ty}`} stroke="#3A2A1A" strokeWidth="7" strokeLinecap="round" />
      {(tier < 2 || hint >= 3) && <circle cx={mx} cy={my} r="9" fill="none" stroke="#1F5F8A" strokeWidth="4" />}
      <path d={`M${bx} ${by}L${sx} ${sy}`} stroke="#1D2733" strokeWidth="8" strokeLinecap="round" opacity=".75" />
      {a > 0 && <path d={`M${tx} ${ty}L${tx} ${sy}`} stroke="#E08A2E" strokeWidth="3" />}
      <circle cx={cx} cy={y0 - h - 26} r="0" /><g fontSize="19" fill="#2B1E10" textAnchor="middle"><text x={Math.min(cx, 296)} y="338">{L('syene')}</text><text x={Math.max(bx, 78)} y={Math.min(by + 60, 374)}>{L('alex')}</text></g>
      <g transform="translate(180 34)"><circle r="24" fill="#E08A2E" /><circle r="17" fill="#F7C65B" /></g>
    </Stage>
    <Dial label={L('bend')} value={a} min={0} max={14.4} step={step} ends={[L('flat'), L('round')]} show={a === 0 ? L('noShadow') : L('angle', { n: a.toFixed(1) })} onChange={v => { setA(+v.toFixed(1)); }} />
    <Go onTap={record} glow={hint >= 3 && hit}>{L('matches')}</Go></>; }
  const full = Math.min(n, 60);
  return <>
    <Stage w={360} h={360} label={L('circle')}>
      <rect width="360" height="360" fill="#F3E3BC" /><circle cx="180" cy="180" r="150" fill="#EBD29A" stroke="#7A5524" strokeWidth="3" />
      {[...Array(full).keys()].map(i => { const over = i >= 50, r = over ? 166 : 150, [x1, y1] = polar(180, 180, r, i * SHADOW), [x2, y2] = polar(180, 180, r, (i + 1) * SHADOW); return <path key={i} d={`M180 180L${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}Z`} fill={over ? '#B3392B' : i % 2 ? '#2E7196' : '#5A9CB8'} stroke="#F3E3BC" strokeWidth="1" />; })}
      <circle cx="180" cy="180" r="58" fill="#F3E3BC" /><text x="180" y="176" textAnchor="middle" fontSize="40" fontWeight="700" fill="#2B1E10">{n}</text><text x="180" y="204" textAnchor="middle" fontSize="19" fill="#2B1E10">{L('slices')}</text></Stage>
    <p className="readout">{L('distance', { n: (n * 5000).toLocaleString('en') })}</p>
    {!solved && <><div className="acts four"><button type="button" className="act" onClick={() => setN(Math.max(1, n - jump))}>−{jump}</button><button type="button" className="act" onClick={() => setN(Math.max(1, n - 1))}>−1</button><button type="button" className="act" onClick={() => setN(Math.min(60, n + 1))}>+1</button><button type="button" className={`act${hint >= 3 && n < 50 ? ' glow' : ''}`} onClick={() => setN(Math.min(60, n + jump))}>+{jump}</button></div><Go onTap={measure} glow={hint >= 3 && n === 50}>{L('closed')}</Go></>}
  </>;
}
