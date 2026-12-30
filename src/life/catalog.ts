import { everything } from '../game/order';
/** Which room each thing belongs to, where and when it comes from, and what it is made of. */
export type Room = 'a'|'b'|'c'|'d'|'e'|'f'|'g'|'h'|'i'|'j';
export type Region = 'east-asia'|'south-asia'|'southeast-asia'|'west-asia-north-africa'|'sub-saharan-africa'|'europe'|'central-asia'|'americas'|'oceania'|'global';
export type Material = 'paper'|'pigment'|'glass'|'ceramic'|'textile'|'wood'|'stone'|'living'|'idea'|'metal'|'bone'|'story'|'leather';
export interface Entry { room: Room; region: Region; year: number; material: Material }
const e = (room: Room, region: Region, year: number, material: Material): Entry => ({ room, region, year, material });
export const catalog: Record<string, Entry> = {
  woodblock: e('a', 'east-asia', 1800, 'paper'),
  egypt: e('a', 'west-asia-north-africa', -1400, 'pigment'),
  dutch: e('a', 'europe', 1640, 'pigment'),
  rose: e('b', 'europe', 1220, 'glass'),
  startile: e('b', 'west-asia-north-africa', 1260, 'ceramic'),
  weaving: e('b', 'americas', 1450, 'textile'),
  adire: e('b', 'sub-saharan-africa', 1930, 'textile'),
  timber: e('c', 'east-asia', 1103, 'wood'),
  arch: e('c', 'europe', 50, 'stone'),
  garden: e('c', 'west-asia-north-africa', -530, 'living'),
  earth: e('d', 'west-asia-north-africa', -240, 'idea'),
  maya: e('d', 'americas', 700, 'idea'),
  same: e('e', 'europe', 100, 'idea'),
  guqin: e('f', 'east-asia', -400, 'wood'),
  bell: e('f', 'sub-saharan-africa', 1900, 'metal'),
  hanzi: e('g', 'east-asia', -1200, 'bone'),
  ananse: e('g', 'sub-saharan-africa', 1800, 'story'),
  shadows: e('g', 'southeast-asia', 1925, 'leather'),
  weights: e('h', 'south-asia', -2400, 'stone'),
  jogakbo: e('h', 'east-asia', 1880, 'textile'),
  caravan: e('i', 'central-asia', 313, 'paper'),
  starnav: e('i', 'oceania', 1200, 'wood'),
  zimbabwe: e('i', 'sub-saharan-africa', 1350, 'stone'),
  island: e('j', 'oceania', 2060, 'idea'),
  goggles: e('h', 'americas', 1000, 'bone'), chart: e('i', 'oceania', 1850, 'wood'), incense: e('h', 'east-asia', 1800, 'metal'), khipu: e('g', 'americas', 1450, 'textile'), dodeca: e('e', 'europe', 250, 'metal'),
};
export const rooms: { id: Room; wall: string; ink: string }[] = [
  { id: 'a', wall: '#8A3B2C', ink: '#FFF6E8' }, { id: 'b', wall: '#2A4C69', ink: '#FFF6E8' }, { id: 'c', wall: '#D3B277', ink: '#1D2733' }, { id: 'd', wall: '#255560', ink: '#FFF6E8' },
  { id: 'e', wall: '#5D5275', ink: '#FFF6E8' }, { id: 'f', wall: '#D9A066', ink: '#1D2733' }, { id: 'g', wall: '#35594B', ink: '#FFF6E8' }, { id: 'h', wall: '#C9BD9C', ink: '#1D2733' },
  { id: 'i', wall: '#8C4226', ink: '#FFF6E8' }, { id: 'j', wall: '#9CC4CE', ink: '#1D2733' }];
export const era = (y: number) => (y < 1 ? 0 : y < 1000 ? 1 : y < 1500 ? 2 : y < 1900 ? 3 : 4);

const DAY = 864e5;
export const dayNumber = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
const KIND: Room[] = ['b', 'd', 'a', 'g', 'c', 'h', 'i']; // a kind of thing for each day of the week, Sunday first
/** One thing a day. It stays the same all day, also after it has been opened, and nothing comes twice before everything has been seen. */
export function thingOfDay(found: Record<string, number>, now = new Date(), shift = 0) {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime(), fresh = everything.filter(x => !found[x.id] || found[x.id] >= midnight), kind = KIND[now.getDay()], fit = fresh.filter(x => catalog[x.id].room === kind);
  const pool = fit.length ? [...fit, ...fresh.filter(x => !fit.includes(x))] : fresh.length ? fresh : everything, start = fit.length ? dayNumber(now) % fit.length : dayNumber(now) % pool.length;
  return pool[(start + shift) % pool.length];
}
export const roomOfWeek = (now = new Date()): Room => rooms[Math.floor((dayNumber(now) + 3) / 7) % rooms.length].id;

/** Old friends come back after 1, 3, 7, 21 and then 60 days. Only an invitation. Nothing is lost by saying no. */
export const SPACING = [1, 3, 7, 21, 60];
export type Met = Record<string, { step: number; at: number }>;
export function friends(found: Record<string, number>, met: Met, now = Date.now()): { id: string; due: boolean }[] {
  return everything.filter(x => found[x.id]).map(x => { const m = met[x.id] ?? { step: 0, at: found[x.id] }; return { id: x.id, at: m.at + SPACING[Math.min(m.step, SPACING.length - 1)] * DAY }; }).sort((a, b) => a.at - b.at).map(x => ({ id: x.id, due: x.at <= now }));
}
