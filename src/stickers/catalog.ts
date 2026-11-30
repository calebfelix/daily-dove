import { ART } from './art';
import { BLOOM_ART, SCRAPBOOK_ART, SKY_ART } from './packAesthetic';
import { ANIMAL_ART, SNACK_ART, SWEET_ART } from './packCute';
import { BOW_ART, BUTTERFLY_ART, COZY_ART, DOODLE_ART, FAITH_ART, FRUIT_ART, GARDEN_ART, HEART_ART, SEASON_ART, SEA_ART } from './packMore';

export const CATEGORIES = [
  'Faith', 'Aesthetic', 'Bows', 'Hearts', 'Flowers', 'Butterflies', 'Doodles', 'Cozy', 'Animals', 'Yummy',
  'Cute', 'Seasons', 'Sea', 'Sky', 'Nature', 'Words', 'Tape', 'Emoji',
] as const;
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
  // even more
  ['Jesus loves you', 'dancing', '#ffe0ea', '#a02a58'],
  ['Be Brave', 'chewy', '#dcebff', '#24508c'],
  ['Love One Another', 'caveat', '#ffe6d6', '#8c3f17'],
  ['Count it all joy', 'gochi', '#fff3b8', '#7a5a00'],
  ['Abide', 'cormorant', '#e5efe0', '#38552f'],
  ['Rejoice', 'pacifico', '#fde0f1', '#8a2468'],
  ['Wait on Him', 'sacramento', '#e8e6fb', '#40368c'],
  ['New Mercies', 'greatvibes', '#fff6e6', '#8a5a1c'],
  ['Forgiven', 'satisfy', '#dff3ef', '#1c655a'],
  ['Chosen', 'cinzel', '#f3e9d8', '#5c4320'],
  ['Redeemed', 'cinzel', '#f4dfe4', '#7c2340'],
  ['Delight', 'dancing', '#e6f6ff', '#1c5a7a'],
  ['Seek First', 'amatic', '#37474f', '#ffffff'],
  ['Be Thankful', 'kalam', '#ffe9c9', '#824a00'],
  ['Good Shepherd', 'caveat', '#eef6e4', '#40601f'],
  ['Light of the World', 'satisfy', '#fff7c2', '#6e5800'],
  ['Cast your cares', 'shadows', '#e3f0ff', '#24466e'],
  ['I am His', 'indie', '#ffdbe6', '#8c2450'],
  ['Fruit of the Spirit', 'patrick', '#ece3ff', '#4e3792'],
  ['Prayer changes things', 'gaegu', '#e0f4e6', '#215c36'],
  ['Keep Going', 'fredoka', '#ffd9c4', '#8c3a12'],
  ['Breathe', 'sacramento', '#e2f4f6', '#1d5b66'],
  ['Slow Down', 'shadows', '#f1ece2', '#4f4430'],
  ['His timing', 'caveat', '#f7e3f7', '#71307a'],
  ['Hello, sunshine', 'pacifico', '#fff0a6', '#8a5200'],
  ['pray about it', 'indie', '#d9ecff', '#1f4f86'],
  ['wow!', 'chewy', '#ffc2d4', '#86103a'],
  ['highlight!', 'gochi', '#f4ff9e', '#4d5600'],
  ['underline this', 'patrick', '#ffe2b0', '#7a4200'],
  ['re-read', 'typewriter', '#eee7dc', '#47382a'],
  ['IMPORTANT', 'typewriter', '#ffd6d6', '#8f1c1c'],
  ['SERMON', 'typewriter', '#e3e8f5', '#283a66'],
  ['promise of God', 'greatvibes', '#eaf0ff', '#31458c'],
  ['for hard days', 'kalam', '#e9eef2', '#39505f'],
  ['thankful for', 'amatic', '#ffe4ef', '#8c2a59'],
  ['ask Him', 'gaegu', '#e7ffd9', '#38600f'],
  ['mind blown', 'baloo', '#e9d9ff', '#512a8f'],
  ['so true', 'baloo', '#cff5e6', '#0f5c45'],
  ['hold on to this', 'dancing', '#ffeedd', '#85431a'],
  ['yes, Lord', 'satisfy', '#fbe3ff', '#6f1f80'],
  ['Day by Day', 'sniglet', '#dff0ff', '#1d4f7d'],
  ['Still & Know', 'cormorant', '#f0eee6', '#4a4530'],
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
  // even more
  ['#ff8fab', 'zigzag'],
  ['#c9b6ff', 'zigzag'],
  ['#a9c4a0', 'zigzag'],
  ['#d9a98a', 'zigzag'],
  ['#ffcf5c', 'gingham'],
  ['#86d2c4', 'gingham'],
  ['#a8453f', 'gingham'],
  ['#5f6fb0', 'gingham'],
  ['#55506e', 'gingham'],
  ['#ffcf5c', 'stripes'],
  ['#86d2c4', 'stripes'],
  ['#e8647a', 'stripes'],
  ['#c9b6ff', 'stripes'],
  ['#7a6a58', 'stripes'],
  ['#ffcf5c', 'hearts'],
  ['#86d2c4', 'hearts'],
  ['#a9c4a0', 'hearts'],
  ['#b98a6b', 'hearts'],
  ['#55506e', 'hearts'],
  ['#a8d5ff', 'daisy'],
  ['#ffcf5c', 'daisy'],
  ['#86d2c4', 'daisy'],
  ['#e8647a', 'daisy'],
  ['#55506e', 'daisy'],
  ['#ffcf5c', 'dots'],
  ['#86d2c4', 'dots'],
  ['#e8647a', 'dots'],
  ['#5f6fb0', 'dots'],
  ['#55506e', 'dots'],
  ['#ff9ebb', 'plain'],
  ['#a8d5ff', 'plain'],
  ['#c9b6ff', 'plain'],
  ['#ffe08a', 'plain'],
  ['#b7ead0', 'plain'],
  ['#b98a6b', 'plain'],
];

