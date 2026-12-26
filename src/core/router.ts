import { useSyncExternalStore } from 'react';
/** Plain #names only, so links work on every static host and inside in-app browsers. */
const read = () => (typeof location === 'undefined' ? '' : decodeURIComponent(location.hash.replace(/^#/, '')));
export const useRoute = () => useSyncExternalStore(cb => { addEventListener('hashchange', cb); return () => removeEventListener('hashchange', cb); }, read, () => '');
export const go = (to: string) => { if (read() === to) return; location.hash = to; };
