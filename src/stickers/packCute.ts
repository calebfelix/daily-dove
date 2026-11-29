// Original Daily Dove artwork: animals, snacks and sweet little things.
import { HEART, INK, STAR, circle, ellipse, face, path, stroke, wrap } from './draw';

const group = (transform: string, body: string) => `<g transform="${transform}">${body}</g>`;
const dots = (points: number[][], r: number, fill: string) => points.map(([x, y]) => circle(x, y, r, fill, 0)).join('');

// ---------- animals ----------

/** A round animal head with a face; `behind` is drawn under the head and `front` over it. */
const head = (fur: string, behind: string, front = '', faceY = 56) => wrap(behind + ellipse(50, 58, 35, 31, fur) + front + face(50, faceY, 13));
const pointyEars = (fur: string, inner: string) =>
  path('M17 52 L20 12 L47 31 Z', fur) + path('M83 52 L80 12 L53 31 Z', fur) + path('M24 36 L25 22 L37 31 Z', inner, 0) + path('M76 36 L75 22 L63 31 Z', inner, 0);
const roundEars = (fur: string, inner: string) => circle(23, 31, 15, fur) + circle(77, 31, 15, fur) + dots([[23, 31], [77, 31]], 7, inner);
const whiskers = stroke('M8 60 L22 62 M9 72 L23 69 M92 60 L78 62 M91 72 L77 69', INK, 2);

const catColors: [string, string][] = [['catWhite', '#ffffff'], ['catGrey', '#cfd3e0'], ['catBlack', '#8b84a3'], ['catPink', '#ffd3df']];
const bunnyColors: [string, string][] = [['bunnyPink', '#ffd9e3'], ['bunnyBrown', '#e5c3a5'], ['bunnyLilac', '#ddd2ff']];
const bearColors: [string, string][] = [['bearCream', '#f6e2c4'], ['bearPink', '#ffc9d9'], ['bearBlue', '#c5dcff']];

