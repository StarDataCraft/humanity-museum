/** SaveAndRestore, part 2: personal memories and things the player makes. All of it stays on the device. */
export interface Memory {
  id: string; made: string; title: string; text: string; who: string; when: string; where: string;
  scene?: string; prompt?: string; picture?: string; // picture = SVG drawn in a scene
  /** For an object that somebody brought: two untrue answers, where the close-up starts (percent), and whether anyone has guessed yet. */
  lies?: string[]; spot?: [number, number]; played?: boolean;
  /** For a remembered place: which scene, which years, what stands on which spot. The untrue thing is lies[0]. */
  place?: string; decade?: number; placed?: [number, string][]; to?: string;
  /** scene 'answer' is a reply to a question, 'label' a spoken guide to one thing in an exhibition. */
  photo?: Blob; photoName?: string; audio?: Blob; audioType?: string;
}
export interface Creation { id: string; title: string; svg: string; made: string }
type StoreName = 'memories'|'creations';

const mem: Record<StoreName, Map<string, unknown>> = { memories: new Map(), creations: new Map() };
let opened: Promise<IDBDatabase | null> | null = null;
export let persistent = true;

function open(): Promise<IDBDatabase | null> {
  opened ??= new Promise(res => {
    try {
      const r = indexedDB.open('humanity', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('memories', { keyPath: 'id' }); r.result.createObjectStore('creations', { keyPath: 'id' }); };
      r.onsuccess = () => res(r.result);
      r.onerror = () => { persistent = false; res(null); };
      r.onblocked = () => { persistent = false; res(null); };
    } catch { persistent = false; res(null); }
  });
  return opened;
}
const done = <T,>(r: IDBRequest<T>) => new Promise<T>((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });

export async function all<T>(store: StoreName): Promise<T[]> {
  const db = await open();
  if (!db) return [...mem[store].values()] as T[];
  return done(db.transaction(store).objectStore(store).getAll() as IDBRequest<T[]>);
}
export async function put(store: StoreName, item: Memory | Creation): Promise<void> {
  const db = await open();
  if (!db) { mem[store].set(item.id, item); return; }
  const tx = db.transaction(store, 'readwrite'); tx.objectStore(store).put(item);
  await new Promise<void>((ok, no) => { tx.oncomplete = () => ok(); tx.onerror = () => no(tx.error); tx.onabort = () => no(tx.error); });
}
export async function remove(store: StoreName, id: string): Promise<void> {
  const db = await open();
  if (!db) { mem[store].delete(id); return; }
  await done(db.transaction(store, 'readwrite').objectStore(store).delete(id));
}
export async function clear(store: StoreName): Promise<void> {
  const db = await open();
  if (!db) { mem[store].clear(); return; }
  await done(db.transaction(store, 'readwrite').objectStore(store).clear());
}
/** Ask the browser not to clear this space by itself. */
export const askToKeep = async () => { try { return (await navigator.storage?.persist?.()) ?? false; } catch { return false; } };
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
