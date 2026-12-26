/** AssetLicenseRegistry. Every asset that ships is listed here. */
export interface Asset { asset: string; kind: 'image'|'sound'|'font'|'data'|'code'; source: string; licence: string }
export const assets: Asset[] = [
  { asset: 'All drawings, artworks, icons and scenes', kind: 'image', source: 'Drawn in code for this project', licence: 'Project original' },
  { asset: 'All tones, bells, drums and strings', kind: 'sound', source: 'Synthesised in the browser', licence: 'Project original' },
  { asset: 'IM Fell DW Pica', kind: 'font', source: 'Igino Marini, The Fell Types', licence: 'SIL Open Font License 1.1' },
  { asset: 'Atkinson Hyperlegible Next', kind: 'font', source: 'Braille Institute and project authors', licence: 'SIL Open Font License 1.1' },
  { asset: 'Noto Serif SC (a subset of 23 characters)', kind: 'font', source: 'Google and Adobe', licence: 'SIL Open Font License 1.1' },
  { asset: 'Land outlines, 1:110m', kind: 'data', source: 'Natural Earth, through world-atlas', licence: 'Public domain; packaging ISC' },
  { asset: 'React, d3-geo, topojson-client', kind: 'code', source: 'Their respective authors', licence: 'MIT / ISC' }];
