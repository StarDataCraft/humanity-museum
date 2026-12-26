import { useState } from 'react';
import { t, textOf } from '../core/i18n';
import { go } from '../core/router';
import { dayKey, update, useStore } from '../core/store';
import { byId, experiences, galleries } from '../content/meta';
import { roadmap } from '../content/roadmap';
import type { GalleryId } from '../core/types';
import { Framed, Icon, Listen, Page, SpeechBar } from './parts';

export const dayNumber = (d = new Date()) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
const KIND = ['b', 'd', 'a', 'g', 'c', 'h', 'i'] as GalleryId[]; // one theme for each day of the week
const Visitor = ({ i }: { i: number }) => <svg className="visitor" viewBox="0 0 24 50" aria-hidden="true" style={{ insetInlineStart: `${12 + (i * 29) % 74}%` }}><circle cx="12" cy="8" r="5.5" /><path d={i % 3 === 0 ? 'M5 48L7 22Q7 15 12 15T17 22L19 48Z' : i % 3 === 1 ? 'M7 48V22Q7 15 12 15T17 22V48H13V34H11V48ZM17 24l5 12' : 'M4 48Q6 30 7 22Q8 15 12 15T17 22L15 30V48H11V34L8 48Z'} /></svg>;

export function Home() {
  const s = useStore(), n = experiences.filter(e => s.progress[e.id]).length, [shift, setShift] = useState(0);
  const d = dayNumber() + shift, wk = (new Date().getDay() + shift) % 7, pool = experiences.filter(e => e.gallery === KIND[wk]), today = pool[Math.floor(d / 7) % pool.length];
  const due = Object.entries(s.progress).filter(([id, p]) => p.due <= dayKey() && byId[id]).sort((a, b) => a[1].due.localeCompare(b[1].due))[0];
  const weekG = galleries[Math.floor(dayNumber() / 7) % 10].id, q = Math.floor(dayNumber()) % 12;
  if (!s.welcomed) return <div className="page welcome"><SpeechBar /><main><Facade lit={0} /><h1>{t('title')}<em>{t('subtitle')}</em></h1><p className="lead">{t('welcome')}</p><button type="button" className="go" onClick={() => update(o => ({ ...o, welcomed: true }))}>{t('enter')}</button><p className="fine">{t('welcomeNote')}</p><Listen text={`${t('title')}. ${t('subtitle')}. ${t('welcome')} ${t('welcomeNote')}`} /></main></div>;
  return <div className="page home"><SpeechBar /><header className="masthead"><h1>{t('title')}<em>{t('subtitle')}</em></h1><button type="button" className="round" aria-label={t('prefs')} onClick={() => go('prefs')}><Icon n="prefs" /></button></header>
    <main className="wide">
      <section className="museum" aria-label={t('progress', { n, m: experiences.length })}><Facade lit={n / experiences.length} roof />
        <div className="rooms">{galleries.map(g => { const list = experiences.filter(e => e.gallery === g.id), k = list.filter(e => s.progress[e.id]).length;
          return <button key={g.id} type="button" className={`room${k ? ' lit' : ''}${k === list.length ? ' full' : ''}`} style={{ ['--wall' as string]: g.wall, ['--wall-ink' as string]: g.ink }} onClick={() => go('gallery-' + g.id)}>
            <span className="hang">{list.map(e => <Framed key={e.id} id={e.id} sketch={!s.progress[e.id]} />)}{[...Array(k).keys()].map(i => <Visitor key={i} i={i + g.id.charCodeAt(0)} />)}</span>
            <span className="plate"><strong>{t(`g.${g.id}`)}</strong><small>{t('roomDone', { n: k, m: list.length })}</small></span></button>; })}</div>
        <div className="ground" /></section>
      {n === 0 && <section className="strip"><p className="where">{t('startHere')}</p><h2>{textOf('arch').title}</h2><button type="button" className="go" onClick={() => go('play-arch')}>{t('visit')}</button></section>}
      <section className="today"><div className="todaytext"><p className="where">{t('today')} · {t('todayKinds').split('|')[wk]}</p><p className="lead">{textOf(today.id).daily}</p><div className="acts"><button type="button" className="act strong" onClick={() => go('play-' + today.id)}>{t('visit')}</button><button type="button" className="act" onClick={() => setShift(shift + 1)}>{t('another')}</button></div></div><button type="button" className="plain" onClick={() => go('play-' + today.id)} aria-label={textOf(today.id).title}><Framed id={today.id} /></button></section>
      {due && <section className="strip friend"><button type="button" className="plain" onClick={() => go('revisit-' + due[0])} aria-label={t('seeAgain')}><Framed id={due[0]} /></button><div><p className="where">{t('oldFriend')}</p><p>{t('oldFriendText')}</p><button type="button" className="act" onClick={() => go('revisit-' + due[0])}>{t('seeAgain')}</button></div></section>}
      <section className="strip pair"><div><p className="where">{t('week')}</p><h2>{t(`g.${weekG}`)}</h2><p>{t(`gt.${weekG}`)}</p><button type="button" className="act" onClick={() => go('gallery-' + weekG)}>{t('visit')}</button></div>
        <div><p className="where">{t('memoryInvite')}</p><h2>{t(`tq.${q}` as 'tq.0')}</h2><button type="button" className="act" onClick={() => go('write-tq-' + q)}>{t('answerIt')}</button></div></section>
      <nav className="foot"><button type="button" onClick={() => go('plan')}>{t('plan')}</button><button type="button" onClick={() => go('about')}>{t('about')}</button></nav></main></div>;
}
/** The roof line: a lantern, a low gallery and trees. Not modelled on one tradition. */
function Facade({ lit, roof }: { lit: number; roof?: boolean }) {
  return <svg className={roof ? 'roofline' : 'facade'} viewBox={roof ? '0 0 400 92' : '0 0 400 260'} aria-hidden="true" preserveAspectRatio="xMidYMax meet">
    <g fill="none" stroke="var(--ink)" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M8 90V74H392V90" fill="var(--panel)" /><path d="M96 74V52H304V74" fill="var(--panel)" /><path d="M150 52Q160 18 200 16T250 52Z" fill={lit > 0 ? '#EDB84F' : 'var(--panel)'} fillOpacity={lit > 0 ? .35 + lit * .65 : 1} /><path d="M175 52Q180 24 200 16Q220 24 225 52M200 52V6M158 40H242" />
      {[112, 134, 266, 288].map(x => <path key={x} d={`M${x} 74V60h12v14`} fill={lit > .3 ? '#EDB84F' : 'none'} />)}<path d="M34 74Q24 60 30 48Q40 36 48 50Q56 62 44 74M40 74V56M356 74Q346 62 352 50Q362 40 368 52Q376 64 364 74M360 74V58" />
      {!roof && <><path d="M8 90V246H392V90M8 142H392M8 194H392M136 90V246M264 90V246" fill="none" /><path d="M176 246V214Q200 196 224 214V246" fill="#EDB84F" fillOpacity=".5" />{[40, 100, 168, 232, 296, 350].map((x, i) => <path key={x} d={`M${x - 18} ${100 + (i % 2) * 4}h36v28h-36zM${x - 18} ${152 + (i % 2) * 4}h36v28h-36z`} strokeDasharray="5 5" opacity=".6" />)}<path d="M0 246H400" strokeWidth="4" />
        <path d="M196 246l1-14q0-5 3-5t3 5l1 14z" fill="var(--ink)" /><circle cx="200" cy="223" r="3.4" fill="var(--ink)" /></>}</g></svg>;
}
export function Gallery({ id }: { id: GalleryId }) {
  const s = useStore(), g = galleries.find(x => x.id === id)!, list = experiences.filter(e => e.gallery === id), plan = roadmap.filter(r => r.gallery === id);
  return <div className="page gallery" style={{ ['--bg' as string]: g.wall, ['--ink' as string]: g.ink, ['--accent' as string]: g.ink, ['--on-accent' as string]: g.wall, ['--panel' as string]: 'color-mix(in srgb, var(--bg) 84%, var(--ink))' }}><SpeechBar />
    <header className="top"><button type="button" className="backbtn" onClick={() => go('')}><Icon n="back" />{t('home')}</button><Listen text={`${t(`g.${id}`)}. ${t(`gt.${id}`)} ${list.map(e => textOf(e.id).title + '. ' + textOf(e.id).setting).join('. ')}.`} /></header>
    <main><h1>{t(`g.${id}`)}</h1><p className="lead">{t(`gt.${id}`)}</p>
      <div className="wallrow">{list.map(e => { const tx = textOf(e.id), on = !!s.progress[e.id]; return <button key={e.id} type="button" className="work" onClick={() => go('play-' + e.id)}><Framed id={e.id} sketch={!on} /><span className="caption"><strong>{tx.title}</strong><span>{tx.setting}</span><small>{on ? t('restored') : t('unfinished')}</small></span></button>; })}</div>
      <details className="planned"><summary>{t('plannedHere')} ({plan.length})</summary><p>{t('plannedNote')}</p><ul>{plan.map(p => <li key={p.title}>{p.title}{p.consult && <small> {t('needsGuidance')}</small>}</li>)}</ul></details></main></div>;
}
export function Revisit({ id, onDone }: { id: string; onDone: () => void }) {
  const tx = textOf(id), me = byId[id], [no, setNo] = useState<string[]>([]), [ok, setOk] = useState(false);
  const opts = [me, ...experiences.filter(e => e.region !== me.region && e.gallery !== me.gallery).slice(me.id.length % 5, me.id.length % 5 + 2)].sort((a, b) => a.id.localeCompare(b.id));
  return <Page title={t('revisitTitle')} theme={me.theme} read={ok ? `${tx.title}. ${tx.daily}` : t('revisitAsk')}><Framed id={id} />
    {!ok ? <><p className="lead">{t('revisitAsk')}</p><div className="list">{opts.map(o => <button key={o.id} type="button" className="act line" disabled={no.includes(o.id)} onClick={() => (o.id === id ? setOk(true) : setNo([...no, o.id]))}>{textOf(o.id).setting}</button>)}</div>{no.length > 0 && <p role="status">{t('revisitNo')}</p>}</>
      : <><p className="where">{t('revisitYes')}</p><h2>{tx.title}</h2><p>{tx.daily}</p><button type="button" className="go" onClick={onDone}>{t('thanksVisit')}</button><button type="button" className="act" onClick={() => go('play-' + id)}>{t('playAgain')}</button></>}</Page>;
}