const animals: Record<string, string> = {
  ...Object.fromEntries(catColors.map(([id, c]) => [id, head(c, pointyEars(c, '#ffb3c7'), whiskers)])),
  ...Object.fromEntries(
    bunnyColors.map(([id, c]) => [id, head(c, ellipse(35, 24, 10, 23, c, 3, -9) + ellipse(65, 24, 10, 23, c, 3, 9) + ellipse(35, 24, 4, 15, '#ffb3c7', 0, -9) + ellipse(65, 24, 4, 15, '#ffb3c7', 0, 9))]),
  ),
  ...Object.fromEntries(bearColors.map(([id, c]) => [id, head(c, roundEars(c, '#ffb3c7'))])),
  puppy: head('#f4d3ab', '', ellipse(19, 47, 12, 24, '#b9825a', 3, 22) + ellipse(81, 47, 12, 24, '#b9825a', 3, -22) + ellipse(50, 65, 5, 3.5, INK, 0)),
  panda: head('#ffffff', circle(24, 31, 14, '#55506e') + circle(76, 31, 14, '#55506e'), ellipse(37, 55, 10, 12, '#d9d5ea', 0, 20) + ellipse(63, 55, 10, 12, '#d9d5ea', 0, -20)),
  koala: head('#cdd2e4', circle(18, 40, 18, '#cdd2e4') + circle(82, 40, 18, '#cdd2e4') + dots([[18, 40], [82, 40]], 9, '#ffd3df'), '', 52) ,
  fox: head('#ffab6b', pointyEars('#ffab6b', '#fff1e3'), path('M18 66 C32 62 42 70 50 82 C58 70 68 62 82 66 C74 83 62 89 50 89 C38 89 26 83 18 66 Z', '#fff6ec', 0), 54),
  hamster: head('#ffd9a8', roundEars('#ffd9a8', '#ffb3c7'), ellipse(50, 70, 20, 15, '#fff6ec', 0)),
  pig: head('#ffc2d1', pointyEars('#ffc2d1', '#ff9fb5'), ellipse(50, 70, 13, 9, '#ffa6bc') + dots([[45, 70], [55, 70]], 2.4, INK), 50),
  frog: wrap(circle(30, 34, 16, '#b5e3a1') + circle(70, 34, 16, '#b5e3a1') + ellipse(50, 62, 38, 28, '#b5e3a1') + dots([[30, 33], [70, 33]], 5, INK) + dots([[31, 31], [71, 31]], 1.8, '#ffffff') + stroke('M38 64 Q50 76 62 64') + ellipse(24, 64, 7, 4, '#ff9fb5', 0) + ellipse(76, 64, 7, 4, '#ff9fb5', 0)),
  chick: wrap(stroke('M40 88 L38 96 M60 88 L62 96', '#f2933d', 4) + circle(50, 56, 35, '#ffe676') + stroke('M46 22 Q48 10 58 12 M50 22 Q54 16 60 20', INK, 2.5) + ellipse(18, 62, 9, 14, '#ffd84d', 3, 20) + ellipse(82, 62, 9, 14, '#ffd84d', 3, -20) + circle(37, 50, 3.5, INK, 0) + circle(63, 50, 3.5, INK, 0) + path('M43 57 L57 57 L50 66 Z', '#ff9f43', 2.5) + dots([[29, 62], [71, 62]], 5, '#ffb1a8')),
  penguin: wrap(ellipse(50, 54, 33, 40, '#6f7bb5') + ellipse(50, 64, 23, 28, '#ffffff', 0) + path('M44 54 L56 54 L50 62 Z', '#ffb25c', 2) + circle(39, 46, 3.5, INK, 0) + circle(61, 46, 3.5, INK, 0) + dots([[31, 56], [69, 56]], 5, '#ff9fb5') + ellipse(37, 93, 10, 5, '#ffb25c') + ellipse(63, 93, 10, 5, '#ffb25c')),
  whale: wrap(stroke('M42 26 C42 12 30 10 26 18 M42 26 C42 12 54 10 58 18', '#7fc4ff', 4) + path('M8 58 C8 38 28 28 48 30 C68 32 76 46 78 56 C82 52 82 44 80 38 C88 42 92 40 96 34 C98 54 90 70 74 72 C64 86 20 88 8 58 Z', '#a8d5ff') + path('M12 66 C28 74 52 74 70 70 C58 83 24 84 12 66 Z', '#eaf5ff', 0) + face(36, 52, 12)),
  turtle: wrap(ellipse(22, 76, 9, 7, '#b5e3a1') + ellipse(66, 78, 9, 7, '#b5e3a1') + circle(80, 54, 15, '#b5e3a1') + path('M10 72 C10 40 28 26 44 26 C60 26 76 40 76 72 Z', '#7fcf9c') + stroke('M30 72 L36 48 L52 48 L58 72 M36 48 L26 36 M52 48 L62 36 M44 48 L44 26', '#4f9a70', 2.5) + circle(84, 50, 2.8, INK, 0) + stroke('M80 58 Q85 62 89 57', INK, 2) + ellipse(77, 58, 3.5, 2.2, '#ff9fb5', 0)),
  snail: wrap(path('M12 84 C20 70 24 62 24 48 C24 38 38 38 38 48 L38 66 L88 70 C94 78 88 86 76 86 Z', '#ffd9a8') + circle(62, 54, 27, '#c9b6ff') + stroke('M62 54 C68 50 74 56 70 62 C64 70 50 64 52 52 C54 38 76 36 82 50', INK, 2.5) + stroke('M28 40 L24 24 M36 40 L42 25') + dots([[24, 23], [42, 24]], 4, INK) + ellipse(27, 58, 4, 2.5, '#ff9fb5', 0)),
  bee: wrap(stroke('M8 78 C20 90 26 66 14 70', '#b9b3d4', 2) + ellipse(44, 30, 14, 19, '#eaf4ff', 3, -28) + ellipse(66, 28, 13, 18, '#eaf4ff', 3, 22) + ellipse(56, 60, 33, 26, '#ffdd57') + path('M62 35 C70 48 70 72 62 85 C70 82 76 78 78 74 C82 64 82 54 77 45 C74 40 68 36 62 35 Z', '#5a5272', 0) + stroke('M31 41 Q26 28 17 26 M41 36 Q40 24 33 19') + face(41, 58, 8)),
  ladybug: wrap(stroke('M42 22 Q36 8 26 10 M58 22 Q64 8 74 10') + circle(50, 58, 34, '#ff6b81') + path('M26 34 C34 14 66 14 74 34 C60 42 40 42 26 34 Z', '#55506e') + stroke('M50 40 L50 92') + dots([[31, 56], [69, 56], [35, 76], [65, 76]], 6.5, '#55506e') + dots([[40, 28], [60, 28]], 3.5, '#ffffff')),
  jellyfish: wrap(stroke('M28 60 C20 72 36 78 28 94 M42 62 C36 74 50 80 42 96 M58 62 C52 74 66 80 58 96 M72 60 C64 72 80 78 72 94', '#c9a6f0', 4) + path('M14 56 C14 28 30 12 50 12 C70 12 86 28 86 56 C80 66 74 58 68 62 C62 68 56 58 50 62 C44 68 38 58 32 62 C26 68 20 60 14 56 Z', '#e4d4ff') + face(50, 38, 12) + dots([[28, 28], [68, 22]], 4, '#ffffff')),
  octopus: wrap(path('M16 58 C16 28 32 14 50 14 C68 14 84 28 84 58 C84 70 96 70 94 80 C88 90 76 80 74 72 C74 86 64 96 56 86 C54 80 46 80 44 86 C36 96 26 86 26 72 C24 80 12 90 6 80 C4 70 16 70 16 58 Z', '#ffb3c7') + face(50, 48, 14) + dots([[34, 28], [44, 22]], 3, '#ffffff')),
  duck: wrap(path('M12 62 C14 80 30 90 52 90 C76 90 90 76 90 58 C82 66 70 62 66 54 C78 44 76 16 54 16 C36 16 30 34 36 46 C26 50 14 44 12 62 Z', '#ffe676') + path('M36 34 C24 32 16 36 20 42 C26 46 34 44 38 42 Z', '#ff9f43') + circle(48, 33, 3.5, INK, 0) + ellipse(53, 43, 5, 3, '#ffb1a8', 0) + stroke('M44 66 C52 80 70 78 76 66')),
};

