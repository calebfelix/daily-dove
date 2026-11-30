// SVG paths for the drawn highlight styles. Each takes the box of one line of text.
import type { HighlightStrength, HighlightStyle } from '@/store/types';

export const HIGHLIGHT_STYLES: { id: HighlightStyle; label: string }[] = [
  { id: 'wavy', label: 'Wavy' },
  { id: 'box', label: 'Box' },
  { id: 'scribble', label: 'Scribble' },
];

export const HIGHLIGHT_STRENGTHS: { id: HighlightStrength; label: string }[] = [
  { id: 'light', label: 'Soft' },
  { id: 'medium', label: 'Medium' },
  { id: 'bold', label: 'Bold' },
];

/** How see-through the color is. Lower on dark themes so light text stays readable. */
export const strengthOpacity = (strength: HighlightStrength, dark: boolean) =>
  ({ light: [0.32, 0.22], medium: [0.52, 0.36], bold: [0.78, 0.52] })[strength][dark ? 1 : 0];

export type LineBox = { x: number; y: number; width: number; height: number };

const n = (v: number) => Math.round(v * 10) / 10;

/** The same seed always gives the same wobble, so a highlight does not change as the page redraws. */
function random(seed: number) {
  let s = (seed % 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const seedFrom = (text: string) => [...text].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7);

/** A marker band whose top and bottom edges ripple. */
export function wavyPath({ x, y, width, height }: LineBox) {
  const left = x - 2;
  const right = x + width + 2;
  const top = y + height * 0.2;
  const bottom = y + height * 0.84;
  const wave = Math.max(1.5, height * 0.085);
  const count = Math.max(1, Math.round((right - left) / (height * 0.62)));
  const step = (right - left) / count;
  // Each segment is a curve whose control point alternates above and below the edge.
  const bend = (i: number) => (i % 2 ? wave * 1.6 : -wave * 1.6);
  let d = `M${n(left)} ${n(top)}`;
  for (let i = 0; i < count; i++) d += ` Q${n(left + step * (i + 0.5))} ${n(top + bend(i))} ${n(left + step * (i + 1))} ${n(top)}`;
  d += ` Q${n(right + height * 0.12)} ${n((top + bottom) / 2)} ${n(right)} ${n(bottom)}`;
  for (let i = count - 1; i >= 0; i--) d += ` Q${n(left + step * (i + 0.5))} ${n(bottom + bend(i))} ${n(left + step * i)} ${n(bottom)}`;
  return `${d} Q${n(left - height * 0.12)} ${n((top + bottom) / 2)} ${n(left)} ${n(top)} Z`;
}

/** One uneven pen stroke going up and down along the line, like coloring in by hand. */
export function scribblePath({ x, y, width, height }: LineBox, seed: number) {
  const next = random(seed);
  const jitter = (amount: number) => (next() - 0.5) * amount;
  const top = y + height * 0.28;
  const bottom = y + height * 0.76;
  const lean = height * 0.2;
  const spacing = height * 0.15;
  let d = `M${n(x)} ${n(bottom + jitter(height * 0.1))}`;
  let px = x;
  let up = true;
  while (px < x + width) {
    const to = Math.min(x + width, px + spacing * (0.7 + next() * 0.6));
    const endY = (up ? top : bottom) + jitter(height * 0.16);
    const endX = to + (up ? lean * 0.5 : -lean * 0.2);
    d += ` Q${n((px + endX) / 2 + jitter(spacing))} ${n((top + bottom) / 2 + jitter(height * 0.2))} ${n(endX)} ${n(endY)}`;
    px = to;
    up = !up;
  }
  return d;
}

export const scribbleWidth = (lineHeight: number) => Math.max(2, lineHeight * 0.16);
