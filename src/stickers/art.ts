// Original Daily Dove sticker artwork, drawn as SVG in a 100 x 100 box.

const INK = '#4a4668';

const wrap = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${body}</svg>`;
const line = (w = 3, c = INK) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const path = (d: string, fill: string, w = 3, c = INK) => `<path d="${d}" fill="${fill}" ${line(w, c)}/>`;
const stroke = (d: string, c = INK, w = 3) => `<path d="${d}" fill="none" ${line(w, c)}/>`;
const circle = (cx: number, cy: number, r: number, fill: string, w = 3) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${w ? line(w) : ''}/>`;
const ellipse = (cx: number, cy: number, rx: number, ry: number, fill: string, w = 3, rotate = 0) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${w ? line(w) : ''}${rotate ? ` transform="rotate(${rotate} ${cx} ${cy})"` : ''}/>`;

/** A small kawaii face centered on (x, y). */
const face = (x: number, y: number, gap = 11) =>
  circle(x - gap, y, 3.2, INK, 0) +
  circle(x + gap, y, 3.2, INK, 0) +
  stroke(`M${x - 5} ${y + 4} Q${x} ${y + 10} ${x + 5} ${y + 4}`, INK, 2.5) +
  ellipse(x - gap - 6, y + 6, 4.5, 2.8, '#ff9fb5', 0) +
  ellipse(x + gap + 6, y + 6, 4.5, 2.8, '#ff9fb5', 0);

const HEART = 'M50 88 C20 68 8 52 8 34 C8 20 19 11 31 11 C40 11 47 16 50 24 C53 16 60 11 69 11 C81 11 92 20 92 34 C92 52 80 68 50 88 Z';
const STAR = 'M50 7 L62 35 L93 38 L69 58 L77 89 L50 72 L23 89 L31 58 L7 38 L38 35 Z';
const SPARKLE = 'M50 5 C56 36 64 44 95 50 C64 56 56 64 50 95 C44 64 36 56 5 50 C36 44 44 36 50 5 Z';

const heart = (fill: string, withFace = false) =>
  wrap(path(HEART, fill) + (withFace ? face(50, 40) : stroke('M20 32 C21 25 25 21 32 21', '#ffffff', 5)));

const flower = (petal: string, center: string) =>
  wrap(
    [0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a} 50 50)">${ellipse(50, 26, 17, 21, petal)}</g>`).join('') +
      circle(50, 50, 17, center) +
      face(50, 48, 6),
  );

const daisy = wrap(
  [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<g transform="rotate(${a} 50 50)">${ellipse(50, 24, 9, 20, '#ffffff', 2.5)}</g>`).join('') +
    circle(50, 50, 14, '#ffd24d'),
);

const tulip = (fill: string) =>
  wrap(
    stroke('M50 55 L50 93', '#5c9468', 5) +
      path('M50 82 C32 82 24 70 22 58 C38 58 49 68 50 82 Z', '#9ccf9f') +
      path('M50 86 C66 86 76 76 78 62 C62 62 51 72 50 86 Z', '#9ccf9f') +
      path('M26 16 C34 20 40 26 42 30 C44 22 47 14 50 10 C53 14 56 22 58 30 C60 26 66 20 74 16 C80 38 74 60 50 60 C26 60 20 38 26 16 Z', fill),
  );

const cloudShape = 'M26 78 C12 78 7 68 7 61 C7 52 14 45 24 45 C24 31 35 22 48 22 C59 22 68 29 70 39 C83 37 93 46 93 58 C93 70 84 78 74 78 Z';

const rainbow = wrap(
  ['#ff8fa3', '#ffbe76', '#ffe27a', '#9bdba5', '#8fc7ff', '#bba6ff']
    .map((c, i) => stroke(`M${10 + i * 6} 72 A${40 - i * 6} ${40 - i * 6} 0 0 1 ${90 - i * 6} 72`, c, 6.4))
    .join('') +
    [18, 82].map((x) => [[-8, 78, 8], [2, 73, 10], [10, 79, 7]].map(([dx, y, r]) => circle(x + dx, y, r, '#ffffff', 0)).join('')).join(''),
);

const sun = wrap(
  [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<g transform="rotate(${a} 50 50)">${stroke('M50 6 L50 18', '#f5b52e', 7)}</g>`).join('') +
    circle(50, 50, 27, '#ffdd57') +
    face(50, 46),
);