// ---------- snacks ----------

const donut = (icing: string, sprinkles: string[]) =>
  wrap(
    circle(50, 52, 40, '#f3c689') +
      path('M13 50 C13 28 30 14 50 14 C70 14 87 28 87 50 C87 62 78 56 74 64 C70 74 62 62 54 68 C46 74 40 62 32 68 C24 72 13 62 13 50 Z', icing) +
      circle(50, 50, 13, '#fff9ef') +
      [[30, 34, 30], [48, 24, -20], [70, 34, 60], [76, 50, -50], [26, 52, 70], [62, 23, 10]]
        .map(([x, y, r], i) => group(`rotate(${r} ${x} ${y})`, `<rect x="${x - 4}" y="${y - 1.5}" width="8" height="3.5" rx="1.7" fill="${sprinkles[i % sprinkles.length]}"/>`))
        .join(''),
  );

const iceCream = (top: string) =>
  wrap(
    path('M28 50 L72 50 L50 96 Z', '#f3c689') +
      stroke('M36 58 L58 80 M64 58 L42 80', '#d99c52', 2) +
      path('M22 48 C14 40 22 28 32 30 C30 10 70 10 68 30 C78 28 86 40 78 48 C74 58 66 50 60 54 C54 60 46 52 40 55 C34 60 26 56 22 48 Z', top) +
      face(50, 34, 9) +
      circle(50, 10, 6, '#ff5d73', 2.5),
  );

const boba = (tea: string) =>
  wrap(
    stroke('M60 30 L72 4', '#ff8fab', 7) +
      path('M22 28 L78 28 L70 90 C69 96 31 96 30 90 Z', tea) +
      `<rect x="18" y="22" width="64" height="9" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="3"/>` +
      dots([[37, 85], [48, 88], [60, 84], [43, 77], [55, 76], [66, 76], [34, 75]], 4.5, '#6b4a3f') +
      face(50, 52, 11),
  );

const macaron = (c: string) =>
  wrap(
    `<rect x="14" y="45" width="72" height="17" rx="8" fill="#fff6df" stroke="${INK}" stroke-width="2.5"/>` +
      path('M10 46 C10 22 90 22 90 46 C90 52 10 52 10 46 Z', c) +
      path('M12 54 C20 48 26 58 34 53 C42 48 48 58 56 53 C64 48 72 58 88 54 C88 58 12 58 12 54 Z', '#fff6df', 2) +
      path('M10 60 C10 55 90 55 90 60 C90 86 10 86 10 60 Z', c) +
      face(50, 69, 12),
  );

