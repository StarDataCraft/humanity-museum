import type { ObjId } from '../words/en';
export interface Thing { id: ObjId; truth: number | null; order: number[]; bg: string; ink: string; panel: string; accent: string; onAccent: string; cloth: string; fold: string; sources: { name: string; url: string }[] }
/** Facts about each object that do not depend on language. The words are in src/words. */
export const things: Thing[] = [
  { id: 'goggles', truth: 1, order: [0, 3, 1, 2], bg: '#C4DEEA', ink: '#12263A', panel: '#E9F4F8', accent: '#14476B', onAccent: '#FFFFFF', cloth: '#D0452F', fold: '#A33121',
    sources: [{ name: 'Smithsonian: These Snow Goggles Demonstrate Thousands of Years of Indigenous Ingenuity', url: 'https://www.smithsonianmag.com/smithsonian-institution/snow-goggles-demonstrate-indigenous-ingenuity-180973738/' }, { name: 'Royal Museums Greenwich: a pair of Inuit wooden snow goggles', url: 'https://www.rmg.co.uk/collections/objects/rmgc-object-1165907' }] },
  { id: 'chart', truth: 2, order: [3, 0, 2, 1], bg: '#0E4F66', ink: '#F7F1DF', panel: '#1B6580', accent: '#F4C45C', onAccent: '#1B2A30', cloth: '#EFC262', fold: '#C89735',
    sources: [{ name: 'Smithsonian Ocean: Navigating the Waters with Micronesian Stick Charts', url: 'https://ocean.si.edu/human-connections/history-cultures/navigating-waters-micronesian-stick-charts' }, { name: 'Hakai Magazine: Navigating a Sticky Situation', url: 'https://hakaimagazine.com/article-short/navigating-sticky-situation/' }] },
  { id: 'incense', truth: 3, order: [2, 3, 0, 1], bg: '#8E2C1C', ink: '#FFF3DE', panel: '#AD4431', accent: '#FFD98A', onAccent: '#45150C', cloth: '#2F6E62', fold: '#1E4F46',
    sources: [{ name: 'Science Museum Group: Chinese incense clock', url: 'https://collection.sciencemuseumgroup.org.uk/objects/co729/chinese-incense-clock-clock' }, { name: 'JSTOR Daily: Keeping Time with Incense Clocks', url: 'https://daily.jstor.org/keeping-time-with-incense-clocks' }] },
  { id: 'khipu', truth: 3, order: [3, 0, 1, 2], bg: '#E8B64C', ink: '#2B1809', panel: '#F6D88F', accent: '#7A2417', onAccent: '#FFFFFF', cloth: '#5C3D7A', fold: '#432A5C',
    sources: [{ name: 'Smarthistory: The Inka khipu', url: 'https://smarthistory.org/?p=62478' }, { name: 'Gresham College, Manuel Medrano: Knot Just Numbers', url: 'https://www.gresham.ac.uk/node/15237' }] },
  { id: 'dodeca', truth: null, order: [0, 1, 2, 3], bg: '#3F5038', ink: '#FAF5E4', panel: '#53664B', accent: '#EFD07A', onAccent: '#26301F', cloth: '#E4DCC6', fold: '#BDB296',
    sources: [{ name: 'NPR: Amateur archaeologists uncover a mysterious ancient Roman artifact in England', url: 'https://www.npr.org/2024/01/24/1226575715/archaeologists-roman-empire-dodecahedron-england' }, { name: 'Live Science: Roman dodecahedron', url: 'https://www.livescience.com/archaeology/romans/roman-dodecahedron-a-mysterious-12-sided-object-that-has-baffled-archaeologists-for-centuries' }] }];
export const thing = (id: string) => things.find(x => x.id === id);

