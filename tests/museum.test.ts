import { describe, expect, it } from 'vitest';
import { SPACING, catalog, dayNumber, friends, roomOfWeek, rooms, thingOfDay } from '../src/life/catalog';
import { everything } from '../src/game/order';
import { more } from '../src/words/more';
import { fresh, upgrade } from '../src/core/store';
const DAY = 864e5, on = (d: number, h = 10) => new Date(2027, 0, 1 + d, h);
describe('today', () => {
  it('everything has a room, a place, a time and a material, all with names', () => { everything.forEach(({ id }) => { const c = catalog[id]; (['en', 'zh'] as const).forEach(l => { expect(more[l].rooms[c.room], id).toBeTruthy(); expect(more[l].regions[c.region], id).toBeTruthy(); expect(more[l].materials[c.material], id).toBeTruthy(); }); }); rooms.forEach(r => expect(everything.some(e => catalog[e.id].room === r.id), r.id).toBe(true)); });
  it('the thing for today stays the same all day, also after it was opened', () => { for (let d = 0; d < 40; d++) { const a = thingOfDay({}, on(d, 8)).id; expect(thingOfDay({}, on(d, 23)).id).toBe(a); expect(thingOfDay({ [a]: on(d, 9).getTime() }, on(d, 20)).id).toBe(a); } });
  it('playing one a day shows all twenty-nine before anything comes back', () => { const f: Record<string, number> = {}, seen: string[] = []; for (let d = 0; d < 29; d++) { const t = thingOfDay(f, on(d)).id; seen.push(t); f[t] = on(d).getTime(); } expect(new Set(seen).size).toBe(29); expect(thingOfDay(f, on(40))).toBeTruthy(); });
  it('asking for another one walks through everything', () => expect(new Set([...Array(29).keys()].map(i => thingOfDay({}, on(3), i).id)).size).toBe(29));
  it('each room is on show for one whole week in ten', () => { const l = [...Array(70).keys()].map(d => roomOfWeek(on(d))); expect(new Set(l).size).toBe(10); expect(l.filter((x, i) => i && x !== l[i - 1]).length).toBeGreaterThanOrEqual(9); expect(dayNumber(on(1)) - dayNumber(on(0))).toBe(1); });
});
describe('old friends and cards', () => {
  it('come back after a day, then later and later', () => { const t = 1e12; expect(friends({ arch: t }, {}, t + DAY / 2)[0].due).toBe(false); expect(friends({ arch: t }, {}, t + DAY)[0].due).toBe(true); SPACING.forEach((s, i) => { expect(friends({ arch: 1 }, { arch: { step: i, at: t } }, t + s * DAY - 1)[0].due).toBe(false); expect(friends({ arch: 1 }, { arch: { step: i, at: t } }, t + s * DAY)[0].due).toBe(true); }); expect(friends({}, {})).toEqual([]); });
  it('both languages have the same cards', () => { expect(more.en.cards.length).toBe(36); expect(more.zh.cards.length).toBe(36); expect(more.en.games).toBe(more.zh.games); expect(new Set(more.zh.cards).size).toBe(36); });
  it('older saves open without exhibitions', () => { const u = upgrade({ v: 2, found: { arch: 1 } }); expect(u.shows).toEqual([]); expect(u.likes).toEqual([]); expect(u.met).toEqual({}); expect(fresh().asked).toBe(0); });
});
describe('ideas for later', () => {
  it('every idea has a room, a region and both languages, and its own name', async () => {
    const { ideas } = await import('../src/life/ideas'); expect(ideas.length).toBe(340); expect(new Set(ideas.map(x => x.id)).size).toBe(340); expect(new Set(ideas.map(x => x.zh)).size).toBe(340);
    ideas.forEach(x => { expect(x.region, x.en).toBeTruthy(); expect(/[\u4e00-\u9fff]/.test(x.zh), x.en).toBe(true); expect(/[\u4e00-\u9fff]/.test(x.en), x.en).toBe(false); }); rooms.forEach(r => expect(ideas.filter(x => x.room === r.id).length, r.id).toBeGreaterThan(20)); expect(ideas.filter(x => x.ask).length).toBeGreaterThan(20);
  });
  it('the wish list survives an older save and a broken one', async () => {
    const { upgrade } = await import('../src/core/store'); expect(upgrade({ v: 2, wishes: ['x'] } as never).wishes).toEqual(['x']); expect(upgrade({ v: 2 } as never).wishes).toEqual([]); expect(upgrade({ v: 2, wishes: 5 } as never).wishes).toEqual([]);
  });
});
