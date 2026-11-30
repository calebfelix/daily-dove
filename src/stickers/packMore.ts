// Original Daily Dove artwork: bows, hearts, butterflies, journal doodles, cozy things, the sea,
// seasons and more faith pieces. Each design is drawn once and made in several colors.
import { HEART, INK, SPARKLE, STAR, circle, ellipse, face, line, path, stroke, wrap } from './draw';

const group = (transform: string, body: string) => `<g transform="${transform}">${body}</g>`;
const rect = (x: number, y: number, w: number, h: number, fill: string, rx = 0, sw = 3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${sw ? ` ${line(sw)}` : ''}/>`;
const around = (count: number, draw: (i: number) => string, cx = 50, cy = 50) =>
  Array.from({ length: count }, (_, i) => group(`rotate(${(360 / count) * i} ${cx} ${cy})`, draw(i))).join('');
/** A shape from the 100 x 100 box, shrunk and placed with its top left corner at (x, y). */
const mini = (d: string, x: number, y: number, s: number, fill: string, sw = 0, ink = INK) =>
  group(`translate(${x} ${y}) scale(${s})`, path(d, fill, sw ? sw / s : 0, ink));
const dots = (points: number[][], r: number, fill: string) => points.map(([x, y]) => circle(x, y, r, fill, 0)).join('');
const shine = (d: string, w = 4) => stroke(d, '#ffffff', w);

const COLORS: Record<string, string> = {
  Pink: '#ffadc4',
  Rose: '#e8647a',
  Peach: '#ffc4a3',
  Butter: '#ffe27a',
  Mint: '#b7ead0',
  Sage: '#a9c4a0',
  Blue: '#a8d5ff',
  Lilac: '#c9b6ff',
  Cream: '#f6e3bd',
  Cocoa: '#b98a6b',
};
const SOFT = ['Pink', 'Peach', 'Butter', 'Mint', 'Blue', 'Lilac'];
const ALL = Object.keys(COLORS);

/** One entry per color: heartWingsPink, heartWingsBlue, ... */
const series = (name: string, colors: string[], draw: (color: string) => string): Record<string, string> =>
  Object.fromEntries(colors.map((c) => [`${name}${c}`, draw(COLORS[c])]));

// ---------- bows ----------

const loops = (c: string) =>
  path('M46 44 C30 18 6 18 8 40 C9 60 30 60 46 52 Z', c) + path('M54 44 C70 18 94 18 92 40 C91 60 70 60 54 52 Z', c) +
  stroke('M20 34 C24 40 32 46 42 48 M80 34 C76 40 68 46 58 48', INK, 2);
const knot = (c: string) => rect(41, 39, 18, 19, c, 7);

const ribbonBow = (c: string) =>
  wrap(path('M44 54 L22 88 L34 84 L40 96 L53 56 Z', c) + path('M56 54 L78 88 L66 84 L60 96 L47 56 Z', c) + loops(c) + knot(c) + shine('M17 33 C19 28 24 27 28 29', 3));
const dottyBow = (c: string) =>
  wrap(path('M44 54 L26 86 L48 78 L52 56 Z', c) + path('M56 54 L74 86 L52 78 L48 56 Z', c) + loops(c) + dots([[19, 36], [28, 49], [32, 32], [81, 36], [72, 49], [68, 32], [34, 74], [66, 74]], 3.2, '#ffffff') + knot(c));
const longBow = (c: string) => {
  const tail = 'M46 34 C34 52 42 66 24 94 M54 34 C66 52 58 66 76 94';
  return wrap(
    stroke(tail, INK, 11) + stroke(tail, c, 6) +
      path('M47 28 C34 6 12 10 18 26 C22 40 38 40 47 34 Z', c) + path('M53 28 C66 6 88 10 82 26 C78 40 62 40 53 34 Z', c) + circle(50, 31, 7, c),
  );
};

const bows = {
  ...series('ribbonBow', ALL, ribbonBow),
  ...series('dottyBow', SOFT, dottyBow),
  ...series('longBow', ALL, longBow),
};

// ---------- hearts ----------

const wing = (d: string) => path(d, '#ffffff', 2.5);
const heartWings = (c: string) =>
  wrap(
    wing('M30 40 C14 24 2 30 6 40 C0 44 4 54 14 53 C10 60 20 66 32 60 Z') + wing('M70 40 C86 24 98 30 94 40 C100 44 96 54 86 53 C90 60 80 66 68 60 Z') +
      mini(HEART, 24, 24, 0.52, c, 3) + group('translate(26 24) scale(0.48)', face(50, 40)),
  );
const heartTwin = (c: string) => wrap(mini(HEART, 34, 8, 0.62, '#ffffff', 3) + mini(HEART, 4, 30, 0.68, c, 3) + shine('M15 50 C16 44 20 41 25 41'));
const heartBandage = (c: string) =>
  wrap(path(HEART, c) + group('rotate(-35 62 40)', rect(42, 32, 40, 16, '#ffe0bd', 8, 2.5) + rect(55, 32, 14, 16, '#f8cd9c', 0, 0) + dots([[59, 37], [65, 37], [59, 43], [65, 43]], 1.4, '#c98f5a')) + face(43, 59, 9));
const heartStitch = (c: string) =>
  wrap(path(HEART, c) + `<g transform="translate(9 10) scale(0.82)"><path d="${HEART}" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-dasharray="7 6" stroke-linecap="round"/></g>`);
const heartLock = (c: string) =>
  wrap(path('M32 40 L32 26 C32 4 68 4 68 26 L68 40', 'none', 7, '#c9a04e') + mini(HEART, 8, 20, 0.84, c, 3) + circle(50, 52, 7, INK, 0) + path('M47 54 L53 54 L55 68 L45 68 Z', INK, 0));
const heartBloom = (c: string) =>
  wrap(path(HEART, c) + [[24, 30, '#ffffff'], [70, 24, '#fff1a8'], [58, 62, '#ffffff']].map(([x, y, p]) => group(`translate(${x} ${y})`, around(5, () => circle(0, -7, 5.5, p as string, 0), 0, 0) + circle(0, 0, 4, '#ffb25c', 0))).join(''));
const heartBeat = (c: string) => wrap(path(HEART, c) + stroke('M8 48 L30 48 L38 32 L49 66 L59 40 L65 48 L92 48', '#ffffff', 5));

const hearts = {
  ...series('heartWings', SOFT, heartWings),
  ...series('heartTwin', ['Pink', 'Rose', 'Blue', 'Lilac', 'Peach'], heartTwin),
  ...series('heartBandage', SOFT, heartBandage),
  ...series('heartStitch', ['Rose', 'Pink', 'Sage', 'Blue', 'Lilac', 'Cocoa'], heartStitch),
  ...series('heartLock', ['Pink', 'Butter', 'Mint', 'Lilac'], heartLock),
  ...series('heartBloom', ['Rose', 'Pink', 'Blue', 'Sage'], heartBloom),
  ...series('heartBeat', ['Rose', 'Lilac'], heartBeat),
};

// ---------- butterflies ----------

const body = stroke('M50 34 L50 74', INK, 6) + stroke('M50 34 C46 22 40 16 34 18 M50 34 C54 22 60 16 66 18', INK, 2.5);
const mirror = (half: string) => half + group('translate(100 0) scale(-1 1)', half);
const monarch = (c: string) =>
  wrap(mirror(path('M48 44 C38 14 6 10 8 34 C9 50 28 56 48 52 Z', c) + path('M48 56 C28 54 12 66 20 80 C30 94 46 76 48 62 Z', c) + dots([[17, 28], [22, 20], [31, 17], [26, 76]], 3, '#ffffff') + stroke('M46 48 C36 42 28 34 22 30 M46 50 C36 50 28 48 20 40', INK, 1.8)) + body);
const flutter = (c: string) =>
  wrap(mirror(ellipse(27, 36, 22, 18, c, 3, 22) + ellipse(31, 66, 17, 14, c, 3, -22) + ellipse(25, 35, 10, 8, '#ffffffaa', 0, 22) + circle(32, 67, 5, '#ffffffaa', 0)) + body);
const lace = (c: string) =>
  wrap(mirror(path('M48 48 C40 20 22 6 12 14 C2 22 12 32 8 40 C6 54 28 56 48 52 Z', c) + path('M48 56 C30 56 18 62 22 74 C18 86 34 90 40 82 C46 90 50 72 48 62 Z', c) + mini(HEART, 17, 25, 0.16, '#ffffff') + dots([[31, 72]], 4, '#ffffff')) + body);

const butterflies = {
  ...series('monarch', ALL, monarch),
  ...series('flutter', SOFT, flutter),
  ...series('lace', SOFT, lace),
};

// ---------- journal doodles ----------

const ink: Record<string, string> = { Navy: '#3b457c', Berry: '#c2486c', Gold: '#d49a1c', Leaf: '#4f8a5b', Grape: '#7a56c2' };
const pen = (name: string, d: string, w = 5) => Object.fromEntries(Object.entries(ink).map(([k, c]) => [`${name}${k}`, wrap(stroke(d, c, w))]));

const speech = (c: string) => wrap(path('M10 18 C30 8 70 8 90 18 C98 34 96 52 86 62 C70 72 52 70 40 68 L18 86 L24 64 C8 56 4 34 10 18 Z', c));
const scallop = (c: string) => wrap(around(16, () => circle(50, 14, 9, c, 2.5)) + circle(50, 50, 36, c, 0) + `<circle cx="50" cy="50" r="30" fill="#fffdf8" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/>`);
const bunting = (c: string) =>
  wrap(stroke('M4 26 Q50 52 96 26', INK, 2.5) + [[12, 31], [31, 38], [50, 39], [69, 36]].map(([x, y], i) => path(`M${x} ${y} L${x + 18} ${y + (i < 2 ? 3 : -2)} L${x + 9} ${y + 28} Z`, i % 2 ? '#ffffff' : c, 2.5)).join(''));
const tag = (c: string) => wrap(stroke('M26 26 C14 14 6 22 10 32', '#a8845a', 3) + group('rotate(18 50 56)', path('M24 40 L40 22 L60 22 L76 40 L76 90 L24 90 Z', c) + circle(50, 36, 5, '#ffffff', 2.5) + stroke('M34 54 L66 54 M34 66 L66 66 M34 78 L54 78', '#00000030', 3)));
const flagNote = (c: string) => wrap(path('M24 8 L76 8 L76 92 L50 74 L24 92 Z', c) + shine('M33 17 L33 66', 3) + mini(HEART, 40, 28, 0.2, '#ffffff'));

const doodles = {
  ...pen('arrowCurve', 'M10 70 C24 24 62 18 86 42 M86 42 L66 40 M86 42 L82 22'),
  ...pen('arrowLoop', 'M8 58 C26 62 54 60 54 40 C54 24 32 26 34 42 C38 64 70 62 90 50 M90 50 L74 46 M90 50 L82 66'),
  ...pen('underline', 'M6 54 C28 44 52 48 94 42 M14 68 C40 58 62 62 86 58', 6),
  ...pen('circleDoodle', 'M62 14 C26 6 6 30 10 52 C14 78 46 90 70 80 C96 70 96 34 74 20 C62 12 44 12 30 22', 4.5),
  ...pen('heartDoodle', 'M52 34 C40 6 4 16 14 42 C22 62 40 72 52 88 C66 68 92 54 90 34 C86 12 60 14 52 34 C48 44 46 46 42 50', 4.5),
  ...pen('starDoodle', 'M24 90 L50 8 L74 90 L6 40 L94 38 L28 86', 4),
  ...pen('burst', 'M50 8 L50 28 M80 20 L66 36 M94 50 L72 50 M20 20 L34 36 M6 50 L28 50', 6),
  ...pen('squiggle', 'M6 56 Q17 36 28 56 T50 56 T72 56 T94 56', 6),
  ...pen('flourish', 'M8 62 C20 36 44 34 50 52 C56 70 38 76 36 62 C36 46 66 30 92 44', 4),
  ...series('speech', SOFT, speech),
  ...series('scallop', SOFT, scallop),
  ...series('bunting', ['Pink', 'Rose', 'Butter', 'Sage', 'Blue', 'Lilac'], bunting),
  ...series('tag', ['Cream', 'Pink', 'Mint', 'Blue', 'Lilac'], tag),
  ...series('flagNote', ['Rose', 'Butter', 'Sage', 'Blue', 'Lilac'], flagNote),
};

// ---------- cozy things ----------

const steam = stroke('M36 30 C28 20 42 16 36 6 M52 30 C44 20 58 16 52 6', '#b9b3d4', 3.5);
const mug = (c: string) => wrap(steam + stroke('M72 50 C96 48 94 78 70 76', INK, 8) + stroke('M72 50 C96 48 94 78 70 76', c, 4) + path('M16 38 L74 38 L72 82 C71 90 66 94 58 94 L32 94 C24 94 19 90 18 82 Z', c) + face(45, 62, 11));
const teacup = (c: string) => wrap(steam + stroke('M74 52 C94 48 92 72 68 70', INK, 4) + ellipse(46, 86, 40, 8, '#ffffff') + path('M14 44 L78 44 C78 70 66 84 46 84 C26 84 14 70 14 44 Z', c) + stroke('M18 54 L74 54', '#ffffff', 4) + mini(HEART, 37, 58, 0.18, '#ffffff'));
const jarCandle = (c: string) => wrap(path('M50 6 C62 20 60 32 50 34 C40 32 38 20 50 6 Z', '#ffc247', 2.5) + path('M50 18 C55 25 54 30 50 31 C46 30 45 25 50 18 Z', '#fff1a8', 0) + stroke('M50 34 L50 44') + rect(24, 44, 52, 50, '#ffffffcc', 10) + rect(27, 56, 46, 35, c, 7, 0) + rect(33, 64, 34, 18, '#fffaf0', 4, 2) + mini(HEART, 43, 66, 0.14, '#ff8fab') + rect(22, 40, 56, 10, '#e5c07b', 3));
const yarn = (c: string) => wrap(circle(46, 50, 36, c) + stroke('M18 34 C36 34 58 50 66 76 M12 50 C32 48 48 64 52 85 M28 22 C48 26 70 42 78 62 M70 24 C54 34 34 62 30 80 M80 42 C66 52 54 70 50 85', INK, 2) + stroke('M72 78 C84 94 90 78 96 90', c, 4));
const sweater = (c: string) => wrap(path('M34 18 L18 28 L4 62 L18 68 L26 50 L26 90 L74 90 L74 50 L82 68 L96 62 L82 28 L66 18 C60 28 40 28 34 18 Z', c) + stroke('M28 82 L72 82 M38 22 C44 32 56 32 62 22', '#ffffff', 3.5) + mini(HEART, 38, 46, 0.24, '#ffffff'));
const sock = (c: string) => wrap(path('M36 8 L72 8 L70 50 C68 62 62 66 52 74 C40 86 28 98 16 88 C4 76 14 66 26 58 C34 52 38 50 38 42 Z', c) + stroke('M37 22 L71 22 M38 32 L70 32', '#ffffff', 5) + path('M16 88 C28 90 34 78 26 68 C14 72 8 80 16 88 Z', '#ffffff', 2.5));
const bulb = (c: string) => wrap(stroke('M4 22 C24 44 40 12 56 30 C70 46 84 22 96 28', '#6f8f72', 3) + [[22, 31], [52, 28], [80, 33]].map(([x, y]) => rect(x - 5, y, 10, 9, '#8d87a8', 2, 2) + path(`M${x - 8} ${y + 9} C${x - 18} ${y + 32} ${x - 6} ${y + 46} ${x} ${y + 48} C${x + 6} ${y + 46} ${x + 18} ${y + 32} ${x + 8} ${y + 9} Z`, c, 2.5)).join(''));
const notebook = (c: string) => wrap(rect(24, 8, 60, 84, c, 6) + [20, 34, 48, 62, 76].map((y) => stroke(`M16 ${y} L32 ${y}`, '#8d87a8', 4)).join('') + rect(40, 22, 34, 22, '#fffaf0', 3, 2) + stroke('M46 30 L68 30 M46 37 L62 37', '#b9b3d4', 2.5) + stroke('M68 60 L68 92', '#e8647a', 5) + mini(HEART, 44, 58, 0.18, '#ffffff'));
const pencil = (c: string) => wrap(group('rotate(40 50 50)', rect(40, 18, 20, 58, c, 0) + rect(40, 8, 20, 12, '#ffadc4', 5) + rect(40, 18, 20, 7, '#cfd3e0', 0, 2) + path('M40 76 L50 96 L60 76 Z', '#f6d7ae') + path('M46 88 L50 96 L54 88 Z', INK, 0) + stroke('M50 28 L50 74', '#ffffff88', 4)));
const marker = (c: string) => wrap(group('rotate(40 50 50)', rect(36, 30, 28, 52, c, 6) + rect(38, 12, 24, 20, '#ffffff', 4) + rect(44, 82, 12, 9, '#8d87a8', 1) + path('M44 91 L56 91 L54 98 L46 96 Z', c, 2) + rect(36, 48, 28, 16, '#ffffff', 0, 2)));

const cozy = {
  ...series('mug', ALL, mug),
  ...series('teacup', SOFT, teacup),
  ...series('jarCandle', ['Pink', 'Peach', 'Mint', 'Lilac', 'Cream'], jarCandle),
  ...series('yarn', ['Pink', 'Butter', 'Sage', 'Blue', 'Lilac'], yarn),
  ...series('sweater', ['Rose', 'Cream', 'Sage', 'Blue', 'Lilac'], sweater),
  ...series('sock', ['Pink', 'Mint', 'Blue', 'Cocoa'], sock),
  ...series('bulb', ['Butter', 'Pink', 'Blue', 'Lilac'], bulb),
  ...series('notebook', SOFT, notebook),
  ...series('pencil', ['Butter', 'Pink', 'Mint', 'Blue'], pencil),
  ...series('marker', SOFT, marker),
};

// ---------- sea ----------

const shell = (c: string) => wrap(path('M50 88 L30 76 C8 62 6 40 14 30 C20 22 28 24 30 28 C32 16 44 12 50 20 C56 12 68 16 70 28 C72 24 80 22 86 30 C94 40 92 62 70 76 Z', c) + stroke('M50 82 L18 34 M50 82 L32 32 M50 82 L50 24 M50 82 L68 32 M50 82 L82 34', INK, 2) + rect(34, 80, 32, 12, c, 5));
const starfish = (c: string) => wrap(path('M50 6 C56 6 58 24 64 36 C78 36 94 34 95 40 C97 48 78 56 72 62 C74 76 82 92 75 94 C68 96 58 82 50 78 C42 82 32 96 25 94 C18 92 26 76 28 62 C22 56 3 48 5 40 C6 34 22 36 36 36 C42 24 44 6 50 6 Z', c) + face(50, 50, 8) + dots([[50, 20], [80, 43], [20, 43], [69, 83], [31, 83]], 2.4, '#ffffff'));
const tropical = (c: string) => wrap(path('M74 50 L96 28 C92 44 92 56 96 72 Z', c) + path('M36 28 C46 8 62 12 66 28 Z', c) + ellipse(44, 52, 36, 28, c) + stroke('M52 28 C62 42 62 62 52 76 M66 36 C72 46 72 58 66 68', '#ffffff', 5) + circle(28, 46, 4.5, INK, 0) + dots([[27, 44.5]], 1.6, '#ffffff') + stroke('M14 58 Q20 64 28 61', INK, 2.5) + ellipse(34, 58, 4.5, 2.8, '#ff9fb5', 0));
const crab = (c: string) => wrap(stroke('M28 66 L10 74 M30 74 L16 88 M72 66 L90 74 M70 74 L84 88 M30 52 C14 50 12 40 16 32 M70 52 C86 50 88 40 84 32', INK, 4.5) + path('M16 34 C2 32 4 10 20 10 L16 22 L28 14 C32 26 26 34 16 34 Z', c) + path('M84 34 C98 32 96 10 80 10 L84 22 L72 14 C68 26 74 34 84 34 Z', c) + ellipse(50, 62, 30, 22, c) + face(50, 59, 9));
const seaWave = (c: string) => wrap(path('M6 78 C8 40 36 18 62 26 C80 32 80 52 66 52 C56 52 56 40 64 40 C50 36 38 54 52 66 C64 76 80 70 94 60 L94 78 C80 90 64 82 50 90 C36 82 20 90 6 78 Z', c) + shine('M18 66 C22 48 36 36 52 34'));

const sea = {
  ...series('shell', ['Pink', 'Peach', 'Cream', 'Lilac', 'Blue'], shell),
  ...series('starfish', ['Pink', 'Peach', 'Butter', 'Lilac'], starfish),
  ...series('tropical', SOFT, tropical),
  ...series('crab', ['Rose', 'Pink', 'Peach'], crab),
  ...series('seaWave', ['Blue', 'Mint', 'Lilac'], seaWave),
};

// ---------- seasons ----------

const pumpkin = (c: string) => wrap(path('M48 30 C46 18 52 12 60 10 L64 18 C58 20 56 24 56 30 Z', '#7fa85e') + ellipse(26, 60, 20, 28, c) + ellipse(74, 60, 20, 28, c) + ellipse(50, 61, 25, 31, c) + face(50, 58, 10));
const mapleLeaf = (c: string) => wrap(stroke('M50 76 L50 96', '#8a5a34', 4) + path('M50 6 L60 26 L72 20 L68 40 L90 34 L82 50 L94 58 L70 66 L74 78 L54 74 L50 80 L46 74 L26 78 L30 66 L6 58 L18 50 L10 34 L32 40 L28 20 L40 26 Z', c) + stroke('M50 22 L50 74 M50 56 L26 44 M50 56 L74 44', INK, 2));
const snowflake = (c: string) => wrap(around(6, () => stroke('M50 50 L50 8 M50 22 L40 13 M50 22 L60 13 M50 36 L38 27 M50 36 L62 27', c, 5)) + circle(50, 50, 7, '#ffffff', 2.5));
const ornament = (c: string) => wrap(stroke('M50 4 L50 18', '#c9a04e', 3) + rect(40, 18, 20, 12, '#e5c07b', 3) + circle(50, 60, 32, c) + stroke('M20 52 Q50 66 80 52 M20 68 Q50 82 80 68', '#ffffff', 4) + mini(STAR, 41, 33, 0.18, '#ffffff') + shine('M30 44 C33 38 38 34 44 33', 3));
const egg = (c: string) => wrap(path('M50 8 C70 8 84 40 84 60 C84 82 70 94 50 94 C30 94 16 82 16 60 C16 40 30 8 50 8 Z', c) + stroke('M22 44 L32 36 L42 44 L52 36 L62 44 L72 36 L78 42', '#ffffff', 4.5) + dots([[30, 60], [50, 62], [70, 60]], 4.5, '#ffffff') + stroke('M20 74 Q50 86 80 74', '#ffffff', 4.5));
const pine = (c: string) => wrap(rect(42, 78, 16, 16, '#a8693d', 2) + path('M50 10 L70 36 L61 36 L78 58 L66 58 L86 80 L14 80 L34 58 L22 58 L39 36 L30 36 Z', c) + mini(STAR, 41, 2, 0.18, '#ffe066', 2.5) + dots([[44, 44], [60, 52], [36, 68], [56, 72], [68, 70]], 3.6, '#fff1a8'));
const snowman = (scarf: string) => wrap(circle(50, 70, 26, '#ffffff') + circle(50, 34, 20, '#ffffff') + rect(33, 6, 34, 14, '#55506e', 2) + rect(26, 18, 48, 6, '#55506e', 2) + path('M31 49 C44 56 56 56 69 49 L70 58 C56 64 44 64 30 58 Z', scarf, 2.5) + path('M62 57 L72 78 L62 80 L56 61 Z', scarf, 2.5) + face(50, 33, 8) + dots([[50, 68], [50, 79]], 3, INK));
const umbrella = (c: string) => wrap(stroke('M50 46 L50 84 C50 96 34 96 34 84', INK, 4.5) + path('M6 52 C8 22 30 10 50 10 C70 10 92 22 94 52 C86 44 76 44 72 52 C66 44 56 44 50 52 C44 44 34 44 28 52 C24 44 14 44 6 52 Z', c) + stroke('M50 10 C40 20 30 36 28 52 M50 10 C60 20 70 36 72 52', INK, 2) + stroke('M50 4 L50 10'));
const popsicle = (c: string) => wrap(rect(43, 70, 14, 26, '#f6d7ae', 6) + path('M24 38 C24 4 76 4 76 38 L76 74 C76 78 73 80 69 80 L31 80 C27 80 24 78 24 74 Z', c) + face(50, 46, 10) + shine('M34 34 C35 24 40 19 47 18'));

const seasons = {
  ...series('pumpkin', ['Peach', 'Cream', 'Sage', 'Pink'], pumpkin),
  ...series('mapleLeaf', ['Rose', 'Peach', 'Butter', 'Sage', 'Cocoa'], mapleLeaf),
  ...Object.fromEntries([['Blue', '#7fb2ee'], ['Lilac', '#a98ee8'], ['Teal', '#6cc4c4']].map(([k, c]) => [`snowflake${k}`, snowflake(c)])),
  ...series('ornament', ['Rose', 'Sage', 'Blue', 'Lilac', 'Butter'], ornament),
  ...series('egg', SOFT, egg),
  ...series('pine', ['Sage', 'Mint', 'Pink', 'Blue'], pine),
  ...series('snowman', ['Rose', 'Sage', 'Blue'], snowman),
  ...series('umbrella', SOFT, umbrella),
  ...series('popsicle', SOFT, popsicle),
};

// ---------- garden ----------

const blossom = (c: string) => wrap(around(5, () => path('M50 50 C26 36 28 8 44 10 L50 17 L56 10 C72 8 74 36 50 50 Z', c)) + circle(50, 50, 14, '#fff1a8') + face(50, 48, 5));
const puff = (c: string) => wrap(around(8, () => circle(50, 22, 15, c)) + circle(50, 50, 26, c, 0) + circle(50, 50, 18, '#ffffff', 2.5) + face(50, 47, 6));
const tulipTrio = (c: string) =>
  wrap(
    stroke('M30 46 L46 94 M50 38 L50 94 M70 46 L54 94', '#5c9468', 4) + path('M48 86 C30 88 22 74 22 66 C38 66 48 74 48 86 Z', '#9ccf9f', 2.5) + path('M52 86 C70 88 78 74 78 66 C62 66 52 74 52 86 Z', '#9ccf9f', 2.5) +
      [[30, 34, -18], [50, 24, 0], [70, 34, 18]].map(([x, y, r]) => group(`rotate(${r} ${x} ${y})`, path(`M${x - 13} ${y - 16} L${x - 5} ${y - 8} L${x} ${y - 18} L${x + 5} ${y - 8} L${x + 13} ${y - 16} C${x + 18} ${y + 6} ${x + 10} ${y + 16} ${x} ${y + 16} C${x - 10} ${y + 16} ${x - 18} ${y + 6} ${x - 13} ${y - 16} Z`, c))).join('') +
      path('M42 70 L58 70 L56 78 L44 78 Z', '#f2a0b4', 2.5),
  );
const wateringCan = (c: string) => wrap(stroke('M32 40 C34 14 66 14 68 40', INK, 8) + stroke('M32 40 C34 14 66 14 68 40', c, 4) + path('M68 58 L92 34 L98 42 L72 76 Z', c) + path('M20 40 L72 40 L68 90 L24 90 Z', c) + ellipse(95, 37, 4, 9, c, 2.5, 42) + mini(HEART, 33, 52, 0.26, '#ffffff'));
const clover = (c: string) => wrap(stroke('M50 52 C54 72 48 84 38 96', '#5c9468', 4.5) + around(4, () => mini(HEART, 32, 12, 0.36, c, 3), 50, 44) + circle(50, 44, 5, '#fff1a8', 2));
const apple = (c: string) => wrap(stroke('M50 30 C50 20 54 14 60 10', '#8a5a34', 4) + path('M52 22 C60 8 74 10 78 14 C72 26 60 28 52 22 Z', '#9ccf9f', 2.5) + path('M50 32 C34 18 12 30 14 56 C16 78 34 98 50 88 C66 98 84 78 86 56 C88 30 66 18 50 32 Z', c) + face(50, 58, 11) + shine('M24 50 C25 42 29 37 35 36'));

const garden = {
  ...series('blossom', ALL, blossom),
  ...series('puff', SOFT, puff),
  ...series('tulipTrio', ['Pink', 'Rose', 'Butter', 'Lilac', 'Peach'], tulipTrio),
  ...series('wateringCan', ['Pink', 'Sage', 'Blue', 'Lilac'], wateringCan),
  ...series('clover', ['Sage', 'Mint', 'Pink'], clover),
};
const fruit = series('apple', ['Rose', 'Sage', 'Butter', 'Pink', 'Peach'], apple);

// ---------- faith ----------

const CROSS = 'M42 6 L58 6 L58 30 L80 30 L80 46 L58 46 L58 94 L42 94 L42 46 L20 46 L20 30 L42 30 Z';
const heartCross = (c: string) => wrap(path(HEART, c) + mini(CROSS, 28, 22, 0.44, '#ffffff'));
const ribbonCross = (c: string) => wrap(path(CROSS, '#f6d7ae') + stroke('M28 34 C40 50 60 28 72 42', c, 7) + path('M50 38 C36 22 26 38 36 44 C42 46 48 42 50 38 C52 42 58 46 64 44 C74 38 64 22 50 38 Z', c, 2.5) + stroke('M46 42 L38 62 M54 42 L62 62', c, 5));
const gloryCross = (c: string) => wrap(around(12, () => stroke('M50 4 L50 18', c, 4), 50, 40) + mini(CROSS, 24, 12, 0.52, '#fffaf0', 3) + circle(50, 32, 4, c, 0));
const chapel = (c: string) => wrap(mini(CROSS, 42, 2, 0.16, '#e5c07b', 2) + path('M34 40 L50 18 L66 40 Z', c) + rect(36, 38, 28, 56, '#fffaf0', 0) + path('M8 62 L36 46 L36 94 L8 94 Z', '#fffaf0') + path('M92 62 L64 46 L64 94 L92 94 Z', '#fffaf0') + stroke('M6 63 L37 45 M94 63 L63 45', c, 7) + path('M43 94 L43 76 C43 66 57 66 57 76 L57 94 Z', c, 2.5) + circle(50, 50, 6, '#bfe0ff', 2.5) + rect(16, 70, 10, 14, '#bfe0ff', 4, 2.5) + rect(74, 70, 10, 14, '#bfe0ff', 4, 2.5));
const anchor = (c: string) => {
  const d = 'M50 28 L50 90 M32 42 L68 42 M16 60 C18 82 34 92 50 92 C66 92 82 82 84 60 M16 60 L10 72 M16 60 L28 68 M84 60 L90 72 M84 60 L72 68';
  return wrap(stroke(d, INK, 11) + stroke(d, c, 6) + `<circle cx="50" cy="18" r="10" fill="none" stroke="${INK}" stroke-width="11"/><circle cx="50" cy="18" r="10" fill="none" stroke="${c}" stroke-width="6"/>`);
};
const heartBible = (c: string) => wrap(path('M20 12 C20 8 23 6 27 6 L80 6 L80 82 L27 82 C23 82 20 85 20 88 Z', c) + path('M20 88 C20 92 23 94 27 94 L80 94 L80 82 L27 82 C23 82 20 85 20 88 Z', '#fffaf0') + mini(HEART, 34, 24, 0.32, '#ffffff') + path('M62 82 L74 82 L74 99 L68 93 L62 99 Z', '#ff6f91', 2.5));
const halo = (c: string) => wrap(ellipse(50, 16, 24, 8, 'none', 0) + `<ellipse cx="50" cy="16" rx="24" ry="8" fill="none" stroke="#f2c43d" stroke-width="6"/>` + path('M30 52 C8 36 2 52 8 60 C2 70 16 80 32 70 Z', '#ffffff', 2.5) + path('M70 52 C92 36 98 52 92 60 C98 70 84 80 68 70 Z', '#ffffff', 2.5) + circle(50, 58, 28, c) + face(50, 55, 10));
const scroll = (c: string) => wrap(rect(24, 20, 52, 62, c, 0) + rect(14, 12, 72, 14, c, 7) + rect(14, 76, 72, 14, c, 7) + stroke('M34 38 L66 38 M34 50 L66 50 M34 62 L56 62', '#a8845a', 3.5) + circle(68, 68, 7, '#e8647a', 2.5));
const stainedWindow = (c: string) => wrap(path('M18 94 L18 42 C18 -2 82 -2 82 42 L82 94 Z', c) + path('M50 10 L50 94 L34 94 L34 24 Z', '#ffe58a', 0) + path('M50 10 L50 94 L66 94 L66 24 Z', '#ffc2d1', 0) + mini(CROSS, 33, 28, 0.34, '#fffaf0', 2.5) + stroke('M18 68 L82 68 M34 24 L34 94 M66 24 L66 94', INK, 2.5) + `<path d="M18 94 L18 42 C18 -2 82 -2 82 42 L82 94 Z" fill="none" ${line(4)}/>`);
const bread = wrap(path('M10 58 C10 30 34 24 50 24 C66 24 90 30 90 58 C90 76 74 80 50 80 C26 80 10 76 10 58 Z', '#e9b05f') + stroke('M30 34 L38 52 M48 28 L56 50 M66 32 L74 48', '#fff1dc', 5) + face(50, 62, 12));
const oliveSprig = wrap(stroke('M12 90 C34 72 62 50 88 14', '#6f8f72', 4) + [[28, 70, -80], [34, 82, 5], [48, 52, -82], [55, 65, 8], [66, 34, -85], [75, 47, 5], [86, 20, -40]].map(([x, y, r]) => ellipse(x, y, 13, 6, '#a9c4a0', 2.5, r)).join('') + dots([[40, 56], [62, 52], [72, 26]], 5, '#6f7b4a'));
const grapes = wrap(stroke('M50 28 C50 18 54 12 62 8', '#8a5a34', 4) + path('M52 20 C62 6 80 10 84 18 C74 28 60 28 52 20 Z', '#9ccf9f', 2.5) + [[32, 36], [50, 36], [68, 36], [41, 51], [59, 51], [32, 52], [68, 52], [50, 66], [38, 66], [62, 66], [44, 80], [56, 80], [50, 91]].map(([x, y]) => circle(x, y, 9.5, '#b49ae8', 2.5)).join('') + glintAt(24, 30));
function glintAt(x: number, y: number) {
  return mini(SPARKLE, x, y, 0.16, '#ffffff');
}

const faith = {
  ...series('heartCross', ['Pink', 'Rose', 'Blue', 'Lilac', 'Sage'], heartCross),
  ...series('ribbonCross', ['Pink', 'Rose', 'Blue', 'Lilac', 'Sage'], ribbonCross),
  ...series('gloryCross', ['Butter', 'Peach', 'Lilac', 'Blue'], gloryCross),
  ...series('chapel', ['Rose', 'Sage', 'Blue', 'Cocoa'], chapel),
  ...series('anchor', ['Blue', 'Pink', 'Butter', 'Sage'], anchor),
  ...series('heartBible', ['Pink', 'Sage', 'Blue', 'Lilac', 'Cocoa'], heartBible),
  ...series('angel', ['Cream', 'Pink', 'Blue'], halo),
  ...series('scroll', ['Cream', 'Pink', 'Mint'], scroll),
  ...series('stainedWindow', ['Blue', 'Lilac', 'Mint'], stainedWindow),
  bread,
  oliveSprig,
  grapes,
};

export const BOW_ART: Record<string, string> = bows;
export const HEART_ART: Record<string, string> = hearts;
export const BUTTERFLY_ART: Record<string, string> = butterflies;
export const DOODLE_ART: Record<string, string> = doodles;
export const COZY_ART: Record<string, string> = cozy;
export const SEA_ART: Record<string, string> = sea;
export const SEASON_ART: Record<string, string> = seasons;
export const GARDEN_ART: Record<string, string> = garden;
export const FRUIT_ART: Record<string, string> = fruit;
export const FAITH_ART: Record<string, string> = faith;
