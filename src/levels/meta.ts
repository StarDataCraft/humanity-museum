import type { Skill, Theme } from '../core/types';
export type Shelf = 'make'|'build'|'tell'|'think';
export interface Level { id: string; shelf: Shelf; skill: Skill; theme: Theme; /** No single right answer. */ open?: boolean }
const th = (bg: string, ink: string, accent: string, onAccent: string, panel: string): Theme => ({ bg, ink, accent, onAccent, panel });
/** The twenty-four things to try. Words live in src/words/levels, rules in logic.ts, one component each in this folder. */
export const levels: Level[] = [
  { id: 'woodblock', shelf: 'make', skill: 'sequence', theme: th('#E7DFCB', '#1F2C3A', '#27496B', '#FFFFFF', '#F4EDDC') },
  { id: 'egypt', shelf: 'make', skill: 'restoration', theme: th('#EFE0C0', '#2A1D12', '#1D6670', '#FFFFFF', '#F8EED8') },
  { id: 'rose', shelf: 'make', skill: 'restoration', theme: th('#25222B', '#F1ECE2', '#E3AE3A', '#1D1A22', '#35313D') },
  { id: 'startile', shelf: 'make', skill: 'pattern', theme: th('#15294A', '#F4ECDA', '#5FC0B8', '#0E1E3A', '#213A62') },
  { id: 'weaving', shelf: 'make', skill: 'pattern', theme: th('#5F1D29', '#FBEFD9', '#EDBB4B', '#3A0F18', '#742838') },
  { id: 'adire', shelf: 'make', skill: 'pattern', theme: th('#E6EAF4', '#141F44', '#263F80', '#FFFFFF', '#F6F8FC') },
  { id: 'jogakbo', shelf: 'make', skill: 'creation', theme: th('#E6EDEF', '#1E2B3A', '#2D5680', '#FFFFFF', '#F6F9F9'), open: true },
  { id: 'timber', shelf: 'make', skill: 'space', theme: th('#E3E1D5', '#22292B', '#9C3622', '#FFFFFF', '#F1EFE6') },
  { id: 'arch', shelf: 'build', skill: 'space', theme: th('#E9E0CC', '#2C2417', '#8E4024', '#FFFFFF', '#F6F0E1') },
  { id: 'garden', shelf: 'build', skill: 'creation', theme: th('#DEE6CF', '#1D3326', '#21614A', '#FFFFFF', '#EEF2E4'), open: true },
  { id: 'caravan', shelf: 'build', skill: 'space', theme: th('#EBD5AA', '#33200F', '#175F70', '#FFFFFF', '#F7EACB') },
  { id: 'starnav', shelf: 'build', skill: 'space', theme: th('#0F2236', '#EAF0F2', '#F0C66A', '#0F2236', '#1B3550') },
  { id: 'guqin', shelf: 'tell', skill: 'sound', theme: th('#1E1916', '#F0E7D6', '#BFE3D8', '#15211D', '#2F2722') },
  { id: 'bell', shelf: 'tell', skill: 'sound', theme: th('#F3DA9C', '#2B1A12', '#7E2817', '#FFFFFF', '#FBECC6') },
  { id: 'shadows', shelf: 'tell', skill: 'science', theme: th('#32180E', '#FBE9CB', '#F2AE4A', '#28120A', '#482518') },
  { id: 'ananse', shelf: 'tell', skill: 'memory', theme: th('#F0E2C0', '#1D1D1D', '#94321C', '#FFFFFF', '#FAF1DA') },
  { id: 'hanzi', shelf: 'tell', skill: 'pattern', theme: th('#F1EDE3', '#1B1A18', '#99251D', '#FFFFFF', '#FAF8F2') },
  { id: 'dutch', shelf: 'tell', skill: 'memory', theme: th('#2B211A', '#F2E7D2', '#DDAA4A', '#21180F', '#3B2E24') },
  { id: 'earth', shelf: 'think', skill: 'science', theme: th('#F5E8C6', '#2B1E10', '#1F5F8A', '#FFFFFF', '#FBF3DE') },
  { id: 'maya', shelf: 'think', skill: 'number', theme: th('#D3E2D4', '#17302A', '#1A5D4B', '#FFFFFF', '#E8F0E6') },
  { id: 'weights', shelf: 'think', skill: 'number', theme: th('#E0D5C4', '#2B241B', '#8C3324', '#FFFFFF', '#F1EADD') },
  { id: 'zimbabwe', shelf: 'think', skill: 'evidence', theme: th('#DEDCD4', '#23251F', '#4A5A2C', '#FFFFFF', '#EFEEE8') },
  { id: 'same', shelf: 'think', skill: 'reflection', theme: th('#E9E4DC', '#29233A', '#54456F', '#FFFFFF', '#F6F3EE'), open: true },
  { id: 'island', shelf: 'think', skill: 'science', theme: th('#DDECF0', '#17303B', '#12586D', '#FFFFFF', '#F0F7F8') },
];
export const shelves: Shelf[] = ['make', 'build', 'tell', 'think'];
export const level = (id: string) => levels.find(l => l.id === id);
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
/** The first answer in the words is the true one. This mixes the three, always the same way for one question. */
export const mixed = (id: string): number[] => [[0, 1, 2], [1, 0, 2], [2, 1, 0], [1, 2, 0], [2, 0, 1], [0, 2, 1]][hash(id) % 6];
/** A darker shade for the folds of a cloth. */
export const fold = (c: string) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * .74).toString(16).padStart(2, '0')).join('');
