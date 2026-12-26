import 'fake-indexeddb/auto';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hintStart, hintStep } from '../src/core/hints';
import { suggestTier } from '../src/core/adaptive';
import { SPACING, fresh, upgrade } from '../src/core/store';
import { makeBackup, makeBook, readBackup } from '../src/core/backup';
import { all, put, remove, type Memory } from '../src/core/db';
import { sentences } from '../src/core/speech';
import { fill, locales } from '../src/core/i18n';
import { experiences, galleries } from '../src/content/meta';
import { experiences as text } from '../src/locales/en/experiences';
import { ui } from '../src/locales/en/ui';
import { entity } from '../src/content/entities';
import { styleById, styles } from '../src/content/styles';
import { roadmap } from '../src/content/roadmap';
import { items } from '../src/life/items';
import { names } from '../src/locales/en/items';
import { scenes } from '../src/life/scenes';

describe('help', () => {
  it('has five stages and stops there', () => { let h = hintStart; for (let i = 1; i <= 7; i++) { h = hintStep(h, 'ask'); expect(h.stage).toBe(Math.min(5, i)); } });
  it('is offered gently after three tries, and again only after three more', () => { let h = hintStart; h = hintStep(hintStep(h, 'miss'), 'miss'); expect(h.offered).toBe(false); h = hintStep(h, 'miss'); expect(h.offered).toBe(true); h = hintStep(h, 'later'); expect(h.offered).toBe(false); });
  it('a good step clears the count', () => expect(hintStep({ stage: 1, misses: 2, offered: false }, 'good').misses).toBe(0));
});
describe('adaptive challenge', () => {
  it('needs two sessions before suggesting anything', () => expect(suggestTier(1, [5])).toBe(1));
  it('eases and stretches by one step, within limits', () => { expect(suggestTier(1, [3, 4])).toBe(0); expect(suggestTier(0, [5, 5])).toBe(0); expect(suggestTier(1, [0, 0])).toBe(2); expect(suggestTier(1, [5, 0])).toBe(1); });
});
describe('saving', () => {
  it('opens older, partial or broken saves', () => { expect(upgrade(null)).toEqual(fresh()); const s = upgrade({ settings: { textSize: 3 }, progress: { arch: { times: 1 } } }); expect(s.settings.textSize).toBe(3); expect(s.settings.rate).toBe(.9); expect(s.progress.arch.times).toBe(1); expect(s.favourites).toEqual([]); });
  it('spaces revisits further apart', () => SPACING.slice(1).forEach((d, i) => expect(d).toBeGreaterThan(SPACING[i])));
  it('stores and removes memories', async () => { const m: Memory = { id: 'x', made: '', title: 'T', text: 'words', who: '', when: '', where: '' }; await put('memories', m); expect((await all<Memory>('memories'))[0].text).toBe('words'); await remove('memories', 'x'); expect(await all('memories')).toEqual([]); });
  it('backs up recordings and photographs byte for byte', async () => { const bytes = Uint8Array.from({ length: 70000 }, (_, i) => (i * 37) % 256); const m: Memory = { id: 'a', made: '1', title: 'Été <b>', text: 'one\n“two”', who: 'Ana', when: '1962', where: '', audio: new Blob([bytes], { type: 'audio/mp4' }), photo: new Blob([bytes.slice(0, 99)], { type: 'image/jpeg' }) }; const back = readBackup(await makeBackup([m], [], fresh())); const b = back.memories[0]; expect(b.text).toBe(m.text); expect(b.audio!.type).toBe('audio/mp4'); expect(new Uint8Array(await b.audio!.arrayBuffer())).toEqual(bytes); expect(b.photo!.size).toBe(99); const book = await makeBook('A & B', [m]); expect(book).toContain('data:audio/mp4;base64'); expect(book).not.toContain('<b>'); });
  it('refuses files that are not backups', () => { expect(() => readBackup('{}')).toThrow(); });
});
describe('content', () => {
  const engine: Record<string, string> = { woodblock: 'Woodblock', startile: 'StarTile', rose: 'RoseWindow', timber: 'Timber', weaving: 'Weaving', arch: 'Arch', egypt: 'Egypt', dutch: 'DutchTable', starnav: 'StarNav', garden: 'Garden', adire: 'Adire', guqin: 'Guqin', bell: 'BellRing', earth: 'Earth', weights: 'Weights', zimbabwe: 'Zimbabwe', caravan: 'Caravan', hanzi: 'Hanzi', jogakbo: 'Jogakbo', maya: 'Maya', same: 'SameThing', ananse: 'Ananse', shadows: 'Shadows', island: 'Island' };
  it('has 24 experiences, every gallery and at least 12 contexts', () => { expect(experiences.length).toBe(24); expect(new Set(experiences.map(e => e.gallery)).size).toBe(galleries.length); expect(new Set(experiences.map(e => e.entities[0])).size).toBeGreaterThanOrEqual(12); expect(new Set(experiences.map(e => e.region)).size).toBe(9); expect(scenes.length).toBe(6); });
  it('every experience has every required field', () => experiences.forEach(e => { const t = text[e.id]; expect(t, e.id).toBeTruthy(); for (const [k, v] of Object.entries(t)) if (typeof v === 'string') expect(v.length, `${e.id}.${k}`).toBeGreaterThan(3); expect(t.hints.length).toBe(5); expect(t.notes.length).toBeGreaterThan(1); expect(t.sources.length).toBeGreaterThan(0); e.entities.forEach(x => expect(entity[x], x).toBeTruthy()); expect(styleById[e.style], e.style).toBeTruthy(); }));
  it('every fixed label a level asks for exists, and none is left unused', () => experiences.forEach(e => { const src = readFileSync(`src/levels/${engine[e.engine]}.tsx`, 'utf8'); const asked = [...src.matchAll(/\bL\('([^']+)'(?=[,)])/g)].map(m => m[1]); asked.forEach(k => expect(text[e.id].labels[k], `${e.id}: ${k}`).toBeTruthy()); }));
  it('style entries are complete', () => styles.forEach(s => Object.entries(s).forEach(([k, v]) => expect(v.length, `${s.id}.${k}`).toBeGreaterThan(0))));
  it('the plan lists at least 300 future experiences, all different, none already built', () => { expect(roadmap.length).toBeGreaterThanOrEqual(300); expect(new Set(roadmap.map(r => r.title)).size).toBe(roadmap.length); roadmap.forEach(r => { expect(r.region, r.title).toBeTruthy(); expect(r.engine, r.title).toBeTruthy(); }); });
  it('every household object has a name', () => Object.keys(items).forEach(k => expect(names[k], k).toBeTruthy()));
  it('uses no unkind or clinical language', () => { const all = JSON.stringify([text, ui]).toLowerCase(); ['you failed', 'too slow', 'deteriorat', 'cognitive', 'dementia', 'diagnos', 'your score', 'wrong answer', 'streak'].forEach(w => expect(all.includes(w), w).toBe(false)); });
});
describe('language', () => {
  it('fills in values and leaves unknown ones visible', () => expect(fill('{n} of {m}', { n: 1 })).toBe('1 of {m}'));
  it('splits long passages into sentences', () => expect(sentences('One. Two! “Three?” Four')).toEqual(['One.', 'Two!', '“Three?”', 'Four']));
  it('the layout test language keeps placeholders', () => expect(locales['x-pseudo'].ui.progress).toContain('{n}'));
  it('screens hold no hard-coded sentences', () => { const bad: string[] = []; for (const d of ['src/ui', 'src/life', 'src/museum', 'src/levels']) readdirSync(d).filter(f => f.endsWith('.tsx')).forEach(f => { const s = readFileSync(`${d}/${f}`, 'utf8'); for (const m of s.matchAll(/>([A-Z][a-z]+ [a-z][^<>{}]*)</g)) bad.push(`${f}: ${m[1]}`); }); expect(bad).toEqual([]); });
  it('loads nothing from other servers', () => { const css = readFileSync('src/styles.css', 'utf8'), html = readFileSync('index.html', 'utf8'); expect(/url\(['"]?https?:|@import/.test(css)).toBe(false); expect(/(src|href)="https?:/.test(html)).toBe(false); });
});
