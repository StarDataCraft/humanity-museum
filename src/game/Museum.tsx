import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { chime, soft, tada, wood } from '../core/audio';
import { download, makeBook } from '../core/backup';
import { all, newId, put, remove, type Creation, type Memory } from '../core/db';
import { go } from '../core/router';
import { get, set, useSave, type Show } from '../core/store';
import { ExpArt } from '../levels/ExpArt';
import { snapshot } from '../levels/kit';
import { fold, level } from '../levels/meta';
import { catalog, dayNumber, era, friends, roomOfWeek, rooms, thingOfDay, type Room } from '../life/catalog';
import { idea, ideas, type Idea } from '../life/ideas';
import { wordsFor } from '../words/levels';
import { more } from '../words/more';
import { Cloth, Thing } from './Art';
import { thing } from './objects';
import { anyUp, everything } from './order';
import { Rec, Talk } from './Rec';
import { speak } from '../core/speech';
import { Icon, Page, Sure, fill, svgUrl, useUrl, useWords } from './ui';

export const useMore = () => more[useSave().lang];
const route = (id: string) => everything.find(e => e.id === id)?.route ?? '';
const wallOf = (i: number | Room): CSSProperties => { const r = typeof i === 'number' ? rooms[i] ?? rooms[0] : rooms.find(x => x.id === i)!; return { '--bg': r.wall, '--ink': r.ink, '--panel': `color-mix(in srgb, ${r.wall} 84%, ${r.ink})`, '--accent': r.ink, '--on-accent': r.wall } as CSSProperties; };
/** Name, place, question and the one line to remember, for any of the twenty-nine. */
export function useAbout() { const w = useWords(), s = useSave(); return (id: string) => { const o = w.objects[id as keyof typeof w.objects]; if (o) return { title: o.name, where: o.where, q: w.ask, line: o.line }; const x = wordsFor(s.lang, id); return { title: x.title, where: x.setting, q: x.q, line: x.line }; }; }
export const Seen = ({ id }: { id: string }) => { const t = thing(id); return t ? <svg className="art" viewBox="0 0 360 300" aria-hidden="true"><rect width="360" height="300" fill={t.bg} /><Thing id={t.id} /></svg> : <ExpArt id={id} />; };
export const Hidden = ({ id }: { id: string }) => { const t = thing(id), l = level(id); return <svg className="art" viewBox="0 0 360 300" aria-hidden="true"><Cloth id={'m' + id} c={t?.cloth ?? l!.theme.accent} f={t?.fold ?? fold(l!.theme.accent)} /></svg>; };
export function Heart({ id }: { id: string }) { const u = useMore().ui, { likes } = useSave(), on = likes.includes(id); return <button type="button" className={`btn heart${on ? ' liked' : ''}`} aria-pressed={on} onClick={() => { if (!on) chime(); set({ likes: on ? likes.filter(x => x !== id) : [...likes, id] }); }}><svg viewBox="0 0 24 24" width="28" height="28" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M12 20Q3 13 3 8.5A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 9 1.5Q21 13 12 20z" /></svg>{on ? u.liked : u.like}</button>; }

/* ---------- on the front page ---------- */
const midnight = () => new Date().setHours(0, 0, 0, 0);
const metToday = (s: { met: Record<string, { at: number }> }) => Object.values(s.met).some(x => x.at >= midnight());
/** Three small things: a cloth, a question, an old friend. No streaks, nothing to lose. */
export function Steps() {
  const m = useMore(), u = m.ui, s = useSave(), about = useAbout(), [shift, setShift] = useState(0), t = thingOfDay(s.found, new Date(), shift), a = about(t.id), open = !!s.found[t.id], l = level(t.id), o = thing(t.id), q = dayNumber() % m.cards.length, asked = s.asked === dayNumber(), fr = friends(s.found, s.met).filter(f => s.found[f.id] < midnight()), met = metToday(s), pal = fr.find(f => f.due) ?? fr[0];
  const Head = ({ n, on, name }: { n: number; on: boolean; name: string }) => <p className="stephead"><i className={on ? 'ok' : ''}>{on ? <Icon n="tick" /> : n}</i>{name}</p>;
  return <section className="steps"><p className="three1">{open && asked && (met || !pal) ? u.allDone : u.three}</p>
    <article className="step" data-step="1" style={{ background: o?.bg ?? l?.theme.bg, color: o?.ink ?? l?.theme.ink }}><Head n={1} on={open} name={`${u.s1}${shift ? '' : ' · ' + m.kinds[new Date().getDay()]}`} /><div className="steprow"><button type="button" className="todaypic" aria-label={open ? a.title : a.q} onClick={() => go(t.route)}>{open ? <Seen id={t.id} /> : <Hidden id={t.id} />}</button><h2>{open ? a.title : a.q}</h2></div><div className="acts2"><button type="button" className="btn" onClick={() => go(t.route)}>{open ? u.todayDone : u.todayOpen}</button><button type="button" className="btn quiet" onClick={() => { wood(); setShift(shift + 1); }}>{u.other}</button></div></article>
    <article className="step ask1" data-step="2"><Head n={2} on={asked} name={u.s2} /><h2>{m.cards[q]}</h2><div className="acts2"><button type="button" className="btn" onClick={() => go('cards-day')}>{u.chat}</button><button type="button" className="btn quiet" onClick={() => go('cards')}>{u.start}</button></div></article>
    <article className="step pal" data-step="3"><Head n={3} on={met} name={u.s3} />{pal ? <div className="steprow"><span className="peep" aria-hidden="true"><Seen id={pal.id} /></span><div><p>{met ? u.yes : pal.due ? u.friendIs : u.friendNote}</p></div></div> : <p>{u.noFriend}</p>}{pal && <div className="acts2"><button type="button" className="btn" onClick={() => go('friend')}>{met ? u.nextFriend : u.meet}</button></div>}</article></section>;
}
/** After today's cloth comes today's question. */
export function NextToday({ id }: { id: string }) { const u = useMore().ui, s = useSave(); return thingOfDay(s.found).id === id && s.asked !== dayNumber() ? <button type="button" className="btn wide" onClick={() => go('cards-day')}>{u.goAsk}</button> : null; }
const D: Record<string, ReactNode> = {
  mine: <><path d="M6 14H44V43H6Z" fill="#B98A55" stroke="currentColor" strokeWidth="2" /><path d="M6 14L12 6H38L44 14" fill="#D9B27C" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="M25 36q-8-6-8-10a4 4 0 0 1 8-1.500a4 4 0 0 1 8 1.500q0 4-8 10z" fill="#A3301F" /></>,
  shows: <><path d="M6 8H44V36H6Z" fill="#8EB8C4" stroke="currentColor" strokeWidth="2" /><path d="M12 30l8-11 7 8 5-5 7 8z" fill="#2F6E3A" /><circle cx="35" cy="15" r="3" fill="#F0C25A" /><path d="M4 41Q25 34 46 41" fill="none" stroke="#A3301F" strokeWidth="4" /></>,
  words: <><path d="M5 9H36V30H18L10 38V30H5Z" fill="#FBF5E6" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="M11 17H30M11 23H25" stroke="#17363B" strokeWidth="2.500" /><path d="M40 18H46V38H42V44L35 38H24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></>,
};
export function Doors() {
  const u = useMore().ui, l = [['words', 'words', u.words, u.wordsNote], ['mine', 'collection', u.mine, u.mineNote], ['shows', 'shows', u.shows, u.showsNote]];
  return <nav className="doors">{l.map(([k, to, a, b]) => <button key={k} type="button" className="door" data-door={k} onClick={() => go(to)}><svg viewBox="0 0 50 50" aria-hidden="true">{D[k]}</svg><span><strong>{a}</strong><small>{b}</small></span></button>)}</nav>;
}

/* ---------- question cards ---------- */
export function Cards({ day }: { day?: boolean }) {
  const w = useWords(), m = useMore(), u = m.ui, s = useSave(), [a, setA] = useState(''), [b, setB] = useState(''), [k, setK] = useState(day ? dayNumber() % m.cards.length : -1);
  useEffect(() => { if (day) set({ asked: dayNumber(), drawn: [...new Set([...get().drawn, dayNumber() % m.cards.length])] }); }, []); // eslint-disable-line
  const draw = () => { wood(); setTimeout(soft, 130); let left = m.cards.map((_, i) => i).filter(i => !get().drawn.includes(i) && i !== k), base = get().drawn; if (!left.length) { base = []; left = m.cards.map((_, i) => i).filter(i => i !== k); } const n = left[Math.floor(Math.random() * left.length)]; set({ drawn: [...base, n], asked: dayNumber() }); setK(n); };
  const q = k >= 0 ? m.cards[k] : '', play = k >= m.games;
  if (k < 0) return <Page cls="cardpage" back="" read={`${u.cards}. ${u.cardsNote} ${u.asker} ${u.teller}`}><h1>{u.cards}</h1><p>{u.cardsNote}</p><button type="button" className="deck" aria-label={u.start} onClick={draw}><i /><i /><b>？</b></button>
    <label className="field"><span>{u.asker}</span><input id="asker" value={a} onChange={e => setA(e.target.value)} /></label><label className="field"><span>{u.teller}</span><input id="teller" value={b} onChange={e => setB(e.target.value)} /></label><button type="button" className="btn main wide" onClick={draw}>{u.start}</button></Page>;
  return <Page cls="cardpage" back="" read={q}><div className="qcard" key={k}><p>{play ? u.game : b ? fill(u.askWho, { who: b }) : u.cards}</p><h1>{q}</h1></div>
    {!play && <Talk key={`${k}-${b}`} id={`card-${k}-${b}`} title={b ? fill(u.askWho, { who: b }) : u.cards} ask={q} who={b} />}
    <button type="button" className="btn main wide" onClick={draw}>{play ? u.playedIt : u.draw}</button>{(a || b) && <button type="button" className="btn quiet" onClick={() => { soft(); setA(b); setB(a); }}>{u.swap}{a && (s.lang === 'zh' ? `：${a}` : `: ${a}`)}</button>}<button type="button" className="btn quiet" onClick={() => go('words')}>{u.words}</button>{day && friends(s.found, s.met).length > 0 && !metToday(s) && <button type="button" className="btn wide" onClick={() => go('friend')}>{u.goFriend}</button>}<span className="sr">{w.name}</span></Page>;
}

/* ---------- rooms ---------- */
export function RoomList() {
  const m = useMore(), u = m.ui, s = useSave(), wk = roomOfWeek(), sorted = [...rooms].sort((x, y) => +(y.id === wk) - +(x.id === wk));
  return <div className="roomlist">{sorted.map(r => { const l = everything.filter(e => catalog[e.id].room === r.id), n = l.filter(e => s.found[e.id]).length; return <button key={r.id} type="button" className={`room${r.id === wk ? ' week' : ''}`} data-room={r.id} style={{ background: r.wall, color: r.ink }} onClick={() => go('room-' + r.id)}><span className="hang">{l.map(e => <span key={e.id} className="frame">{s.found[e.id] ? <Seen id={e.id} /> : <Hidden id={e.id} />}</span>)}</span><strong>{m.rooms[r.id]}</strong><small>{r.id === wk ? u.week + ' · ' : ''}{fill(u.roomDone, { n, m: l.length })}</small></button>; })}</div>;
}
export function RoomPage({ id }: { id: Room }) {
  const m = useMore(), u = m.ui, w = useWords(), s = useSave(), about = useAbout(), l = everything.filter(e => catalog[e.id].room === id), n = l.filter(e => s.found[e.id]).length;
  return <Page cls="walls" back="rooms" style={wallOf(id)} read={`${m.rooms[id]}. ${m.says[id]} ${l.map(e => (s.found[e.id] ? about(e.id).title : about(e.id).q)).join('. ')}`}><p className="small">{id === roomOfWeek() ? u.week : u.rooms}</p><h1>{m.rooms[id]}</h1><p>{m.says[id]}</p>
    {l.map(e => { const a = about(e.id), open = !!s.found[e.id]; return <button key={e.id} type="button" className="hung" onClick={() => go(e.route)}><span className="frame">{open ? <Seen id={e.id} /> : <Hidden id={e.id} />}</span><strong>{open ? a.title : a.q}</strong><span>{open ? a.where : w.lift}</span></button>; })}
    <p className="small">{n === l.length ? u.roomFull : fill(u.roomDone, { n, m: l.length })}</p><IdeaList room={id} title={fill(u.roomLater, { n: ideas.filter(x => x.room === id).length })} /></Page>;
}

/* ---------- ideas for later ---------- */
const wish = (id: string) => { const l = get().wishes, on = l.includes(id); if (on) soft(); else chime(); set({ wishes: on ? l.filter(x => x !== id) : [...l, id] }); };
/** A closed list that is only drawn when somebody opens it. Every line can be put on the wish list. */
function IdeaList({ room, title }: { room: Room; title: string }) {
  const w = useWords(), u = useMore().ui, { lang, wishes } = useSave(), [open, setOpen] = useState(false);
  return <details className="ideas2" onToggle={e => setOpen(e.currentTarget.open)}><summary>{title}</summary>{open && <><p className="small">{u.notYet}</p><button type="button" className="btn" onClick={() => speak([title, u.notYet, ...ideas.filter(x => x.room === room).map(x => x[lang])].join('. '))}><Icon n="listen" />{w.listen}</button><ul>{ideas.filter(x => x.room === room).map(x => { const on = wishes.includes(x.id); return <li key={x.id}><span>{x[lang]}{x.ask && <small>{u.askFirst}</small>}</span><button type="button" className={`btn${on ? ' on' : ''}`} aria-pressed={on} aria-label={`${on ? u.dropWish : u.wish}: ${x[lang]}`} onClick={() => wish(x.id)}><Icon n={on ? 'tick' : 'plus'} /></button></li>; })}</ul></>}</details>;
}
/** Turn over one idea at a time, keep the ones you want, and send the list to the person who makes them. */
export function Ideas() {
  const m = useMore(), u = m.ui, s = useSave(), { lang, wishes } = s, [x, setX] = useState<Idea>(() => ideas[Math.floor(Math.random() * ideas.length)]), [note, setNote] = useState(''), seen = useRef<string[]>([]);
  const next = () => { wood(); seen.current.push(x.id); let l = ideas.filter(y => !seen.current.includes(y.id) && !get().wishes.includes(y.id)); if (!l.length) { seen.current = []; l = ideas.filter(y => y.id !== x.id); } setX(l[Math.floor(Math.random() * l.length)]); };
  const mine = wishes.map(idea).filter((y): y is Idea => !!y), on = wishes.includes(x.id), text = [u.wantLine, ...mine.map((y, i) => `${i + 1}. ${y[lang]}${lang === 'zh' ? `（${m.rooms[y.room]}）` : ` (${m.rooms[y.room]})`}`)].join('\n');
  const copy = async () => { try { await navigator.clipboard.writeText(text); setNote(u.copied); } catch { const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* some in-app browsers refuse */ } t.remove(); setNote(ok ? u.copied : u.copyFail); } };
  return <Page cls="mine wide" back="rooms" read={`${u.later}. ${fill(u.laterNote, { n: ideas.length })} ${x[lang]}. ${u.notYet}${mine.length ? ` ${u.wishes}. ${mine.map(y => y[lang]).join('. ')}` : ''}`}><h1>{u.later}</h1><p>{fill(u.laterNote, { n: ideas.length })}</p>
    <article className="blank" key={x.id} style={wallOf(x.room)}><p className="small">{m.rooms[x.room]} · {m.regions[x.region]}</p><h2>{x[lang]}</h2><p className="small">{u.notYet}{x.ask && ' ' + u.askFirst}</p></article>
    <div className="two"><button type="button" className={`btn${on ? ' on' : ' main'}`} aria-pressed={on} onClick={() => wish(x.id)}>{on ? u.wished : u.wish}</button><button type="button" className="btn" onClick={next}>{u.nextIdea}</button></div>
    <section className="group"><h2>{u.wishes}</h2>{!mine.length ? <p>{u.noWish}</p> : <><ol className="wishlist">{mine.map(y => <li key={y.id}><span>{y[lang]}</span><button type="button" className="btn" aria-label={`${u.dropWish}: ${y[lang]}`} onClick={() => { setNote(''); wish(y.id); }}>×</button></li>)}</ol><p className="small">{u.wishNote}</p>{note === u.copyFail && <textarea readOnly rows={Math.min(12, mine.length * 2 + 2)} aria-label={u.wishes} value={text} />}<div className={typeof navigator.share === 'function' ? 'two' : 'list'}><button type="button" className="btn main" onClick={() => void copy()}>{u.copy}</button>{typeof navigator.share === 'function' && <button type="button" className="btn" onClick={() => void navigator.share({ text }).catch(() => undefined)}>{u.share}</button>}</div>{note && <p role="status" className="aha">{note}</p>}</>}</section>
    <section className="group"><h2>{u.allIdeas}</h2>{rooms.map(r => <IdeaList key={r.id} room={r.id} title={`${m.rooms[r.id]} · ${ideas.filter(y => y.room === r.id).length}`} />)}</section></Page>;
}

