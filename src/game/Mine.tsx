import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { chime, roll, soft, tada, wood } from '../core/audio';
import { all, askToKeep, newId, put, remove, type Memory } from '../core/db';
import { go } from '../core/router';
import { get, set, useSave } from '../core/store';
import { Cloth } from './Art';
import { clean, mix } from './objects';
import { Icon, Page, Stage, Sure, Tap, fill, useUrl, useWords } from './ui';

/** Photograph seen from close by. The chosen spot stays still while the view widens. */
export const Close = ({ url, spot, zoom, alt = '' }: { url: string; spot: [number, number]; zoom: number; alt?: string }) => <div className="close"><img src={url} alt={alt} style={{ transform: `scale(${zoom})`, transformOrigin: `${spot[0]}% ${spot[1]}%` }} /></div>;
const ZOOM = [6, 3.4, 1.9, 1];

export function Bring() {
  const w = useWords(), [step, setStep] = useState<0|1|2>(0), [photo, setPhoto] = useState<File>(), url = useUrl(photo), [spot, setSpot] = useState<[number, number]>([50, 50]);
  const [truth, setTruth] = useState(''), [lies, setLies] = useState(['', '']), [owner, setOwner] = useState(get().owner), [err, setErr] = useState(''), cam = useRef<HTMLInputElement>(null), pic = useRef<HTMLInputElement>(null), given = useRef(Math.floor(Math.random() * 14));
  useEffect(() => { scrollTo(0, 0); }, [step]);
  const take = (f?: File) => { if (f) { setPhoto(f); setSpot([50, 50]); setStep(1); } };
  const point = (e: MouseEvent<HTMLButtonElement>) => { const r = e.currentTarget.getBoundingClientRect(); if (!e.detail) return; wood(); setSpot([Math.round((e.clientX - r.left) / r.width * 100), Math.round((e.clientY - r.top) / r.height * 100)]); };
  const save = async () => {
    if (!clean(truth, lies) || !owner.trim() || !photo) { setErr(w.need); return; }
    const m: Memory = { id: newId(), made: new Date().toISOString(), title: truth.trim(), text: '', who: owner.trim(), when: '', where: '', scene: 'object', lies: lies.map(x => x.trim()), spot, photo, photoName: photo.name, played: false };
    try { await put('memories', m); void askToKeep(); set({ owner: m.who }); chime(); go('guess-' + m.id); } catch { setErr(w.saveFail); }
  };
  const inputs = <><input ref={cam} data-cam="" type="file" accept="image/*" capture="environment" hidden onChange={e => take(e.target.files?.[0])} /><input ref={pic} data-pic="" type="file" accept="image/*" hidden onChange={e => take(e.target.files?.[0])} /></>;
  if (step === 0) return <Page cls="mine" read={`${w.mineTitle}. ${w.mineStart} ${w.mineIdeas.join('. ')}. ${w.saved}`}>{inputs}<h1>{w.mineStart}</h1><ul className="ideas">{w.mineIdeas.map(x => <li key={x}>{x}</li>)}</ul><button type="button" className="btn main wide" onClick={() => cam.current?.click()}><Icon n="camera" />{w.photo}</button><button type="button" className="btn wide" onClick={() => pic.current?.click()}>{w.choosePhoto}</button><p className="small">{w.saved}</p></Page>;
  if (step === 1) return <Page cls="mine" back="mine" read={`${w.spotTitle} ${w.spotNote}`}>{inputs}<h1>{w.spotTitle}</h1><p>{w.spotNote}</p><button type="button" className="spotpic" aria-label={w.spotNote} onClick={point}>{url && <img src={url} alt="" />}<i style={{ left: spot[0] + '%', top: spot[1] + '%' }} /></button>
    <div className="preview"><Close url={url} spot={spot} zoom={ZOOM[0]} /><p>{w.spotView}</p></div><button type="button" className="btn main wide" onClick={() => setStep(2)}>{w.spotUse}</button><button type="button" className="btn quiet" onClick={() => pic.current?.click()}>{w.another}</button></Page>;
  return <Page cls="mine" back="mine" read={`${w.truthTitle} ${w.truth} ${w.lie} ${w.lieNote}`}><h1>{w.truthTitle}</h1>
    <label className="field"><span>{w.truth}</span><input id="truth" value={truth} placeholder={w.truthEg} onChange={e => setTruth(e.target.value)} /></label>
    {lies.map((l, i) => <div className="field" key={i}><label htmlFor={'lie' + i}>{w.lie}</label><div className="withbtn"><input id={'lie' + i} value={l} onChange={e => setLies(a => a.map((x, j) => (j === i ? e.target.value : x)))} /><button type="button" className="btn" onClick={() => { wood(); let x = ''; do { given.current++; x = w.lies[given.current % w.lies.length]; } while (lies.includes(x)); setLies(a => a.map((y, j) => (j === i ? x : y))); }}>{w.lieGive}</button></div></div>)}<p className="small">{w.lieNote}</p>
    <label className="field"><span>{w.owner}</span><input id="owner" value={owner} onChange={e => setOwner(e.target.value)} /></label>{err && <p role="alert" className="alert">{err}</p>}<button type="button" className="btn main wide" onClick={() => void save()}>{w.done}</button></Page>;
}

