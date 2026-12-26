export type GalleryId = 'a'|'b'|'c'|'d'|'e'|'f'|'g'|'h'|'i'|'j';
export type RegionId = 'east-asia'|'south-asia'|'southeast-asia'|'west-asia-north-africa'|'sub-saharan-africa'|'europe'|'central-asia'|'americas'|'oceania';
/** Activity families. Challenge adapts separately for each one. */
export type Skill = 'restoration'|'pattern'|'sequence'|'science'|'memory'|'space'|'evidence'|'sound'|'number'|'reflection'|'creation';
export type Tier = 0|1|2;
/** How sure we are, and what kind of statement this is. */
export type NoteKind = 'fact'|'interpretation'|'uncertain'|'myth'|'belief'|'fiction'|'reconstruction'|'simplified';

export interface Theme { bg: string; ink: string; accent: string; onAccent: string; panel: string; dark?: boolean }

export interface ExperienceMeta {
  id: string;
  gallery: GalleryId;
  region: RegionId;
  /** Entity ids from the CulturalContentRegistry (cultures, states, movements...). */
  entities: string[];
  style: string;
  skill: Skill;
  engine: string;
  theme: Theme;
  place: [number, number];
  year: number;
  material: string;
  open?: boolean; // true when there is no single right answer
}

export interface ExperienceText {
  title: string;
  context: string;
  setting: string;
  visual: string;
  premise: string;
  activity: string;
  objective: string;
  mechanism: string;
  success: string;
  misunderstandings: string;
  hints: [string, string, string, string, string];
  simplified: string;
  advanced: string;
  explanation: string;
  reward: string;
  rewardNote: string;
  reflection: string;
  notes: [NoteKind, string][];
  sources: { name: string; url?: string; checked: boolean }[];
  labels: Record<string, string>;
  daily: string;
}

export interface PlayProps {
  tier: Tier;
  seed: number;
  /** 0 = no help yet, 1–5 = stage of the shared hint system. */
  hint: number;
  solved: boolean;
  L: (key: string, vars?: Record<string, string|number>) => string;
  say: (text: string) => void;
  /** A try that did not work. Never penalised; three in a row prompts a gentle offer of help. */
  miss: (text?: string) => void;
  good: (text?: string) => void;
  done: (text?: string) => void;
  /** Tell the shell which part of the level is showing. A new part or round gets fresh help and its own goal. */
  phase: (part: number, round?: number) => void;
  /** Keep something the player made. */
  keep: (svg: string, title: string) => void;
}
