import { useEffect, useRef, type ReactNode, type KeyboardEvent, type CSSProperties } from 'react';
import { useWords } from '../game/ui';

/** A tappable part of a drawing that also works by keyboard and screen reader. */
export function Hit({ label, onTap, children, on, glow, off, transform }: {
  label: string; onTap: () => void; children: ReactNode; on?: boolean; glow?: boolean; off?: boolean; transform?: string;
}) {
  if (off) return <g transform={transform}>{children}</g>;
  const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(); } };
  return <g role="button" tabIndex={0} aria-label={label} aria-pressed={on} transform={transform}
    className={`hit${on ? ' on' : ''}${glow ? ' glow' : ''}`} onClick={onTap} onKeyDown={key}>{children}</g>;
}
export const Stage = ({ w = 360, h = 360, y = 0, label, children, style }: { w?: number; h?: number; y?: number; label: string; children: ReactNode; style?: CSSProperties }) =>
  <svg className="stage" viewBox={`0 ${y} ${w} ${h - y}`} role="group" aria-label={label} style={style}>{children}</svg>;

export function Pic({ children, size = 64, vb = '0 0 60 60' }: { children: ReactNode; size?: number; vb?: string }) {
  return <svg className="pic" viewBox={vb} width={size} height={size} aria-hidden="true">{children}</svg>;
}
export function Choice({ on, glow, onTap, children, label, off, wide }: { on?: boolean; glow?: boolean; onTap: () => void; children: ReactNode; label?: string; off?: boolean; wide?: boolean }) {
  return <button type="button" className={`choice${on ? ' on' : ''}${glow ? ' glow' : ''}${wide ? ' wide' : ''}`} aria-pressed={on} aria-label={label} disabled={off} onClick={onTap}>{children}</button>;
}
export function Go({ onTap, children, off, glow }: { onTap: () => void; children: ReactNode; off?: boolean; glow?: boolean }) {
  return <button type="button" className={`go${glow ? ' glow' : ''}`} disabled={off} onClick={onTap}>{children}</button>;
}
/** A slider that never needs dragging: the two large buttons do the same work. */
export function Dial({ label, value, min, max, step = 1, onChange, show, ends }: {
  label: string; value: number; min: number; max: number; step?: number; onChange: (n: number) => void; show?: string; ends?: [string, string];
}) {
  const w = useWords(), set = (n: number) => onChange(Math.min(max, Math.max(min, Math.round(n / step) * step)));
  return <div className="dial">
    <div className="dial-top"><span>{label}</span>{show && <strong>{show}</strong>}</div>
    <div className="dial-row" dir="ltr">
      <button type="button" aria-label={`${ends?.[0] ?? w.less} (${label})`} onClick={() => set(value - step)}>−</button>
      <input type="range" aria-label={label} aria-valuetext={show} min={min} max={max} step={step} value={value} onChange={e => set(+e.target.value)} />
      <button type="button" aria-label={`${ends?.[1] ?? w.more} (${label})`} onClick={() => set(value + step)}>+</button>
    </div>
    {ends && <div className="dial-ends" dir="ltr"><span>{ends[0]}</span><span>{ends[1]}</span></div>}
  </div>;
}
/** Runs once when the hint reaches a stage. */
export function useHintStage(hint: number, stage: number, fn: () => void) {
  const seen = useRef(0);
  useEffect(() => { if (hint < seen.current) seen.current = 0; if (hint >= stage && seen.current < stage) { seen.current = stage; fn(); } }); // eslint-disable-line
}
/** Reports the current part and round to the shell. */
export function usePhase(phase: (p: number, r?: number) => void, part: number, round = 0) {
  useEffect(() => { phase(part, round); }, [part, round]); // eslint-disable-line
}
export const calm = () => typeof matchMedia !== 'undefined' && (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.calm === '1');
export const polar = (cx: number, cy: number, r: number, deg: number): [number, number] => {
  const a = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
export const pts = (l: [number, number][]) => l.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
/** Turn a drawing on screen into a standalone picture that can be kept. */
export function snapshot(svg: SVGSVGElement | null): string {
  if (!svg) return '';
  const c = svg.cloneNode(true) as SVGSVGElement;
  c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  c.querySelectorAll('[data-ui]').forEach(n => n.remove());
  c.querySelectorAll('[role],[tabindex],[class],[aria-label],[aria-pressed]').forEach(n => ['role', 'tabindex', 'class', 'aria-label', 'aria-pressed'].forEach(a => n.removeAttribute(a)));
  ['class', 'role', 'aria-label', 'style'].forEach(a => c.removeAttribute(a));
  return new XMLSerializer().serializeToString(c);
}
