/** CulturalContentRegistry, part 2. A people, a state, a language and an art movement are different kinds of thing, so each entry says which it is. */
export type EntityKind = 'people'|'state'|'language'|'religion'|'philosophy'|'movement'|'network'|'archaeological-culture'|'community-of-practice'|'speculative';
export interface Entity { id: string; kind: EntityKind; name: string; span: [number, number | null]; related?: string[]; note?: string }
const e = (id: string, kind: EntityKind, name: string, from: number, to: number | null, related: string[] = [], note?: string): Entity => ({ id, kind, name, span: [from, to], related, note });
export const entities: Entity[] = [
  e('edo', 'state', 'Tokugawa Japan (Edo period)', 1603, 1868, ['ukiyoe']), e('ukiyoe', 'movement', 'Ukiyo-e', 1660, 1910, ['edo']),
  e('new-kingdom', 'state', 'New Kingdom Egypt', -1550, -1069), e('dutch-republic', 'state', 'Dutch Republic', 1588, 1795, ['still-life']),
  e('still-life', 'movement', 'Dutch still-life painting', 1600, 1700, ['dutch-republic', 'silk-roads']), e('medieval-france', 'state', 'Kingdom of France, high Middle Ages', 1000, 1300, ['gothic']),
  e('gothic', 'movement', 'Gothic art and architecture', 1140, 1500, ['medieval-france']), e('ilkhanate', 'state', 'Ilkhanate', 1256, 1335, ['persian']),
  e('persian', 'community-of-practice', 'Persianate arts', -550, null, ['ilkhanate', 'achaemenid'], 'Shared across many states, languages and faiths.'), e('achaemenid', 'state', 'Achaemenid Empire', -550, -330, ['persian']),
  e('andean', 'community-of-practice', 'Andean weaving traditions', -2500, null, ['inca-state']), e('inca-state', 'state', 'Inca state (Tawantinsuyu)', 1438, 1533, ['andean']),
  e('yoruba', 'people', 'Yoruba', 500, null), e('song', 'state', 'Song dynasty', 960, 1279, ['chinese-language']), e('roman-state', 'state', 'Roman Empire', -27, 476),
  e('ptolemaic', 'state', 'Ptolemaic Egypt', -305, -30, ['greek-science']), e('greek-science', 'community-of-practice', 'Greek-language science', -600, 600, ['ptolemaic']),
  e('maya', 'people', 'Maya', -2000, null, [], 'Many states and languages in the past; millions of people today.'), e('greek-philosophy', 'philosophy', 'Ancient Greek philosophy', -600, 529), e('buddhist', 'religion', 'Buddhism', -500, null),
  e('shinto', 'religion', 'Shinto', 700, null), e('china-literati', 'community-of-practice', 'Guqin tradition', -1000, null, ['chinese-language']), e('ewe', 'people', 'Ewe', 1400, null, [], 'Ghana, Togo and Benin.'),
  e('shang', 'state', 'Shang dynasty', -1600, -1046, ['chinese-language']), e('chinese-language', 'language', 'Written Chinese', -1250, null, ['shang']), e('akan', 'people', 'Akan', 1100, null), e('javanese', 'people', 'Javanese', 700, null),
  e('indus', 'archaeological-culture', 'Indus civilisation', -2600, -1900), e('joseon', 'state', 'Joseon Korea', 1392, 1897), e('sogdian', 'people', 'Sogdians', -500, 1000, ['silk-roads']),
  e('silk-roads', 'network', 'Silk Roads', -200, 1500, ['sogdian']), e('polynesian', 'people', 'Polynesian peoples', -900, null, ['micronesian']), e('micronesian', 'people', 'Micronesian peoples', -1500, null, ['polynesian']),
  e('great-zimbabwe', 'state', 'Great Zimbabwe', 1100, 1500, ['shona']), e('shona', 'people', 'Shona', 1000, null, ['great-zimbabwe']), e('future', 'speculative', 'Imagined futures', 2030, null)];
export const entity = Object.fromEntries(entities.map(x => [x.id, x])) as Record<string, Entity>;
