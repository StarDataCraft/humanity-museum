import type { Tier } from '../core/types';

/** Pure rules for every level, kept apart from drawing so each can be tested and proven solvable. */
export function rng(seed: number) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => { a ^= a << 13; a >>>= 0; a ^= a >>> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; };
}
export function shuffle<T>(list: readonly T[], r: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const pick = <T,>(list: readonly T[], r: () => number) => list[Math.floor(r() * list.length)];

/* ---------- Woodblock print ---------- */
export type Block = 'key'|'sky'|'sun'|'sea'|'hill';
export const blocksFor = (tier: Tier): Block[] => [['key', 'sky', 'sea'], ['key', 'sky', 'sea', 'hill'], ['key', 'sky', 'sun', 'sea', 'hill']][tier] as Block[];
export function startOffset(tier: Tier, r: () => number) {
  const max = [2, 3, 4][tier];
  let x = 0, y = 0;
  while (Math.abs(x) + Math.abs(y) < 2) { x = Math.round((r() * 2 - 1) * max); y = Math.round((r() * 2 - 1) * max); }
  return { x, y };
}

/* ---------- Star and cross tiles ---------- */
export const tileShape = (tier: Tier) => ([{ rows: 2, cols: 3 }, { rows: 4, cols: 3 }, { rows: 4, cols: 4 }] as const)[tier];
/** Which lattice corner holds this tile's star, for a rotation 0..3 (clockwise from top left). */
export const starVertex = (row: number, col: number, rot: number): [number, number] =>
  [row + (rot === 2 || rot === 3 ? 1 : 0), col + (rot === 1 || rot === 2 ? 1 : 0)];
export function tileTarget(row: number, col: number, pr = 1, pc = 1): number {
  for (let rot = 0; rot < 4; rot++) { const [a, b] = starVertex(row, col, rot); if (a % 2 === pr && b % 2 === pc) return rot; }
  return 0;
}
export const tilesDone = (rots: number[], cols: number) => rots.every((rot, i) => rot === tileTarget(Math.floor(i / cols), i % cols));

/* ---------- Rose window ---------- */
export type Pane = { ring: 'petal'|'round'; i: number; colour: string };
export function rose(tier: Tier): Pane[] {
  const p = tier === 2 ? ['blue', 'ruby', 'blue', 'violet'] : ['blue', 'ruby'];
  const q = tier === 0 ? ['gold'] : ['gold', 'green'];
  return [...Array(8).keys()].flatMap(i => [
    { ring: 'petal' as const, i, colour: p[i % p.length] }, { ring: 'round' as const, i, colour: q[i % q.length] }]);
}
/** Gaps are chosen so that the pane directly across is always still in place as a clue. */
export function roseGaps(tier: Tier, r: () => number): number[] {
  const all = rose(tier), n = [4, 6, 8][tier], out: number[] = [];
  for (const k of shuffle(all.map((_, i) => i), r)) {
    const a = all[k];
    if (!out.some(o => all[o].ring === a.ring && (all[o].i + 4) % 8 === a.i)) out.push(k);
    if (out.length === n) break;
  }
  return out;
}

/* ---------- Timber bracket ---------- */
export type Timber = 'cap'|'arm1'|'jut'|'blocks1'|'arm2'|'blocks2'|'beam'|'roof';
export const timbers = (tier: Tier): Timber[] => ([
  ['cap', 'arm1', 'blocks1', 'beam', 'roof'],
  ['cap', 'arm1', 'blocks1', 'arm2', 'blocks2', 'beam', 'roof'],
  ['cap', 'jut', 'arm1', 'blocks1', 'arm2', 'blocks2', 'beam', 'roof']] as Timber[][])[tier];
/** What a part must rest on: whatever comes directly before it in the stack. */
export const restsOn = (p: Timber, tier: Tier): Timber | null => { const l = timbers(tier); const i = l.indexOf(p); return i > 0 ? l[i - 1] : null; };

/* ---------- Andean weaving ---------- */
export const CLOTH_W = 12;
export function thread(tier: Tier, row: number, col: number): number {
  const m = (n: number, k: number) => ((n % k) + k) % k;
  if (tier === 0) return m(Math.floor((col + row) / 2), 4);
  const c = Math.min(col, CLOTH_W - 1 - col);
  if (tier === 1) return m(Math.floor((c + row) / 2), 4);
  const t = m(row, 8) < 4 ? m(row, 8) : 7 - m(row, 8);
  return m(Math.floor((c + t * 2) / 2) + (m(row, 8) < 4 ? 0 : 1), 4);
}
export const clothRow = (tier: Tier, row: number) => [...Array(CLOTH_W).keys()].map(c => thread(tier, row, c));
export function rowChoices(tier: Tier, row: number, r: () => number): number[][] {
  const right = clothRow(tier, row), seen = new Set([right.join()]), out = [right];
  const others = [clothRow(tier, row - 1), clothRow(tier, row + 2), right.map(v => (v + 1) % 4), [...right].reverse(), right.map(v => (v + 2) % 4)];
  for (const o of others) if (out.length < (tier === 0 ? 3 : 4) && !seen.has(o.join())) { seen.add(o.join()); out.push(o); }
  return shuffle(out, r);
}

/* ---------- Roman arch ---------- */
export const stones = (tier: Tier) => [7, 9, 11][tier];
export type ArchState = { frame: boolean; left: number; right: number; key: boolean };
export type ArchAct = 'frame'|'left'|'right'|'key'|'release';
export function archStep(s: ArchState, act: ArchAct, n: number): { s: ArchState; why?: 'noframe'|'lean'|'full'|'early'|'already'; stands?: boolean } {
  const half = (n - 1) / 2;
  if (act === 'frame') return s.frame ? { s, why: 'already' } : { s: { ...s, frame: true } };
  if (act === 'left' || act === 'right') {
    if (!s.frame) return { s, why: 'noframe' };
    const o = act === 'left' ? 'right' : 'left';
    if (s[act] >= half) return { s, why: 'full' };
    if (s[act] - s[o] >= 1) return { s, why: 'lean' };
    return { s: { ...s, [act]: s[act] + 1 } };
  }
  if (act === 'key') return s.left === half && s.right === half ? { s: { ...s, key: true } } : { s, why: 'early' };
  return s.key ? { s: { ...s, frame: false }, stands: true } : { s, why: 'early' };
}

/* ---------- Egyptian figure ---------- */
export type Part = 'head'|'eye'|'chest'|'legs'|'size';
export const partsFor = (tier: Tier): Part[] => [['head', 'chest', 'legs'], ['head', 'eye', 'chest', 'legs'], ['head', 'eye', 'chest', 'legs', 'size']][tier] as Part[];
export const PART_RIGHT: Record<Part, number> = { head: 1, eye: 0, chest: 0, legs: 1, size: 1 };

/* ---------- Harmonics ---------- */
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** Which harmonic sounds when a string is touched k/24 of the way along. */
export const harmonic = (k: number) => 24 / gcd(k, 24);
export const rings = (k: number) => harmonic(k) <= 8;
export const marksFor = (tier: Tier) => [[8, 12, 16], [6, 8, 12, 16, 18], [3, 4, 6, 8, 12, 16, 18, 20, 21]][tier];

/* ---------- Bell pattern ---------- */
export const BELL = [1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1];
export function bellGaps(tier: Tier, r: () => number) {
  const strokes = BELL.flatMap((v, i) => (v ? [i] : []));
  return shuffle(strokes.slice(1), r).slice(0, [2, 4, 6][tier]).sort((a, b) => a - b);
}

/* ---------- Measuring the Earth ---------- */
export const SHADOW = 7.2;
export const wedges = 360 / SHADOW;

/* ---------- Indus weights ---------- */
export const goodsFor = (tier: Tier) => [[3, 6, 5], [5, 11, 13], [13, 22, 29]][tier];
export const weightSet = (tier: Tier) => [[1, 2, 4], [1, 2, 4, 8], [1, 2, 4, 8, 16]][tier];

/* ---------- Great Zimbabwe ---------- */
export type Find = 'wall'|'pot'|'celadon'|'beads'|'spindle'|'bones';
export const claims: { id: string; needs: Find[] }[] = [
  { id: 'local', needs: ['wall', 'pot'] }, { id: 'trade', needs: ['celadon', 'beads'] }, { id: 'daily', needs: ['spindle', 'bones'] }];
export const statements: { id: string; open: boolean }[] = [
  { id: 's1', open: false }, { id: 's2', open: true }, { id: 's3', open: false }, { id: 's4', open: true }];

/* ---------- Caravan ---------- */
export type Oasis = 'guzang'|'dunhuang'|'loulan'|'turfan'|'miran'|'kucha'|'aksu'|'khotan'|'yarkand'|'kashgar'|'ferghana'|'samarkand';
export const ROADS: [Oasis, Oasis, number][] = [
  ['guzang', 'dunhuang', 3], ['dunhuang', 'turfan', 4], ['dunhuang', 'loulan', 5], ['dunhuang', 'miran', 4],
  ['loulan', 'miran', 2], ['loulan', 'kucha', 4], ['turfan', 'kucha', 3], ['kucha', 'aksu', 2], ['aksu', 'kashgar', 3],
  ['miran', 'khotan', 4], ['khotan', 'yarkand', 2], ['yarkand', 'kashgar', 2], ['kashgar', 'samarkand', 4],
  ['kashgar', 'ferghana', 3], ['ferghana', 'samarkand', 3]];
export interface Journey { cap: number; dry: Oasis[]; shut: [Oasis, Oasis][] }
export const journeys: Journey[][] = [
  [{ cap: 5, dry: [], shut: [] }, { cap: 5, dry: ['turfan'], shut: [] }],
  [{ cap: 4, dry: ['turfan'], shut: [] }, { cap: 4, dry: ['miran'], shut: [['kashgar', 'samarkand']] }],
  [{ cap: 5, dry: ['miran', 'aksu'], shut: [['kashgar', 'samarkand'], ['turfan', 'kucha']] }, { cap: 4, dry: ['aksu', 'yarkand'], shut: [['kashgar', 'samarkand']] }]];
export const roadsFrom = (o: Oasis, j: Journey) => ROADS.flatMap(([a, b, d]) =>
  j.shut.some(([x, y]) => (x === a && y === b)) ? [] : a === o ? [{ to: b, d }] : b === o ? [{ to: a, d }] : []);
export function route(j: Journey, from: Oasis = 'guzang', water = j.cap): Oasis[] | null {
  const q: { at: Oasis; w: number; path: Oasis[] }[] = [{ at: from, w: water, path: [from] }], seen = new Set<string>();
  while (q.length) {
    const { at, w, path } = q.shift()!;
    if (at === 'samarkand') return path;
    if (seen.has(at + w)) continue; seen.add(at + w);
    for (const { to, d } of roadsFrom(at, j)) if (d <= w) q.push({ at: to, w: j.dry.includes(to) ? w - d : j.cap, path: [...path, to] });
  }
  return null;
}

/* ---------- Characters ---------- */
export const pictures = ['日', '月', '山', '水', '木', '人'] as const;
export const builds: { made: string; parts: string[]; key: string }[] = [
  { made: '明', parts: ['日', '月'], key: 'bright' }, { made: '林', parts: ['木', '木'], key: 'grove' },
  { made: '休', parts: ['人', '木'], key: 'rest' }, { made: '好', parts: ['女', '子'], key: 'good' },
  { made: '森', parts: ['木', '木', '木'], key: 'forest' }];
export const sameParts = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

/* ---------- Maya numbers ---------- */
export const countsFor = (tier: Tier) => [[4, 7, 13], [9, 20, 34], [27, 61, 100]][tier];
export const glyph = (n: number) => ({ bars: Math.floor(n / 5), dots: n % 5 });

/* ---------- Shadow theatre ---------- */
/** Position 1..10 between the lamp and the screen. A shadow is larger the nearer the puppet is to the lamp. */
export const shadowScale = (pos: number) => 11 / (pos + 1) * 0.5;
export type Puppet = 'kancil'|'croc'|'tree';
export const scenesFor = (tier: Tier): { id: string; goal: [Puppet, number][] }[] => [
  [{ id: 'river', goal: [['tree', 6]] }, { id: 'small', goal: [['kancil', 9]] }, { id: 'giant', goal: [['croc', 2]] }],
  [{ id: 'river', goal: [['tree', 3]] }, { id: 'giant', goal: [['croc', 2]] }, { id: 'both', goal: [['croc', 3], ['kancil', 9]] }],
  [{ id: 'giant', goal: [['croc', 2], ['kancil', 10]] }, { id: 'both', goal: [['croc', 5], ['kancil', 7]] }, { id: 'clever', goal: [['croc', 9], ['kancil', 3]] }],
][tier] as { id: string; goal: [Puppet, number][] }[];

/* ---------- Island power ---------- */
export type Kit = { sun: number; wind: number; store: number; shift: boolean };
export const demandFor = (tier: Tier) => [[2, 3, 4, 2], [2, 3, 5, 3], [3, 3, 6, 3]][tier];
export const windFor = (tier: Tier) => [[1, 1, 1, 1], [1, 1, 1, 2], [1, 0, 1, 2]][tier];
export const budgetFor = (tier: Tier) => [6, 7, 9][tier];
/** Four parts of a day: morning, midday, evening, night. Batteries hold two units each and start empty. */
export function islandDay(k: Kit, tier: Tier) {
  const need = [...demandFor(tier)];
  if (k.shift) { need[2] -= 1; need[1] += 1; }
  let held = 0; const cap = k.store * 2;
  return need.map((n, i) => {
    const made = k.sun * [1, 3, 0, 0][i] + k.wind * windFor(tier)[i];
    const use = Math.min(n, made); let short = n - use; const spare = made - use;
    const fromStore = Math.min(short, held); held -= fromStore; short -= fromStore;
    held = Math.min(cap, held + spare);
    return { need: n, made, fromStore, short, held };
  });
}
export function islandAnswer(tier: Tier): Kit | null {
  const b = budgetFor(tier);
  for (const shift of [false, true]) for (let sun = 0; sun <= b; sun++) for (let wind = 0; sun + wind <= b; wind++) {
    const k = { sun, wind, store: b - sun - wind, shift };
    if (sun && wind && islandDay(k, tier).every(p => p.short === 0)) return k;
  }
  return null;
}

/* ---------- Garden ---------- */
export type Plant = 'cypress'|'plane'|'pomegranate'|'rose'|'pavilion';
export const WATER: Record<string, number[]> = { cross: [2, 7, 10, 11, 12, 13, 14, 17, 22], canal: [2, 7, 12, 17, 22], pools: [6, 8, 12, 16, 18] };
/** Cypress copes with dry ground; everything else wants water beside it. */
export function gardenWalk(water: number[], plants: Record<number, Plant>) {
  const near = (i: number) => { const r = Math.floor(i / 5), c = i % 5; return water.some(w => Math.abs(Math.floor(w / 5) - r) <= 1 && Math.abs(w % 5 - c) <= 1); };
  const shade = new Set<number>(), thirsty: number[] = [];
  Object.entries(plants).forEach(([k, p]) => {
    const i = +k, c = i % 5;
    if (p === 'plane') [i, i - 1, i + 1, i - 5, i + 5].forEach(j => { if (j >= 0 && j < 25 && (Math.abs(j - i) === 5 || Math.abs(j % 5 - c) <= 1)) shade.add(j); });
    if (p === 'pavilion' || p === 'cypress') shade.add(i);
    if (p !== 'pavilion' && p !== 'cypress' && !near(i)) thirsty.push(i);
  });
  return { shade, thirsty };
}

/* ---------- Adire ---------- */
export const samples: number[][] = [
  [0, 3, 12, 15, 5, 10], [0, 1, 4, 10, 11, 14, 15], [0, 2, 5, 7, 8, 10, 13, 15, 3]];
export const unfold = (q: number[]) => { const s = new Set(q); return [...Array(64).keys()].filter(i => { const r = Math.floor(i / 8), c = i % 8; return s.has(Math.min(r, 7 - r) * 4 + Math.min(c, 7 - c)); }); };

/* ---------- Dutch table ---------- */
export type Thing = 'bowl'|'lemon'|'glass'|'watch'|'bread'|'pepper'|'tulip'|'grapes'|'knife'|'nuts'|'shell';
export const things: Thing[] = ['bowl', 'lemon', 'glass', 'watch', 'bread', 'pepper', 'tulip', 'grapes', 'knife', 'nuts', 'shell'];
export function table(tier: Tier, r: () => number) {
  const all = shuffle(things, r), n = [4, 5, 6][tier];
  const there = all.slice(0, n);
  if (!there.includes('bowl') && !there.includes('pepper') && !there.includes('shell')) there[0] = 'bowl';
  const extra = shuffle(things.filter(t => !there.includes(t)), r).slice(0, [2, 3, 4][tier]);
  return { there, shelf: shuffle([...there, ...extra], r) };
}
export const bySea: Thing[] = ['bowl', 'pepper', 'shell'];

/* ---------- Star path ---------- */
export function starRound(goal: number, r: () => number, n: number) {
  const houses = shuffle([0, 1, 2, 3, 4].filter(h => h !== goal), r).slice(0, n - 1);
  // The right star is low over the island's house. One tempting star was right earlier and has now climbed too high.
  return shuffle([{ house: goal, height: 0 }, { house: goal, height: 2 }, ...houses.map(h => ({ house: h, height: r() < 0.5 ? 0 : 1 }))], r);
}
