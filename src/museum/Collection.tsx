import { useEffect, useState } from 'react';
import { t, textOf } from '../core/i18n';
import { go } from '../core/router';
import { newId, remove, type Creation, type Memory, all } from '../core/db';
import { dayKey, update, useStore, type Exhibition } from '../core/store';
import { byId, experiences, galleries } from '../content/meta';
import { entity } from '../content/entities';
import { styleById } from '../content/styles';
import type { ExperienceMeta } from '../core/types';
import { Ask, Framed, Icon, Page, svgUrl, useCreations } from '../ui/parts';
import { Notes } from '../ui/Play';
import { MemoryPicture } from '../life/Album';

type Sort = 'region'|'time'|'material'|'gallery'|'people'|'mine';
const era = (y: number) => (y < 1 ? 0 : y < 1000 ? 1 : y < 1500 ? 2 : y < 1900 ? 3 : 4);
const groupOf = (e: ExperienceMeta, s: Sort): [string, string] => s === 'region' ? [e.region, t(`r.${e.region}`)] : s === 'time' ? [String(era(e.year)), t(`e.${era(e.year)}` as 'e.0')] : s === 'material' ? [e.material, t(`m.${e.material}` as 'm.wood')] : s === 'gallery' ? [e.gallery, t(`g.${e.gallery}`)] : [e.entities[0], entity[e.entities[0]].name];
export function Collection() {
  const s = useStore(), made = useCreations(), [sort, setSort] = useState<Sort>('region');
  const have = experiences.filter(e => s.progress[e.id]), shown = sort === 'mine' ? have.filter(e => s.favourites.includes(e.id)) : have;
  const groups = new Map<string, { name: string; list: ExperienceMeta[] }>();
  if (sort === 'mine') { if (shown.length) groups.set('m', { name: t('s.mine'), list: shown }); } else [...shown].sort((a, b) => a.year - b.year).forEach(e => { const [k, name] = groupOf(e, sort); if (!groups.has(k)) groups.set(k, { name, list: [] }); groups.get(k)!.list.push(e); });
  const keys = [...groups.keys()].sort((a, b) => (sort === 'time' ? +a - +b : groups.get(a)!.name.localeCompare(groups.get(b)!.name)));
  return <Page title={t('colTitle')} read={`${t('colTitle')}. ${have.length ? have.map(e => textOf(e.id).reward).join('. ') : t('colEmpty')}`} wide>
    {!have.length ? <><p className="lead">{t('colEmpty')}</p><button type="button" className="go" onClick={() => go('play-arch')}>{t('startHere')}</button></> : <>
      <div className="regionpick" role="group" aria-label={t('sort')}>{(['region', 'time', 'people', 'material', 'gallery', 'mine'] as Sort[]).map(k => <button key={k} type="button" className={sort === k ? 'on' : ''} aria-pressed={sort === k} onClick={() => setSort(k)}>{t(`s.${k}`)}</button>)}</div>
      {sort === 'mine' && !shown.length && <p>{t('noFav')}</p>}
      {keys.map(k => <section key={k} className="shelf"><h2>{groups.get(k)!.name}</h2><div className="row">{groups.get(k)!.list.map(e => <button key={e.id} type="button" className="work" onClick={() => go('object-' + e.id)}><Framed id={e.id} /><span className="caption"><strong>{textOf(e.id).reward}</strong></span></button>)}</div></section>)}</>}
    {made.length > 0 && <section className="shelf"><h2>{t('made')}</h2><div className="row">{made.map(c => <button key={c.id} type="button" className="work" onClick={() => go('made-' + c.id)}><span className="frame"><img alt="" src={svgUrl(c.svg)} /></span><span className="caption"><strong>{c.title}</strong></span></button>)}</div></section>}
    <section className="shelf"><h2>{t('exhibitions')}</h2>{s.exhibitions.map(x => <button key={x.id} type="button" className="act line" onClick={() => go('exhibit-' + x.id)}><span>{x.title}</span><span>{x.items.length}</span></button>)}<button type="button" className="go" onClick={() => go('curate-new')} disabled={!have.length && !made.length}>{t('newExh')}</button></section></Page>;
}
export function ObjectPage({ id }: { id: string }) {
  const s = useStore(), e = byId[id], tx = textOf(id), st = styleById[e.style], fav = s.favourites.includes(id), words = s.progress[id]?.reflection;
  return <Page title={tx.reward} back="collection" theme={e.theme} read={`${tx.reward}. ${tx.setting}. ${tx.context} ${tx.explanation}`}><Framed id={id} /><p className="where">{tx.setting}</p>
    <button type="button" className="act" aria-pressed={fav} onClick={() => update(o => ({ ...o, favourites: fav ? o.favourites.filter(x => x !== id) : [...o.favourites, id] }))}><Icon n="star" fill={fav} />{fav ? t('unfavourite') : t('favourite')}</button>
    <h2>{t('culture')}</h2><p>{tx.context}</p><p>{tx.explanation}</p>{words && <><h2>{t('yourWords')}</h2><blockquote>{words}</blockquote></>}
    <h2>{t('technique')}</h2><p>{st.materials.join(', ')}. {st.techniques.join(', ')}.</p><h2>{t('drawn')}</h2><p>{st.attribution}. {st.accuracy}. {st.sensitivities}.</p><Notes id={id} />
    <button type="button" className="act" onClick={() => go('play-' + id)}>{t('playAgain')}</button></Page>;
}
export function MadePage({ id }: { id: string }) {
  const c = useCreations().find(x => x.id === id), [ask, setAsk] = useState(false);
  if (!c) return <Page title={t('made')} back="collection"><p>…</p></Page>;
  return <Page title={c.title} back="collection"><span className="frame"><img alt={c.title} src={svgUrl(c.svg)} /></span><p className="where">{c.made.slice(0, 10)}</p>
    {ask ? <Ask text={t('sureMem')} yes={t('deleteIt')} no={t('keepIt')} onNo={() => setAsk(false)} onYes={() => { void remove('creations', id).then(() => go('collection')); }} /> : <button type="button" className="act" onClick={() => setAsk(true)}>{t('remove')}</button>}</Page>;
}
/** Items are "e:woodblock", "c:<creation>", "m:<memory>". */
export function useWorks() {
  const made = useCreations(), [mem, setMem] = useState<Memory[]>([]);
  useEffect(() => { void all<Memory>('memories').then(setMem).catch(() => setMem([])); }, []);
  const find = (k: string): { title: string; note: string; pic: JSX.Element } | null => {
    const [kind, id] = [k.slice(0, 1), k.slice(2)];
    if (kind === 'e' && byId[id]) return { title: textOf(id).reward, note: textOf(id).setting, pic: <Framed id={id} /> };
    if (kind === 'c') { const c = made.find((x: Creation) => x.id === id); return c ? { title: c.title, note: '', pic: <span className="frame"><img alt="" src={svgUrl(c.svg)} /></span> } : null; }
    const m = mem.find(x => x.id === id); return m ? { title: m.title, note: [m.who, m.when].filter(Boolean).join(', '), pic: <MemoryPicture m={m} /> } : null;
  };
  return { made, mem, find };
}
export function Curate({ id }: { id: string }) {
  const s = useStore(), old = s.exhibitions.find(x => x.id === id), { made, mem, find } = useWorks();
  const [x, setX] = useState<Exhibition>(old ?? { id: newId(), title: '', wall: 1, items: [], labels: {}, made: dayKey() }), [warn, setWarn] = useState(false), [ask, setAsk] = useState(false);
  const pool = [...experiences.filter(e => s.progress[e.id]).map(e => 'e:' + e.id), ...made.map(c => 'c:' + c.id), ...mem.map(m => 'm:' + m.id)];
  const toggle = (k: string) => { setWarn(false); setX(o => ({ ...o, items: o.items.includes(k) ? o.items.filter(i => i !== k) : [...o.items, k] })); };
  const shift = (i: number, d: number) => setX(o => { const a = [...o.items], j = i + d; if (j < 0 || j >= a.length) return o; [a[i], a[j]] = [a[j], a[i]]; return { ...o, items: a }; });
  const save = () => { if (!x.items.length) { setWarn(true); return; } const y = { ...x, title: x.title.trim() || t('newExh') }; update(o => ({ ...o, exhibitions: [...o.exhibitions.filter(e => e.id !== y.id), y] })); go('exhibit-' + y.id); };
  return <Page title={t('newExh')} back="collection" wide><label className="field"><span>{t('exhName')}</span><input id="exh-name" value={x.title} onChange={e => setX({ ...x, title: e.target.value })} /></label>
    <p>{t('exhIdeas')}</p><div className="regionpick">{t('ideas').split('|').map(i => <button key={i} type="button" onClick={() => setX({ ...x, title: i })}>{i}</button>)}</div>
    <h2>{t('wall')}</h2><div className="swatches">{galleries.map((g, i) => <button key={g.id} type="button" aria-label={`${t('wall')} ${i + 1}`} aria-pressed={x.wall === i} style={{ background: g.wall }} onClick={() => setX({ ...x, wall: i })} />)}</div>
    <h2>{t('choose')}</h2><div className="row pick">{pool.map(k => { const w = find(k); return w && <button key={k} type="button" className={`work${x.items.includes(k) ? ' on' : ''}`} aria-pressed={x.items.includes(k)} onClick={() => toggle(k)}>{w.pic}<span className="caption"><strong>{w.title}</strong></span></button>; })}</div>
    {x.items.length > 0 && <><h2>{t('order')}</h2><ol className="orderlist">{x.items.map((k, i) => { const w = find(k); return w && <li key={k}><div><strong>{i + 1}. {w.title}</strong><button type="button" aria-label={`${t('up')}: ${w.title}`} disabled={!i} onClick={() => shift(i, -1)}>↑</button><button type="button" aria-label={`${t('down')}: ${w.title}`} disabled={i === x.items.length - 1} onClick={() => shift(i, 1)}>↓</button></div><textarea rows={2} aria-label={`${t('label')}: ${w.title}`} placeholder={t('label')} value={x.labels[k] ?? ''} onChange={e => setX({ ...x, labels: { ...x.labels, [k]: e.target.value } })} /></li>; })}</ol></>}
    {warn && <p role="alert">{t('needOne')}</p>}<button type="button" className="go" onClick={save}>{t('openExh')}</button>
    {old && (ask ? <Ask text={t('sureExh')} yes={t('deleteIt')} no={t('keepIt')} onNo={() => setAsk(false)} onYes={() => { update(o => ({ ...o, exhibitions: o.exhibitions.filter(e => e.id !== old.id) })); go('collection'); }} /> : <button type="button" className="act" onClick={() => setAsk(true)}>{t('remove')}</button>)}</Page>;
}
export function Exhibit({ id }: { id: string }) {
  const x = useStore().exhibitions.find(e => e.id === id), { find } = useWorks();
  if (!x) return <Page title={t('exhibitions')} back="collection"><p>{t('needOne')}</p></Page>;
  const g = galleries[x.wall] ?? galleries[0];
  return <div className="exhibit" style={{ ['--bg' as string]: g.wall, ['--ink' as string]: g.ink, ['--accent' as string]: g.ink, ['--on-accent' as string]: g.wall, ['--panel' as string]: 'color-mix(in srgb, var(--bg) 84%, var(--ink))' }}><Page title={x.title} back="collection" read={`${x.title}. ${x.items.map(k => { const w = find(k); return w ? `${w.title}. ${x.labels[k] ?? w.note}` : ''; }).join('. ')}`}>
    {x.items.map(k => { const w = find(k); return w && <figure key={k} className="hung">{w.pic}<figcaption><strong>{w.title}</strong>{w.note && <small>{w.note}</small>}{x.labels[k] && <p>{x.labels[k]}</p>}</figcaption></figure>; })}
    <p className="where">{t('walk')}</p><button type="button" className="act" onClick={() => go('curate-' + x.id)}>{t('edit')}</button></Page></div>;
}
