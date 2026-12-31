// Lists every Chinese sentence that can be read aloud: name, tab, sentence. npx vite-node scripts/voice-list.ts > list.txt
import { readFileSync, existsSync } from 'node:fs';
import { zh } from '../src/words/zh';
import { levelWords } from '../src/words/levels';
import { asks } from '../src/words/levels/ask';
import { sceneWords } from '../src/words/scenes';
import { ideas } from '../src/life/ideas';
import { more } from '../src/words/more';
import { sentences } from '../src/core/speech';
import { nameOf } from '../src/core/voice';
const out = new Map<string, string>(), flat = (o: unknown): string[] => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(flat) : []);
const extra = existsSync('scripts/voice-extra.txt') ? readFileSync('scripts/voice-extra.txt', 'utf8').split('\n') : [];
// Notes stay on the page and are not read. Very short labels are names of buttons.
const levels = Object.values(levelWords.zh).flatMap(({ notes, labels, ...x }) => (void notes, [...flat(x), ...Object.values(labels).filter(l => l.length > 6 || /[。！？]$/.test(l))]));
const fill = (s: string, thing: string) => s.replace('{thing}', thing), things = Object.values(zh.objects).flatMap(o => [o.name, o.where]);
// Sentences with a blank in them, filled in with everything that can stand there.
const L = Object.fromEntries(Object.entries(levelWords.zh).map(([k, v]) => [k, v.labels])), put = (id: string, k: string, sets: Record<string, (string | number)[]>) => Object.entries(sets).reduce((l, [b, vs]) => l.flatMap(s => vs.map(v => s.replace(`{${b}}`, String(v)))), [L[id][k]]), nums = (a: number, b: number) => [...Array(b - a + 1).keys()].map(i => i + a);
const table = 'bowl lemon glass watch bread pepper tulip grapes knife nuts shell'.split(' ').map(k => L.dutch[k]), towns = 'guzang dunhuang loulan turfan miran kucha aksu khotan yarkand kashgar ferghana samarkand'.split(' ').map(k => L.caravan[k]);
const blanks = [...put('dutch', 'near', { thing: table }), ...put('dutch', 'far', { thing: table }), ...put('dutch', 'notHere', { thing: table }), ...put('garden', 'dry', { n: nums(1, 8) }), ...put('guqin', 'clear', { n: nums(2, 8) }), ...put('bell', 'lack', { n: nums(1, 5) }), ...put('weights', 'pattern', { n: [8, 16, 32] }), ...put('weights', 'put', { goods: [L.weights.g0, L.weights.g1, L.weights.g2] }), ...put('zimbabwe', 'weak', { f: ['wall', 'pot', 'celadon', 'beads', 'spindle', 'bones'].map(k => L.zimbabwe[k]) }),
  ...put('caravan', 'dry', { d: nums(2, 6), w: nums(0, 5) }), ...put('caravan', 'stuck', { place: towns }), ...put('caravan', 'here', { place: towns, w: nums(0, 6) }), ...put('ananse', 'before', { a: ['gather', 'hide', 'belly', 'child', 'back', 'fall', 'rain'].map(k => L.ananse['c_' + k]) }), ...put('shadows', 'nearer', { p: [L.shadows.tree, L.shadows.kancil, L.shadows.croc] }), ...put('shadows', 'farther', { p: [L.shadows.tree, L.shadows.kancil, L.shadows.croc] }), ...put('island', 'dark', { t: [L.island.t0, L.island.t1, L.island.t2, L.island.t3], n: nums(1, 5) })];
const short = [L.hanzi.oldRow, L.hanzi.newRow, ...Object.values(zh.objects).flatMap(flat)];
for (const t of [...flat(more.zh), more.zh.ui.laterNote.replace('{n}', String(ideas.length)), ...ideas.map(x => x.zh), ...(Object.keys(more.zh.rooms) as (keyof typeof more.zh.rooms)[]).flatMap(r => { const n = String(ideas.filter(x => x.room === r).length); return [more.zh.ui.roomLater.replace('{n}', n), `${more.zh.rooms[r]} · ${n}`]; }), ...['name', 'lift', 'mineTitle', 'mineNote', 'ask', 'sub'].map(k => (zh as unknown as Record<string, string>)[k]), ...blanks, ...short, ...flat(zh).filter(x => x.length > 4), ...flat(asks.zh), ...levels, ...flat({ ...sceneWords.zh, items: {} }), ...Object.values(sceneWords.zh.items).flatMap(x => [fill(zh.sc.real, x), fill(zh.sc.got, x)]), ...things, ...extra]) for (const s of sentences(t)) if (!/[{}]/.test(s) && /[\u4e00-\u9fff]/.test(s)) out.set(nameOf(s), s);
for (const [k, v] of out) console.log(k + '\t' + v);