/* ---------- collection ---------- */
type Sort = 'byPlace'|'byTime'|'byRoom'|'byMaterial'|'byLike';
export function Collection() {
  const m = useMore(), u = m.ui, s = useSave(), about = useAbout(), [sort, setSort] = useState<Sort>('byPlace'), made = useMadeList(), have = everything.map(e => e.id).filter(id => s.found[id]).sort((a, b) => catalog[a].year - catalog[b].year);
  const key = (id: string): [number, string] => { const c = catalog[id]; return sort === 'byPlace' ? [Object.keys(m.regions).indexOf(c.region), m.regions[c.region]] : sort === 'byTime' ? [era(c.year), m.eras[era(c.year)]] : sort === 'byRoom' ? [rooms.findIndex(r => r.id === c.room), m.rooms[c.room]] : [Object.keys(m.materials).indexOf(c.material), m.materials[c.material]]; };
  const groups = new Map<string, { at: number; ids: string[] }>(); (sort === 'byLike' ? have.filter(id => s.likes.includes(id)) : have).forEach(id => { const [at, name] = sort === 'byLike' ? [0, ''] as [number, string] : key(id); if (!groups.has(name)) groups.set(name, { at, ids: [] }); groups.get(name)!.ids.push(id); });
  const list = [...groups].sort((a, b) => a[1].at - b[1].at);
  return <Page cls="mine wide" back="ours" read={have.length ? `${u.mine}. ${have.map(id => about(id).title).join('. ')}` : `${u.mine}. ${u.empty}`}><h1>{u.mine}</h1>
    {!have.length ? <><p>{u.empty}</p><button type="button" className="btn main wide" onClick={() => go(anyUp(s.found))}>{useWordsSurprise()}</button></> : <><p className="small">{u.sortBy}</p><div className="sorts">{(['byPlace', 'byTime', 'byRoom', 'byMaterial', 'byLike'] as Sort[]).map(k => <button key={k} type="button" className={`btn${sort === k ? ' on' : ''}`} aria-pressed={sort === k} onClick={() => { soft(); setSort(k); }}>{u[k]}</button>)}</div>
      {sort === 'byLike' && !list.length && <p role="status">{u.noLike}</p>}{list.map(([name, g]) => <section key={name} className="group">{name && <h2>{name}</h2>}<div className="works">{g.ids.map(id => <button key={id} type="button" className="work" onClick={() => go(route(id))}><span className="frame"><Seen id={id} /></span><strong>{about(id).title}</strong></button>)}</div></section>)}</>}
    {made.length > 0 && <section className="group"><h2>{u.madeBy}</h2><div className="works">{made.map(c => <button key={c.id} type="button" className="work" onClick={() => go(route(c.id))}><span className="frame"><img className="art" alt="" src={svgUrl(c.svg)} /></span><strong>{c.title}</strong></button>)}</div></section>}
    {have.length > 0 && <button type="button" className="btn main wide" onClick={() => go('plan')}>{u.newShow}</button>}</Page>;
}
const useWordsSurprise = () => useWords().lv.surprise;
function useMadeList() { const [l, setL] = useState<Creation[]>([]); useEffect(() => { void all<Creation>('creations').then(setL).catch(() => undefined); }, []); return l; }
function useMemories() { const [l, setL] = useState<Memory[]>([]), load = () => { void all<Memory>('memories').then(x => setL(x.sort((a, b) => b.made.localeCompare(a.made)))).catch(() => undefined); }; useEffect(load, []); return { l, load }; }

