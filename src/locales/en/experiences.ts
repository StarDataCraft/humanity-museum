import type { ExperienceText } from '../../core/types';
import a from './exp/a'; import b from './exp/b'; import c from './exp/c';
export const experiences: Record<string, ExperienceText> = { ...a, ...b, ...c };