const butterfly = (a: string, b: string) =>
  wrap(
    path('M49 48 C40 18 8 8 8 32 C8 50 28 56 49 52 Z', a) +
      path('M51 48 C60 18 92 8 92 32 C92 50 72 56 51 52 Z', a) +
      path('M49 54 C30 54 14 62 18 78 C23 94 44 82 49 62 Z', b) +
      path('M51 54 C70 54 86 62 82 78 C77 94 56 82 51 62 Z', b) +
      circle(27, 31, 6, '#ffffff', 0) + circle(73, 31, 6, '#ffffff', 0) +
      ellipse(50, 56, 5, 24, '#6d618f') +
      stroke('M48 34 Q42 20 34 17 M52 34 Q58 20 66 17'),
  );

const animal = (ears: string, fur: string, extra = '') =>
  wrap(ears + ellipse(50, 60, 36, 31, fur) + face(50, 58, 13) + extra);

const dove = wrap(
  path('M34 62 C20 63 12 56 5 47 C15 47 18 45 19 43 C13 40 9 35 8 29 C24 31 36 40 43 52 Z', '#dfe6ff') +
    path('M26 58 C32 50 44 52 52 46 C54 32 62 26 71 26 C81 26 87 33 87 42 C87 47 86 51 83 53 C85 68 72 81 54 81 C39 81 28 71 26 58 Z', '#ffffff') +
    path('M35 59 C27 45 28 28 40 17 C42 22 45 24 49 25 C48 29 50 32 54 33 C53 36 54 39 58 40 C66 49 63 62 54 66 C46 71 39 68 35 59 Z', '#dfe6ff') +
    path('M86 39 C90 40 94 42 96 44 C92 46 89 47 86 46 Z', '#ffb25c') +
    circle(75, 39, 3, INK, 0) + ellipse(76, 49, 5, 3, '#ff9fb5', 0),
);

