import { ART } from './art';
import { BLOOM_ART, SCRAPBOOK_ART, SKY_ART } from './packAesthetic';
import { ANIMAL_ART, SNACK_ART, SWEET_ART } from './packCute';

export const CATEGORIES = ['Faith', 'Aesthetic', 'Flowers', 'Animals', 'Yummy', 'Cute', 'Sky', 'Nature', 'Words', 'Tape', 'Emoji'] as const;
export type Category = (typeof CATEGORIES)[number];

type Base = { id: string; category: Category };
export type TapePattern = 'plain' | 'stripes' | 'dots' | 'gingham' | 'hearts' | 'zigzag' | 'daisy';
export type WordShape = 'pill' | 'tag' | 'label' | 'outline';
export type StickerDef =
  | (Base & { kind: 'art' })
  | (Base & { kind: 'emoji'; char: string })
  | (Base & { kind: 'word'; text: string; fontId: string; bg: string; color: string; shape: WordShape })
  | (Base & { kind: 'tape'; color: string; pattern: TapePattern });

const art = (category: Category, ids: string[]): StickerDef[] => ids.map((id) => ({ id, category, kind: 'art' as const }));

const WORDS: [string, string, string, string][] = [
  // text, font, background, text color
  ['Amen', 'pacifico', '#ffe0ea', '#b83e6b'],
  ['Pray', 'chewy', '#e3dcff', '#5842a8'],
  ['Grace', 'dancing', '#fff1c2', '#8a5d00'],
  ['Be Still', 'caveat', '#dcf1e2', '#2f6b45'],
  ['Blessed', 'satisfy', '#dcebff', '#2a548f'],
  ['Hope', 'fredoka', '#ffd9c7', '#9c4521'],
  ['Joy!', 'chewy', '#fff1c2', '#c2550c'],
  ['Faith', 'greatvibes', '#ffffff', '#4c5aa8'],
  ['Loved', 'sniglet', '#ffcbd8', '#8f2147'],
  ['Trust Him', 'shadows', '#ffffff', '#2f3557'],
  ['He is good', 'gochi', '#e8f7d9', '#45661f'],
  ['Thank You, God', 'kalam', '#fde2ff', '#7b2d84'],
  ['REMEMBER', 'typewriter', '#f3ead8', '#4b3a24'],
  ['my fav verse', 'indie', '#fff6a8', '#524a00'],
  ['Promise', 'sacramento', '#e6e9ff', '#3b3f8f'],
  ['Fear Not', 'amatic', '#2f3557', '#ffffff'],
  // more
  ['Be Kind', 'gochi', '#ffe3ec', '#9d2f5c'],
  ['Choose Joy', 'satisfy', '#fff0c9', '#9a5b00'],
  ['Pray First', 'sniglet', '#e4f0ff', '#27548f'],
  ['God Is Love', 'dancing', '#ffffff', '#c2486c'],
  ['Walk by Faith', 'caveat', '#efe7dc', '#5a4632'],
  ['Saved by Grace', 'greatvibes', '#f6e7ef', '#7a3558'],
  ['He Is Risen', 'cinzel', '#fff7e0', '#7a5a12'],
  ['Child of God', 'pacifico', '#e9e3ff', '#523b9e'],
  ['Gratitude', 'sacramento', '#e6f0e2', '#41613a'],
  ['Peace', 'fredoka', '#d9f2ee', '#1f6b60'],
  ['Strength', 'cinzel', '#e8e4f2', '#3d3466'],
  ['Mercy', 'cormorant', '#fbeee6', '#8a4a2c'],
  ['Shine', 'chewy', '#fff3a8', '#8a6500'],
  ['Bloom', 'dancing', '#ffd9e4', '#8f2f55'],
  ['Selah', 'cormorant', '#eef1fb', '#3b457c'],
  ['Hallelujah', 'satisfy', '#fde3c8', '#8c4a14'],
  ['so good!', 'shadows', '#d8f3ff', '#14566e'],
  ['note to self', 'indie', '#fff6c7', '#5c4f00'],
  ['read again', 'patrick', '#ffe0d6', '#8f3418'],
  ['answered prayer', 'kalam', '#e3f6de', '#2f5f25'],
  ['today I learned', 'gaegu', '#f1e6ff', '#583a86'],
  ['MEMORIZE', 'typewriter', '#ffffff', '#33303f'],
  ['PRAYER LIST', 'typewriter', '#f4ead8', '#5a4528'],
  ['key verse', 'caveat', '#ffd1dc', '#7d1f3d'],
  ['sunday notes', 'amatic', '#dfe8d8', '#34502a'],
  ['morning devo', 'gochi', '#ffe9b8', '#7a4d00'],
  ['rest in Him', 'sacramento', '#dfeaf7', '#2c4a70'],
  ['you are enough', 'indie', '#f9e1ef', '#823465'],
  ['wow, God', 'sniglet', '#ffdfb8', '#8a4300'],
  ['love this', 'chewy', '#ffc9dc', '#8c1f4c'],
  ['xoxo, God', 'pacifico', '#ffffff', '#d4587a'],
  ['God \u2665 you', 'baloo', '#ffe0e0', '#a8323c'],
];

