// Original Daily Dove artwork: aesthetic scrapbook pieces, flowers and sky.
import { HEART, INK, SPARKLE, STAR, circle, ellipse, face, path, stroke, wrap } from './draw';

const group = (transform: string, body: string) => `<g transform="${transform}">${body}</g>`;
const rect = (x: number, y: number, w: number, h: number, fill: string, rx = 0, sw = 2.5) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${sw ? ` stroke="${INK}" stroke-width="${sw}"` : ''}/>`;
const around = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => group(`rotate(${(360 / count) * i} 50 50)`, draw(i))).join('');
const glint = (x: number, y: number, s: number, c: string) => group(`translate(${x} ${y}) scale(${s})`, path(SPARKLE, c, 0));
const mini = (d: string, x: number, y: number, s: number, c: string) => group(`translate(${x} ${y}) scale(${s})`, path(d, c, 0));

// ---------- scrapbook ----------

const arch = (colors: string[]) =>
  wrap(
    colors
      .map((c, i) => {
        const r = 40 - i * 10;
        return `<path d="M${50 - r} 90 L${50 - r} 52 A${r} ${r} 0 0 1 ${50 + r} 52 L${50 + r} 90 Z" fill="${c}"/>`;
      })
      .join(''),
  );

const stickyNote = (paper: string) =>
  wrap(
    path('M14 14 L86 16 L84 70 L66 88 L16 86 Z', paper, 2.5) +
      path('M84 70 C74 70 68 72 66 88 Z', '#ffffff', 2.5) +
      stroke('M26 38 L72 39 M26 52 L72 53 M26 66 L54 67', '#00000033', 3) +
      rect(36, 6, 28, 13, '#ffffffaa', 1, 0),
  );

const polaroid = (sky: string, hill: string) =>
  wrap(
    group('rotate(-5 50 50)', rect(16, 8, 68, 84, '#ffffff', 3) + rect(23, 15, 54, 52, sky, 0, 0) + circle(63, 28, 7, '#fff1a8', 0) +
      `<path d="M23 67 L23 54 C34 40 44 46 52 56 C60 48 70 46 77 54 L77 67 Z" fill="${hill}"/>` + mini(HEART, 44, 73, 0.13, '#ff8fab')),
  );

const waxSeal = (c: string) =>
  wrap(path('M50 8 C64 6 66 16 76 18 C90 22 86 34 92 44 C98 58 84 62 84 74 C80 88 66 82 56 92 C44 98 38 86 26 84 C12 80 18 68 10 58 C4 44 16 38 16 26 C22 12 36 18 50 8 Z', c) + circle(50, 50, 27, c, 2) + mini(HEART, 33, 34, 0.34, '#ffffffcc'));

const clip = (c: string) => wrap(stroke('M34 28 L34 74 C34 96 70 96 70 74 L70 22 C70 4 42 4 42 22 L42 70 C42 80 60 80 60 70 L60 30', c, 6));
const pin = (c: string) => wrap(stroke('M50 58 L50 94', '#9a96ac', 4) + ellipse(50, 56, 22, 8, c) + path('M38 54 L41 30 L59 30 L62 54 Z', c) + ellipse(50, 28, 19, 9, c) + ellipse(43, 25, 6, 2.5, '#ffffffaa', 0));
const ribbonBanner = (c: string) => wrap(path('M4 42 L26 42 L26 70 L4 70 L13 56 Z', c) + path('M96 42 L74 42 L74 70 L96 70 L87 56 Z', c) + path('M18 32 C40 24 60 40 82 32 L82 60 C60 68 40 52 18 60 Z', c) + [36, 50, 64].map((x) => mini(HEART, x - 5, 41, 0.1, '#ffffff')).join(''));
const pearlBow = (c: string) => wrap(path('M46 46 C28 16 4 24 10 46 C14 64 34 62 46 52 Z', c) + path('M54 46 C72 16 96 24 90 46 C86 64 66 62 54 52 Z', c) + stroke('M46 54 C38 66 36 78 28 92 M54 54 C62 66 64 78 72 92', c, 7) + circle(50, 49, 10, '#fffaf4') + circle(46, 45, 2.5, '#ffffff', 0));
const checkerHeart = (c: string) => {
  const cells = Array.from({ length: 64 }, (_, i) => ({ x: i % 8, y: Math.floor(i / 8) })).filter(({ x, y }) => (x + y) % 2 === 0);
  const id = `ch${c.slice(1)}`;
  return wrap(`<defs><clipPath id="${id}"><path d="${HEART}"/></clipPath></defs>` + path(HEART, '#fffaf6', 0) + `<g clip-path="url(#${id})">${cells.map(({ x, y }) => rect(8 + x * 11, 10 + y * 10, 11, 10, c, 0, 0)).join('')}</g>` + path(HEART, 'none'));
};

const scrapbook: Record<string, string> = {
  archTerracotta: arch(['#c97b63', '#e3a587', '#f2cdb0', '#fbead9']),
  archBlush: arch(['#e88aa5', '#f6aec2', '#fbd0db', '#fff0f3']),
  archSage: arch(['#7f9c7a', '#a6bf9c', '#cadbbf', '#eef3e6']),
  archLilac: arch(['#9d8ad0', '#bcadE6', '#d9cff3', '#f2eefc']),
  noteYellow: stickyNote('#fff1a8'),
  notePink: stickyNote('#ffd3de'),
  noteBlue: stickyNote('#cfe6ff'),
  noteMint: stickyNote('#d2f2de'),
  polaroidDay: polaroid('#bfe0ff', '#a7d4a0'),
  polaroidSunset: polaroid('#ffc7a8', '#b48ac2'),
  polaroidNight: polaroid('#4d5490', '#2f3560'),
  waxSealRose: waxSeal('#c75d74'),
  waxSealSage: waxSeal('#8aa886'),
  waxSealGold: waxSeal('#d8ac55'),
  waxSealPlum: waxSeal('#8e6a9e'),
  clipGold: clip('#d9b25f'),
  clipPink: clip('#ff8fab'),
  clipBlue: clip('#7fb2ee'),
  pinRed: pin('#ff6b81'),
  pinLilac: pin('#b9a0f0'),
  pinMint: pin('#86d2ac'),
  bannerRose: ribbonBanner('#f2a0b4'),
  bannerSage: ribbonBanner('#a9c4a0'),
  bannerSand: ribbonBanner('#e6c79c'),
  pearlBowBlush: pearlBow('#f7bccb'),
  pearlBowCream: pearlBow('#f3dfc1'),
  pearlBowBlue: pearlBow('#bcd3f2'),
  pearlBowRed: pearlBow('#cf5b68'),
  checkerHeartPink: checkerHeart('#ff9ebb'),
  checkerHeartLilac: checkerHeart('#b8a2f2'),
  checkerHeartBrown: checkerHeart('#b98a6b'),
  ticket: wrap(group('rotate(-12 50 50)', path('M8 30 L92 30 L92 43 C83 43 83 57 92 57 L92 70 L8 70 L8 57 C17 57 17 43 8 43 Z', '#f6e3bd') + stroke('M68 33 L68 67', '#b08d57', 2) + mini(HEART, 28, 38, 0.24, '#d9708a') + glint(72, 42, 0.15, '#b08d57'))),
  stamp: wrap(rect(16, 12, 68, 76, '#fffaf0', 0, 0) + [...Array.from({ length: 8 }, (_, i) => [20 + i * 8.6, 12]), ...Array.from({ length: 8 }, (_, i) => [20 + i * 8.6, 88]), ...Array.from({ length: 8 }, (_, i) => [16, 18 + i * 9.2]), ...Array.from({ length: 8 }, (_, i) => [84, 18 + i * 9.2])].map(([x, y]) => circle(x, y, 3, '#d8cbb4', 0)).join('') + rect(25, 22, 50, 56, '#cfe3ee', 0, 2) + mini(HEART, 34, 33, 0.32, '#f08aa4') + glint(58, 62, 0.13, '#ffffff') + glint(27, 26, 0.1, '#ffffff')),
  openBook: wrap(path('M50 28 C36 18 20 18 8 24 L8 80 C20 74 36 74 50 84 C64 74 80 74 92 80 L92 24 C80 18 64 18 50 28 Z', '#fffaf0') + stroke('M50 28 L50 84') + stroke('M16 36 C26 33 34 34 42 39 M16 48 C26 45 34 46 42 51 M16 60 C26 57 34 58 42 63 M58 39 C66 34 74 33 84 36 M58 51 C66 46 74 45 84 48 M58 63 C66 58 74 57 84 60', '#c5b9d6', 2.5) + path('M66 20 L66 46 L71 41 L76 46 L76 21 Z', '#ff8fa3', 2)),
  bookStack: wrap(rect(14, 66, 70, 16, '#d98c9f', 3) + rect(22, 50, 62, 16, '#9db9a0', 3) + rect(16, 34, 64, 16, '#e5c07b', 3) + stroke('M24 74 L60 74 M32 58 L66 58 M26 42 L58 42', '#ffffffaa', 3) + path('M38 20 L62 20 L58 34 L42 34 Z', '#ffffff') + stroke('M50 20 C46 8 40 8 36 10 M50 20 C54 6 62 6 66 8', '#5c9468', 3)),
  camera: wrap(rect(10, 30, 80, 56, '#f2d4c4', 9) + rect(30, 20, 28, 12, '#f2d4c4', 4) + rect(10, 44, 80, 8, '#d9a594', 0, 0) + circle(50, 60, 20, '#ffffff') + circle(50, 60, 12, '#6f7bb5') + circle(45, 55, 4, '#ffffff', 0) + circle(77, 39, 4, '#fff1a8', 2)),
  cassette: wrap(rect(8, 24, 84, 54, '#c9b6ff', 7) + rect(18, 32, 64, 28, '#fff6e8', 4) + rect(18, 38, 64, 6, '#ff9ebb', 0, 0) + circle(35, 52, 8, '#ffffff') + circle(65, 52, 8, '#ffffff') + circle(35, 52, 2.5, INK, 0) + circle(65, 52, 2.5, INK, 0) + path('M28 78 L34 66 L66 66 L72 78 Z', '#b09de8')),
  vinyl: wrap(circle(50, 50, 42, '#3d3852') + circle(50, 50, 32, 'none', 0) + `<circle cx="50" cy="50" r="31" fill="none" stroke="#6a6485" stroke-width="1.5"/><circle cx="50" cy="50" r="24" fill="none" stroke="#6a6485" stroke-width="1.5"/>` + circle(50, 50, 15, '#ffb3c7') + mini(HEART, 44, 43, 0.12, '#ffffff') + circle(50, 54, 2.5, '#3d3852', 0) + stroke('M20 34 C24 24 32 18 40 15', '#ffffff55', 4)),
  headphones: wrap(path('M16 62 C10 10 90 10 84 62', 'none', 8) + rect(8, 52, 22, 36, '#ffb3c7', 10) + rect(70, 52, 22, 36, '#ffb3c7', 10) + mini(HEART, 13, 63, 0.12, '#ffffff') + mini(HEART, 75, 63, 0.12, '#ffffff')),
  glasses: wrap(circle(28, 56, 19, '#bfe3ff88', 4) + circle(72, 56, 19, '#bfe3ff88', 4) + stroke('M46 52 Q50 46 54 52 M10 52 L4 38 M90 52 L96 38', INK, 4) + stroke('M18 50 L26 42 M62 50 L70 42', '#ffffff', 4)),
  mirror: wrap(rect(44, 66, 12, 28, '#e6b8c4', 6) + ellipse(50, 40, 31, 35, '#f4c7d2') + ellipse(50, 40, 22, 26, '#d8f0ff', 2.5) + stroke('M36 34 L48 20 M38 46 L56 26', '#ffffff', 4) + glint(70, 8, 0.2, '#ffd86b')),
  discoBall: wrap(stroke('M50 4 L50 18', INK, 2) + circle(50, 54, 36, '#cfd8ee') + stroke('M16 42 C40 52 60 52 84 42 M14 60 C40 72 60 72 86 60 M50 18 C28 36 28 72 50 90 M50 18 C72 36 72 72 50 90 M50 18 L50 90', '#8f9bc0', 2) + [[30, 36, '#ffd3e0'], [60, 64, '#d5c8ff'], [42, 70, '#c4f0e0']].map(([x, y, c]) => rect(x as number, y as number, 9, 9, c as string, 1, 0)).join('') + glint(70, 10, 0.24, '#ffd86b') + glint(6, 66, 0.18, '#ffb3c7')),
  perfume: wrap(rect(40, 10, 20, 14, '#d9b25f', 3) + rect(44, 22, 12, 12, '#e8cd8d', 0) + path('M24 46 C24 36 34 32 50 32 C66 32 76 36 76 46 L80 82 C80 90 72 94 50 94 C28 94 20 90 20 82 Z', '#ffd9e6') + path('M24 64 C40 58 60 70 78 62 L80 82 C80 90 72 94 50 94 C28 94 20 90 20 82 Z', '#ffb3cc', 0) + mini(HEART, 39, 52, 0.22, '#ffffff')),
  vintageKey: wrap(group('rotate(-35 50 50)', circle(24, 50, 18, 'none', 0) + `<circle cx="24" cy="50" r="15" fill="none" stroke="#c9a04e" stroke-width="7"/>` + circle(24, 50, 5, '#c9a04e', 0) + stroke('M40 50 L90 50 M76 50 L76 64 M86 50 L86 62', '#c9a04e', 7))),
};

// ---------- blooms ----------

const rose = (outer: string, inner: string) =>
  wrap(
    path('M18 70 C6 70 4 84 14 90 C26 92 32 82 30 74 Z', '#9ccf9f') + path('M82 70 C94 70 96 84 86 90 C74 92 68 82 70 74 Z', '#9ccf9f') +
      circle(50, 48, 34, outer) + stroke('M28 44 C28 22 72 20 74 46 C74 66 44 76 34 58 C28 44 46 28 60 38 C70 48 58 62 48 56 C40 50 46 42 54 46', INK, 2.5) + circle(52, 49, 5, inner, 0),
  );
const sakura = (petal: string) =>
  wrap(around(5, () => path('M50 50 C32 40 28 14 42 8 L50 18 L58 8 C72 14 68 40 50 50 Z', petal, 2.5)) + circle(50, 50, 7, '#ffe58a', 2) + around(5, () => stroke('M50 44 L50 34', '#e0728f', 2) + circle(50, 33, 2, '#e0728f', 0)));
const sunflower = wrap(around(12, () => ellipse(50, 20, 8, 17, '#ffd23f', 2.2)) + circle(50, 50, 22, '#a8693d') + face(50, 47, 8));
const lavender = wrap(
  stroke('M34 94 C38 70 36 50 30 28 M52 94 C52 70 52 44 52 16 M70 94 C66 72 68 52 74 32', '#6f9a6d', 3) +
    [[30, 28], [52, 16], [74, 32]].map(([x, y]) => [0, 1, 2, 3, 4].map((i) => ellipse(x - 4, y + i * 8, 5, 4, '#b9a2ee', 1.6, -30) + ellipse(x + 4, y + i * 8 + 3, 5, 4, '#a68ce4', 1.6, 30)).join('')).join('') +
    path('M36 80 C44 72 60 72 68 80 C58 86 46 86 36 80 Z', '#ffd9e3', 2),
);
const bouquet = (a: string, b: string, wrapPaper: string) =>
  wrap(
    stroke('M40 62 L48 80 M52 56 L52 80 M64 62 L56 80', '#5c9468', 3) +
      [[30, 36, a], [52, 22, b], [72, 36, a], [42, 48, b], [62, 48, a]].map(([x, y, c]) => around5(x as number, y as number, c as string)).join('') +
      path('M18 52 L50 98 L82 52 C70 66 60 56 50 66 C40 56 30 66 18 52 Z', wrapPaper) + path('M42 80 L30 94 L44 88 L50 82 L56 88 L70 94 L58 80 Z', '#ff8fab', 2),
  );
function around5(x: number, y: number, c: string) {
  return [0, 72, 144, 216, 288].map((a) => group(`rotate(${a} ${x} ${y})`, ellipse(x, y - 9, 7, 9, c, 1.8))).join('') + circle(x, y, 5, '#ffe58a', 1.8);
}
const vase = (c: string) =>
  wrap(
    stroke('M42 52 C36 36 30 28 24 24 M50 52 L50 18 M58 52 C64 38 70 30 78 28', '#5c9468', 3) + around5(24, 23, '#ffb3c7') + around5(50, 17, '#ffffff') + around5(78, 27, '#c9b6ff') +
      path('M36 50 L64 50 L61 60 C78 70 74 94 62 94 L38 94 C26 94 22 70 39 60 Z', c) + stroke('M34 74 C44 78 56 78 66 74', '#ffffff99', 4),
  );
const monstera = wrap(path('M50 92 C14 80 6 48 20 28 C30 12 46 14 50 22 C54 14 70 12 80 28 C94 48 86 80 50 92 Z', '#6fae7c') + stroke('M50 24 L50 98 M50 44 L26 34 M50 60 L16 56 M50 74 L26 76 M50 44 L74 34 M50 60 L84 56 M50 74 L74 76', '#d9f0d6', 3));
const potPlant = (pot: string) =>
  wrap(path('M50 52 C28 50 18 34 20 22 C36 22 48 34 50 52 Z', '#8fca94') + path('M50 52 C72 50 82 34 80 22 C64 22 52 34 50 52 Z', '#a5d8a0') + path('M50 52 C40 36 42 18 50 8 C58 18 60 36 50 52 Z', '#77b886') + path('M26 54 L74 54 L68 94 L32 94 Z', pot) + rect(22, 48, 56, 11, pot, 3) + face(50, 71, 10));

const blooms: Record<string, string> = {
  roseRed: rose('#e8647a', '#b83f58'),
  rosePink: rose('#ffadc2', '#e57391'),
  rosePeach: rose('#ffc4a3', '#e89270'),
  roseWhite: rose('#fff7f2', '#e7cfc2'),
  rosePurple: rose('#c3a9ec', '#9577c9'),
  sakuraPink: sakura('#ffc6d6'),
  sakuraWhite: sakura('#fff4f7'),
  sakuraLilac: sakura('#e0d2ff'),
  sunflower,
  lavender,
  bouquetPink: bouquet('#ffadc4', '#ffffff', '#f3ddc0'),
  bouquetLilac: bouquet('#c9b6ff', '#fff1a8', '#ffd3de'),
  bouquetBlue: bouquet('#a8d0ff', '#ffffff', '#d6ead2'),
  vaseBlue: vase('#a9cbee'),
  vaseTerracotta: vase('#e09a7c'),
  vaseCream: vase('#f1dfc6'),
  monstera,
  plantTerracotta: potPlant('#e39b78'),
  plantPink: potPlant('#ffc2d1'),
};

// ---------- dreamy sky ----------

const crescent = 'M64 8 C38 12 20 30 20 53 C20 75 38 92 60 92 C72 92 83 85 89 74 C62 80 44 63 44 44 C44 28 52 15 64 8 Z';
const moonStars = (c: string) => wrap(path(crescent, c) + glint(60, 20, 0.26, c) + glint(70, 48, 0.17, c) + glint(8, 6, 0.15, c));
const planet = (body: string, ring: string) =>
  wrap(group('rotate(-18 50 50)', `<path d="M10 50 C10 36 90 36 90 50" fill="none" stroke="${ring}" stroke-width="7"/>` + circle(50, 50, 27, body) + `<path d="M10 50 C10 66 90 66 90 50" fill="none" stroke="${ring}" stroke-width="7" stroke-linecap="round"/>` + face(50, 44, 9)) + glint(76, 4, 0.2, '#ffe27a'));
const shootingStar = (c: string) => wrap(stroke('M10 90 L46 54 M8 70 L34 44 M30 94 L56 68', c, 4) + group('translate(38 4) scale(0.6)', path(STAR, '#ffe066', 4)));
const glitter = (a: string, b: string) => wrap(glint(18, 8, 0.52, a) + glint(2, 54, 0.32, b) + glint(56, 56, 0.4, a) + glint(70, 14, 0.2, b) + circle(46, 66, 3, b, 0) + circle(16, 34, 2.5, a, 0));
const lineSun = wrap(around(16, (i) => stroke(i % 2 ? 'M50 14 L50 20' : 'M50 4 L50 20', '#c9953f', 2.8)) + `<circle cx="50" cy="50" r="24" fill="#fbe6b8" stroke="#c9953f" stroke-width="2.8"/>` + stroke('M39 47 Q43 51 47 47 M53 47 Q57 51 61 47 M45 59 Q50 63 55 59', '#c9953f', 2.5));
const moonPhases = wrap(circle(12, 50, 9, '#f6e7c1', 2) + path('M34 40 C22 40 22 60 34 60 Z', '#f6e7c1', 2) + circle(50, 50, 13, '#f6e7c1', 2.5) + path('M66 40 C78 40 78 60 66 60 Z', '#f6e7c1', 2) + circle(88, 50, 9, '#f6e7c1', 2) + glint(44, 18, 0.12, '#e0b95e') + glint(44, 70, 0.12, '#e0b95e'));

const sky: Record<string, string> = {
  moonGold: moonStars('#ffdf7e'),
  moonLilac: moonStars('#cdbcff'),
  moonPink: moonStars('#ffc0d0'),
  planetPink: planet('#ffb8cb', '#c9b6ff'),
  planetBlue: planet('#aed4ff', '#ffd48a'),
  planetLilac: planet('#cdbdff', '#ffb3c7'),
  shootingStarPink: shootingStar('#ff9ebb'),
  shootingStarBlue: shootingStar('#8fc2f5'),
  glitterGold: glitter('#ffcf5c', '#ffe69a'),
  glitterPink: glitter('#ff9ebb', '#ffd0dc'),
  glitterLilac: glitter('#ab8ff0', '#d8ccff'),
  glitterBlue: glitter('#78b6f2', '#c3e0ff'),
  lineSun,
  moonPhases,
  dreamCloud: wrap(stroke('M34 62 L34 78 M52 62 L52 88 M70 62 L70 74', '#c9b6ff', 2) + glint(26, 74, 0.16, '#ffd86b') + glint(44, 83, 0.16, '#ffb3c7') + glint(62, 70, 0.16, '#a8d5ff') + path('M24 62 C10 62 6 52 10 44 C13 38 20 36 25 38 C26 22 40 14 52 18 C60 20 66 26 68 33 C80 28 94 36 92 49 C90 58 82 62 74 62 Z', '#f4f0ff')),
};

export const SCRAPBOOK_ART = scrapbook;
export const BLOOM_ART = blooms;
export const SKY_ART = sky;
