import type { Skill, Tier } from './types';

/**
 * AdaptiveChallengeEngine.
 * Suggests a setting for ONE activity family from how much help was welcome recently in that family.
 * It never changes anything by itself, never compares people, and never describes the player:
 * the result only decides which of the three choices is pre-selected before a level.
 */
export function suggestTier(mode: Tier, recentHelp: number[] = []): Tier {
  const last = recentHelp.slice(-2);
  if (last.length < 2) return mode;
  if (last.every(h => h >= 3)) return Math.max(0, mode - 1) as Tier;
  if (last.every(h => h === 0)) return Math.min(2, mode + 1) as Tier;
  return mode;
}
export const helpFor = (help: Partial<Record<Skill, number[]>>, skill: Skill) => help[skill] ?? [];
