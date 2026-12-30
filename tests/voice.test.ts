import { existsSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import list from '../src/core/voices.json';
import { clip, nameOf } from '../src/core/voice';
import { items } from '../src/life/items'; import { DECADES, scenes } from '../src/life/scenes'; import { places } from '../src/life/places';
import { everything } from '../src/game/order'; import { sceneWords } from '../src/words/scenes';
import { asks } from '../src/words/levels/ask'; import { levelWords } from '../src/words/levels';
import { sentences } from '../src/core/speech';
describe('reading aloud', () => {
  it('every recording in the list is there, and nothing else is', () => { const f = readdirSync('public/voice').map(x => x.replace('.mp3', '')); expect(new Set(f)).toEqual(new Set(list as string[])); f.forEach(x => expect(statSync(`public/voice/${x}.mp3`).size).toBeGreaterThan(600)); });
  it('every Chinese question, answer and story has a recording', () => { const t = [...Object.values(asks.zh).flatMap(a => [a.q, ...a.opts, a.line]), ...Object.values(levelWords.zh).flatMap(l => [l.title, l.setting, l.context, l.objective, l.explanation, l.reflection, ...l.hints])]; t.flatMap(sentences).forEach(s => expect(clip(s), s).toBeTruthy()); });
  it('the name of a sentence ignores spaces and the last full stop', () => { expect(nameOf('先猜。')).toBe(nameOf(' 先猜')); expect(nameOf('先猜')).not.toBe(nameOf('先试')); });
});
describe('places from memory', () => {
  it('every thing has a name in both languages, and every scene can hold a lie', () => { Object.keys(items).forEach(i => { expect(sceneWords.en.items[i], i).toBeTruthy(); expect(sceneWords.zh.items[i], i).toBeTruthy(); }); scenes.filter(s => s.kind !== 'letter').forEach(s => { expect(sceneWords.zh.scenes[s.id].asks.length).toBe(3); (s.slots?.flat() ?? s.items).forEach(x => expect(items[x], x).toBeTruthy()); if (s.kind === 'place') expect(s.items.length).toBeGreaterThan(3); }); });
  it('the living room offers at least three things in every decade', () => { const r = scenes.find(s => s.kind === 'room')!; DECADES.forEach(d => expect(r.slots!.filter(l => l.some(x => items[x].span[0] <= d && items[x].span[1] >= d)).length, String(d)).toBeGreaterThanOrEqual(3)); });
  it('the globe knows where everything is', () => { everything.forEach(e => { const [a, b] = places[e.id]; expect(Math.abs(a)).toBeLessThanOrEqual(180); expect(Math.abs(b)).toBeLessThanOrEqual(80); }); expect(existsSync('src/life/land-110m.json')).toBe(true); });
});