export const ART: Record<string, string> = {
  // Faith
  dove,
  cross: wrap(path('M40 8 L60 8 L60 30 L82 30 L82 50 L60 50 L60 92 L40 92 L40 50 L18 50 L18 30 L40 30 Z', '#e8c07d')),
  crossBloom: wrap(
    path('M42 10 L58 10 L58 32 L80 32 L80 48 L58 48 L58 90 L42 90 L42 48 L20 48 L20 32 L42 32 Z', '#c9b6ff') +
      [[38, 56, '#ffb3c7'], [60, 38, '#ffd36b'], [48, 66, '#ffffff']].map(([x, y, c]) => circle(x as number, y as number, 8, c as string, 2.5) + circle(x as number, y as number, 2.5, '#f5a623', 0)).join(''),
  ),
  bible: wrap(
    path('M18 16 C18 11 22 9 26 9 L78 9 C81 9 83 11 83 14 L83 88 C83 90 81 91 79 91 L26 91 C21 91 18 87 18 83 Z', '#b98ad9') +
      path('M22 78 L83 78 L83 91 L26 91 C20 91 19 80 22 78 Z', '#fff6df') +
      stroke('M51 24 L51 62 M37 36 L65 36', '#ffe08a', 7) +
      path('M66 78 L66 97 L71 92 L76 97 L76 78 Z', '#ff8fa3', 2.5),
  ),
  candle: wrap(
    ellipse(50, 88, 28, 7, '#f2c078') +
      path('M37 42 L63 42 L63 86 L37 86 Z', '#fff3e0') +
      path('M50 8 C62 22 62 36 50 38 C38 36 38 22 50 8 Z', '#ffb347') +
      ellipse(50, 29, 4, 6, '#ffe773', 0) +
      face(50, 60, 7),
  ),
  lamp: wrap(
    path('M18 60 C18 48 34 44 52 46 C66 47 70 52 78 50 L94 40 C92 56 80 74 54 76 C32 78 18 72 18 60 Z', '#e8b45f') +
      stroke('M20 60 C6 58 6 44 18 46', INK, 4) +
      path('M40 78 L62 76 L68 88 L34 88 Z', '#d99c45') +
      path('M92 38 C82 28 84 18 94 8 C99 20 100 32 92 38 Z', '#ff9f43'),
  ),
  praying: wrap(
    path('M48 10 C42 10 40 16 40 24 L34 56 C28 66 26 74 28 80 L40 92 L48 76 Z', '#ffd9bd') +
      path('M52 10 C58 10 60 16 60 24 L66 56 C72 66 74 74 72 80 L60 92 L52 76 Z', '#ffd9bd') +
      path('M28 78 L44 92 L36 98 L20 86 Z', '#9db4ff') +
      path('M72 78 L56 92 L64 98 L80 86 Z', '#9db4ff'),
  ),
  fish: wrap(stroke('M8 68 C28 30 62 28 90 60 M8 32 C28 70 62 72 90 40', '#6c7fd8', 6)),
  crown: wrap(
    path('M14 74 L10 26 L32 46 L50 16 L68 46 L90 26 L86 74 Z', '#ffd45c') +
      path('M14 74 L86 74 L86 86 L14 86 Z', '#f5b52e') +
      [[10, 26], [50, 16], [90, 26]].map(([x, y]) => circle(x, y, 6, '#ff8fa3')).join(''),
  ),

  // Flowers and nature
  flowerPink: flower('#ffb3c7', '#ffe08a'),
  flowerLilac: flower('#c9b6ff', '#fff0a8'),
  flowerBlue: flower('#a8d5ff', '#ffe08a'),
  daisy,
  tulipPink: tulip('#ff9ebb'),
  tulipGold: tulip('#ffcf5c'),
  sprig: wrap(
    stroke('M20 92 C40 70 54 46 80 12', '#5c9468', 4) +
      [[30, 80, -75], [36, 72, 10], [45, 60, -80], [52, 50, 5], [62, 38, -85], [68, 30, 0], [78, 15, -45]]
        .map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${path('M0 0 C6 -11 18 -11 24 0 C18 11 6 11 0 0 Z', '#9ccf9f', 2.5, '#5c9468')}</g>`)
        .join(''),
  ),
  leaf: wrap(path('M14 86 C10 40 40 10 88 12 C90 58 60 90 14 86 Z', '#9ccf9f') + stroke('M14 86 L66 34 M32 68 L32 48 M46 54 L66 54', '#5c9468', 3)),
  mushroom: wrap(
    path('M34 52 L32 80 C32 94 68 94 68 80 L66 52 Z', '#fff3e0') +
      path('M8 54 C8 28 26 12 50 12 C74 12 92 28 92 54 C92 62 8 62 8 54 Z', '#ff7b8a') +
      [[28, 36, 6], [52, 24, 7], [72, 40, 5]].map(([x, y, r]) => circle(x, y, r, '#ffffff', 0)).join('') +
      face(50, 70, 7),
  ),
  butterflyPink: butterfly('#ffb3c7', '#ffd6a5'),
  butterflyBlue: butterfly('#a8d5ff', '#c9b6ff'),
  sun,
  cloud: wrap(path(cloudShape, '#ffffff') + face(50, 54)),
  rainCloud: wrap(path(cloudShape, '#d6e4ff') + face(50, 52) + stroke('M30 84 L26 94 M52 84 L48 94 M74 84 L70 94', '#6fb1ff', 5)),
  rainbow,
  moon: wrap(
    path('M62 8 C36 12 18 30 18 54 C18 76 36 92 58 92 C72 92 84 84 90 72 C64 78 44 62 44 42 C44 28 50 16 62 8 Z', '#ffe27a') +
      stroke('M27 54 Q31 59 36 54', INK, 2.5) + ellipse(30, 66, 5, 3, '#ff9fb5', 0),
  ),
  star: wrap(path(STAR, '#ffe066') + face(50, 52, 9)),
  starPink: wrap(path(STAR, '#ffb3c7')),
  sparkle: wrap(path(SPARKLE, '#ffd86b', 2.5)),
  sparkles: wrap(
    [[2, 18, 0.62, '#ffd86b'], [52, 4, 0.42, '#c9b6ff'], [48, 50, 0.48, '#ffb3c7']]
      .map(([x, y, s, c]) => `<g transform="translate(${x} ${y}) scale(${s})">${path(SPARKLE, c as string, 4)}</g>`)
      .join(''),
  ),

  // Cute
  heartPink: heart('#ff9ebb', true),
  heartRed: heart('#ff6b81'),
  heartLilac: heart('#c9b6ff'),
  heartBlue: heart('#a8d5ff'),
  bow: wrap(
    path('M44 52 L26 90 L38 86 L44 96 L54 56 Z', '#ff8fab') +
      path('M56 52 L74 90 L62 86 L56 96 L46 56 Z', '#ff8fab') +
      path('M46 44 C30 18 6 18 8 42 C9 62 30 66 46 52 Z', '#ffa9c0') +
      path('M54 44 C70 18 94 18 92 42 C91 62 70 66 54 52 Z', '#ffa9c0') +
      ellipse(50, 48, 11, 12, '#ff8fab'),
  ),
  cat: animal(path('M18 52 L18 14 L46 32 Z', '#ffd2a6') + path('M82 52 L82 14 L54 32 Z', '#ffd2a6'), '#ffd2a6', stroke('M6 62 L22 64 M7 74 L23 71 M94 62 L78 64 M93 74 L77 71', INK, 2)),
  bunny: animal(ellipse(35, 24, 10, 23, '#ffffff', 3, -8) + ellipse(65, 24, 10, 23, '#ffffff', 3, 8) + ellipse(35, 24, 4, 15, '#ffc2d1', 0, -8) + ellipse(65, 24, 4, 15, '#ffc2d1', 0, 8), '#ffffff'),
  bear: animal(circle(23, 34, 14, '#d9a77c') + circle(77, 34, 14, '#d9a77c') + circle(23, 34, 6, '#ffc2d1', 0) + circle(77, 34, 6, '#ffc2d1', 0), '#d9a77c'),
  lamb: wrap(
    [[30, 34], [50, 26], [70, 34], [80, 52], [74, 72], [54, 80], [32, 76], [20, 60], [22, 44]].map(([x, y]) => circle(x, y, 16, '#ffffff')).join('') +
      circle(50, 52, 31, '#ffffff', 0) +
      ellipse(22, 52, 13, 7, '#f6d3c0', 3, -25) + ellipse(78, 52, 13, 7, '#f6d3c0', 3, 25) +
      ellipse(50, 57, 23, 21, '#ffe6d8') +
      face(50, 54, 9),
  ),
  strawberry: wrap(
    path('M50 92 C28 82 12 60 14 42 C16 26 34 22 50 30 C66 22 84 26 86 42 C88 60 72 82 50 92 Z', '#ff6f86') +
      path('M50 30 L30 18 L44 20 L50 7 L56 20 L70 18 Z', '#8fcf95') +
      [[28, 44], [72, 44], [38, 76], [62, 76], [50, 40]].map(([x, y]) => ellipse(x, y, 2, 3, '#ffe9a8', 0)).join('') +
      face(50, 55),
  ),
  cherry: wrap(
    stroke('M30 62 C36 36 52 20 70 12 M70 64 C70 42 70 26 70 12', '#5c9468', 4) +
      path('M70 12 C58 6 46 10 42 20 C54 26 66 22 70 12 Z', '#9ccf9f', 2.5) +
      circle(30, 74, 18, '#ff5d73') + circle(70, 76, 18, '#ff5d73') +
      circle(23, 67, 4, '#ffffff', 0) + circle(63, 69, 4, '#ffffff', 0),
  ),
  coffee: wrap(
    stroke('M36 26 C30 18 42 14 36 6 M54 26 C48 18 60 14 54 6', '#b9a99a', 4) +
      stroke('M72 48 C94 46 94 72 70 72', INK, 6) +
      path('M18 36 L74 36 L70 78 C68 94 24 94 22 78 Z', '#ffc9d6') +
      ellipse(46, 36, 28, 6, '#9c6b4e') +
      face(46, 62),
  ),
  cupcake: wrap(
    path('M24 56 L76 56 L68 92 L32 92 Z', '#ffd6a5') +
      stroke('M38 60 L41 90 M50 60 L50 90 M62 60 L59 90', '#e8a661', 2.5) +
      path('M18 58 C8 46 22 34 32 38 C30 24 44 18 50 22 C58 12 74 22 70 36 C82 32 92 48 82 58 Z', '#ffb3c7') +
      circle(52, 15, 8, '#ff5d73') +
      face(50, 43, 9),
  ),
  envelope: wrap(
    path('M10 26 L90 26 L90 78 L10 78 Z', '#fff6df') +
      stroke('M10 28 L50 56 L90 28') +
      `<g transform="translate(34 38) scale(0.32)">${path(HEART, '#ff7b95', 8)}</g>`,
  ),
};
