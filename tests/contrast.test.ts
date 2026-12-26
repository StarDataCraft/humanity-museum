import { expect, it } from 'vitest';
import { experiences, galleries } from '../src/content/meta';
const lum = (h: string) => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
export const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
it('text in every visual identity is easy to read (7:1 for text, 4.5:1 on buttons)', () => {
  experiences.forEach(({ id, theme: t }) => { expect(ratio(t.ink, t.bg), id + ' text').toBeGreaterThanOrEqual(7); expect(ratio(t.ink, t.panel), id + ' panel').toBeGreaterThanOrEqual(7); expect(ratio(t.onAccent, t.accent), id + ' button').toBeGreaterThanOrEqual(4.5); });
  galleries.forEach(g => expect(ratio(g.ink, g.wall), 'gallery ' + g.id).toBeGreaterThanOrEqual(4.5));
});