/* ---------- everything the family said ---------- */
function Voice({ m }: { m: Memory }) { const u = useUrl(m.audio); return m.audio ? <audio controls src={u} /> : null; }
export function FamilyWords() {
  const w = useWords(), u = useMore().ui, { l, load } = useMemories(), [ask, setAsk] = useState(''), list = l.filter(m => m.scene !== 'label' && (m.text.trim() || m.audio));
  return <Page cls="mine" back="ours" read={`${u.words}. ${list.length ? list.map(m => [m.prompt || m.title, m.text].filter(Boolean).join('. ')).join('. ') : u.noWords}`}><h1>{u.words}</h1>
    {!list.length ? <><p>{u.noWords}</p><button type="button" className="btn main wide" onClick={() => go('cards')}>{u.cards}</button></> : list.map(m => <article key={m.id} className="said"><p className="small">{[m.who, m.made.slice(0, 10)].filter(Boolean).join(' · ')}</p><h2>{m.prompt || m.title}</h2><Voice m={m} />{m.text && <p className="own">{m.text}</p>}
      {m.scene !== 'answer' ? <button type="button" className="btn quiet" onClick={() => go((m.played ? 'mine-' : m.scene === 'object' ? 'guess-' : 'find-') + m.id)}>{u.todayOpen}</button> : ask === m.id ? <Sure text={u.sureWord} yes={u.delWord} no={w.no} onNo={() => setAsk('')} onYes={() => { void remove('memories', m.id).then(load); setAsk(''); }} /> : <button type="button" className="btn quiet" onClick={() => setAsk(m.id)}>{u.delWord}</button>}</article>)}</Page>;
}

