import { BOOKS } from '@/data/books';
import { DEFAULT_DATA, type Design, type UserData } from './types';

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
  Array.isArray(v.stickers) &&
  v.stickers.every(
    (s) => isObject(s) && typeof s.uid === 'string' && typeof s.stickerId === 'string' &&
      ['x', 'y', 'scale', 'rotation'].every((k) => Number.isFinite(s[k])) &&
      (s.photo === undefined || isPhoto(s.photo)) &&
      (s.text === undefined || isText(s.text)),
  );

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

  const last = isObject(d.lastRead) ? d.lastRead : {};
  const book = BOOKS.find((b) => b.id === last.bookId);
  const chapter = Number(last.chapter);

  return {
    settings,
    lastRead: book && chapter >= 1 && chapter <= book.chapters ? { bookId: book.id, chapter } : DEFAULT_DATA.lastRead,
    highlights: pick(d.highlights, (v, k) => isVerseKey(k) && typeof v === 'string'),
    bookmarks: pick(d.bookmarks, (v, k) => isVerseKey(k) && typeof v === 'number'),
    notes: pick(d.notes, (v, k) => isVerseKey(k) && isObject(v) && typeof v.text === 'string' && typeof v.updatedAt === 'number'),
    verseStickers: pick(d.verseStickers, (v, k) => isVerseKey(k) && Array.isArray(v) && v.every((x) => typeof x === 'string')),
    designs: pick<Design>(d.designs, isDesign),
  };
}
