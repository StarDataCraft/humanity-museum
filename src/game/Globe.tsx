import { useEffect, useMemo, useRef, useState } from 'react';
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import { chime, tada, wood } from '../core/audio';
import { go } from '../core/router';
import { useSave } from '../core/store';
import { calm } from '../levels/kit';
import land from '../life/land-110m.json';
import { places } from '../life/places';
import { wordsFor } from '../words/levels';
import { everything } from './order';
import { Icon, Page, fill, useWords } from './ui';

const topo = land as unknown as Parameters<typeof feature>[0], world = feature(topo, (topo.objects as Record<string, never>).land), grid = geoGraticule10();
const ease = (t: number) => 1 - (1 - t) ** 3;
/** Give the globe a push, and see where it stops. */
export default function Globe() {
  const w = useWords(), s = useSave(), [look, setLook] = useState<[number, number]>([105, 25]), [at, setAt] = useState<string | null>(null), [busy, setBusy] = useState(false), raf = useRef(0), drag = useRef<{ x: number; y: number; l: [number, number] } | null>(null);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const { d, g, spots } = useMemo(() => { const p = geoOrthographic().scale(168).translate([180, 180]).rotate([-look[0], -look[1]]).clipAngle(90).precision(.8), path = geoPath(p); return { d: path(world as never) ?? '', g: path(grid) ?? '', spots: everything.filter(e => geoDistance(places[e.id], look) < 1.45).map(e => ({ id: e.id, xy: p(places[e.id])! })) }; }, [look]);
  const where = (id: string) => (id in w.objects ? w.objects[id as keyof typeof w.objects].where : wordsFor(s.lang, id).setting);
  const spin = () => {
    const left = everything.filter(e => !s.found[e.id] && e.id !== at), l = left.length ? left : everything, to = l[Math.floor(Math.random() * l.length)].id, [lon, lat] = places[to], from = look, way = ((lon - from[0]) % 360 + 360) % 360 + 720;
    wood(); setAt(null); const land2 = () => { setLook([((lon + 540) % 360) - 180, lat * .8]); setBusy(false); setAt(to); tada(); };
    if (calm()) { land2(); return; }
    setBusy(true); const t0 = performance.now(), T = 2600; let tick = 0;
    const step = (t: number) => { const k = Math.min(1, (t - t0) / T), e = ease(k); setLook([from[0] + way * e, from[1] + (lat * .8 - from[1]) * e]); const n = Math.floor(e * 14); if (n > tick) { tick = n; wood(); } if (k < 1) raf.current = requestAnimationFrame(step); else land2(); };
    raf.current = requestAnimationFrame(step);
  };
  const route = everything.find(e => e.id === at)?.route ?? '';
  return <Page cls="globepage" read={at ? `${w.globe.here}. ${where(at)}` : w.globe.title}><h1>{w.globe.title}</h1>
    <svg className="stage globe" viewBox="0 0 360 360" role="img" aria-label={fill(w.globe.label, { n: everything.length })} onPointerDown={e => { if (!busy) drag.current = { x: e.clientX, y: e.clientY, l: look }; }} onPointerMove={e => { const o = drag.current; if (o && e.buttons) setLook([o.l[0] - (e.clientX - o.x) * .45, Math.max(-60, Math.min(60, o.l[1] + (e.clientY - o.y) * .35))]); }} onPointerUp={() => { drag.current = null; }}>
      <circle cx="180" cy="180" r="168" fill="#2F7F97" /><path d={g} fill="none" stroke="#5FA6BA" strokeWidth=".8" /><path d={d} fill="#F1E6CE" stroke="#17363B" strokeWidth="1.2" strokeLinejoin="round" /><circle cx="180" cy="180" r="168" fill="none" stroke="#F0C25A" strokeWidth="5" />
      {spots.map(({ id, xy }) => <circle key={id} cx={xy[0]} cy={xy[1]} r={id === at ? 13 : 7} className={id === at ? 'pin' : ''} fill={id === at ? '#D0452F' : s.found[id] ? '#2F6E3A' : '#A3301F'} stroke="#fff" strokeWidth="2.5" />)}</svg>
    {at ? <div className="stopped" role="status"><p>{w.globe.here}</p><h2>{where(at)}</h2><button type="button" className="btn main wide" onClick={() => { chime(); go(route); }}>{w.globe.lift}</button><button type="button" className="btn quiet" onClick={spin}>{w.globe.again}</button></div>
      : <button type="button" className="btn main wide" disabled={busy} onClick={spin}><Icon n="globe" />{busy ? w.globe.spinning : w.globe.spin}</button>}</Page>;
}
