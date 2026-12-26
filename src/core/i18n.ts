import { ui as en, type UiKey } from '../locales/en/ui';
import { experiences as enExp } from '../locales/en/experiences';
import type { ExperienceText } from './types';

/** LocalizationEngine. Add a language by adding one entry here and one folder in src/locales. */
export interface LocalePack {
  code: string; name: string; dir: 'ltr'|'rtl'; ready: boolean;
  ui: Partial<Record<UiKey, string>>;
  experiences: Record<string, ExperienceText>;
}

/** A test language: longer words, accents and right-to-left, to catch layouts that would break. */
const stretch = (s: string) => '⟦' + s.replace(/(\{[^}]+\})|([aeiou])/g, (_m, v, c) => v ?? c + c) + '⟧';
const pseudoUi = Object.fromEntries(Object.entries(en).map(([k, v]) => [k, stretch(v)])) as Record<UiKey, string>;

export const locales: Record<string, LocalePack> = {
  en: { code: 'en', name: 'English', dir: 'ltr', ready: true, ui: en, experiences: enExp },
  'x-pseudo': { code: 'x-pseudo', name: 'Layout test (right to left)', dir: 'rtl', ready: false, ui: pseudoUi, experiences: enExp },
};
export const plannedLocales = ['简体中文', '繁體中文', '日本語', '한국어', 'Español', 'Français', 'Deutsch', 'العربية', 'हिन्दी', 'Português'];

let current: LocalePack = locales.en;
export function setLocale(code: string) {
  current = locales[code] ?? locales.en;
  if (typeof document !== 'undefined') {
    document.documentElement.lang = current.code;
    document.documentElement.dir = current.dir;
  }
}
export const locale = () => current;

export const fill = (s: string, vars?: Record<string, string|number>) =>
  vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s;

export function t(key: UiKey, vars?: Record<string, string|number>): string {
  return fill(current.ui[key] ?? en[key] ?? key, vars);
}
export const textOf = (id: string): ExperienceText => current.experiences[id] ?? enExp[id];
