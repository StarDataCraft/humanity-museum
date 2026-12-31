import { useSyncExternalStore } from 'react';
import type { Skill, Tier } from './types';

/** An exhibition somebody put together. Items are "e:arch", "c:<something made>" or "m:<memory>". */
export interface Show { id: string; title: string; wall: number; items: string[]; labels: Record<string, string> }

/** Small settings and what has been uncovered. Photographs and voices live in db.ts. */
export type Lang = 'en'|'zh';
export interface Save { v: 2; lang: Lang; size: 0|1|2|3; contrast: boolean; calm: boolean; sound: boolean; rate: number; found: Record<string, number>; theory: string; owner: string; /** How much help was welcome lately, for each kind of activity. */ help: Partial<Record<Skill, number[]>>; tier: Tier; likes: string[]; shows: Show[]; /** Old friends who came back. */ met: Record<string, { step: number; at: number }>; /** Question cards already drawn. */ drawn: number[]; /** The last day a question was opened. */ asked: number; /** Ideas somebody would like to play. */ wishes: string[] }
const KEY = 'humanity.cabinet';
export const firstLang = (list: readonly string[]): Lang => (list[0]?.toLowerCase().startsWith('zh') ? 'zh' : 'en');
export const fresh = (): Save => ({ v: 2, lang: firstLang(typeof navigator === 'undefined' ? [] : navigator.languages ?? [navigator.language]), size: 0, contrast: false, calm: false, sound: true, rate: 0.9, found: {}, theory: '', owner: '', help: {}, tier: 1, likes: [], shows: [], met: {}, drawn: [], asked: 0, wishes: [] });
const list = <T,>(x: T[] | undefined): T[] => (Array.isArray(x) ? x : []);
export function upgrade(raw: unknown): Save {
  const b = fresh(); if (!raw || typeof raw !== 'object') return b;
  const r = raw as Partial<Save>; return { ...b, ...r, v: 2, lang: r.lang === 'zh' || r.lang === 'en' ? r.lang : b.lang, found: r.found && typeof r.found === 'object' ? r.found : {}, help: r.help && typeof r.help === 'object' ? r.help : {}, likes: list(r.likes), shows: list(r.shows), met: r.met && typeof r.met === 'object' ? r.met : {}, drawn: list(r.drawn), wishes: list(r.wishes) };
}
function load(): Save { try { return upgrade(JSON.parse(localStorage.getItem(KEY) ?? 'null')); } catch { return fresh(); } }
let state = load(); export let storageWorks = true;
const subs = new Set<() => void>();
export const get = () => state;
export function set(p: Partial<Save>) { state = { ...state, ...p }; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { storageWorks = false; } subs.forEach(f => f()); }
export const useSave = () => useSyncExternalStore(cb => { subs.add(cb); return () => { subs.delete(cb); }; }, get, get);
