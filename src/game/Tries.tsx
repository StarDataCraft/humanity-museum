import { useEffect, useRef, useState } from 'react';
import { chime, drum, soft, wood } from '../core/audio';
import { Chart, Cord, Dodeca, Goggles, GogglesShape, ISLES, Maze, Snow, STICKS } from './Art';
import { PAN, SACKS, SEEN, SLITS, inSlit } from './objects';
import { Stage, fill, useWords } from './ui';

export interface TryProps { onDone: () => void; label: string }
/** Hold the carved strip to your eyes and search the snow. */
function TryGoggles({ onDone, label }: TryProps) {
  const w = useWords(), [up, setUp] = useState(false), [pan, setPan] = useState(PAN.start), [seen, setSeen] = useState<number[]>([]);
  useEffect(() => {
    if (!up) return; const now = SEEN.flatMap((x, i) => (inSlit(x, pan) && !seen.includes(i) ? [i] : []));
    if (now.length) { chime(); const s = [...seen, ...now]; setSeen(s); if (s.length === 3) onDone(); }
  }, [up, pan, seen]); // eslint-disable-line
  const move = (d: number) => { wood(); setPan(p => Math.max(PAN.min, Math.min(PAN.max, p + d * PAN.step))); };
  return <><Stage label={label}>
    <clipPath id="view"><rect width="360" height="300" rx="10" /></clipPath><g clipPath="url(#view)"><g className="pan" style={{ transform: `translateX(${-pan}px)` }}><Snow /></g>
      {!up ? <><rect width="360" height="300" fill="#fff" opacity=".93" /><circle cx="250" cy="50" r="90" fill="#fff" /><g transform="translate(90 214) scale(.5)"><Goggles back /></g></>
        : <><defs><mask id="slits"><rect width="360" height="300" fill="#fff" />{SLITS.map(([a, b]) => <rect key={a} x={a} y="118" width={b - a} height="60" rx="28" fill="#000" />)}</mask></defs><g mask="url(#slits)"><rect width="360" height="300" fill="#1C140A" /><g transform="translate(-90 -62) scale(1.5)"><path d={GogglesShape} fill="#4A3A22" /></g></g></>}</g></Stage>
    <p className="note" role="status">{!up ? w.goggles.glare : seen.length ? `${fill(w.goggles.found, { n: seen.length })}: ${seen.map(i => w.goggles.things[i]).join(', ')}` : w.goggles.look}</p>
    <div className="three"><button type="button" className="btn" disabled={!up || pan <= PAN.min} onClick={() => move(-1)}>← {w.goggles.left}</button><button type="button" className={`btn${up ? '' : ' main'}`} onClick={() => { soft(); setUp(!up); }}>{up ? w.goggles.down : w.goggles.up}</button><button type="button" className="btn" disabled={!up || pan >= PAN.max} onClick={() => move(1)}>{w.goggles.right} →</button></div></>;
}
/** Turn the frame until the bent sticks lie along the swells. */
function TryChart({ onDone, label }: TryProps) {
  const w = useWords(), [r, setR] = useState(5), fit = r % 8 === 0;
  const turn = () => { wood(); const n = r + 1; setR(n); if (n % 8 === 0) { chime(); onDone(); } };
  const isles = ISLES.map(([x, y]) => <g key={`${x}${y}`} transform={`translate(${x} ${y})`} opacity={fit ? 1 : .55}><ellipse rx="19" ry="10" fill="#E9D29A" /><ellipse cy="-3" rx="12" ry="6" fill="#3F8F5E" />{fit && <path d="M0 -4Q3 -18 -1 -28M-1 -28q-12-4-16 5M-1 -28q12-6 17 4M-1 -28q-2-9 5-13" stroke="#8FE0A0" strokeWidth="4" fill="none" strokeLinecap="round" />}</g>);
  return <><Stage label={label}><rect width="360" height="300" rx="10" fill="#0A3C52" /><g className="swell2" fill="none" stroke="#7CC3D6" strokeLinecap="round">{STICKS.swell.map(d => <g key={d}><path d={d} strokeWidth="16" opacity=".35" /><path d={d} strokeWidth="4" /></g>)}</g>
    {!fit && isles}
    <g className="spin" style={{ transform: `rotate(${r * 45}deg)`, transformOrigin: '180px 152px' }} opacity={fit ? .8 : 1}><Chart lit={fit} /></g>{fit && isles}</Stage>
    <button type="button" className={`btn wide${fit ? '' : ' main'}`} disabled={fit} onClick={turn}>{fit ? w.chart.fit : w.chart.spin}</button></>;
}
/** Light the powder and watch the night go by. */
function TryIncense({ onDone, label }: TryProps) {
  const w = useWords(), [k, setK] = useState(0), sky = ['#D9743A', '#4A3A6B', '#22305C', '#16224A', '#0E1838', '#2B3A66', '#C78A7A', '#A9D3E4'][k], last = k === 7;
  const burn = () => { soft(); const n = k + 1; setK(n); if (n === 7) { chime(); onDone(); } };
  return <><div className="pair"><svg className="stage" viewBox="0 0 360 360" role="img" aria-label={label}><Maze f={k / 7} /></svg>
    <svg className="stage" viewBox="0 0 180 220" role="img" aria-label={w.incense.times[k]}><rect x="8" y="8" width="164" height="204" rx="6" fill={sky} stroke="#5A2314" strokeWidth="12" />{k > 0 && k < 6 && [...Array(14).keys()].map(i => <circle key={i} cx={24 + (i * 47) % 134} cy={22 + (i * 31) % 90} r="1.8" fill="#FFF3CF" />)}{k === 0 || k === 7 ? <circle cx={k ? 130 : 44} cy="128" r="20" fill="#FFE08A" /> : k < 6 && <circle cx={36 + k * 18} cy={60 - Math.sin(k / 6 * 3) * 24} r="12" fill="#FFF3CF" />}
      <path d="M14 206V150L46 124L78 150V206ZM86 206V160L118 136L150 160V206Z" fill="#1B1420" /><path d="M150 206V170H166V206Z" fill="#1B1420" /><rect x="36" y="166" width="20" height="22" fill={k > 0 && k < 3 ? '#FFC95C' : '#3A2C3A'} /><rect x="108" y="174" width="20" height="20" fill={k === 1 || k === 6 ? '#FFC95C' : '#3A2C3A'} />{k >= 5 && <path d="M96 108q8-9 15 0q8-9 15 0" stroke="#1B1420" strokeWidth="4" fill="none" />}</svg></div>
    <p className="note big" role="status">{w.incense.times[k]}</p><button type="button" className={`btn wide${last ? '' : ' main'}`} disabled={last} onClick={burn}>{w.incense.burn}</button></>;
}
/** Work out the old cord by tying your own. */
function TryKhipu({ onDone, label }: TryProps) {
  const w = useWords(), [n, setN] = useState(4), [carry, setCarry] = useState(false), ok = n === SACKS, done = useRef(false);
  const add = (d: number) => { wood(); const m = Math.max(1, Math.min(39, n + d)); if (m === 10) setCarry(true); setN(m); if (m === SACKS && !done.current) { done.current = true; chime(); onDone(); } };
  return <><Stage label={label} h={290}><rect width="360" height="290" rx="10" fill="#F9E6B4" /><path d="M14 34H346" stroke="#2B1809" strokeWidth="16" strokeLinecap="round" /><path d="M14 34H346" stroke="#A87C46" strokeWidth="11" strokeLinecap="round" /><Cord x={62} y={34} n={SACKS} c="#D9C08A" len={216} w={9} /><Cord x={142} y={34} n={n} c="#C24A34" len={216} w={9} />
    <text x="62" y="280" textAnchor="middle" fontSize="16" fill="#2B1809">{w.khipu.old}</text><text x="142" y="280" textAnchor="middle" fontSize="16" fill="#2B1809">{w.khipu.yours}</text>
    {[...Array(n).keys()].map(i => <path key={i} d={`M${206 + (i % 6) * 24} ${264 - Math.floor(i / 6) * 28}q-5-20 6-23h7q11 3 6 23z`} fill={ok ? '#8FB06A' : '#D9B577'} stroke="#5B3F1C" strokeWidth="1.8" />)}</Stage>
    <p className="note" role="status">{carry && n >= 10 && n < 13 ? w.khipu.carry : `${w.khipu.sacks}: ${n}`}</p><div className="four">{[-10, -1, 1, 10].map(d => <button key={d} type="button" className="btn" disabled={ok || n + d < 1 || n + d > 39} onClick={() => add(d)}>{d > 0 ? '+' : '−'}{Math.abs(d)}</button>)}</div></>;
}
/** Try four ideas. None of them quite works. */
function TryDodeca({ onDone, label }: TryProps) {
  const w = useWords(), [k, setK] = useState(-1), [seen, setSeen] = useState<number[]>([]);
  const go = (i: number) => { if (i === 1) drum(); else soft(); setK(i); const s = [...new Set([...seen, i])]; setSeen(s); if (s.length >= 3) onDone(); };
  const view: [number, number] = k === 2 ? [0, .553] : k === 1 ? [1.3, .9] : [.5, .35];
  return <><Stage label={label}><ellipse cx="180" cy="270" rx="100" ry="11" fill="#000" opacity=".25" /><g className={k === 1 ? 'wobble' : ''}><Dodeca a={view[0]} b={view[1]} /></g>
    {k === 0 && <g><path d="M164 66V4H196V66Z" fill="#F4ECD2" stroke="#7A6A4A" strokeWidth="2.5" /><path d="M180 6Q164 -14 180 -34Q196 -14 180 6Z" fill="#F9A63A" transform="translate(0 8) scale(1 .8)" /></g>}{k === 2 && <g><circle cx="180" cy="146" r="34" fill="#BFE0EA" /><path d="M146 156q34-18 68 0v10q-34 24-68 0z" fill="#6E8748" /></g>}
    {k === 3 && <g fill="none" stroke="#D0452F" strokeWidth="6" strokeLinecap="round"><path d="M118 92Q180 62 242 92Q262 146 240 206Q180 236 122 206Q98 146 118 92M118 92q-14-8-6-18t16 6M242 92q14-8 6-18t-16 6" /><path d="M240 206Q300 240 344 226" /><path d="M150 120q30 40 60 0v60q-30 26-60 0z" fill="#D0452F" stroke="#8C2716" strokeWidth="3" strokeDasharray="4 4" /></g>}</Stage>
    <p className="note" role="status">{k < 0 ? w.objects.dodeca.try[1] : w.dodeca.says[k]}</p><div className="two">{w.dodeca.tries.map((x, i) => <button key={x} type="button" className={`btn${k === i ? ' main' : ''}`} aria-pressed={k === i} onClick={() => go(i)}>{x}{seen.includes(i) ? ' ✓' : ''}</button>)}</div></>;
}
export const tries = { goggles: TryGoggles, chart: TryChart, incense: TryIncense, khipu: TryKhipu, dodeca: TryDodeca };
