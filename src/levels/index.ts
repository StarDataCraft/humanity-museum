import type { ComponentType } from 'react';
import type { PlayProps } from '../core/types';
import Woodblock from './Woodblock'; import StarTile from './StarTile'; import RoseWindow from './RoseWindow'; import Timber from './Timber';
import Weaving from './Weaving'; import Arch from './Arch'; import Egypt from './Egypt'; import DutchTable from './DutchTable';
import StarNav from './StarNav'; import Garden from './Garden'; import Adire from './Adire'; import Guqin from './Guqin';
import BellRing from './BellRing'; import Earth from './Earth'; import Weights from './Weights'; import Zimbabwe from './Zimbabwe';
import Caravan from './Caravan'; import Hanzi from './Hanzi'; import Jogakbo from './Jogakbo'; import Maya from './Maya';
import SameThing from './SameThing'; import Ananse from './Ananse'; import Shadows from './Shadows'; import Island from './Island';

/** LevelEngine lookup: a content entry names an engine; the engine draws and runs it. */
export const engines: Record<string, ComponentType<PlayProps>> = {
  woodblock: Woodblock, startile: StarTile, rose: RoseWindow, timber: Timber, weaving: Weaving, arch: Arch, egypt: Egypt, dutch: DutchTable,
  starnav: StarNav, garden: Garden, adire: Adire, guqin: Guqin, bell: BellRing, earth: Earth, weights: Weights, zimbabwe: Zimbabwe,
  caravan: Caravan, hanzi: Hanzi, jogakbo: Jogakbo, maya: Maya, same: SameThing, ananse: Ananse, shadows: Shadows, island: Island,
};
