import type { NoteKind } from '../../core/types';
import type { Lang } from '../../core/store';
import a from './en-a'; import b from './en-b'; import c from './en-c';
import z1 from './zh-1'; import z2 from './zh-2';
import { asks, type Ask } from './ask';

export interface LevelWords {
  title: string; setting: string; context: string; objective: string;
  hints: [string, string, string, string, string];
  explanation: string; reflection: string;
  notes: [NoteKind, string][];
  /** Listed once, with the English words. */
  sources?: { name: string; url?: string; checked: boolean }[];
  labels: Record<string, string>;
}
export const levelWords: Record<Lang, Record<string, LevelWords>> = { en: { ...a, ...b, ...c }, zh: { ...z1, ...z2 } };
export const wordsFor = (lang: Lang, id: string): LevelWords & Ask => ({ ...levelWords[lang][id], ...asks[lang][id] });
export const sourcesFor = (id: string) => levelWords.en[id].sources ?? [];