export function useMemory(id: string) {
  const [m, setM] = useState<Memory | null | undefined>(undefined);
  useEffect(() => { void all<Memory>('memories').then(l => setM(l.find(x => x.id === id) ?? null)).catch(() => setM(null)); }, [id]);
  return { m, setM };
}
/** Somebody else holds the phone now. */
export function Guess({ id }: { id: string }) {
  const w = useWords(), { m, setM } = useMemory(id), url = useUrl(m?.photo), [step, setStep] = useState<'pass'|'look'|'wait'|'tell'>('pass'), [z, setZ] = useState(0), [pick, setPick] = useState(-1);
  const opts = useMemo(() => (m ? mix(m.title, m.lies ?? [], m.id) : []), [m]);
  useEffect(() => { scrollTo(0, 0); }, [step]);
  useEffect(() => { if (step !== 'wait' || !m) return; roll(); const t = setTimeout(() => { tada(); setStep('tell'); const n = { ...m, played: true }; setM(n); void put('memories', n).catch(() => undefined); }, 1500); return () => clearTimeout(t); }, [step]); // eslint-disable-line
  if (m === undefined) return <div className="page mine" />; if (!m) { go(''); return null; }
  const who = m.who;
  if (step === 'pass') return <Page cls="mine centre" read={`${fill(w.brought, { who })} ${w.pass}`}><h1>{fill(w.brought, { who })}</h1><Stage label={w.lift}><Tap label={w.lift} onTap={() => { chime(); setStep('look'); }}><Cloth id="mine" c="#D0452F" f="#A33121" /></Tap></Stage><p>{w.pass}</p><button type="button" className="btn main wide" onClick={() => { chime(); setStep('look'); }}>{w.lift}</button></Page>;
  if (step === 'look') return <Page cls="mine" read={`${w.ask} ${opts.map(o => o.text).join('. ')}`}><h1>{w.ask}</h1><Close url={url} spot={m.spot ?? [50, 50]} zoom={ZOOM[z]} alt={w.ask} /><button type="button" className="btn wide" disabled={z === 3} onClick={() => { soft(); setZ(z + 1); }}>{z === 3 ? w.whole : w.stepBack}</button>
    <h2>{w.whichOne}</h2><div className="list">{opts.map((o, i) => <button key={o.text} type="button" className={`btn guess${pick === i ? ' on' : ''}`} aria-pressed={pick === i} onClick={() => { wood(); setPick(i); }}><span>{o.text}</span></button>)}</div><button type="button" className="btn main wide" disabled={pick < 0} onClick={() => setStep('wait')}>{fill(w.tell, { who })}</button></Page>;
  if (step === 'wait') return <div className="page mine wait" role="status"><p>{w.wait}</p></div>;
  return <Page cls="mine" read={`${w.was} ${m.title}. ${fill(w.story, { who })} ${w.storyQs.join(' ')}`}><Close url={url} spot={[50, 50]} zoom={1} alt={m.title} /><p className="small">{w.was}</p><h1 className="line">{m.title}</h1>{pick >= 0 && <p><strong>{opts[pick].real ? w.knew : fill(w.fooled, { who })}</strong></p>}<Story m={m} onSaved={x => { setM(x); go('mine-' + x.id); }} /></Page>;
}
function Story({ m, onSaved }: { m: Memory; onSaved: (m: Memory) => void }) {
  const w = useWords(), [text, setText] = useState(m.text), [open, setOpen] = useState(!!m.text), [audio, setAudio] = useState<Blob | undefined>(m.audio), [rec, setRec] = useState<MediaRecorder | null>(null), [s, setS] = useState(0), [note, setNote] = useState(''), au = useUrl(audio);
  useEffect(() => { if (!rec) return; const i = setInterval(() => setS(x => x + 1), 1000); return () => { clearInterval(i); rec.stream.getTracks().forEach(t => t.stop()); }; }, [rec]);
  const start = async () => { setNote(''); try { if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw new Error('none'); const st = await navigator.mediaDevices.getUserMedia({ audio: true }), r = new MediaRecorder(st), parts: Blob[] = []; r.ondataavailable = e => { if (e.data.size) parts.push(e.data); }; r.onstop = () => { setAudio(new Blob(parts, { type: r.mimeType || 'audio/webm' })); setRec(null); }; r.start(1000); setS(0); setRec(r); } catch { setNote(w.noMic); setOpen(true); } };
  const keep = async () => { const x: Memory = { ...m, text, audio, audioType: audio?.type }; try { await put('memories', x); chime(); onSaved(x); } catch { setNote(w.saveFail); } };
  return <section className="story"><h2>{fill(w.story, { who: m.who })}</h2><ul className="ideas">{w.storyQs.map(q => <li key={q}>{q}</li>)}</ul>
    {rec ? <button type="button" className="btn rec wide" onClick={() => rec.stop()}><Icon n="stop" />{fill(w.stopRec, { t: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` })}</button> : audio ? <><audio controls src={au} /><button type="button" className="btn quiet" onClick={() => setAudio(undefined)}>{w.dropRec}</button></> : <><button type="button" className="btn wide" onClick={() => void start()}><Icon n="mic" />{w.record}</button><p className="small">{w.askFirst}</p></>}
    {open ? <textarea id="story" rows={5} aria-label={w.write} value={text} onChange={e => setText(e.target.value)} /> : <button type="button" className="btn wide" onClick={() => setOpen(true)}>{w.write}</button>}{note && <p role="alert" className="alert">{note}</p>}<button type="button" className="btn main wide" disabled={!!rec} onClick={() => void keep()}>{w.keep}</button></section>;
}
export function Kept({ id }: { id: string }) {
  const w = useWords(), { m, setM } = useMemory(id), url = useUrl(m?.photo), au = useUrl(m?.audio), [ask, setAsk] = useState(false), [more, setMore] = useState(false); void useSave();
  if (m === undefined) return <div className="page mine" />; if (!m) { go(''); return null; }
  return <Page cls="mine" read={`${m.title}. ${fill(w.from, { who: m.who })}. ${m.text}`}>{url && <Close url={url} spot={[50, 50]} zoom={1} alt={m.title} />}<h1>{m.title}</h1><p className="small">{fill(w.from, { who: m.who })}</p>{m.text && <p className="own">{m.text}</p>}{m.audio && au && <audio controls src={au} />}
    {more ? <Story m={m} onSaved={x => { setM(x); setMore(false); }} /> : <><button type="button" className="btn main wide" onClick={() => go('guess-' + id)}>{w.playAgain}</button><button type="button" className="btn wide" onClick={() => setMore(true)}>{w.addStory}</button></>}
    <button type="button" className="btn wide" onClick={() => go('')}>{w.cabinet}</button>{ask ? <Sure text={w.sureDel} yes={w.yesDel} no={w.no} onNo={() => setAsk(false)} onYes={() => { void remove('memories', id).then(() => go('')); }} /> : <button type="button" className="btn quiet" onClick={() => setAsk(true)}>{w.del}</button>}</Page>;
}
