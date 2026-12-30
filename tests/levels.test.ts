import 'fake-indexeddb/auto';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { suggestTier } from '../src/core/adaptive';
import { makeBackup, readBackup } from '../src/core/backup';
import { hintStart, hintStep } from '../src/core/hints';
import { fresh, upgrade } from '../src/core/store';
import { anyUp, everything, nextUp } from '../src/game/order';
import { fold, level, levels, mixed, shelves } from '../src/levels/meta';
import { asks } from '../src/words/levels/ask';
import { levelWords, sourcesFor } from '../src/words/levels';

const blanks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
const ids = levels.map(l => l.id);
describe('the twenty-four', () => {
  it('all of them are here, each on a shelf', () => { expect(new Set(ids).size).toBe(24); shelves.forEach(s => expect(levels.filter(l => l.shelf === s).length).toBeGreaterThan(3)); expect(everything.length).toBe(29); expect(readdirSync('src/levels').filter(f => f.endsWith('.tsx') && !['kit.tsx', 'ExpArt.tsx'].includes(f)).length).toBe(24); });
  it('Chinese has every word that English has, with the same blanks', () => ids.forEach(id => {
    const e = levelWords.en[id], z = levelWords.zh[id]; expect(Object.keys(z.labels).sort(), id).toEqual(Object.keys(e.labels).sort());
    Object.entries(e.labels).forEach(([k, v]) => { expect(z.labels[k], id + k).toBeTruthy(); expect(blanks(z.labels[k]), id + ' ' + k).toBe(blanks(v)); });
    (['title', 'setting', 'context', 'objective', 'explanation', 'reflection'] as const).forEach(k => { expect(e[k], id + k).toBeTruthy(); expect(/[\u4e00-\u9fff]/.test(z[k]), id + k).toBe(true); });
    expect(z.hints.length).toBe(5); expect(z.notes.map(n => n[0])).toEqual(e.notes.map(n => n[0])); expect(sourcesFor(id).length, id).toBeGreaterThan(0);
  }));
  it('every level asks a question with three different answers, and tells you something', () => (['en', 'zh'] as const).forEach(g => ids.forEach(id => { const a = asks[g][id]; expect(new Set(a.opts).size).toBe(3); expect(a.q && a.line).toBeTruthy(); expect(a.q.length, id).toBeLessThan(76); })));
  it('the true answer is not always in the same place', () => { const at = levels.filter(l => !l.open).map(l => mixed(l.id).indexOf(0)); [0, 1, 2].forEach(p => expect(at.filter(x => x === p).length, 'place ' + p).toBeGreaterThan(3)); ids.forEach(id => expect([...mixed(id)].sort()).toEqual([0, 1, 2])); });
  it('no unkind or clinical words', () => { const s = JSON.stringify([levelWords, asks]).toLowerCase(); ['dementia', 'cognitive', 'you failed', 'wrong answer', 'you are wrong', '老年痴呆', '认知', '答错', '失败'].forEach(x => expect(s.includes(x), x).toBe(false)); });
});
describe('finding the way', () => {
  it('the next cloth is one that is still covered, and at the end the cabinet', () => { let at = 'goggles', n = 0; const f: Record<string, number> = { goggles: 1 }; for (;;) { const r = nextUp(at, f); if (!r) break; at = r.slice(r.indexOf('-') + 1); expect(f[at]).toBeUndefined(); f[at] = 1; n++; } expect(n).toBe(28); });
  it('surprise never repeats while something is covered', () => { const f = Object.fromEntries(everything.slice(1).map(x => [x.id, 1])); [0, .5, .999].forEach(r => expect(anyUp(f, r)).toBe(everything[0].route)); expect(anyUp({ ...f, [everything[0].id]: 1 }, .5)).toBeTruthy(); });
  it('help has five stages, is offered after three tries and never runs out of patience', () => { let h = hintStart; for (let i = 0; i < 3; i++) h = hintStep(h, 'miss'); expect(h.offered).toBe(true); for (let i = 0; i < 9; i++) h = hintStep(h, 'ask'); expect(h.stage).toBe(5); expect(hintStep(h, 'later').offered).toBe(false); });
  it('suggests an easier or trickier setting only after two in a row', () => { expect(suggestTier(1, [])).toBe(1); expect(suggestTier(1, [4, 5])).toBe(0); expect(suggestTier(1, [0, 0])).toBe(2); expect(suggestTier(1, [0, 5])).toBe(1); });
  it('older saves open with the new parts filled in', () => { const u = upgrade({ v: 2, found: { khipu: 5 }, lang: 'zh' }); expect(u.found.khipu).toBe(5); expect(u.help).toEqual({}); expect(u.tier).toBe(1); });
});
describe('keeping and reading', () => {
  it('things you made survive a backup, and older backups still open', async () => { const c = { id: 'jogakbo', title: 'x', svg: '<svg/>', made: '1' }, t = await makeBackup([], fresh(), [c]); expect(readBackup(t).creations).toEqual([c]); const o = JSON.parse(t); delete o.creations; expect(readBackup(JSON.stringify(o)).creations).toEqual([]); });
  const lum = (h: string) => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }, r = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  it('text is easy to read on every colour', () => levels.forEach(({ id, theme: t }) => { expect(r(t.ink, t.bg), id).toBeGreaterThanOrEqual(7); expect(r(t.ink, t.panel), id + ' panel').toBeGreaterThanOrEqual(7); expect(r(t.onAccent, t.accent), id + ' button').toBeGreaterThanOrEqual(5); expect(fold(t.accent)).toMatch(/^#[0-9a-f]{6}$/); expect(r(t.accent, t.bg), id + ' cloth').toBeGreaterThan(3); }));
  it('nothing in the hands-on styles leaks into the cabinet', () => readFileSync('src/levels/play.css', 'utf8').split('\n').filter(l => l && !/^(\/\*|@|\.play|html)/.test(l)).forEach(l => expect(l).toBe('')));
  it('an unknown name opens nothing', () => expect(level('nope')).toBeUndefined());
});
