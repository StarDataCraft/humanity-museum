import list from './voices.json';
/** Recorded sentences. Many phones, above all inside WeChat, cannot read aloud by themselves. */
const have = new Set(list as string[]);
export const plain = (s: string) => s.replace(/\s+/g, '').replace(/[.。]+$/, '');
/** A short name made from the sentence itself, so a changed sentence never plays an old recording. */
export function nameOf(s: string): string { let a = 0x811c9dc5, b = 0x1000193; for (const c of plain(s)) { const k = c.codePointAt(0)!; a = Math.imul(a ^ k, 0x01000193) >>> 0; b = Math.imul(b ^ (k + 7), 0x85ebca6b) >>> 0; b ^= b >>> 13; } return (a.toString(36) + (b >>> 0).toString(36)); }
export const clip = (s: string): string | null => { const n = nameOf(s); return have.has(n) ? `./voice/${n}.mp3` : null; };