const snacks: Record<string, string> = {
  donutPink: donut('#ff9ebb', ['#ffffff', '#ffe066', '#a8d5ff']),
  donutLilac: donut('#c9b6ff', ['#ffffff', '#ffb3c7', '#b7f0cf']),
  donutChoco: donut('#a9745a', ['#ffd1dc', '#fff1a8', '#c5e8ff']),
  iceCreamPink: iceCream('#ffb3c7'),
  iceCreamMint: iceCream('#bdf0d4'),
  iceCreamLilac: iceCream('#d6c6ff'),
  bobaMilk: boba('#f2d2b0'),
  bobaPink: boba('#ffd0dc'),
  bobaMatcha: boba('#d3ecb4'),
  macaronPink: macaron('#ffb9cb'),
  macaronMint: macaron('#bcebd2'),
  macaronLilac: macaron('#d3c4ff'),
  cake: wrap(path('M12 50 L62 32 L90 46 L90 82 L40 96 L12 80 Z', '#fff1dc') + path('M12 50 L62 32 L90 46 L40 62 Z', '#ffc2d1') + path('M12 64 L40 78 L90 62 L90 70 L40 86 L12 72 Z', '#ff9ebb', 2) + stroke('M40 62 L40 96') + circle(55, 36, 9, '#ff5d73') + stroke('M56 28 Q60 18 70 18', '#5c9468', 3)),
  cookie: wrap(circle(50, 50, 40, '#e9b872') + dots([[30, 32], [56, 24], [72, 44], [26, 58], [68, 70], [44, 78]], 5.5, '#8a5638') + face(50, 48, 12)),
  toast: wrap(path('M22 40 C6 34 14 12 34 16 C42 8 58 8 66 16 C86 12 94 34 78 40 L78 86 C78 90 74 92 70 92 L30 92 C26 92 22 90 22 86 Z', '#e9a85c') + path('M29 42 C18 36 24 22 38 24 C44 18 56 18 62 24 C76 22 82 36 71 42 L71 85 L29 85 Z', '#ffe9bd', 0) + ellipse(50, 70, 14, 9, '#ffd84d', 2.5) + face(50, 46, 11)),
  pancakes: wrap(ellipse(50, 82, 40, 10, '#e9b05f') + ellipse(50, 68, 38, 10, '#f3c27a') + ellipse(50, 54, 36, 10, '#e9b05f') + path('M20 52 C26 40 74 40 80 52 C76 56 72 50 70 62 C66 70 62 56 56 58 C48 60 46 52 38 56 C32 66 26 52 20 52 Z', '#a9633c') + `<rect x="42" y="34" width="18" height="13" rx="3" fill="#ffe676" stroke="${INK}" stroke-width="3" transform="rotate(-12 51 40)"/>` + face(50, 74, 12)),
  honey: wrap(path('M26 32 C10 44 12 90 34 92 L66 92 C88 90 90 44 74 32 Z', '#ffcf5c') + `<rect x="24" y="20" width="52" height="13" rx="6" fill="#e9a85c" stroke="${INK}" stroke-width="3"/>` + path('M30 33 C34 52 42 38 46 46 C50 56 58 42 62 36 L70 33 Z', '#ffa927', 2) + face(50, 66, 12)),
  milk: wrap(path('M26 36 L36 14 L66 14 L76 36 Z', '#bfe0ff') + path('M26 36 L76 36 L76 90 C76 93 74 94 71 94 L31 94 C28 94 26 93 26 90 Z', '#ffffff') + `<rect x="36" y="8" width="30" height="8" rx="2" fill="#a8d5ff" stroke="${INK}" stroke-width="3"/>` + `<rect x="27.5" y="76" width="47" height="12" fill="#ffc2d1"/>` + face(51, 55, 12)),
  teapot: wrap(path('M74 50 C98 44 98 74 72 72', 'none', 6) + path('M26 60 C16 56 14 40 4 34 L14 28 C22 36 26 44 32 46 Z', '#c9e4d6') + path('M22 62 C22 36 38 32 50 32 C62 32 78 36 78 62 C78 82 66 90 50 90 C34 90 22 82 22 62 Z', '#c9e4d6') + ellipse(50, 33, 17, 5, '#a9d4c0') + circle(50, 25, 5, '#ffb3c7') + face(50, 60, 12)),
  peach: wrap(path('M50 30 C26 14 8 38 14 60 C20 82 38 94 50 88 C62 94 80 82 86 60 C92 38 74 14 50 30 Z', '#ffbd9b') + path('M50 30 C52 14 66 8 80 12 C74 26 62 32 50 30 Z', '#9ccf9f') + stroke('M50 31 C44 42 44 50 48 56', '#e58f72', 2.5) + face(52, 62, 13)),
  lemon: wrap(path('M12 62 C8 56 14 52 18 50 C24 26 48 14 68 22 C74 18 84 14 86 22 C90 28 82 30 82 34 C92 60 68 86 40 80 C32 82 24 90 18 84 C12 78 20 70 12 62 Z', '#ffe45e') + path('M70 20 C74 8 88 6 94 10 C90 20 80 24 70 20 Z', '#9ccf9f', 2.5) + face(50, 50, 13)),
  watermelon: wrap(path('M6 38 L94 38 C94 66 74 90 50 90 C26 90 6 66 6 38 Z', '#7fcf9c') + path('M14 38 L86 38 C86 61 70 81 50 81 C30 81 14 61 14 38 Z', '#ff7b8f', 0) + dots([[28, 50], [72, 50], [38, 72], [62, 72]], 3, INK) + face(50, 55, 11)),
  avocado: wrap(path('M50 8 C66 8 66 28 76 44 C90 66 76 94 50 94 C24 94 10 66 24 44 C34 28 34 8 50 8 Z', '#7fa85e') + path('M50 15 C61 15 61 32 70 47 C82 66 70 87 50 87 C30 87 18 66 30 47 C39 32 39 15 50 15 Z', '#dff0a8', 0) + circle(50, 68, 15, '#b57a4e') + face(50, 40, 10)),
};

