import { useEffect, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { go } from '../core/router';
import { pause, resume, speak, stop, useSpeech } from '../core/speech';
import { set as save, useSave } from '../core/store';
import { en, type Words } from '../words/en';
import { zh } from '../words/zh';

/** Every language offered. To add one, write a file of the same shape and list it here. */
export const languages: Record<string, Words> = { en, zh };
export const useWords = (): Words => languages[useSave().lang] ?? en;
export const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));
export const tint = (x: { bg: string; ink: string; panel: string; accent: string; onAccent: string }) => ({ '--bg': x.bg, '--ink': x.ink, '--panel': x.panel, '--accent': x.accent, '--on-accent': x.onAccent } as CSSProperties);
const I: Record<string, ReactNode> = { globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3q-8 9 0 18M12 3q8 9 0 18" /></>, help: <><path d="M8.5 9a3.5 3.5 0 1 1 5.2 3.1c-1.2.7-1.7 1.3-1.7 2.6" /><path d="M12 18.5v.1" strokeWidth="3" /></>, again: <path d="M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4" />, back: <path d="M15 5l-7 7 7 7" />, listen: <path d="M4 10v4h4l5 4V6L8 10H4zM16 9q2 3 0 6M19 6q4 6 0 12" />, pause: <path d="M8 5v14M16 5v14" />, play: <path d="M7 5l12 7-12 7z" />, stop: <path d="M6 6h12v12H6z" />, gear: <path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5" />, camera: <><path d="M3 8h4l2-3h6l2 3h4v11H3z" /><circle cx="12" cy="13" r="3.6" /></>, mic: <><path d="M9 11V6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3" /></> };
export const Icon = ({ n }: { n: string }) => <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[n]}</svg>;
export function Speech() {
  const s = useSpeech(), w = useWords(); if (s === 'idle') return null;
  return <div className="speech" role="status">{s === 'none' ? <><p>{w.noVoice}</p><button type="button" onClick={stop}>{w.close}</button></> : <>{s === 'paused' ? <button type="button" onClick={resume}><Icon n="play" />{w.resume}</button> : <button type="button" onClick={pause}><Icon n="pause" />{w.pause}</button>}<button type="button" onClick={stop}><Icon n="stop" />{w.stop}</button></>}</div>;
}
export const svgUrl = (s: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`;
/** On every page, so nobody has to go looking for their language. */
export function LangChip() { const s = useSave(), w = useWords(), to = s.lang === 'en' ? 'zh' : 'en'; return <button type="button" className="chip lang" lang={to} aria-label={w.other} onClick={() => { stop(); save({ lang: to }); }}>{to === 'en' ? 'EN' : '中文'}</button>; }
export function Page({ read, style, back = '', children, cls = '' }: { read: string; style?: CSSProperties; back?: string; children: ReactNode; cls?: string }) {
  const w = useWords(); useEffect(() => stop, []);
  return <div className={'page ' + cls} style={style}><Speech /><header><button type="button" className="chip" onClick={() => go(back)}><Icon n="back" />{w.back}</button><LangChip /><button type="button" className="chip" onClick={() => speak(read)}><Icon n="listen" />{w.listen}</button></header><main>{children}</main></div>;
}
export const Stage = ({ label, h = 300, children, cls = '' }: { label: string; h?: number; children: ReactNode; cls?: string }) => <svg className={'stage ' + cls} viewBox={`0 0 360 ${h}`} role="group" aria-label={label}>{children}</svg>;
export function Tap({ label, onTap, children }: { label: string; onTap: () => void; children: ReactNode }) {
  const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(); } };
  return <g role="button" tabIndex={0} aria-label={label} className="tap" onClick={onTap} onKeyDown={key}>{children}</g>;
}
export function Sure({ text, yes, no, onYes, onNo }: { text: string; yes: string; no: string; onYes: () => void; onNo: () => void }) {
  return <div className="sure" role="alertdialog" aria-label={text}><p>{text}</p><div className="two"><button type="button" className="btn" autoFocus onClick={onNo}>{no}</button><button type="button" className="btn main" onClick={onYes}>{yes}</button></div></div>;
}
export function useUrl(b?: Blob) { const [u, setU] = useState(''); useEffect(() => { if (!b) { setU(''); return; } const x = URL.createObjectURL(b); setU(x); return () => URL.revokeObjectURL(x); }, [b]); return u; }
