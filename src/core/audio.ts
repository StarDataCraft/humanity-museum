import { get } from './store';

/** Every sound is synthesised here, so there are no recordings to license. */
let ctx: AudioContext | null = null;
function ac(): AudioContext | null {
  if (typeof window === 'undefined' || !get().sound) return null;
  try {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx ??= new C();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch { return null; }
}
export const now = () => ctx?.currentTime ?? 0;

function tone(freq: number, gain: number, dur: number, type: OscillatorType = 'sine', at = 0) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + at;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.05);
}
export const pluck = (f: number, clear = true) => {
  if (!clear) { tone(f, 0.14, 0.16, 'triangle'); return; }
  tone(f, 0.2, 2.6); tone(f * 2, 0.05, 1.6); tone(f * 3, 0.02, 0.9);
};
export const bell = (accent = false, at = 0) => {
  const f = accent ? 620 : 880;
  tone(f, 0.16, 0.45, 'sine', at); tone(f * 2.76, 0.05, 0.25, 'sine', at); tone(f * 5.4, 0.02, 0.12, 'sine', at);
};
export const drum = (at = 0) => { tone(105, 0.28, 0.22, 'sine', at); tone(62, 0.2, 0.28, 'sine', at); };
export const soft = () => { tone(392, 0.06, 0.5); tone(587, 0.05, 0.8, 'sine', 0.1); };
export const wood = () => tone(320, 0.08, 0.07, 'triangle');
export const chime = () => { tone(659, 0.06, 0.6); tone(988, 0.05, 0.9, 'sine', 0.09); };
/** A soft roll that stops: the breath before the answer. */
export const roll = () => { for (let i = 0; i < 9; i++) drum(i * 0.13); };
export const tada = () => { [392, 494, 587, 784].forEach((f, i) => tone(f, 0.07, 1.5, 'sine', i * 0.08)); };