// ---------- sweet little things ----------

const balloon = (c: string) =>
  wrap(stroke('M50 74 C40 82 60 88 50 98', '#8d87a8', 2) + path('M50 72 L44 80 L56 80 Z', c, 2.5) + ellipse(50, 40, 30, 34, c) + stroke('M31 34 C32 24 38 16 47 14', '#ffffff', 5));
const gift = (box: string, ribbon: string) =>
  wrap(
    `<rect x="18" y="42" width="64" height="50" rx="4" fill="${box}" stroke="${INK}" stroke-width="3"/>` +
      `<rect x="12" y="30" width="76" height="16" rx="4" fill="${box}" stroke="${INK}" stroke-width="3"/>` +
      `<rect x="43" y="31.5" width="14" height="59" fill="${ribbon}"/>` +
      path('M50 30 C40 6 18 12 28 24 C34 30 44 30 50 30 Z', ribbon) +
      path('M50 30 C60 6 82 12 72 24 C66 30 56 30 50 30 Z', ribbon),
  );
const puffStar = (c: string) => wrap(path(STAR, c) + face(50, 52, 9));
const candyHeart = (c: string, mark: string) => wrap(path(HEART, c) + group('translate(31 27) scale(0.38)', path(mark === 'star' ? STAR : HEART, '#ffffff', 0)));

const sweet: Record<string, string> = {
  balloonPink: balloon('#ff9ebb'),
  balloonLilac: balloon('#c9b6ff'),
  balloonBlue: balloon('#a8d5ff'),
  balloonYellow: balloon('#ffe27a'),
  giftPink: gift('#ffc2d1', '#ff6f91'),
  giftMint: gift('#c4ecd8', '#ffb25c'),
  giftLilac: gift('#d9ccff', '#ffe27a'),
  starBlue: puffStar('#b5dcff'),
  starLilac: puffStar('#d6c6ff'),
  starMint: puffStar('#c1f0d6'),
  candyHeartPink: candyHeart('#ffb3c7', 'heart'),
  candyHeartMint: candyHeart('#b7ead0', 'star'),
  candyHeartYellow: candyHeart('#ffe58a', 'heart'),
  candyHeartBlue: candyHeart('#b3d8ff', 'star'),
};

export const ANIMAL_ART = animals;
export const SNACK_ART = snacks;
export const SWEET_ART = sweet;
