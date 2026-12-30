import { useEffect, useRef, useState } from 'react';
import { wood } from '../core/audio';
import { all, askToKeep, put, remove, type Memory } from '../core/db';
import { stop as hush } from '../core/speech';
import { get } from '../core/store';
import { Icon, fill, useUrl, useWords } from './ui';

const canRecord = () => typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
/** Tap and talk. Where a browser has no microphone, a recording made elsewhere on the phone can be chosen. */
export function Rec({ audio, on, note = true }: { audio?: Blob; on: (b?: Blob) => void; note?: boolean }) {
  const w = useWords(), [rec, setRec] = useState<MediaRecorder | null>(null), [s, setS] = useState(0), [bad, setBad] = useState(!canRecord()), au = useUrl(audio), file = useRef<HTMLInputElement>(null), out = useRef(on); out.current = on;
  useEffect(() => { if (!rec) return; const i = setInterval(() => setS(x => x + 1), 1000), away = () => { if (document.hidden && rec.state !== 'inactive') rec.stop(); }; document.addEventListener('visibilitychange', away); return () => { clearInterval(i); document.removeEventListener('visibilitychange', away); if (rec.state !== 'inactive') rec.stop(); }; }, [rec]);
  const start = async () => {
    hush(); wood();
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true }), r = new MediaRecorder(st), parts: Blob[] = [];
      r.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
      r.onstop = () => { st.getTracks().forEach(t => t.stop()); if (parts.length) out.current(new Blob(parts, { type: r.mimeType || 'audio/webm' })); setRec(null); };
      r.start(1000); setS(0); setRec(r);
    } catch { setBad(true); }
  };
  if (rec) return <div className="recbox"><i className="live" aria-hidden="true" /><button type="button" className="btn rec wide" onClick={() => rec.stop()}><Icon n="stop" />{fill(w.stopRec, { t: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` })}</button></div>;
  if (audio) return <div className="recbox"><audio controls src={au} /><button type="button" className="btn quiet" onClick={() => on(undefined)}>{w.dropRec}</button></div>;
  return <div className="recbox">{bad ? <p role="alert" className="alert">{w.noMic}</p> : <button type="button" className="btn rec wide talk" onClick={() => void start()}><Icon n="mic" />{w.record}</button>}
    {bad && <><button type="button" className="btn wide" onClick={() => file.current?.click()}>{w.pickSound}</button><input ref={file} type="file" accept="audio/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) on(f); }} /></>}{note && !bad && <p className="small">{w.askFirst}</p>}</div>;
}

/** One question for the family. Speaking comes first; writing is there too. Everything keeps itself. */
export function Talk({ id: key, title, ask, who }: { id: string; title: string; ask: string; who?: string }) {
  const w = useWords(), id = 'answer-' + key, [m, setM] = useState<Memory | null>(null), [ok, setOk] = useState(false), [open, setOpen] = useState(false), wait = useRef(0);
  useEffect(() => { let live = true; void all<Memory>('memories').then(l => { const a = l.find(y => y.id === id); if (a && live) { setM(a); setOk(true); setOpen(!!a.text); } }).catch(() => undefined); return () => { live = false; }; }, [id]);
  const save = (x: Memory) => { clearTimeout(wait.current); void (x.text.trim() || x.audio ? put('memories', x).then(() => { setOk(true); void askToKeep(); }) : remove('memories', id).then(() => setOk(false))).catch(() => setOk(false)); };
  const change = (p: Partial<Memory>, now = false) => { const x: Memory = { ...(m ?? { id, made: new Date().toISOString(), title, prompt: ask, text: '', who: who || get().owner, when: '', where: '', scene: 'answer' }), ...p }; setM(x); setOk(false); clearTimeout(wait.current); if (now) save(x); else wait.current = window.setTimeout(() => save(x), 500); };
  return <div className="talkbox"><Rec audio={m?.audio} note={false} on={b => change({ audio: b, audioType: b?.type }, true)} />
    {open ? <textarea rows={3} aria-label={ask} value={m?.text ?? ''} onChange={e => change({ text: e.target.value })} onBlur={() => { if (m && !ok) save(m); }} /> : <button type="button" className="btn wide" onClick={() => setOpen(true)}>{w.write}</button>}{ok && <p role="status" className="small kept">✓ {w.lv.kept}</p>}</div>;
}
