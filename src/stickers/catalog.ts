import { ART } from './art';

export const CATEGORIES = ['Faith', 'Nature', 'Cute', 'Words', 'Tape', 'Emoji'] as const;
export type Category = (typeof CATEGORIES)[number];

type Base = { id: string; category: Category };
export type StickerDef =
  | (Base & { kind: 'art' })
  | (Base & { kind: 'emoji'; char: string })
  | (Base & { kind: 'word'; text: string; fontId: string; bg: string; color: string })
  | (Base & { kind: 'tape'; color: string; pattern: 'plain' | 'stripes' | 'dots' | 'gingham' });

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
];

const TAPES: [string, 'plain' | 'stripes' | 'dots' | 'gingham'][] = [
  ['#ffb3c7', 'stripes'], ['#a8d5ff', 'gingham'], ['#c9b6ff', 'dots'], ['#b7e3bd', 'stripes'],
  ['#ffe08a', 'dots'], ['#ffc4a3', 'gingham'], ['#d9c3a0', 'plain'], ['#f2a6c9', 'gingham'],
];

const EMOJI = [
  '🕊️', '✝️', '🙏', '📖', '⛪', '🌿', '🌸', '🌷', '🌻', '🌹', '🌼', '🍀', '🌈', '☀️', '🌙', '⭐', '✨', '💫', '☁️', '❄️',
  '💖', '💕', '💛', '💙', '💜', '🤍', '🎀', '🦋', '🐝', '🐞', '🐣', '🐰', '🐱', '🐻', '🐑', '🦁', '🍓', '🍒', '🍑', '🍋',
  '🧁', '🍪', '☕', '🍵', '🕯️', '🔥', '💌', '📌', '✏️', '🎧', '👑', '⚓', '🌊', '⛰️', '🌱', '🍂', '🎉', '🥹', '😊', '🥰',
];

export const STICKERS: StickerDef[] = [
  ...art('Faith', ['dove', 'cross', 'crossBloom', 'bible', 'praying', 'candle', 'lamp', 'fish', 'crown', 'lamb']),
  ...art('Nature', ['flowerPink', 'flowerLilac', 'flowerBlue', 'daisy', 'tulipPink', 'tulipGold', 'sprig', 'leaf', 'mushroom', 'butterflyPink', 'butterflyBlue', 'sun', 'cloud', 'rainCloud', 'rainbow', 'moon', 'star', 'starPink', 'sparkle', 'sparkles']),
  ...art('Cute', ['heartPink', 'heartRed', 'heartLilac', 'heartBlue', 'bow', 'cat', 'bunny', 'bear', 'strawberry', 'cherry', 'coffee', 'cupcake', 'envelope']),
  ...WORDS.map(([text, fontId, bg, color], i): StickerDef => ({ id: `word-${i}`, category: 'Words', kind: 'word', text, fontId, bg, color })),
  ...TAPES.map(([color, pattern], i): StickerDef => ({ id: `tape-${i}`, category: 'Tape', kind: 'tape', color, pattern })),
  ...EMOJI.map((char): StickerDef => ({ id: `emoji-${char}`, category: 'Emoji', kind: 'emoji', char })),
];

const byId = new Map(STICKERS.map((s) => [s.id, s]));
export const getSticker = (id: string) => byId.get(id);

if (__DEV__) {
  for (const s of STICKERS) if (s.kind === 'art' && !ART[s.id]) console.warn(`Missing sticker art: ${s.id}`);
}
