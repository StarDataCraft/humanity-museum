import { useCallback, useEffect, useRef, useState } from 'react';
import { t } from '../core/i18n';
import { go } from '../core/router';
import { all, askToKeep, newId, put, remove, type Creation, type Memory } from '../core/db';
import { download, makeBackup, makeBook, readBackup } from '../core/backup';
import { dayKey, get, update, useStore } from '../core/store';
import { Ask, Icon, Page, svgUrl } from '../ui/parts';
import { DECADES, scenes } from './scenes';
import { items } from './items';

function useUrl(b?: Blob) { const [u, set] = useState(''); useEffect(() => { if (!b) { set(''); return; } const x = URL.createObjectURL(b); set(x); return () => URL.revokeObjectURL(x); }, [b]); return u; }
export function MemoryPicture({ m }: { m: Memory }) {
  const u = useUrl(m.photo);
  return u ? <span className="frame"><img alt={m.title} src={u} /></span> : m.picture ? <span className="frame"><img alt={m.title} src={svgUrl(m.picture)} /></span> : <span className="frame words"><span>{(m.text || m.title).slice(0, 90)}</span></span>;
}
export const Player = ({ blob }: { blob: Blob }) => { const u = useUrl(blob); return u ? <audio controls src={u} aria-label={t('recorded')} /> : null; };
export const useMemories = () => { const [m, set] = useState<Memory[] | null>(null); const load = useCallback(() => { void all<Memory>('memories').then(x => set(x.sort((a, b) => a.made.localeCompare(b.made)))).catch(() => set([])); }, []); useEffect(load, [load]); return { list: m, load }; };

export function LifeHome() {
  const s = useStore(), { list } = useMemories();
  if (!s.life.consent) return <Page title={t('lifeTitle')} read={`${t('lifeTitle')}. ${t('lifeText')} ${t('consentTitle')}. ${t('consent')} ${t('consentOther')}`}><p className="lead">{t('lifeText')}</p><h2>{t('consentTitle')}</h2><p>{t('consent')}</p><p>{t('consentOther')}</p><button type="button" className="go" onClick={() => { void askToKeep(); update(o => ({ ...o, life: { ...o.life, consent: true } })); }}>{t('understand')}</button></Page>;
  return <Page title={t('lifeTitle')} read={`${t('lifeTitle')}. ${t('lifeText')}`} wide><p className="lead">{t('lifeText')}</p>
    <h2>{t('scenes')}</h2><div className="scenelist">{scenes.map(x => <button key={x.id} type="button" className="scenecard" onClick={() => go('scene-' + x.id)}><svg viewBox={`0 0 ${x.w} ${x.h}`} aria-hidden="true">{x.ground}{x.spots.slice(0, 7).map(([a, b], i) => { const it = x.slots ? x.slots[i]?.[1] ?? x.slots[i]?.[0] : i % 3 === 1 && i > 3 ? '' : x.items[i]; return it && items[it] ? <g key={i} transform={`translate(${a} ${b}) scale(${x.scale})`}>{items[it].art}</g> : null; })}</svg><strong>{t(`sc.${x.id}` as 'sc.room')}</strong></button>)}</div>
    <div className="acts"><button type="button" className="act strong" onClick={() => go('album')}><Icon n="life" />{t('album')}{list?.length ? ` · ${list.length}` : ''}</button><button type="button" className="act" onClick={() => go('write')}>{t('write')}</button></div>
    <section className="strip"><div><h2>{t('together')}</h2><p>{t('togetherText')}</p><button type="button" className="act" onClick={() => go('together')}>{t('startTalk')}</button></div></section>
    <details className="planned"><summary>{t('about2')}</summary><p>{t('aboutNote')}</p><label className="field"><span>{t('place')}</span><input id="life-place" value={s.life.place} onChange={e => update(o => ({ ...o, life: { ...o.life, place: e.target.value } }))} /></label>
      <p>{t('decades')}</p><div className="regionpick">{DECADES.map(d => <button key={d} type="button" className={s.life.decades.includes(d) ? 'on' : ''} aria-pressed={s.life.decades.includes(d)} onClick={() => update(o => ({ ...o, life: { ...o.life, decades: o.life.decades.includes(d) ? o.life.decades.filter(x => x !== d) : [...o.life.decades, d] } }))}>{d}s</button>)}</div></details></Page>;
}