const TAPES: [string, TapePattern][] = [
  ['#ffb3c7', 'stripes'], ['#a8d5ff', 'gingham'], ['#c9b6ff', 'dots'], ['#b7e3bd', 'stripes'],
  ['#ffe08a', 'dots'], ['#ffc4a3', 'gingham'], ['#d9c3a0', 'plain'], ['#f2a6c9', 'gingham'],
  // more
  ['#ff9ebb', 'hearts'], ['#c9b6ff', 'hearts'], ['#e8647a', 'hearts'], ['#a8d5ff', 'hearts'],
  ['#b7e3bd', 'daisy'], ['#ffb3c7', 'daisy'], ['#b9a6ee', 'daisy'], ['#d9a98a', 'daisy'],
  ['#ffcf5c', 'zigzag'], ['#86d2c4', 'zigzag'], ['#f29b9b', 'zigzag'], ['#9fb4ee', 'zigzag'],
  ['#b98a6b', 'gingham'], ['#9db89a', 'gingham'], ['#e8647a', 'gingham'], ['#8f9ad6', 'stripes'],
  ['#d9a98a', 'stripes'], ['#f2c6d4', 'plain'], ['#c7d8c2', 'plain'], ['#cdd6f2', 'plain'],
  ['#b9a89a', 'dots'], ['#ff8fab', 'dots'], ['#7fb2ee', 'dots'], ['#a8c9a0', 'dots'],
];

const EMOJI = [
  '🕊️', '✝️', '🙏', '📖', '⛪', '🌿', '🌸', '🌷', '🌻', '🌹', '🌼', '🍀', '🌈', '☀️', '🌙', '⭐', '✨', '💫', '☁️', '❄️',
  '💖', '💕', '💛', '💙', '💜', '🤍', '🎀', '🦋', '🐝', '🐞', '🐣', '🐰', '🐱', '🐻', '🐑', '🦁', '🍓', '🍒', '🍑', '🍋',
  '🧁', '🍪', '☕', '🍵', '🕯️', '🔥', '💌', '📌', '✏️', '🎧', '👑', '⚓', '🌊', '⛰️', '🌱', '🍂', '🎉', '🥹', '😊', '🥰',
  '🩷', '🧡', '💚', '🩵', '🤎', '🖤', '💗', '💞', '💘', '❤️‍🩹', '🫶', '🤲', '👐', '🙌', '✨', '🌟', '🌠', '🪐', '🌤️', '⛅',
  '🌧️', '⛈️', '❄️', '☃️', '🌸', '💮', '🏵️', '🪷', '🌺', '💐', '🪻', '🥀', '🌵', '🌴', '🌲', '🌾', '☘️', '🍃', '🍁', '🪴',
  '🐶', '🐭', '🐹', '🦊', '🐼', '🐨', '🐯', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🦆', '🦉', '🦄', '🐴', '🐢', '🐙',
  '🐠', '🐬', '🐳', '🦢', '🦩', '🐿️', '🦔', '🦥', '🦦', '🐾', '🍎', '🍐', '🍊', '🍇', '🫐', '🍉', '🍌', '🥝', '🥑', '🥐',
  '🥯', '🥞', '🧇', '🍞', '🍯', '🍰', '🎂', '🍩', '🍫', '🍬', '🍭', '🍡', '🍨', '🍧', '🧋', '🥛', '🫖', '🥤', '🎈', '🎁',
  '🪩', '🧸', '🪞', '🛁', '🕰️', '📚', '📓', '📔', '📝', '🖋️', '🖍️', '📎', '🔖', '🗝️', '💍', '💎', '👓', '🎀', '🪄', '🧵',
  '🎵', '🎶', '🎹', '🎸', '📷', '💻', '📱', '✈️', '🗺️', '🏡', '🛖', '🏕️', '🌅', '🌄', '🌃', '🌌', '🕊', '✝', '☦️', '📿',
];

/** The first 16 words stay pills; later ones rotate through the other shapes. */
const shapeFor = (i: number): WordShape => (i < 16 ? 'pill' : (['pill', 'tag', 'label', 'outline'] as const)[i % 4]);

export const STICKERS: StickerDef[] = [
  ...art('Faith', ['dove', 'cross', 'crossBloom', 'bible', 'praying', 'candle', 'lamp', 'fish', 'crown', 'lamb']),
  ...art('Nature', ['flowerPink', 'flowerLilac', 'flowerBlue', 'daisy', 'tulipPink', 'tulipGold', 'sprig', 'leaf', 'mushroom', 'butterflyPink', 'butterflyBlue', 'sun', 'cloud', 'rainCloud', 'rainbow', 'moon', 'star', 'starPink', 'sparkle', 'sparkles']),
  ...art('Aesthetic', Object.keys(SCRAPBOOK_ART)),
  ...art('Flowers', Object.keys(BLOOM_ART)),
  ...art('Animals', ['cat', 'bunny', 'bear', ...Object.keys(ANIMAL_ART)]),
  ...art('Yummy', ['strawberry', 'cherry', 'coffee', 'cupcake', ...Object.keys(SNACK_ART)]),
  ...art('Cute', ['heartPink', 'heartRed', 'heartLilac', 'heartBlue', 'bow', 'envelope', ...Object.keys(SWEET_ART)]),
  ...art('Sky', Object.keys(SKY_ART)),
  ...WORDS.map(([text, fontId, bg, color], i): StickerDef => ({ id: `word-${i}`, category: 'Words', kind: 'word', text, fontId, bg, color, shape: shapeFor(i) })),
  ...TAPES.map(([color, pattern], i): StickerDef => ({ id: `tape-${i}`, category: 'Tape', kind: 'tape', color, pattern })),
  ...[...new Set(EMOJI)].map((char): StickerDef => ({ id: `emoji-${char}`, category: 'Emoji', kind: 'emoji', char })),
];

const byId = new Map(STICKERS.map((s) => [s.id, s]));
export const getSticker = (id: string) => byId.get(id);

if (__DEV__) {
  for (const s of STICKERS) if (s.kind === 'art' && !ART[s.id]) console.warn(`Missing sticker art: ${s.id}`);
}
