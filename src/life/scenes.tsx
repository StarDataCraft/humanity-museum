import type { ReactNode } from 'react';
/** Six memory scenes. Data only: SceneMaker plays them all, except the letter, which has its own page. */
export interface SceneDef { id: string; kind: 'room'|'place'|'letter'; w: number; h: number; spots: [number, number][]; items: string[]; prompts: number; ground: ReactNode; slots?: string[][]; path?: boolean; scale: number }
const paper = (w: number, h: number, c: string) => <rect width={w} height={h} fill={c} />;
export const scenes: SceneDef[] = [
  { id: 'room', kind: 'room', w: 360, h: 330, scale: 1.25, prompts: 3, items: [], spots: [[30, 178], [148, 172], [268, 178], [30, 70], [150, 50], [276, 74]],
    slots: [['radio', 'transistor', 'cassette', 'cd', 'speaker'], ['tv', 'tvcolour', 'tvflat', 'record'], ['phone', 'mobile', 'smart', 'sewing'], ['oil', 'lamp', 'led'], ['photo'], ['fan', 'computer', 'newspaper']],
    ground: <g>{paper(360, 330, '#DCCFB2')}<path d="M0 0H360V244H0Z" fill="#C7D0BE" />{[...Array(12).keys()].map(i => <path key={i} d={`M${15 + i * 30} 0V244`} stroke="#B4BFAB" strokeWidth="6" />)}<path d="M0 244H360V256H0Z" fill="#8C6A48" /><path d="M18 252H342V264H18ZM30 264V330M330 264V330" fill="#7A5230" stroke="#4A301A" strokeWidth="3" /><path d="M20 145H108V151H20ZM264 149H346V155H264Z" fill="#7A5230" /></g> },
  { id: 'table', kind: 'place', w: 360, h: 360, scale: 1.15, prompts: 3, spots: [[46, 40], [146, 26], [246, 40], [26, 144], [146, 146], [266, 144], [46, 248], [146, 262], [246, 248]],
    items: ['bowl', 'chopsticks', 'bread', 'teapot', 'pan', 'spice', 'fruit', 'jar', 'glass', 'thermos', 'cake', 'radio'],
    ground: <g>{paper(360, 360, '#B98A5E')}<circle cx="180" cy="180" r="172" fill="#EADFC8" /><circle cx="180" cy="180" r="160" fill="none" stroke="#A8482A" strokeWidth="4" strokeDasharray="14 9" /><circle cx="180" cy="180" r="54" fill="none" stroke="#33608C" strokeWidth="3" /></g> },
  { id: 'satchel', kind: 'place', w: 360, h: 340, scale: 1.15, prompts: 3, spots: [[50, 96], [146, 96], [242, 96], [50, 186], [146, 186], [242, 186], [98, 262], [196, 262]],
    items: ['book', 'pencils', 'slate', 'abacus', 'calculator', 'marbles', 'rope', 'ball', 'kite', 'sandwich', 'comic', 'fruit', 'smart'],
    ground: <g>{paper(360, 340, '#CFD9D6')}<path d="M116 62Q116 14 180 14T244 62" fill="none" stroke="#6B4322" strokeWidth="14" /><rect x="22" y="58" width="316" height="274" rx="26" fill="#A76E3C" stroke="#5A3418" strokeWidth="5" /><rect x="38" y="82" width="284" height="236" rx="16" fill="#C99561" stroke="#5A3418" strokeWidth="2.5" strokeDasharray="8 6" /></g> },
  { id: 'way', kind: 'place', w: 360, h: 420, scale: 1, prompts: 4, path: true, spots: [[24, 14], [150, 28], [276, 14], [276, 116], [150, 130], [24, 116], [24, 220], [150, 234], [276, 220], [276, 330], [150, 340], [24, 330]],
    items: ['house', 'flats', 'tree', 'school', 'shop', 'river', 'bridge', 'stop', 'field', 'dog', 'worship', 'ball'],
    ground: <g>{paper(360, 420, '#EDE5CF')}{[...Array(9).keys()].map(i => <path key={i} d={`M${i * 45} 0V420M0 ${i * 52}H360`} stroke="#D8CDB0" strokeWidth="1.4" />)}</g> },
  { id: 'shop', kind: 'place', w: 360, h: 360, scale: 1.05, prompts: 3, spots: [[34, 34], [148, 34], [262, 34], [34, 134], [148, 134], [262, 134], [90, 244], [206, 244]],
    items: ['sweets', 'soap', 'newspaper', 'bottle', 'tin', 'rice', 'battery', 'comic', 'icecream', 'bread', 'jar', 'fruit', 'pencils'],
    ground: <g>{paper(360, 360, '#8FA8A0')}<path d="M14 14H346V214H14Z" fill="#6E8A82" />{[100, 200].map(y => <path key={y} d={`M14 ${y}H346V${y + 9}H14Z`} fill="#D9C59A" stroke="#6B4A24" strokeWidth="2" />)}<path d="M0 310H360V360H0Z" fill="#8A5230" /><path d="M0 304H360V316H0Z" fill="#B4793F" /></g> },
  { id: 'letter', kind: 'letter', w: 360, h: 240, scale: 1, prompts: 4, spots: [], items: [], ground: <g>{paper(360, 240, '#5E7F8C')}<g transform="rotate(-3 180 120)"><path d="M40 44H320V204H40Z" fill="#F7F0DC" stroke="#2B2620" strokeWidth="2.5" /><path d="M40 44L180 142L320 44" fill="none" stroke="#2B2620" strokeWidth="2.5" /><path d="M268 58H306V104H268Z" fill="#C24A4F" stroke="#F7F0DC" strokeWidth="3" strokeDasharray="4 3" /></g></g> }];
export const DECADES = [1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];
