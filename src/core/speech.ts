import { useSyncExternalStore } from 'react';
import { get } from './store';
import { locale } from './i18n';

/** SpeechNarration: uses the voice built into the device, and says so plainly when there is none. */
export type SpeechStatus = 'idle'|'speaking'|'paused'|'none';
let status: SpeechStatus = 'idle';
let queue: string[] = [], index = 0, last = '', run = 0;
const subs = new Set<() => void>();
const set = (s: SpeechStatus) => { status = s; subs.forEach(f => f()); };
const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);

export function voices(): SpeechSynthesisVoice[] {
  const all = synth()?.getVoices() ?? [];
  const lang = locale().code.startsWith('x-') ? 'en' : locale().code;
  return all.filter(v => v.lang.toLowerCase().startsWith(lang));
}
if (synth()) { try { synth()!.onvoiceschanged = () => subs.forEach(f => f()); } catch { /* older browsers */ } }

/** Long passages are split into sentences: several browsers stop after about fifteen seconds otherwise. */
export const sentences = (text: string) =>
  (text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*["”’)]*\s*/g) ?? []).map(s => s.trim()).filter(Boolean);

function next(id: number) {
  const s = synth(); if (!s || id !== run) return;
  if (index >= queue.length) { set('idle'); return; }
  const u = new SpeechSynthesisUtterance(queue[index]);
  const { rate, voice } = get().settings;
  u.rate = rate; u.lang = locale().code.startsWith('x-') ? 'en' : locale().code;
  const v = voices().find(x => x.voiceURI === voice) ?? voices()[0];
  if (v) u.voice = v;
  u.onend = () => { if (id === run && status !== 'paused') { index++; next(id); } };
  u.onerror = e => { if (id === run && e.error !== 'interrupted' && e.error !== 'canceled') set('none'); };
  s.speak(u);
}
export function speak(text: string) {
  const s = synth(); last = text; run++;
  if (!s) { set('none'); return; }
  s.cancel(); queue = sentences(text); index = 0; set('speaking');
  const id = run; next(id);
  // If nothing has started after three seconds, this device has no working voice.
  setTimeout(() => { if (id === run && status === 'speaking' && !s.speaking && !s.pending && index === 0) set('none'); }, 3000);
}
// Pause is done by stopping and remembering the sentence: native pause() is unreliable on Android.
export function pause() { if (status !== 'speaking') return; run++; synth()?.cancel(); set('paused'); }
export function resume() { if (status !== 'paused') return; set('speaking'); next(++run); }
export function stop() { run++; synth()?.cancel(); set('idle'); }
export const replay = () => { if (last) speak(last); };
export const useSpeech = () => useSyncExternalStore(cb => { subs.add(cb); return () => { subs.delete(cb); }; }, () => status, () => status);