/* ---------- rules, kept apart from drawing ---------- */
/** Snow: where three things stand along the horizon, and which are inside a slit for a given head position. */
export const SNOW_W = 900, SEEN = [90, 480, 770], SLITS: [number, number][] = [[28, 158], [202, 332]];
export const inSlit = (x: number, pan: number) => SLITS.some(([a, b]) => x - pan > a + 14 && x - pan < b - 14);
export const PAN = { start: 150, min: 0, max: 540, step: 45 };
/** How a number is tied: single knots for tens; an eight for 1, a long knot with n turns for 2 to 9. */
export const tie = (n: number) => ({ tens: Math.floor(n / 10), ones: n % 10, kind: n % 10 === 0 ? 'none' : n % 10 === 1 ? 'eight' : 'long' } as const);
export const SACKS = 23;
/** The maze of powder: one line, with a point at any fraction of its length. */
export const MAZE: [number, number][] = [[60, 60], [300, 60], [300, 110], [110, 110], [110, 160], [300, 160], [300, 300], [250, 300], [250, 210], [200, 210], [200, 300], [150, 300], [150, 210], [60, 210], [60, 300], [105, 300], [105, 255]];
export function along(f: number, p = MAZE): { at: [number, number]; rest: [number, number][] } {
  const L = p.slice(1).map((b, i) => Math.hypot(b[0] - p[i][0], b[1] - p[i][1])), total = L.reduce((a, b) => a + b, 0); let d = Math.max(0, Math.min(1, f)) * total;
  for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const k = d / L[i], at: [number, number] = [p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k]; return { at, rest: [at, ...p.slice(i + 1)] }; } d -= L[i]; }
  return { at: p[p.length - 1], rest: [p[p.length - 1]] };
}
/** Mix the true answer among the two untrue ones, the same way each time for one object. */
export function mix(truth: string, lies: string[], seed: string): { text: string; real: boolean }[] {
  const h = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), l = [{ text: truth, real: true }, ...lies.map(text => ({ text, real: false }))];
  return [0, 1, 2].slice(0, l.length).map(i => l[(i + h) % l.length]);
}
export const clean = (truth: string, lies: string[]) => { const a = [truth, ...lies].map(x => x.trim()); return a.every(Boolean) && new Set(a.map(x => x.toLowerCase())).size === a.length; };

/* ---------- the twelve-sided bronze ---------- */
type V3 = [number, number, number];
const P = (1 + Math.sqrt(5)) / 2;
export const verts: V3[] = [...[-1, 1].flatMap(a => [-1, 1].flatMap(b => [-1, 1].map(c => [a, b, c] as V3))), ...[-1, 1].flatMap(a => [-1, 1].flatMap(b => [[0, a / P, b * P], [a / P, b * P, 0], [a * P, 0, b / P]] as V3[]))];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => { const n = Math.hypot(...a); return [a[0] / n, a[1] / n, a[2] / n]; };
export const faces = [-1, 1].flatMap(a => [-1, 1].flatMap(b => [[0, a * P, b], [a * P, b, 0], [b, 0, a * P]] as V3[])).map((n0, i) => {
  const n = unit(n0), on = verts.map((v, k) => ({ k, d: dot(v, n) })).sort((p, q) => q.d - p.d).slice(0, 5).map(x => x.k);
  const u = unit(cross(n, Math.abs(n[0]) < .9 ? [1, 0, 0] : [0, 1, 0])), w = cross(n, u), c = n.map(x => x * dot(verts[on[0]], n)) as V3;
  on.sort((p, q) => Math.atan2(dot(verts[p], w), dot(verts[p], u)) - Math.atan2(dot(verts[q], w), dot(verts[q], u)));
  return { n, on, u, w, c, hole: [.2, .5, .28, .42, .24, .56, .34, .22, .46, .3, .38, .26][i] };
});
export function spin(v: V3, a: number, b: number): V3 { const [x, y, z] = v, x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a); return [x1, y * Math.cos(b) - z1 * Math.sin(b), y * Math.sin(b) + z1 * Math.cos(b)]; }