export function MemoryForm({ start, onSaved }: { start: Partial<Memory>; onSaved: (m: Memory) => void }) {
  const life = get().life, [m, setM] = useState<Memory>({ id: newId(), made: new Date().toISOString(), title: '', text: '', who: '', when: '', where: life.place, ...start });
  const [rec, setRec] = useState<MediaRecorder | null>(null), [secs, setSecs] = useState(0), [note, setNote] = useState(''), file = useRef<HTMLInputElement>(null), url = useUrl(m.photo);
  useEffect(() => { if (!rec) return; const i = setInterval(() => setSecs(x => x + 1), 1000); return () => clearInterval(i); }, [rec]);
  useEffect(() => () => { rec?.stream.getTracks().forEach(x => x.stop()); }, [rec]);
  const begin = async () => {
    setNote('');
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw new Error('unavailable');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), r = new MediaRecorder(stream), parts: Blob[] = [];
      r.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
      r.onstop = () => { stream.getTracks().forEach(x => x.stop()); const type = r.mimeType || 'audio/webm'; setM(o => ({ ...o, audio: new Blob(parts, { type }), audioType: type })); setRec(null); };
      r.start(1000); setSecs(0); setRec(r);
    } catch { setNote(t('noMic')); }
  };
  const save = async () => {
    if (!m.text.trim() && !m.photo && !m.audio && !m.picture && !m.title.trim()) { setNote(t('needSomething')); return; }
    const x = { ...m, title: m.title.trim() || t('untitled') };
    try { await put('memories', x); onSaved(x); } catch { setNote(t('failedSave')); }
  };
  const f = (k: 'title'|'who'|'when'|'where', label: string) => <label className="field"><span>{label}</span><input id={'mem-' + k} value={m[k]} onChange={e => setM({ ...m, [k]: e.target.value })} /></label>;
  return <div className="form">{m.picture && <span className="frame"><img alt="" src={svgUrl(m.picture)} /></span>}{m.prompt && <p className="lead">{m.prompt}</p>}
    <label className="field"><span>{t('memText')}</span><textarea id="mem-text" rows={5} value={m.text} onChange={e => setM({ ...m, text: e.target.value })} /></label>
    {rec ? <button type="button" className="act rec" onClick={() => rec.stop()}><Icon n="stop" />{t('stopRec', { t: `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}` })}</button> : m.audio ? <div className="attached"><Player blob={m.audio} /><button type="button" className="act" onClick={() => setM({ ...m, audio: undefined, audioType: undefined })}>{t('dropRec')}</button></div> : <button type="button" className="act" onClick={() => void begin()}><Icon n="listen" />{t('record')}</button>}
    <input ref={file} type="file" accept="image/*" hidden onChange={e => { const p = e.target.files?.[0]; if (p) setM({ ...m, photo: p, photoName: p.name }); }} />
    {url && <div className="attached"><span className="frame"><img alt="" src={url} /></span><button type="button" className="act" onClick={() => setM({ ...m, photo: undefined, photoName: undefined })}>{t('dropPhoto')}</button></div>}
    <button type="button" className="act" onClick={() => file.current?.click()}>{m.photo ? t('changePhoto') : t('addPhoto')}</button>
    {f('title', t('memTitle'))}{f('who', t('memWho'))}{f('when', t('memWhen'))}{f('where', t('memWhere'))}{note && <p role="alert" className="alert">{note}</p>}<button type="button" className="go" onClick={() => void save()} disabled={!!rec}>{t('saveMem')}</button></div>;
}
export function Write({ prompt }: { prompt?: string }) { return <Page title={t('write')} back="life"><MemoryForm start={prompt ? { prompt } : {}} onSaved={m => go('memory-' + m.id)} /></Page>; }
export function MemoryPage({ id }: { id: string }) {
  const { list, load } = useMemories(), m = list?.find(x => x.id === id), [ask, setAsk] = useState(false), [edit, setEdit] = useState(false);
  if (!m) return <Page title={t('album')} back="album"><p>…</p></Page>;
  if (edit) return <Page title={m.title} back="album"><MemoryForm start={m} onSaved={() => { load(); setEdit(false); }} /></Page>;
  return <Page title={m.title} back="album" read={`${m.title}. ${m.prompt ?? ''} ${m.text}`}>{(m.photo || m.picture) && <MemoryPicture m={m} />}<p className="where">{[m.who, m.where, m.when].filter(Boolean).join(' · ')}</p>{m.prompt && <p className="premise">{m.prompt}</p>}<p className="ownwords">{m.text}</p>{m.audio && <Player blob={m.audio} />}
    {ask ? <Ask text={t('sureMem')} yes={t('deleteIt')} no={t('keepIt')} onNo={() => setAsk(false)} onYes={() => { void remove('memories', id).then(() => go('album')); }} /> : <div className="acts"><button type="button" className="act" onClick={() => setEdit(true)}>{t('edit')}</button><button type="button" className="act" onClick={() => setAsk(true)}>{t('remove')}</button></div>}</Page>;
}
export function Album() {
  const { list, load } = useMemories(), [note, setNote] = useState(''), file = useRef<HTMLInputElement>(null);
  const restore = async (f?: File) => { if (!f) return; try { const b = readBackup(await f.text()); for (const m of b.memories) await put('memories', m); for (const c of b.creations) await put('creations', c); if (b.save) update(o => ({ ...o, progress: { ...b.save!.progress, ...o.progress }, favourites: [...new Set([...o.favourites, ...b.save!.favourites])], exhibitions: [...o.exhibitions, ...b.save!.exhibitions.filter(x => !o.exhibitions.some(y => y.id === x.id))] })); setNote(t('restored2', { n: b.memories.length })); load(); } catch { setNote(t('badFile')); } };
  const book = async () => { if (list) { download(`family-album-${dayKey()}.html`, await makeBook(t('bookTitle'), list), 'text/html'); setNote(t('fileMade')); } };
  const backup = async () => { download(`museum-backup-${dayKey()}.json`, await makeBackup(list ?? [], await all<Creation>('creations'), get()), 'application/json'); setNote(t('fileMade')); };
  return <Page title={t('album')} back="life" read={`${t('album')}. ${list?.length ? list.map(m => m.title).join('. ') : t('albumEmpty')}`} wide>
    {list && !list.length && <p className="lead">{t('albumEmpty')}</p>}<div className="pages">{list?.map((m, i) => <button key={m.id} type="button" className={`leaf l${i % 3}`} onClick={() => go('memory-' + m.id)}><MemoryPicture m={m} /><strong>{m.title}</strong><small>{[m.who, m.when].filter(Boolean).join(' · ')}</small></button>)}</div>
    <button type="button" className="go" onClick={() => go('write')}>{t('write')}</button>
    <section className="strip"><div><h2>{t('copyTitle')}</h2><p>{t('copyText')} {t('share')}</p><div className="acts"><button type="button" className="act" onClick={() => void book()} disabled={!list?.length}>{t('book')}</button><button type="button" className="act" onClick={() => void backup()}>{t('backup')}</button><button type="button" className="act" onClick={() => file.current?.click()}>{t('restore')}</button></div><input ref={file} type="file" accept="application/json,.json" hidden onChange={e => void restore(e.target.files?.[0])} />{note && <p role="status" className="alert">{note}</p>}</div></section></Page>;
}
export function Together() {
  const [a, setA] = useState(''), [b, setB] = useState(''), [k, setK] = useState(-1), [swap, setSwap] = useState(false), [writing, setWriting] = useState(false), [saved, setSaved] = useState(false);
  const teller = (swap ? a : b) || '…', prompt = k >= 0 ? t(`tq.${k % 12}` as 'tq.0') : '';
  const next = () => { setSaved(false); setWriting(false); if (k % 12 === 10) setSwap(!swap); setK(k + 1); };
  if (k < 0) return <Page title={t('together')} back="life"><p className="lead">{t('togetherText')}</p><label className="field"><span>{t('asks')}</span><input id="tog-a" value={a} onChange={e => setA(e.target.value)} /></label><label className="field"><span>{t('tells')}</span><input id="tog-b" value={b} onChange={e => setB(e.target.value)} /></label><p>{t('consentOther')}</p><button type="button" className="go" onClick={() => setK(0)}>{t('startTalk')}</button></Page>;
  return <Page title={t('card', { who: teller })} back="life" read={prompt}><div className="card"><p>{prompt}</p></div>
    {writing ? <MemoryForm key={k} start={{ prompt, who: teller === '…' ? '' : teller }} onSaved={() => { setWriting(false); setSaved(true); }} /> : <><p className="where" role="status">{saved ? t('savedMem') : t('skipCard')}</p><div className="acts"><button type="button" className="act strong" onClick={next}>{t('cardNext')}</button>{!saved && <button type="button" className="act" onClick={() => setWriting(true)}>{t('keepAnswer')}</button>}</div></>}</Page>;
}
