import type { Creation, Memory } from './db';
import type { Save } from './store';

/** Export and import. Original recordings and photographs are carried byte for byte. */
export interface Backup { app: 'humanity'; version: 1; made: string; save?: Save; memories: Packed[]; creations?: Creation[] }
type Packed = Omit<Memory, 'photo'|'audio'> & { photoData?: string; audioData?: string };

export async function blobToData(b: Blob): Promise<string> {
  const bytes = new Uint8Array(await b.arrayBuffer());
  let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return `data:${b.type || 'application/octet-stream'};base64,${btoa(s)}`;
}
export function dataToBlob(d: string): Blob {
  const i = d.indexOf(','), type = d.slice(5, d.indexOf(';base64')), raw = atob(d.slice(i + 1));
  const bytes = new Uint8Array(raw.length); for (let k = 0; k < raw.length; k++) bytes[k] = raw.charCodeAt(k);
  return new Blob([bytes], { type });
}
export async function pack(m: Memory): Promise<Packed> {
  const { photo, audio, ...rest } = m;
  return { ...rest, ...(photo ? { photoData: await blobToData(photo) } : {}), ...(audio ? { audioData: await blobToData(audio) } : {}) };
}
export function unpack(p: Packed): Memory {
  const { photoData, audioData, ...rest } = p;
  return { ...rest, ...(photoData ? { photo: dataToBlob(photoData) } : {}), ...(audioData ? { audio: dataToBlob(audioData) } : {}) };
}
export async function makeBackup(memories: Memory[], save?: Save, creations: Creation[] = []): Promise<string> {
  const b: Backup = { app: 'humanity', version: 1, made: new Date().toISOString(), save, memories: await Promise.all(memories.map(pack)), creations };
  return JSON.stringify(b);
}
export function readBackup(text: string): { memories: Memory[]; save?: Save; creations: Creation[] } {
  const b = JSON.parse(text) as Backup;
  if (b?.app !== 'humanity' || !Array.isArray(b.memories)) throw new Error('not-a-backup');
  return { memories: b.memories.map(unpack), save: b.save, creations: Array.isArray(b.creations) ? b.creations.filter(c => typeof c?.id === 'string' && typeof c.svg === 'string') : [] };
}
const esc = (s = '') => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/** A book that opens in any browser, now or decades from now, without this app. */
export async function makeBook(title: string, memories: Memory[]): Promise<string> {
  const parts = await Promise.all(memories.map(async m => {
    const photo = m.photo ? `<img alt="" src="${await blobToData(m.photo)}">` : '';
    const pic = m.picture ? `<img alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(m.picture)}">` : '';
    const audio = m.audio ? `<audio controls src="${await blobToData(m.audio)}"></audio>` : '';
    const meta = [m.who, m.where, m.when].filter(Boolean).map(esc).join(' · ');
    return `<article><h2>${esc(m.title)}</h2>${meta ? `<p class="m">${meta}</p>` : ''}${photo}${pic}${m.prompt ? `<p class="q">${esc(m.prompt)}</p>` : ''}<p>${esc(m.text).replace(/\n/g, '<br>')}</p>${audio}</article>`;
  }));
  return `<!DOCTYPE html><html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>body{font:22px/1.6 Georgia,serif;max-width:34em;margin:auto;padding:2em 1.2em;background:#ebe4d3;color:#1d2733}h1{font-size:2.2em;font-weight:400}article{border-top:1px solid #1d2733;padding:1.6em 0;break-inside:avoid}img{max-width:100%;display:block;margin:1em 0}audio{width:100%}.m,.q{font-style:italic}</style><h1>${esc(title)}</h1>${parts.join('')}</html>`;
}
export function download(name: string, text: string, type: string): boolean {
  try {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000); return true;
  } catch { return false; }
}
