import { BOOKS } from '@/data/books';
import { HIGHLIGHT_STRENGTHS, HIGHLIGHT_STYLES } from '@/highlight/shapes';
import { DEFAULT_DATA, type Design, type Highlight, type PageSticker, type UserData } from './types';

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

const isVerseKey = (key: string) => {
  const [bookId, chapter, verse] = key.split('.');
  return BOOKS.some((b) => b.id === bookId) && Number(chapter) >= 1 && Number(verse) >= 1;
};

function pick<T>(value: unknown, ok: (v: unknown, key: string) => boolean): Record<string, T> {
  if (!isObject(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([k, v]) => ok(v, k))) as Record<string, T>;
}

export const isPhotoName = (name: string) => /^[a-z0-9-]+\.(jpg|jpeg|png|webp|gif|heic|heif)$/i.test(name);

const isPhoto = (v: unknown) =>
  isObject(v) && typeof v.file === 'string' && (isPhotoName(v.file) || v.file.startsWith('data:image/')) && Number.isFinite(v.ratio) && typeof v.frame === 'string';

const isText = (v: unknown) => isObject(v) && ['value', 'fontId', 'color', 'style'].every((k) => typeof v[k] === 'string');

const isDesign = (v: unknown) =>
  isObject(v) &&
  ['id', 'verseKey', 'translation', 'backgroundId', 'fontId', 'textColor'].every((k) => typeof v[k] === 'string') &&
  isVerseKey(v.verseKey as string) &&
  Number.isFinite(v.textSize) &&
  Number.isFinite(v.updatedAt) &&
  (v.verses === undefined || (Array.isArray(v.verses) && v.verses.every((n) => Number.isInteger(n) && n >= 1))) &&
  Array.isArray(v.stickers) &&
  v.stickers.every(
    (s) => isObject(s) && typeof s.uid === 'string' && typeof s.stickerId === 'string' &&
      ['x', 'y', 'scale', 'rotation'].every((k) => Number.isFinite(s[k])) &&
      (s.photo === undefined || isPhoto(s.photo)) &&
      (s.text === undefined || isText(s.text)),
  );

const isPageSticker = (v: unknown): v is PageSticker =>
  isObject(v) && typeof v.uid === 'string' && typeof v.stickerId === 'string' && ['x', 'y', 'scale', 'rotation', 'z'].every((k) => Number.isFinite(v[k]));

/** Earlier versions saved only sticker names, shown in a row under the verse. */
function parsePageStickers(value: unknown): UserData['verseStickers'] {
  if (!isObject(value)) return {};
  const out: UserData['verseStickers'] = {};
  for (const [key, list] of Object.entries(value)) {
    if (!isVerseKey(key) || !Array.isArray(list)) continue;
    const stickers = list.flatMap((item, i): PageSticker[] => {
      if (typeof item !== 'string') return isPageSticker(item) ? [item] : [];
      // The id is built from the position, so restoring an old backup twice does not duplicate it.
      return [{ uid: `old-${key}-${i}`, stickerId: item, x: 0.86 - (i % 6) * 0.13, y: 1, scale: 0.8, rotation: i % 2 ? 6 : -6, z: i }];
    });
    if (stickers.length) out[key] = stickers;
  }
  return out;
}

const knownStyle = (v: unknown) => HIGHLIGHT_STYLES.find((s) => s.id === v)?.id;
const knownStrength = (v: unknown) => HIGHLIGHT_STRENGTHS.find((s) => s.id === v)?.id;

/** Earlier versions saved only the color; those highlights take the default style. */
function parseHighlights(value: unknown): UserData['highlights'] {
  if (!isObject(value)) return {};
  const out: UserData['highlights'] = {};
  for (const [key, item] of Object.entries(value)) {
    const saved: Record<string, unknown> | null = typeof item === 'string' ? { color: item } : isObject(item) ? item : null;
    if (!isVerseKey(key) || !saved || typeof saved.color !== 'string') continue;
    const highlight: Highlight = {
      color: saved.color,
      style: knownStyle(saved.style) ?? DEFAULT_DATA.settings.highlightStyle,
      strength: knownStrength(saved.strength) ?? DEFAULT_DATA.settings.highlightStrength,
      ...(typeof saved.group === 'string' && { group: saved.group }),
    };
    out[key] = highlight;
  }
  return out;
}

/** Reads saved or imported data, dropping anything malformed so a bad backup cannot crash the app. */
export function parseUserData(raw: unknown): UserData {
  const d = isObject(raw) ? raw : {};
  const s = isObject(d.settings) ? d.settings : {};
  const settings = Object.fromEntries(
    Object.entries(DEFAULT_DATA.settings).map(([k, fallback]) => [k, typeof s[k] === typeof fallback ? s[k] : fallback]),
  ) as UserData['settings'];
  // Settings saved before NIV became the default switch to it once. Later choices are kept.
  if (s.defaultsVersion !== DEFAULT_DATA.settings.defaultsVersion) {
    settings.translation = DEFAULT_DATA.settings.translation;
    settings.defaultsVersion = DEFAULT_DATA.settings.defaultsVersion;
  }

  settings.highlightStyle = knownStyle(settings.highlightStyle) ?? DEFAULT_DATA.settings.highlightStyle;
  settings.highlightStrength = knownStrength(settings.highlightStrength) ?? DEFAULT_DATA.settings.highlightStrength;

  const last = isObject(d.lastRead) ? d.lastRead : {};
  const book = BOOKS.find((b) => b.id === last.bookId);
  const chapter = Number(last.chapter);

  return {
    settings,
    lastRead: book && chapter >= 1 && chapter <= book.chapters ? { bookId: book.id, chapter } : DEFAULT_DATA.lastRead,
    highlights: parseHighlights(d.highlights),
    bookmarks: pick(d.bookmarks, (v, k) => isVerseKey(k) && typeof v === 'number'),
    notes: pick(d.notes, (v, k) => isVerseKey(k) && isObject(v) && typeof v.text === 'string' && typeof v.updatedAt === 'number'),
    verseStickers: parsePageStickers(d.verseStickers),
    designs: pick<Design>(d.designs, isDesign),
  };
}