/* ---------- exhibitions ---------- */
interface Work { title: string; note: string; pic: ReactNode; photo?: Blob; svg?: string }
const Photo = ({ m }: { m: Memory }) => { const u = useUrl(m.photo); return <img className="art" alt="" src={m.picture ? svgUrl(m.picture) : u} />; };
function useWorks() {
  const s = useSave(), about = useAbout(), made = useMadeList(), { l } = useMemories();
  const mem = l.filter(m => (m.scene === 'object' || m.scene === 'place') && m.played);
  const find = (k: string): Work | null => { const id = k.slice(2); if (k[0] === 'e') return route(id) ? { title: about(id).title, note: about(id).where, pic: <Seen id={id} /> } : null; if (k[0] === 'c') { const c = made.find(x => x.id === id); return c ? { title: c.title, note: '', pic: <img className="art" alt="" src={svgUrl(c.svg)} />, svg: c.svg } : null; } const m = mem.find(x => x.id === id); return m ? { title: m.title, note: [m.who, m.when].filter(Boolean).join(' · '), pic: <Photo m={m} />, photo: m.photo, svg: m.picture } : null; };
  return { find, all: l, pool: [...mem.map(m => 'm:' + m.id), ...made.map(c => 'c:' + c.id), ...everything.filter(e => s.found[e.id]).map(e => 'e:' + e.id)] };
}
const labelId = (show: string, k: string) => `label-${show}-${k}`;
export function Shows() {
  const u = useMore().ui, { shows } = useSave(), { find } = useWorks();
  return <Page cls="mine wide" back="ours" read={`${u.shows}. ${u.showsNote}. ${shows.map(x => x.title).join('. ')}`}><h1>{u.shows}</h1><p>{u.showsNote}</p><button type="button" className="btn main wide" onClick={() => go('plan')}>{u.newShow}</button><div className="roomlist">{shows.map(x => <button key={x.id} type="button" className="room" style={{ background: rooms[x.wall].wall, color: rooms[x.wall].ink }} onClick={() => go('show-' + x.id)}><span className="hang">{x.items.slice(0, 4).map(k => <span key={k} className="frame">{find(k)?.pic}</span>)}</span><strong>{x.title}</strong></button>)}</div></Page>;
}
export function Plan({ id }: { id: string }) {
  const m = useMore(), u = m.ui, w = useWords(), s = useSave(), old = s.shows.find(x => x.id === id), { find, pool, all: mem } = useWorks(), [x, setX] = useState<Show>(() => old ?? { id: newId(), title: '', wall: 1, items: [], labels: {} }), [note, setNote] = useState(''), [ask, setAsk] = useState(false), [sound, setSound] = useState<Record<string, Blob | undefined>>({});
  const heard = (k: string) => (k in sound ? sound[k] : mem.find(y => y.id === labelId(x.id, k))?.audio);
  const say = (k: string, b?: Blob) => { setSound(o => ({ ...o, [k]: b })); const i = labelId(x.id, k); void (b ? put('memories', { id: i, made: new Date().toISOString(), title: find(k)?.title ?? '', text: '', who: get().owner, when: '', where: '', scene: 'label', audio: b, audioType: b.type }) : remove('memories', i)).catch(() => setNote(w.saveFail)); };
  const toggle = (k: string) => { wood(); setNote(''); setX(o => ({ ...o, items: o.items.includes(k) ? o.items.filter(i => i !== k) : [...o.items, k] })); };
  const shift = (i: number, d: number) => { soft(); setX(o => { const a = [...o.items], j = i + d; [a[i], a[j]] = [a[j], a[i]]; return { ...o, items: a }; }); };
  const save = () => { if (!x.items.length) { setNote(u.needOne); return; } if (!x.title.trim()) { setNote(u.needName); return; } const l = get().shows; set({ shows: l.some(y => y.id === x.id) ? l.map(y => (y.id === x.id ? x : y)) : [...l, x] }); go('show-' + x.id); };
  if (!pool.length) return <Page cls="mine" back="shows" read={u.nothing}><h1>{u.newShow}</h1><p>{u.nothing}</p><button type="button" className="btn main wide" onClick={() => go(anyUp(s.found))}>{w.lv.surprise}</button></Page>;
  return <Page cls="mine wide" back="shows" read={`${u.newShow}. ${u.showName} ${u.choose}`}><h1>{u.newShow}</h1><label className="field"><span>{u.showName}</span><input id="show-name" value={x.title} onChange={e => { setNote(''); setX({ ...x, title: e.target.value }); }} /></label>
    <details><summary>{u.borrow}</summary><div className="list">{m.ideas.map(i => <button key={i} type="button" className="btn row" onClick={() => { wood(); setNote(''); setX({ ...x, title: i }); }}>{i}</button>)}</div></details>
    <h2>{u.wall}</h2><div className="paints">{rooms.map((r, i) => <button key={r.id} type="button" aria-label={`${u.wall} ${i + 1}`} aria-pressed={x.wall === i} className={x.wall === i ? 'on' : ''} style={{ background: r.wall }} onClick={() => { soft(); setX({ ...x, wall: i }); }} />)}</div>
    <h2>{u.choose}</h2><div className="works pick" style={wallOf(x.wall)}>{pool.map(k => { const y = find(k); return y && <button key={k} type="button" className={`work${x.items.includes(k) ? ' on' : ''}`} aria-pressed={x.items.includes(k)} onClick={() => toggle(k)}><span className="frame">{y.pic}</span><strong>{y.title}</strong>{x.items.includes(k) && <i className="tk k0">{x.items.indexOf(k) + 1}</i>}</button>; })}</div>
    {x.items.length > 0 && <><h2>{u.order}</h2><ol className="hangorder">{x.items.map((k, i) => { const y = find(k); return y && <li key={k}><div className="orderrow"><strong>{i + 1}. {y.title}</strong><button type="button" className="btn" aria-label={`${u.up}: ${y.title}`} disabled={!i} onClick={() => shift(i, -1)}>↑</button><button type="button" className="btn" aria-label={`${u.down}: ${y.title}`} disabled={i === x.items.length - 1} onClick={() => shift(i, 1)}>↓</button></div><details><summary>{u.label}</summary><Rec audio={heard(k)} on={b => say(k, b)} note={false} /><textarea rows={2} aria-label={`${u.label}: ${y.title}`} placeholder={u.labelNote} value={x.labels[k] ?? ''} onChange={e => setX({ ...x, labels: { ...x.labels, [k]: e.target.value } })} /></details></li>; })}</ol></>}
    {note && <p role="alert" className="alert">{note}</p>}<button type="button" className="btn main wide" onClick={save}>{u.open}</button>
    {old && (ask ? <Sure text={u.sureDel} yes={u.del} no={w.no} onNo={() => setAsk(false)} onYes={() => { void Promise.all(old.items.map(k => remove('memories', labelId(old.id, k)))).catch(() => undefined); set({ shows: s.shows.filter(y => y.id !== old.id) }); go('shows'); }} /> : <button type="button" className="btn quiet" onClick={() => setAsk(true)}>{u.del}</button>)}</Page>;
}
/** A ribbon first, then one thing at a time, as if walking along the wall. */
export function ShowPage({ id }: { id: string }) {
  const m = useMore(), u = m.ui, s = useSave(), x = s.shows.find(y => y.id === id), { find, all: mem } = useWorks(), [at, setAt] = useState(-1), [cut, setCut] = useState(false), grid = useRef<HTMLDivElement>(null), w = useWords();
  useEffect(() => { scrollTo(0, 0); }, [at]);
  if (!x) return <Page cls="mine" back="shows" read={u.shows}><p>{u.showsNote}</p></Page>;
  const works = x.items.map(k => ({ k, y: find(k), v: mem.find(q => q.id === labelId(x.id, k)) })).filter(q => q.y) as { k: string; y: Work; v?: Memory }[], st = wallOf(x.wall);
  const open = () => { if (cut) return; setCut(true); tada(); setTimeout(() => { setAt(0); setCut(false); }, 900); };
  if (at < 0) return <Page cls="walls opening2" back="shows" style={st} read={`${x.title}. ${u.ribbon}`}><h1>{x.title}</h1><p>{u.ribbon}</p><svg className={`stage ribbon${cut ? ' cut' : ''}`} viewBox="0 0 360 260" role="img" aria-label={u.ribbon} onClick={open}><path d="M20 250V60Q180-20 340 60V250" fill="none" stroke="currentColor" strokeWidth="8" /><path d="M70 250V90Q180 30 290 90V250Z" fill="#0004" /><g className="left"><path d="M20 140H180V166H20Z" fill="#D0452F" stroke="#7A2016" strokeWidth="2" /></g><g className="right"><path d="M180 140H340V166H180Z" fill="#D0452F" stroke="#7A2016" strokeWidth="2" /></g><g className="bow"><path d="M180 153Q130 100 118 140T180 153Q230 100 242 140T180 153L150 210L166 206L176 218L180 160L186 218L196 206L212 210Z" fill="#E8604A" stroke="#7A2016" strokeWidth="2.500" strokeLinejoin="round" /><circle cx="180" cy="153" r="11" fill="#D0452F" stroke="#7A2016" strokeWidth="2.500" /></g></svg><button type="button" className="btn main wide" onClick={open}>{u.cut}</button></Page>;
  if (at < works.length) { const { k, y, v } = works[at]; return <Page cls="walls" back="shows" style={st} read={`${y.title}. ${y.note}. ${x.labels[k] ?? ''}`}><p className="small">{x.title} · {fill(u.of, { n: at + 1, m: works.length })}</p><figure className="solo" key={k}><span className="frame">{y.pic}</span><figcaption><h1>{y.title}</h1>{y.note && <p className="small">{y.note}</p>}{x.labels[k] && <p className="own">{x.labels[k]}</p>}{v && <Voice m={v} />}</figcaption></figure><div className="two"><button type="button" className="btn" disabled={!at} onClick={() => { soft(); setAt(at - 1); }}>{u.first}</button><button type="button" className="btn main" onClick={() => { soft(); setAt(at + 1); }}>{u.last}</button></div></Page>; }
  const send = async () => { const pics = [...(grid.current?.querySelectorAll('.frame') ?? [])], l: Memory[] = works.map(({ k, y, v }, i) => ({ id: k, made: '', title: y.title, text: x.labels[k] ?? '', who: y.note, when: '', where: '', photo: y.svg ? undefined : y.photo, picture: y.svg ?? (y.photo ? undefined : snapshot(pics[i]?.querySelector('svg') ?? null)), audio: v?.audio })); download(`${x.title.replace(/[^\p{L}\p{N} ]/gu, '').trim() || 'exhibition'}.html`, await makeBook(x.title, l), 'text/html'); };
  return <Page cls="walls" back="shows" style={st} read={`${u.end} ${u.endNote}`}><h1>{u.end}</h1><p>{u.endNote}</p><div className="works" ref={grid}>{works.map(({ k, y }, i) => <button key={k} type="button" className="work" onClick={() => setAt(i)}><span className="frame">{y.pic}</span><strong>{y.title}</strong></button>)}</div>
    <button type="button" className="btn main wide" onClick={() => void send()}>{u.send}</button><button type="button" className="btn wide" onClick={() => setAt(works.length ? 0 : -1)}>{u.walk}</button><button type="button" className="btn wide" onClick={() => go('plan-' + x.id)}>{u.edit}</button><span className="sr">{w.name}</span></Page>;
}

