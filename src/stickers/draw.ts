// Shared drawing helpers. Every sticker is SVG in a 100 x 100 box.

export const INK = '#4a4668';

export const wrap = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${body}</svg>`;
export const line = (w = 3, c = INK) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const path = (d: string, fill: string, w = 3, c = INK) => `<path d="${d}" fill="${fill}" ${line(w, c)}/>`;
export const stroke = (d: string, c = INK, w = 3) => `<path d="${d}" fill="none" ${line(w, c)}/>`;
export const circle = (cx: number, cy: number, r: number, fill: string, w = 3) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${w ? line(w) : ''}/>`;
export const ellipse = (cx: number, cy: number, rx: number, ry: number, fill: string, w = 3, rotate = 0) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${w ? line(w) : ''}${rotate ? ` transform="rotate(${rotate} ${cx} ${cy})"` : ''}/>`;

/** A small kawaii face centered on (x, y). */
export const face = (x: number, y: number, gap = 11) =>
  circle(x - gap, y, 3.2, INK, 0) +
  circle(x + gap, y, 3.2, INK, 0) +
  stroke(`M${x - 5} ${y + 4} Q${x} ${y + 10} ${x + 5} ${y + 4}`, INK, 2.5) +
  ellipse(x - gap - 6, y + 6, 4.5, 2.8, '#ff9fb5', 0) +
  ellipse(x + gap + 6, y + 6, 4.5, 2.8, '#ff9fb5', 0);

export const HEART = 'M50 88 C20 68 8 52 8 34 C8 20 19 11 31 11 C40 11 47 16 50 24 C53 16 60 11 69 11 C81 11 92 20 92 34 C92 52 80 68 50 88 Z';
export const STAR = 'M50 7 L62 35 L93 38 L69 58 L77 89 L50 72 L23 89 L31 58 L7 38 L38 35 Z';
export const SPARKLE = 'M50 5 C56 36 64 44 95 50 C64 56 56 64 50 95 C44 64 36 56 5 50 C36 44 44 36 50 5 Z';
