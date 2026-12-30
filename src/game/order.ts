import { catalog } from '../life/catalog';
import { levels } from '../levels/meta';
import { things } from './objects';
/** Everything under a cloth, in the order of the cabinet. */
export const everything: { id: string; route: string }[] = [...things.map(t => ({ id: t.id as string, route: 'look-' + t.id })), ...levels.map(l => ({ id: l.id, route: 'do-' + l.id }))];
/** The next cloth nobody has lifted: first in the same room, then in the next one. An empty answer means that everything is open. */
export function nextUp(id: string, found: Record<string, number>): string {
  const walk = 'abcdefghij', here = walk.indexOf(catalog[id]?.room ?? 'a');
  return everything.filter(x => x.id !== id && !found[x.id]).map(x => ({ r: x.route, d: (walk.indexOf(catalog[x.id].room) - here + 10) % 10 })).sort((x, y) => x.d - y.d)[0]?.r ?? '';
}
export function anyUp(found: Record<string, number>, roll = Math.random()): string { const l = everything.filter(x => !found[x.id]), from = l.length ? l : everything; return from[Math.min(from.length - 1, Math.floor(roll * from.length))].route; }