/* ---------- old friends ---------- */
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
/** Where the keyhole sits, for the few pictures whose middle is only sky. */
const AIM: Record<string, [number, number]> = { arch: [24, 38], ananse: [47, 20], goggles: [50, 50], weights: [50, 34] };
export function Friend() {
  const m = useMore(), u = m.ui, w = useWords(), s = useSave(), about = useAbout(), [n, setN] = useState(0), list = useMemo(() => friends(get().found, get().met).map(f => f.id), []), id = list[n % Math.max(1, list.length)], [wide, setWide] = useState(0), [no, setNo] = useState<string[]>([]), [ok, setOk] = useState(false);
  const opts = useMemo(() => { if (!id) return []; const known = list.filter(x => x !== id), rest = everything.map(e => e.id).filter(x => x !== id && !known.includes(x)), h = hash(id + n), pick = (l: string[], k: number) => (l.length ? l[(h + k * 7) % l.length] : undefined), two = [...new Set([pick(known, 0), pick(known, 1), pick(rest, 0), pick(rest, 1), pick(rest, 2)].filter((x): x is string => !!x))].slice(0, 2); return [id, ...two].sort((a, b) => hash(a + n) - hash(b + n)); }, [id, n]); // eslint-disable-line
  if (!id) return <Page cls="mine" read={`${u.friend}. ${u.noFriend}`}><h1>{u.friend}</h1><p>{u.noFriend}</p><button type="button" className="btn main wide" onClick={() => go(anyUp(s.found))}>{w.lv.surprise}</button></Page>;
  const a = about(id), h = hash(id), aim = AIM[id] ?? [36 + (h % 29), 38 + ((h >> 5) % 25)], r = ok ? 100 : [14, 22, 32, 44][Math.min(3, wide)], more1 = () => { soft(); setWide(x => x + 1); };
  const tap = (o: string) => { if (o === id) { tada(); setOk(true); const q = get().met[id]; set({ met: { ...get().met, [id]: { step: Math.min(4, (q?.step ?? 0) + 1), at: Date.now() } } }); } else { setNo([...no, o]); more1(); } };
  return <Page cls="mine" read={ok ? `${u.yes} ${a.title}. ${a.line} ${u.pass}` : `${u.friendNote} ${u.who} ${opts.map(o => about(o).title).join('. ')}`}><h1>{ok ? u.yes : u.who}</h1>
    <div className="keyhole" aria-hidden={!ok}><div style={{ clipPath: `circle(${r}% at ${ok ? 50 : aim[0]}% ${ok ? 50 : aim[1]}%)` }}><Seen id={id} /></div></div>
    {ok ? <><h2>{a.title}</h2><p className="small">{a.where}</p><blockquote>{a.line}</blockquote><p>{u.pass}</p><button type="button" className="btn main wide" onClick={() => go(route(id))}>{u.visit}</button>{list.length > 1 && <button type="button" className="btn wide" onClick={() => { setN(n + 1); setWide(0); setNo([]); setOk(false); }}>{u.nextFriend}</button>}<button type="button" className="btn quiet" onClick={() => go('')}>{u.goDone}</button></>
      : <>{no.length > 0 && <p className="aha" role="status" key={no.length}>{u.notHim}</p>}<div className="list">{opts.map(o => <button key={o} type="button" data-id={o} className="btn wide" disabled={no.includes(o)} onClick={() => tap(o)}>{about(o).title}</button>)}</div><button type="button" className="btn quiet" disabled={wide >= 3} onClick={more1}>{u.wider}</button></>}</Page>;
}
void Icon;
