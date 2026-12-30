import { useSyncExternalStore } from 'react';
import { get } from './store';
import { clip } from './voice';

/** Reads aloud: first a recording that came with the game, then the voice of the device, and it says so plainly when there is neither. */
export type SpeechStatus = 'idle'|'speaking'|'paused'|'none';
let status: SpeechStatus = 'idle';
let queue: string[] = [], index = 0, last = '', run = 0;
const subs = new Set<() => void>();
const set = (s: SpeechStatus) => { status = s; subs.forEach(f => f()); };
const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);

export function voices(): SpeechSynthesisVoice[] {
  const all = synth()?.getVoices() ?? [];
  // Cantonese voices also start with zh; Mandarin is preferred.
  const lang = get().lang, fit = all.filter(v => v.lang.toLowerCase().replace('_', '-').startsWith(lang));
  return lang === 'zh' ? [...fit].sort((a, b) => +/hk|yue/i.test(a.lang) - +/hk|yue/i.test(b.lang) || +/tw/i.test(a.lang) - +/tw/i.test(b.lang)) : fit;
}
if (synth()) { try { synth()!.onvoiceschanged = () => subs.forEach(f => f()); } catch { /* older browsers */ } }

/** Long passages are split into sentences: several browsers stop after about fifteen seconds otherwise. */
export const sentences = (text: string) =>
  (text.replace(/\s+/g, ' ').match(/[^.!?。！？]+[.!?。！？]*["”’)」]*\s*/g) ?? []).map(s => s.trim()).filter(Boolean);

let box: HTMLAudioElement | null = null; // one player for everything: phones only trust the one that a finger started
const quiet = () => { if (box) { box.onended = box.onerror = null; box.pause(); } synth()?.cancel(); };
let said = 0;
function next(id: number) {
  if (id !== run) return;
  if (index >= queue.length) { set(said ? 'idle' : 'none'); return; }
  const text = queue[index], { rate, lang } = get(), url = lang === 'zh' ? clip(text) : null, on = () => { if (id === run && status !== 'paused') { index++; next(id); } };
  if (url) {
    box ??= new Audio(); box.onended = () => { said++; on(); }; box.onerror = () => device(id, text, on); box.src = url; box.playbackRate = Math.max(.6, Math.min(1.6, rate / .9));
    box.play()?.catch(() => { if (id === run && status === 'speaking') device(id, text, on); }); return;
  }
  device(id, text, on);
}
/** The device's own voice. Without one, this sentence is passed over and the next recording plays. */
function device(id: number, text: string, on: () => void) {
  const s = synth(), v = voices()[0]; if (id !== run) return;
  if (!s || (!v && s.getVoices().length > 0) || (dumb && !v)) { on(); return; }
  const u = new SpeechSynthesisUtterance(text), { rate, lang } = get(); let begun = false;
  u.rate = rate; u.lang = lang === 'zh' ? 'zh-CN' : 'en-GB'; if (v) u.voice = v;
  u.onstart = () => { begun = true; said++; }; u.onend = () => { begun = true; on(); };
  u.onerror = e => { begun = true; if (e.error !== 'interrupted' && e.error !== 'canceled') { dumb = true; on(); } };
  s.speak(u);
  // Some browsers accept the sentence and then stay silent for ever.
  setTimeout(() => { if (id === run && !begun && status === 'speaking') { dumb = true; s.cancel(); on(); } }, 2500);
}
let dumb = false;
export function speak(text: string) { last = text; run++; quiet(); queue = sentences(text); index = 0; said = 0; set('speaking'); document.dispatchEvent(new CustomEvent('reading', { detail: queue.map(t => ({ text: t, clip: clip(t) })) })); next(run); }
// Pause is done by stopping and remembering the sentence: native pause() is unreliable on Android.
export function pause() { if (status !== 'speaking') return; run++; quiet(); set('paused'); }
export function resume() { if (status !== 'paused') return; set('speaking'); next(++run); }
export function stop() { run++; quiet(); set('idle'); }
export const replay = () => { if (last) speak(last); };
export const useSpeech = () => useSyncExternalStore(cb => { subs.add(cb); return () => { subs.delete(cb); }; }, () => status, () => status);
