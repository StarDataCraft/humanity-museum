import { useRef, useState } from 'react';
import { t } from '../core/i18n';
import { go } from '../core/router';
import { useStore } from '../core/store';
import { wood, soft } from '../core/audio';
import { Dial, Hit, snapshot } from '../ui/kit';
import { Page } from '../ui/parts';
import { MemoryForm } from './Album';
import { itemName } from './names';
import { items } from './items';
import { DECADES, scenes, type SceneDef } from './scenes';

const Thing = ({ id, s }: { id: string; s: number }) => <g transform={`scale(${s})`}>{items[id].art}</g>;
export function Scene({ id }: { id: string }) {
  const def = scenes.find(x => x.id === id)!;
  return def.kind === 'letter' ? <Letter def={def} /> : <Maker def={def} />;
}
function Maker({ def }: { def: SceneDef }) {
  const life = useStore().life, [put, setPut] = useState<Record<number, string>>({}), [held, setHeld] = useState<string | null>(null), [order, setOrder] = useState<number[]>([]), [q, setQ] = useState(0), [mine, setMine] = useState(life.decades.length > 0), [pic, setPic] = useState(''), [say, setSay] = useState('');
  const [dec, setDec] = useState(() => DECADES.indexOf([...life.decades].sort()[0] ?? 1970));
  const svg = useRef<SVGSVGElement>(null), d = DECADES[dec], room = def.kind === 'room';
  const prompt = t(`q.${def.id}.${q % def.prompts}` as 'q.room.0'), title = t(`sc.${def.id}` as 'sc.room');
  const inTime = (x: string) => !life.decades.length || life.decades.some(y => items[x].span[0] <= y && items[x].span[1] >= y);
  const shelf = [...def.items].sort((a, b) => (mine ? +inTime(b) - +inTime(a) : 0));
  const offered = room ? def.slots!.map(l => l.find(x => items[x].span[0] <= d && items[x].span[1] >= d)) : [];
  const drop = (i: number) => { wood(); if (put[i]) { const n = { ...put }; delete n[i]; setPut(n); setOrder(o => o.filter(x => x !== i)); return; } if (!held) { setSay(t('tapPlace')); return; } setPut({ ...put, [i]: held }); setOrder(o => [...o, i]); setSay(''); setHeld(null); };
  const own = (i: number, x: string) => { wood(); setPut(p => { const n = { ...p }; if (n[i] === x) delete n[i]; else n[i] = x; return n; }); };
  if (pic) return <Page title={title} back="life" read={prompt}><MemoryForm start={{ picture: pic, prompt, title: room ? t('roomOf', { d }) : title, scene: def.id, when: room ? `${d}s` : '' }} onSaved={m => go('memory-' + m.id)} /></Page>;
  const c = 30 * def.scale;
  return <Page title={title} back="life" read={`${title}. ${t(`st.${def.id}` as 'st.room')} ${prompt}`}><p>{t(`st.${def.id}` as 'st.room')}</p>
    {room && <Dial label={t('decades')} value={dec} min={0} max={8} show={`${d}s`} onChange={setDec} />}
    <svg ref={svg} className="stage" viewBox={`0 0 ${def.w} ${def.h}`} role="group" aria-label={title}>{def.ground}
      {def.path && order.length > 1 && <path d={'M' + order.map(i => `${def.spots[i][0] + 30} ${def.spots[i][1] + 34}`).join('L')} fill="none" stroke="#A8482A" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 14" />}
      {def.spots.map(([x, y], i) => { const what = put[i], ghost = room && !what ? offered[i] : undefined, show = what ?? ghost;
        if (room && !show) return null;
        return <Hit key={i} on={!!what} label={show ? itemName(show) : t('nothingThere')} transform={`translate(${x} ${y})`} onTap={() => (room ? own(i, show!) : drop(i))}><rect width={c * 2} height={c * 2} rx="8" fill="#fff" fillOpacity={what ? .01 : room ? .01 : .32} stroke={!what && !room ? '#2B2620' : 'none'} strokeWidth="1.8" strokeDasharray="6 6" data-ui={what ? undefined : ''} />
          {show && <g opacity={what ? 1 : .42} data-ui={what ? undefined : ''}><Thing id={show} s={def.scale} /></g>}</Hit>; })}</svg>
    <p className="readout" role="status">{say || (room ? (Object.keys(put).length ? t('putAway') : t('tapHad')) : held ? itemName(held) : Object.keys(put).length ? t('putAway') : t('tapPlace'))}</p>
    {!room && <div className="tray items">{shelf.map(x => <button key={x} type="button" className={`choice${held === x ? ' on' : ''}`} aria-pressed={held === x} aria-label={itemName(x)} onClick={() => { wood(); setHeld(held === x ? null : x); }}><svg viewBox="0 0 60 60" aria-hidden="true">{items[x].art}</svg></button>)}</div>}
    {!room && life.decades.length > 0 && <button type="button" className="act" onClick={() => setMine(!mine)}>{mine ? t('showAll') : t('showMine')}</button>}
    <blockquote><small>{t('question')}</small>{prompt}</blockquote>
    <div className="acts"><button type="button" className="act" onClick={() => setQ(q + 1)}>{t('nextQ')}</button><button type="button" className="act strong" disabled={!Object.keys(put).length} onClick={() => { soft(); setPic(snapshot(svg.current)); }}>{t('keepScene')}</button></div></Page>;
}
function Letter({ def }: { def: SceneDef }) {
  const [who, setWho] = useState(''), [from, setFrom] = useState(''), [text, setText] = useState(''), [ready, setReady] = useState(false);
  if (ready) return <Page title={t('letterTo', { who: who || '…' })} back="life"><MemoryForm start={{ title: t('letterTo', { who: who || '…' }), who: from, scene: 'letter', text: `${t('dear')} ${who},\n\n${text}\n\n${t('from')} ${from}`.trim() }} onSaved={m => go('memory-' + m.id)} /></Page>;
  return <Page title={t('sc.letter')} back="life" read={t('st.letter')}><p>{t('st.letter')}</p><svg className="stage short" viewBox={`0 0 ${def.w} ${def.h}`} aria-hidden="true">{def.ground}</svg>
    <div className="letter"><label className="field"><span>{t('dear')}</span><input id="let-who" value={who} onChange={e => setWho(e.target.value)} /></label>
      <div className="openers">{[0, 1, 2, 3].map(i => <button key={i} type="button" className="act" onClick={() => setText(x => (x ? x + '\n' : '') + t(`q.letter.${i}` as 'q.letter.0').replace('…', ' '))}>{t(`q.letter.${i}` as 'q.letter.0')}</button>)}</div>
      <textarea id="let-text" rows={8} aria-label={t('memText')} value={text} onChange={e => setText(e.target.value)} /><label className="field"><span>{t('from')}</span><input id="let-from" value={from} onChange={e => setFrom(e.target.value)} /></label></div>
    <button type="button" className="go" disabled={!text.trim()} onClick={() => setReady(true)}>{t('keepIt')}</button></Page>;
}
