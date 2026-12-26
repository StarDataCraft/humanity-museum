import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { t, textOf } from '../core/i18n';
import { go } from '../core/router';
import { pause, replay, resume, speak, stop, useSpeech } from '../core/speech';
import type { Theme } from '../core/types';
import { all, type Creation } from '../core/db';
import { ExpArt, artRatio } from '../art/ExpArt';

export const themeVars = (th?: Theme): CSSProperties | undefined => th && ({ '--bg': th.bg, '--ink': th.ink, '--accent': th.accent, '--on-accent': th.onAccent, '--panel': th.panel } as CSSProperties);

const ICON: Record<string, ReactNode> = {
  back: <path d="M15 5l-7 7 7 7" />, listen: <path d="M4 10v4h4l5 4V6L8 10H4zM16 9q2 3 0 6M19 6q4 6 0 12" />, home: <path d="M4 20V9l8-5 8 5v11M4 20h16M9 20v-7h6v7" />, atlas: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5q-7 8.5 0 17q7-8.5 0-17" /></>,
  collection: <path d="M4 5h16v14H4zM8 9h8v6H8z" />, life: <path d="M12 7q-3-3-8-2v13q5-1 8 2 3-3 8-2V5q-5-1-8 2zv13" />, prefs: <path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5" />, help: <path d="M9 18h6M10 21h4M8 14q-3-2-3-6a7 7 0 0 1 14 0q0 4-3 6v1H8z" />, pause: <path d="M8 5v14M16 5v14" />, play: <path d="M7 5l12 7-12 7z" />, stop: <path d="M6 6h12v12H6z" />, again: <path d="M5 12a7 7 0 1 0 2-5M7 3v4h4" />,
  star: <path d="M12 3.500l2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.900l6-.8z" />, close: <path d="M6 6l12 12M18 6L6 18" /> };
export const Icon = ({ n, fill }: { n: string; fill?: boolean }) => <svg viewBox="0 0 24 24" width="28" height="28" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[n]}</svg>;

export function Listen({ text, small }: { text: string; small?: boolean }) {
  return <button type="button" className={`listen${small ? ' small' : ''}`} onClick={() => speak(text)} aria-label={small ? t('listen') : undefined}><Icon n="listen" />{!small && t('listen')}</button>;
}
export function SpeechBar() {
  const s = useSpeech();
  if (s === 'idle') return null;
  if (s === 'none') return <div className="speechbar none" role="status"><p>{t('noVoice')}</p><button type="button" onClick={stop}>{t('close')}</button></div>;
  return <div className="speechbar" role="group" aria-label={t('reading')}>
    {s === 'paused' ? <button type="button" onClick={resume}><Icon n="play" />{t('resume')}</button> : <button type="button" onClick={pause}><Icon n="pause" />{t('pause')}</button>}
    <button type="button" onClick={replay} aria-label={t('replay')}><Icon n="again" /></button><button type="button" onClick={stop}><Icon n="stop" />{t('stopReading')}</button></div>;
}
export function Page({ title, back, read, theme, children, wide }: { title: string; back?: string; read?: string; theme?: Theme; children: ReactNode; wide?: boolean }) {
  useEffect(() => { scrollTo(0, 0); return stop; }, [title]);
  return <div className="page" style={themeVars(theme)}><SpeechBar />
    <header className="top"><button type="button" className="backbtn" onClick={() => go(back ?? '')}><Icon n="back" />{t('back')}</button>{read && <Listen text={read} />}</header>
    <main className={wide ? 'wide' : ''}><h1>{title}</h1>{children}</main></div>;
}
export function Framed({ id, sketch }: { id: string; sketch?: boolean }) {
  return <span className={`frame${sketch ? ' empty' : ''}`} style={{ aspectRatio: String(artRatio(id)), ['--r' as string]: artRatio(id) }}><ExpArt id={id} sketch={sketch} /></span>;
}
/** A yes/no question inside the page. Browser pop-ups are avoided: they are small and easy to miss. */
export function Ask({ text, yes, no, onYes, onNo }: { text: string; yes: string; no: string; onYes: () => void; onNo: () => void }) {
  return <div className="askbox" role="alertdialog" aria-label={text}><p>{text}</p><div className="acts"><button type="button" className="act" onClick={onNo} autoFocus>{no}</button><button type="button" className="act strong" onClick={onYes}>{yes}</button></div></div>;
}
export const svgUrl = (svg: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
export function useCreations(): Creation[] {
  const [c, set] = useState<Creation[]>([]);
  useEffect(() => { void all<Creation>('creations').then(x => set(x.sort((a, b) => b.made.localeCompare(a.made)))).catch(() => set([])); }, []);
  return c;
}
export const place = (id: string) => textOf(id).setting;
