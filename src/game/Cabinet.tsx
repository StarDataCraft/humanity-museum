import { useEffect, useRef, useState, type ReactNode } from 'react';
import { download, makeBackup, makeBook, readBackup } from '../core/backup';
import { all, clear, persistent, put, type Creation, type Memory } from '../core/db';
import { go } from '../core/router';
import { speak, stop } from '../core/speech';
import { fresh, get, set, storageWorks, useSave, type Save } from '../core/store';
import { roomOfWeek } from '../life/catalog';
import { Cloth } from './Art';
import { Doors, RoomList, Steps, useMore } from './Museum';
import { anyUp, everything } from './order';
import { Envelope, SceneThumb } from './Scene';
import { scenes } from '../life/scenes';
import { sceneWords } from '../words/scenes';
import { Icon, LangChip, Page, Speech, Sure, fill, svgUrl, useUrl, useWords } from './ui';

/** Things people brought, and separately everything that belongs in the family's book. */
const useMine = () => { const [every, setL] = useState<Memory[]>([]), load = () => { void all<Memory>('memories').then(x => setL(x.sort((a, b) => a.made.localeCompare(b.made)))).catch(() => setL([])); }; useEffect(load, []); return { l: every.filter(m => ['object', 'place', 'letter'].includes(m.scene ?? '')), every, load }; };
function Mine({ m }: { m: Memory }) {
  const w = useWords(), u = useUrl(m.photo), open = m.played;
  const look = m.scene === 'object' ? 'guess-' : 'find-', tag = m.scene === 'letter' ? m.title : m.scene === 'place' ? (m.who ? fill(w.sc.of, { who: m.who, title: m.title }) : m.title) : open ? m.title : fill(w.brought, { who: m.who });
  return <button type="button" className="niche own" onClick={() => go((open ? 'mine-' : look) + m.id)}>{m.scene === 'letter' ? <Envelope /> : open ? <span className="shot"><img src={m.picture ? svgUrl(m.picture) : u} alt="" /></span> : <svg viewBox="0 0 360 300" aria-hidden="true"><Cloth id="mine" c="#D0452F" f="#A33121" /></svg>}<span className="tag">{tag}</span></button>;
}
/** The three places of the site. Everything else is reached from one of them, and comes back to it. */
function Hub({ at, read, children }: { at: 'today'|'rooms'|'ours'; read: string; children: ReactNode }) {
  const w = useWords(), u = useMore().ui, tabs = [['today', '', 'sun', u.tToday], ['rooms', 'rooms', 'hall', u.tRooms], ['ours', 'ours', 'house', u.tOurs]] as const;
  return <div className={`page cabinet hub ${at}`}><Speech /><header><LangChip /><button type="button" className="chip" onClick={() => speak(read)}><Icon n="listen" />{w.listen}</button><button type="button" className="chip" aria-label={w.prefs} onClick={() => go('prefs')}><Icon n="gear" /></button></header><main>{children}</main>
    <nav className="tabs">{tabs.map(([k, to, icon, name]) => <button key={k} type="button" data-tab={k} aria-current={at === k ? 'page' : undefined} onClick={() => { stop(); go(to); }}><Icon n={icon} /><span>{name}</span></button>)}</nav></div>;
}
export function TodayPage() {
  const w = useWords(), s = useSave(), m = useMore();
  return <Hub at="today" read={`${w.ask} ${w.sub} ${m.ui.three}`}><div className="title"><p>{w.name}</p><h1>{w.ask}</h1><p className="sub">{w.sub}</p></div><Steps />
    <button type="button" className="btn wide" onClick={() => go(anyUp(s.found))}>{w.lv.surprise}</button></Hub>;
}
export function RoomsPage() {
  const w = useWords(), s = useSave(), m = useMore(), u = m.ui, wk = roomOfWeek(), n = everything.filter(x => s.found[x.id]).length;
  return <Hub at="rooms" read={`${u.rooms}. ${u.roomsNote} ${u.week}. ${m.rooms[wk]}. ${m.says[wk]}`}><div className="title"><h1>{u.rooms}</h1><p className="sub">{u.roomsNote}</p></div>
    <button type="button" className="btn main wide globebtn" onClick={() => go('globe')}><Icon n="globe" />{w.globe.short}</button><p className="count">{n === everything.length ? w.lv.all : fill(w.lv.count, { n, m: everything.length })}</p><RoomList />
    <button type="button" className="btn wide laterbtn" onClick={() => go('ideas')}><Icon n="pencil" />{u.later}</button></Hub>;
}
export function OursPage() {
  const w = useWords(), s = useSave(), u = useMore().ui, { l } = useMine();
  return <Hub at="ours" read={`${u.tOurs}. ${u.oursNote} ${w.mineTitle}. ${w.mineNote} ${w.sc.head}. ${w.sc.headNote}`}><div className="title"><h1>{u.tOurs}</h1><p className="sub">{u.oursNote}</p></div><Doors />
    <section className="shelf"><h2>{u.brought}</h2><div className="shelves"><button type="button" className={`niche bring${l.length ? '' : ' alone'}`} onClick={() => go('mine')}><Icon n="camera" /><strong>{w.mineTitle}</strong><span>{w.mineNote}</span></button>{l.map(m => <Mine key={m.id} m={m} />)}</div></section>
    <section className="shelf places"><h2>{w.sc.head}</h2><p>{w.sc.headNote}</p><div className="shelves">{scenes.map(d => <button key={d.id} type="button" className="niche scene" onClick={() => go('scene-' + d.id)}>{d.kind === 'letter' ? <Envelope /> : <SceneThumb def={d} />}<span className="tag">{sceneWords[s.lang].scenes[d.id].title}</span></button>)}</div></section>
    {s.theory.trim() && s.found.dodeca && <blockquote><small>{w.theory}</small>{s.theory}</blockquote>}</Hub>;
}
export function Prefs() {
  const w = useWords(), s = useSave(), { every, load } = useMine(), [note, setNote] = useState(''), [ask, setAsk] = useState(false), file = useRef<HTMLInputElement>(null), day = new Date().toISOString().slice(0, 10);
  const toggle = (k: 'contrast'|'calm'|'sound', label: string) => <button type="button" role="switch" aria-checked={s[k]} className={`btn row${s[k] ? ' on' : ''}`} onClick={() => set({ [k]: !s[k] } as Partial<Save>)}><span>{label}</span><span>{s[k] ? w.on : w.off}</span></button>;
  const load2 = async (f?: File) => { if (!f) return; try { const b = readBackup(await f.text()); for (const m of b.memories) await put('memories', m); for (const c of b.creations) await put('creations', c); if (b.save) set({ found: { ...b.save.found, ...get().found }, theory: get().theory || b.save.theory || '', likes: [...new Set([...get().likes, ...(b.save.likes ?? [])])], shows: [...get().shows, ...(b.save.shows ?? []).filter(x => !get().shows.some(y => y.id === x.id))], met: { ...b.save.met, ...get().met }, wishes: [...new Set([...get().wishes, ...(b.save.wishes ?? [])])] }); setNote(fill(w.loaded, { n: b.memories.length })); load(); } catch { setNote(w.bad); } };
  return <Page cls="mine" read={`${w.about}. ${w.aboutText}`}><h1>{w.prefs}</h1><h2>{w.size}</h2><div className="four sizes">{w.sizes.map((x, i) => <button key={x} type="button" className={`btn${s.size === i ? ' on' : ''}`} aria-pressed={s.size === i} onClick={() => set({ size: i as Save['size'] })}>{x}</button>)}</div>
    <div className="list">{toggle('contrast', w.contrast)}{toggle('calm', w.calm)}{toggle('sound', w.sound)}</div><div className="rate"><span>{w.rate}: {s.rate.toFixed(1)}×</span><button type="button" className="btn" aria-label={`${w.less} (${w.rate})`} onClick={() => set({ rate: Math.max(.5, +(s.rate - .1).toFixed(1)) })}>−</button><button type="button" className="btn" aria-label={`${w.more} (${w.rate})`} onClick={() => set({ rate: Math.min(1.5, +(s.rate + .1).toFixed(1)) })}>+</button></div>
    <button type="button" className="btn row" onClick={() => set({ lang: s.lang === 'en' ? 'zh' : 'en' })}><span>{w.language}</span><span>{w.other}</span></button>
    <h2>{w.safe}</h2><p>{storageWorks && persistent ? w.safeNote : w.notKept}</p><div className="list"><button type="button" className="btn" disabled={!every.length} onClick={() => void makeBook(w.bookTitle, every.filter(m => m.scene !== 'label')).then(b => { download(`our-cabinet-${day}.html`, b, 'text/html'); setNote(w.made); })}>{w.book}</button><button type="button" className="btn" onClick={() => void all<Creation>('creations').then(c => makeBackup(every, get(), c)).then(b => { download(`cabinet-backup-${day}.json`, b, 'application/json'); setNote(w.made); })}>{w.backup}</button><button type="button" className="btn" onClick={() => file.current?.click()}>{w.restore}</button><input ref={file} type="file" accept="application/json,.json" hidden onChange={e => void load2(e.target.files?.[0])} /></div>{note && <p role="status" className="alert">{note}</p>}
    <h2>{w.about}</h2><p>{w.aboutText}</p>{ask ? <Sure text={w.sureErase} yes={w.yesDel} no={w.no} onNo={() => setAsk(false)} onYes={() => { void Promise.all([clear('memories'), clear('creations')]).then(() => { set({ ...fresh(), lang: s.lang }); go(''); }); }} /> : <button type="button" className="btn quiet" onClick={() => setAsk(true)}>{w.erase}</button>}</Page>;
}