/** The first 16 words stay pills; later ones rotate through the other shapes. */
const shapeFor = (i: number): WordShape => (i < 16 ? 'pill' : (['pill', 'tag', 'label', 'outline'] as const)[i % 4]);

export const STICKERS: StickerDef[] = [
  ...art('Faith', ['dove', 'cross', 'crossBloom', 'bible', 'praying', 'candle', 'lamp', 'fish', 'crown', 'lamb', ...Object.keys(FAITH_ART)]),
  ...art('Bows', Object.keys(BOW_ART)),
  ...art('Hearts', Object.keys(HEART_ART)),
  ...art('Butterflies', Object.keys(BUTTERFLY_ART)),
  ...art('Doodles', Object.keys(DOODLE_ART)),
  ...art('Cozy', Object.keys(COZY_ART)),
  ...art('Seasons', Object.keys(SEASON_ART)),
  ...art('Sea', Object.keys(SEA_ART)),
  ...art('Nature', ['flowerPink', 'flowerLilac', 'flowerBlue', 'daisy', 'tulipPink', 'tulipGold', 'sprig', 'leaf', 'mushroom', 'butterflyPink', 'butterflyBlue', 'sun', 'cloud', 'rainCloud', 'rainbow', 'moon', 'star', 'starPink', 'sparkle', 'sparkles']),
  ...art('Aesthetic', Object.keys(SCRAPBOOK_ART)),
  ...art('Flowers', [...Object.keys(BLOOM_ART), ...Object.keys(GARDEN_ART)]),
  ...art('Animals', ['cat', 'bunny', 'bear', ...Object.keys(ANIMAL_ART)]),
  ...art('Yummy', ['strawberry', 'cherry', 'coffee', 'cupcake', ...Object.keys(SNACK_ART), ...Object.keys(FRUIT_ART)]),
  ...art('Cute', ['heartPink', 'heartRed', 'heartLilac', 'heartBlue', 'bow', 'envelope', ...Object.keys(SWEET_ART)]),
  ...art('Sky', Object.keys(SKY_ART)),
  ...WORDS.map(([text, fontId, bg, color], i): StickerDef => ({ id: `word-${i}`, category: 'Words', kind: 'word', text, fontId, bg, color, shape: shapeFor(i) })),
  ...TAPES.map(([color, pattern], i): StickerDef => ({ id: `tape-${i}`, category: 'Tape', kind: 'tape', color, pattern })),
];

const byId = new Map(STICKERS.map((s) => [s.id, s]));
/** Emoji come from the phone's keyboard, so they are not listed: the id carries the emoji itself. */
export const emojiId = (char: string) => `emoji-${char}`;

export function getSticker(id: string): StickerDef | undefined {
  if (id.startsWith('emoji-')) return { id, category: 'Emoji', kind: 'emoji', char: id.slice('emoji-'.length) };
  return byId.get(id);
}

if (__DEV__) {
  for (const s of STICKERS) if (s.kind === 'art' && !ART[s.id]) console.warn(`Missing sticker art: ${s.id}`);
}
