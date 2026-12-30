/** HintEngine: five stages, no cost, no countdown. */
export const STAGES = 5;
export const OFFER_AFTER = 3;
export interface HintState { stage: number; misses: number; offered: boolean }
export const hintStart: HintState = { stage: 0, misses: 0, offered: false };
export type HintEvent = 'ask'|'miss'|'good'|'later';
export function hintStep(s: HintState, e: HintEvent): HintState {
  switch (e) {
    case 'ask': return { stage: Math.min(STAGES, s.stage + 1), misses: 0, offered: false };
    case 'miss': { const misses = s.misses + 1; return { ...s, misses, offered: s.offered || (misses >= OFFER_AFTER && s.stage < STAGES) }; }
    case 'good': return { ...s, misses: 0, offered: false };
    case 'later': return { ...s, misses: 0, offered: false };
  }
}
