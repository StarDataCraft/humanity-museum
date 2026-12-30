import { useSyncExternalStore } from 'react';
/** Plain #names only, so links work on every static host and inside in-app browsers. */
const read = () => (typeof location === 'undefined' ? '' : decodeURIComponent(location.hash.replace(/^#/, '')));
export const useRoute = () => useSyncExternalStore(cb => { addEventListener('hashchange', cb); return () => removeEventListener('hashchange', cb); }, read, () => '');
export const go = (to: string) => { if (read() === to) return; location.hash = to; };

/** The place people came from: today, a room, or home. "Back" always leads there. */
let hub = ''; const HUBS = ['', 'rooms', 'room', 'ours', 'collection', 'shows', 'words'];
export const noteHub = (r: string) => { if (HUBS.includes(r.split('-')[0])) hub = r; };
export const goBack = () => { const r = read(); go(hub === r ? '' : hub); };
