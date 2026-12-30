import { levels } from '../levels/meta';
import { things } from './objects';
/** Everything under a cloth, in the order of the cabinet. */
export const everything: { id: string; route: string }[] = [...things.map(t => ({ id: t.id as string, route: 'look-' + t.id })), ...levels.map(l => ({ id: l.id, route: 'do-' + l.id }))];
/** The next cloth nobody has lifted. An empty route is the cabinet itself. */
export function nextUp(id: string, found: Record<string, number>): string {
  const i = everything.findIndex(x => x.id === id);
  return [...everything.slice(i + 1), ...everything.slice(0, Math.max(0, i))].find(x => !found[x.id])?.route ?? '';
}
export function anyUp(found: Record<string, number>, roll = Math.random()): string { const l = everything.filter(x => !found[x.id]), from = l.length ? l : everything; return from[Math.min(from.length - 1, Math.floor(roll * from.length))].route; }
