import { useSyncExternalStore } from 'react';
import type { Skill, Tier } from './types';

/** SaveAndRestore, part 1: light settings and progress. Larger things live in IndexedDB (db.ts). */
export interface Settings {
  mode: Tier; textSize: 0|1|2|3; contrast: boolean; calm: boolean; sound: boolean;
  rate: number; voice: string; locale: string; offerHelp: boolean;
}
export interface Progress {
  times: number; first: string; last: string; tier: Tier;
  /** Gentle, optional revisits, spaced further apart each time. */
  step: number; due: string;
  reflection?: string;
}
export interface Exhibition { id: string; title: string; wall: number; items: string[]; labels: Record<string, string>; made: string }
export interface SaveState {
  v: 1; settings: Settings;
  progress: Record<string, Progress>;
  /** Recent help levels per activity family, newest last. Used only to suggest a comfortable setting. */
  help: Partial<Record<Skill, number[]>>;
  favourites: string[]; exhibitions: Exhibition[];
  life: { consent: boolean; place: string; decades: number[] };
  welcomed: boolean;
}

const KEY = 'humanity.v1';
export const fresh = (): SaveState => ({
  v: 1,
  settings: { mode: 1, textSize: 0, contrast: false, calm: false, sound: true, rate: 0.9, voice: '', locale: 'en', offerHelp: true },
  progress: {}, help: {}, favourites: [], exhibitions: [],
  life: { consent: false, place: '', decades: [] }, welcomed: false,
});

/** Accept any older or partial save without losing what it does contain. */
export function upgrade(raw: unknown): SaveState {
  const base = fresh();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<SaveState>;
  return {
    ...base, ...r, v: 1,
    settings: { ...base.settings, ...(r.settings ?? {}) },
    life: { ...base.life, ...(r.life ?? {}) },
    progress: r.progress ?? {}, help: r.help ?? {},
    favourites: Array.isArray(r.favourites) ? r.favourites : [],
    exhibitions: Array.isArray(r.exhibitions) ? r.exhibitions : [],
  };
}

function load(): SaveState {
  try { return upgrade(JSON.parse(localStorage.getItem(KEY) ?? 'null')); } catch { return fresh(); }
}
let state = load();
export let storageWorks = true;
const subs = new Set<() => void>();
export const get = () => state;
export function update(fn: (s: SaveState) => SaveState) {
  state = fn(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { storageWorks = false; }
  subs.forEach(f => f());
}
export const useStore = () => useSyncExternalStore(cb => { subs.add(cb); return () => { subs.delete(cb); }; }, get, get);
export const setSetting = <K extends keyof Settings>(k: K, v: Settings[K]) =>
  update(s => ({ ...s, settings: { ...s.settings, [k]: v } }));

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (n: number, from = new Date()) => { const d = new Date(from); d.setDate(d.getDate() + n); return dayKey(d); };
export const SPACING = [1, 3, 7, 21, 60];

export function recordDone(id: string, skill: Skill, tier: Tier, helpUsed: number) {
  update(s => {
    const p = s.progress[id];
    const help = [...(s.help[skill] ?? []), helpUsed].slice(-4);
    return {
      ...s, help: { ...s.help, [skill]: help },
      progress: { ...s.progress, [id]: {
        times: (p?.times ?? 0) + 1, first: p?.first ?? dayKey(), last: dayKey(), tier,
        step: p?.step ?? 0, due: p?.due ?? addDays(SPACING[0]), reflection: p?.reflection,
      } },
    };
  });
}
export function recordRevisit(id: string) {
  update(s => {
    const p = s.progress[id]; if (!p) return s;
    const step = Math.min(p.step + 1, SPACING.length - 1);
    return { ...s, progress: { ...s.progress, [id]: { ...p, step, due: addDays(SPACING[step]) } } };
  });
}
