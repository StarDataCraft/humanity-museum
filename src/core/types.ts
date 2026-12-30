/** Activity families. The suggested setting is worked out separately for each one. */
export type Skill = 'restoration'|'pattern'|'sequence'|'science'|'memory'|'space'|'evidence'|'sound'|'number'|'reflection'|'creation';
export type Tier = 0|1|2;
/** What kind of statement a note is, and how sure we are. */
export type NoteKind = 'fact'|'interpretation'|'uncertain'|'myth'|'belief'|'fiction'|'reconstruction'|'simplified';
export interface Theme { bg: string; ink: string; accent: string; onAccent: string; panel: string }

/** What the shell hands to every hands-on activity in src/levels. */
export interface PlayProps {
  tier: Tier;
  seed: number;
  /** 0 = no help yet, 1–5 = stage of help. */
  hint: number;
  solved: boolean;
  L: (key: string, vars?: Record<string, string|number>) => string;
  say: (text: string) => void;
  /** A try that did not work. Never penalised; three in a row prompts a gentle offer of help. */
  miss: (text?: string) => void;
  good: (text?: string) => void;
  done: (text?: string) => void;
  /** Tell the shell which part is showing. A new part or round gets fresh help and its own goal. */
  phase: (part: number, round?: number) => void;
  /** Keep something the player made. */
  keep: (svg: string, title: string) => void;
}
