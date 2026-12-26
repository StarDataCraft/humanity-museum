import type { ReactNode } from 'react';
import { PrintArt } from '../levels/Woodblock'; import { QuarterTile } from '../levels/StarTile'; import { RoseArt } from '../levels/RoseWindow'; import { TimberPart } from '../levels/Timber';
import { WovenArt } from '../levels/Weaving'; import { ArchArt } from '../levels/Arch'; import { Figure as Worker } from '../levels/Egypt'; import { TableArt } from '../levels/DutchTable';
import { Canoe } from '../levels/StarNav'; import { Bed, SAMPLE } from '../levels/Garden'; import { Cloth } from '../levels/Adire'; import { GuqinArt } from '../levels/Guqin';
import { BellArt } from '../levels/BellRing'; import { Cube } from '../levels/Weights'; import { Relic } from '../levels/Zimbabwe'; import { Camel } from '../levels/Caravan';
import { Old } from '../levels/Hanzi'; import { Patches, SAMPLE_CLOTH } from '../levels/Jogakbo'; import { Num } from '../levels/Maya'; import { Case } from '../levels/SameThing';
import { Scene } from '../levels/Ananse'; import { Figure as Puppet } from '../levels/Shadows'; import { IslandArt } from '../levels/Island';
import { WATER, samples, timbers, unfold } from '../levels/logic';

/** One picture for each experience, used on the museum walls, in the collection and in exhibitions. */
const ART: Record<string, [string, ReactNode]> = {
  woodblock: ['0 0 300 380', <PrintArt />],
  startile: ['0 0 240 240', <g>{[0, 1, 2, 3].flatMap(r => [0, 1, 2, 3].map(c => <g key={`${r}${c}`} transform={`translate(${c * 60 + 30} ${r * 60 + 30}) rotate(${r % 2 ? (c % 2 ? 0 : 90) : (c % 2 ? 270 : 180)}) translate(-30 -30)`}><QuarterTile s={60} /></g>))}</g>],
  rose: ['0 0 360 360', <g><rect width="360" height="360" fill="#6E675C" /><circle cx="180" cy="180" r="168" fill="#17151B" /><RoseArt /></g>],
  timber: ['0 26 360 354', <g><rect y="26" width="360" height="354" fill="#EDEADF" /><TimberPart p="post" tier={1} />{timbers(2).map(p => <TimberPart key={p} p={p} tier={1} />)}</g>],
  weaving: ['0 0 312 312', <WovenArt />],
  arch: ['20 110 320 280', <g><rect x="20" y="110" width="320" height="280" fill="#CFE0E2" /><path d="M20 350Q180 330 340 350V390H20Z" fill="#7FA0A6" /><ArchArt /></g>],
  egypt: ['20 40 190 350', <g><rect x="20" y="40" width="190" height="350" fill="#EBD9B4" /><path d="M20 40h190v12H20zM20 380h190v10H20z" fill="#2E7A83" /><Worker x={26} y={54} s={.96} /></g>],
  dutch: ['0 120 360 270', <TableArt />],
  starnav: ['0 0 240 240', <g><rect width="240" height="240" fill="#0F2236" />{[...Array(26).keys()].map(i => <circle key={i} cx={(i * 67) % 236 + 2} cy={(i * 41) % 130 + 6} r={i % 4 ? 1.4 : 2.6} fill="#FBE9B8" />)}<path d="M0 170H240V240H0Z" fill="#17405A" /><Canoe x={116} y={170} s={1.15} /></g>],
  garden: ['0 0 370 370', <Bed water={WATER.cross} plants={SAMPLE} />],
  adire: ['0 0 352 352', <Cloth cells={unfold(samples[2])} depth={3} />],
  guqin: ['0 76 360 104', <g><rect y="76" width="360" height="104" fill="#E8DFCF" /><GuqinArt /></g>],
  bell: ['0 -6 120 124', <g><rect y="-6" width="120" height="124" fill="#F2D38B" /><BellArt /></g>],
  earth: ['0 0 200 200', <g><rect width="200" height="200" fill="#F3E3BC" /><circle cx="150" cy="40" r="20" fill="#E08A2E" /><path d="M0 176Q100 140 200 176V200H0Z" fill="#C99A52" /><path d="M92 160L88 70" stroke="#3A2A1A" strokeWidth="9" strokeLinecap="round" /><path d="M92 160L30 170" stroke="#1D2733" strokeWidth="9" strokeLinecap="round" opacity=".7" /><path d="M88 70L30 170" stroke="#E08A2E" strokeWidth="3" strokeDasharray="6 6" /></g>],
  weights: ['0 0 220 110', <g><rect width="220" height="110" fill="#E9DFCF" /><path d="M0 90H220V110H0Z" fill="#B7A78E" />{[1, 2, 4, 8, 16].map((v, i) => <Cube key={v} v={v} x={[22, 56, 94, 137, 186][i]} y={92} />)}</g>],
  zimbabwe: ['0 0 210 100', <g><rect width="210" height="100" fill="#E9E7E0" /><g transform="translate(4 2) scale(.94)"><Relic f="celadon" /></g><g transform="translate(108 2) scale(.94)"><Relic f="beads" /></g></g>],
  caravan: ['0 0 200 150', <g><rect width="200" height="150" fill="#E8CFA0" /><path d="M0 120Q60 92 120 112T200 104V150H0Z" fill="#CFA766" /><Camel x={78} y={122} s={1.8} /><g transform="translate(148 96) rotate(8)"><path d="M-26 -18H26V18H-26Z" fill="#F8EED6" stroke="#6E5230" strokeWidth="2" /><path d="M-26 -18L0 4L26 -18M-18 8H4" stroke="#6E5230" strokeWidth="2" fill="none" /></g></g>],
  hanzi: ['0 0 100 100', <g><rect width="100" height="100" fill="#F7F1E0" /><g color="#1B1A18" transform="translate(12 12) scale(.76)"><Old c="木" /></g></g>],
  jogakbo: ['0 0 360 360', <Patches list={SAMPLE_CLOTH} />],
  maya: ['196 60 148 190', <g><rect x="196" y="60" width="148" height="190" fill="#CDB98E" /><Num n={2} y={96} /><path d="M196 150H344" stroke="#8C7344" strokeWidth="3" /><Num n={13} y={206} /></g>],
  same: ['0 0 120 108', <g><rect width="120" height="108" fill="#F1ECE2" /><Case c="ship" /></g>],
  ananse: ['0 0 200 150', <Scene k="fall" />],
  shadows: ['-70 -112 140 126', <g><rect x="-70" y="-112" width="140" height="126" fill="#F6C468" /><circle cy="-50" r="58" fill="#FBE0A0" /><Puppet p="kancil" /></g>],
  island: ['0 0 360 190', <IslandArt sun={3} wind={4} store={2} />],
};
export const artRatio = (id: string) => { const [, , w, h] = ART[id][0].split(' ').map(Number); return w / h; };
export function ExpArt({ id, sketch, label }: { id: string; sketch?: boolean; label?: string }) {
  const [vb, body] = ART[id];
  return <svg className={`art${sketch ? ' sketch' : ''}`} viewBox={vb} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>{body}</svg>;
}
