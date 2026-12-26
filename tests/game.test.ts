import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MAZE, PAN, SACKS, SEEN, along, clean, faces, inSlit, mix, things, tie, verts } from '../src/game/objects';
import { en } from '../src/words/en'; import { zh } from '../src/words/zh';
import { firstLang, upgrade } from '../src/core/store';
import { all, put, type Memory } from '../src/core/db';
import { makeBackup, makeBook, readBackup } from '../src/core/backup';
import { sentences } from '../src/core/speech';

const pans = [...Array(40).keys()].map(i => PAN.start + (i - 20) * PAN.step).map(p => Math.max(PAN.min, Math.min(PAN.max, p)));
describe('trying things out', () => {
  it('snow: nothing is given away at first, and all three can be found', () => { SEEN.forEach(x => { expect(inSlit(x, PAN.start), String(x)).toBe(false); expect(pans.some(p => inSlit(x, p)), String(x)).toBe(true); }); });
  it('khipu: numbers are tied the way Locke described', () => { expect(tie(1)).toEqual({ tens: 0, ones: 1, kind: 'eight' }); expect(tie(10)).toEqual({ tens: 1, ones: 0, kind: 'none' }); expect(tie(SACKS)).toEqual({ tens: 2, ones: 3, kind: 'long' }); });
  it('incense: the powder burns from one end to the other at one speed', () => { expect(along(0).at).toEqual(MAZE[0]); expect(along(1).at).toEqual(MAZE[MAZE.length - 1]); const left = (f: number) => { const r = along(f).rest; return r.slice(1).reduce((a, b, i) => a + Math.hypot(b[0] - r[i][0], b[1] - r[i][1]), 0); }; expect(left(.25) - left(.5)).toBeCloseTo(left(.5) - left(.75), 6); });
  it('bronze: twelve flat faces with five corners, twenty knobs, no two opposite holes alike', () => { expect(verts.length).toBe(20); expect(faces.length).toBe(12); const used = new Map<number, number>(); faces.forEach(f => { expect(new Set(f.on).size).toBe(5); f.on.forEach(k => used.set(k, (used.get(k) ?? 0) + 1)); const o = faces.find(g => g.n.every((x, i) => Math.abs(x + f.n[i]) < 1e-9))!; expect(o.hole).not.toBe(f.hole); }); expect([...used.values()].every(n => n === 3)).toBe(true); });
});
describe('guessing', () => {
  it('each object offers four different ideas in both languages', () => things.forEach(t => { expect([...t.order].sort()).toEqual([0, 1, 2, 3]); [en, zh].forEach(w => expect(new Set(w.objects[t.id].guesses).size).toBe(4)); }));
  it('the answer is not always in the same place', () => expect(new Set(things.filter(t => t.truth !== null).map(t => t.order.indexOf(t.truth!))).size).toBeGreaterThan(1));
  it('the bronze has no right answer', () => expect(things.find(t => t.id === 'dodeca')!.truth).toBeNull());
  it('your own object: the truth moves about, and there is only one', () => { const at = new Set<number>(); for (let i = 0; i < 40; i++) { const m = mix('T', ['a', 'b'], 'id' + i * 7); expect(m.filter(x => x.real).length).toBe(1); expect(m.length).toBe(3); expect(mix('T', ['a', 'b'], 'id' + i * 7)).toEqual(m); at.add(m.findIndex(x => x.real)); } expect(at.size).toBe(3); });
  it('answers must be filled in and different', () => { expect(clean('a', ['b', 'c'])).toBe(true); expect(clean('a', ['A ', 'c'])).toBe(false); expect(clean('', ['b', 'c'])).toBe(false); });
});
describe('words', () => {
  const flat = (o: unknown, p = ''): [string, string][] => typeof o === 'string' ? [[p, o]] : Object.entries(o as object).flatMap(([k, v]) => flat(v, p + '.' + k));
  it('Chinese is complete, with the same blanks to fill', () => { const a = flat(en), b = new Map(flat(zh)); a.forEach(([k, v]) => { expect(b.get(k), k).toBeTruthy(); expect((b.get(k)!.match(/\{\w+\}/g) ?? []).sort(), k).toEqual((v.match(/\{\w+\}/g) ?? []).sort()); }); expect(b.size).toBe(a.length); });
  it('nothing clinical, scored or unkind', () => { const s = JSON.stringify([en, zh]).toLowerCase(); ['dementia', 'cognitive', 'you failed', 'wrong answer', 'you are wrong', 'streak', '老年痴呆', '认知', '答错', '失败'].forEach(x => expect(s.includes(x), x).toBe(false)); });
  it('starts in the reader’s own language', () => { expect(firstLang(['zh-CN'])).toBe('zh'); expect(firstLang(['ja-JP', 'zh'])).toBe('en'); expect(firstLang([])).toBe('en'); });
  it('reads Chinese aloud sentence by sentence', () => expect(sentences('先猜。再看！好吗？')).toEqual(['先猜。', '再看！', '好吗？']));
});
describe('keeping', () => {
  it('opens older or broken saves', () => { expect(upgrade(null).v).toBe(2); expect(upgrade({ size: 2, lang: 'xx' }).size).toBe(2); expect(upgrade({ found: 3 }).found).toEqual({}); });
  it('a brought object survives a backup, byte for byte, with its lies', async () => { const bytes = Uint8Array.from({ length: 50000 }, (_, i) => (i * 37) % 256), m: Memory = { id: 'q', made: '1', title: '月饼模子', text: '外婆的<b>', who: '妈妈', when: '', where: '', scene: 'object', lies: ['a', 'b'], spot: [20, 70], photo: new Blob([bytes], { type: 'image/jpeg' }) }; await put('memories', m); const back = readBackup(await makeBackup(await all<Memory>('memories'))).memories[0]; expect(back.lies).toEqual(['a', 'b']); expect(back.spot).toEqual([20, 70]); expect(new Uint8Array(await back.photo!.arrayBuffer())).toEqual(bytes); const book = await makeBook('柜子', [m]); expect(book).toContain('月饼模子'); expect(book).not.toContain('<b>'); });
});
describe('reading', () => {
  const lum = (h: string) => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }, r = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  it('text is easy to read on every colour', () => things.forEach(t => { expect(r(t.ink, t.bg), t.id).toBeGreaterThanOrEqual(7); expect(r(t.ink, t.panel), t.id + ' panel').toBeGreaterThanOrEqual(5); expect(r(t.onAccent, t.accent), t.id + ' button').toBeGreaterThanOrEqual(5); }));
  it('loads nothing from other servers', () => { expect(/url\(['"]?https?:|@import/.test(readFileSync('src/styles.css', 'utf8'))).toBe(false); expect(/(src|href)="https?:/.test(readFileSync('index.html', 'utf8'))).toBe(false); });
});
