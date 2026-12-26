import { useMemo, useRef, useState } from 'react';
import { geoGraticule10, geoOrthographic, geoPath, geoDistance } from 'd3-geo';
import { feature } from 'topojson-client';
import land from '../content/land-110m.json';
import { t, textOf } from '../core/i18n';
import { go } from '../core/router';
import { useStore } from '../core/store';
import { experiences, regions } from '../content/meta';
import { roadmap } from '../content/roadmap';
import type { RegionId } from '../core/types';
import { Framed, Page } from './parts';

const topo = land as unknown as Parameters<typeof feature>[0];
const world = feature(topo, (topo.objects as Record<string, never>).land);
const grid = geoGraticule10();
export function Atlas() {
  const s = useStore(), [look, setLook] = useState<[number, number]>([118, 24]), [reg, setReg] = useState<RegionId>('east-asia'), drag = useRef<{ x: number; y: number; l: [number, number] } | null>(null);
  const { d, g, spots } = useMemo(() => {
    const p = geoOrthographic().scale(172).translate([180, 180]).rotate([-look[0], -look[1] * .8]).clipAngle(90).precision(.6), path = geoPath(p), c: [number, number] = [look[0], look[1] * .8];
    return { d: path(world as never) ?? '', g: path(grid) ?? '', spots: experiences.filter(e => geoDistance(e.place, c) < 1.45).map(e => ({ e, at: p(e.place)! })) };
  }, [look]);
  const nearest = (lon: number) => regions.reduce((a, b) => { const f = (x: number) => Math.abs(((x - lon + 540) % 360) - 180); return f(b.look[0]) < f(a.look[0]) ? b : a; });
  const turn = (deg: number) => { const lon = ((look[0] + deg + 540) % 360) - 180; setLook([lon, look[1]]); setReg(nearest(lon).id); };
  const list = experiences.filter(e => e.region === reg), plan = roadmap.filter(r => r.region === reg);
  return <Page title={t('atlasTitle')} read={`${t('atlasTitle')}. ${t('atlasText')} ${t(`r.${reg}`)}. ${list.map(e => textOf(e.id).title).join('. ')}.`} wide><p className="lead">{t('atlasText')}</p>
    <div className="atlas"><div><svg className="globe" viewBox="0 0 360 360" role="img" aria-label={t('globe')} onPointerDown={e => { drag.current = { x: e.clientX, y: e.clientY, l: look }; }} onPointerMove={e => { const o = drag.current; if (o && e.buttons) setLook([o.l[0] - (e.clientX - o.x) * .45, Math.max(-70, Math.min(70, o.l[1] + (e.clientY - o.y) * .35))]); }} onPointerUp={() => { drag.current = null; }}>
      <circle cx="180" cy="180" r="172" fill="#B9CFCF" stroke="var(--ink)" strokeWidth="2.5" /><path d={g} fill="none" stroke="#8FABAE" strokeWidth=".8" /><path d={d} fill="#F2E8D2" stroke="var(--ink)" strokeWidth="1.4" strokeLinejoin="round" />
      {spots.map(({ e, at }) => <g key={e.id} style={{ cursor: 'pointer' }} onClick={() => { setReg(e.region); go('play-' + e.id); }}><circle cx={at[0]} cy={at[1]} r="17" fill="transparent" /><circle cx={at[0]} cy={at[1]} r={e.region === reg ? 9 : 6.5} fill={s.progress[e.id] ? '#A3502F' : e.region === reg ? '#F2E8D2' : '#D9C9A4'} stroke="var(--ink)" strokeWidth="2.6" /></g>)}</svg>
      <div className="acts" dir="ltr"><button type="button" className="act" onClick={() => turn(-40)}>← {t('west')}</button><button type="button" className="act" onClick={() => turn(40)}>{t('east')} →</button></div></div>
      <div><div className="regionpick">{regions.map(r => <button key={r.id} type="button" className={reg === r.id ? 'on' : ''} aria-pressed={reg === r.id} onClick={() => { setReg(r.id); setLook(r.look); }}>{t(`r.${r.id}`)}</button>)}</div>
        <h2>{t(`r.${reg}`)}</h2><div className="places">{list.map(e => <button key={e.id} type="button" className="placeitem" onClick={() => go('play-' + e.id)}><span className="thumb"><Framed id={e.id} sketch={!s.progress[e.id]} /></span><span><strong>{textOf(e.id).title}</strong><small>{textOf(e.id).setting}</small></span></button>)}</div>
        <details className="planned"><summary>{t('plannedCount', { n: plan.length })}</summary><p>{t('plannedNote')}</p><ul>{plan.map(p => <li key={p.title}>{p.title}{p.consult && <small> {t('needsGuidance')}</small>}</li>)}</ul></details></div></div></Page>;
}
