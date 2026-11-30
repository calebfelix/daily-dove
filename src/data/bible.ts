import { BOOKS, type Book } from './books';
import { LOADERS } from './loaders';
import { FALLBACK_TRANSLATION, TRANSLATIONS } from './translations';

// To add or change a version, see translations/README.md.
export { BOOKS, FALLBACK_TRANSLATION, TRANSLATIONS, type Book };

export const translationShort = (id: string) => TRANSLATIONS.find((t) => t.id === id)?.short ?? id.toUpperCase();

/**
 * The bundled translation to use where text must work offline (cards, journal, verse of the day).
 * NIV is online only and is shown in the reader alone.
 */
export const offlineTranslation = (id: string) => (TRANSLATIONS.some((t) => t.id === id) ? id : FALLBACK_TRANSLATION);

export const getBook = (id: string) => BOOKS.find((b) => b.id === id) ?? BOOKS[0];

/**
 * Verses of one chapter. Index 0 is verse 1; some translations leave a few verses empty.
 * A version that does not include this book returns an empty list, never another version's text.
 */
export function getChapter(translation: string, bookId: string, chapter: number): string[] {
  const load = LOADERS[offlineTranslation(translation)][getBook(bookId).id];
  return load?.()[chapter - 1] ?? [];
}

export const verseKey = (bookId: string, chapter: number, verse: number) => `${bookId}.${chapter}.${verse}`;

export function parseKey(key: string) {
  const [bookId, chapter, verse] = key.split('.');
  return { bookId, chapter: Number(chapter), verse: Number(verse) };
}

export function refLabel(key: string) {
  const { bookId, chapter, verse } = parseKey(key);
  return `${getBook(bookId).name} ${chapter}:${verse}`;
}

export const verseText = (translation: string, key: string) => {
  const { bookId, chapter, verse } = parseKey(key);
  return getChapter(translation, bookId, chapter)[verse - 1] ?? '';
};

const bookOrder = new Map(BOOKS.map((b, i) => [b.id, i]));

/** Sorts verse keys in Bible order. */
export function compareKeys(a: string, b: string) {
  const x = parseKey(a);
  const y = parseKey(b);
  return (bookOrder.get(x.bookId) ?? 0) - (bookOrder.get(y.bookId) ?? 0) || x.chapter - y.chapter || x.verse - y.verse;
}

/** The chapter before or after, crossing book boundaries. Null at either end of the Bible. */
export function adjacentChapter(bookId: string, chapter: number, step: 1 | -1) {
  const i = bookOrder.get(bookId) ?? 0;
  const next = chapter + step;
  if (next >= 1 && next <= BOOKS[i].chapters) return { bookId, chapter: next };
  const other = BOOKS[i + step];
  if (!other) return null;
  return { bookId: other.id, chapter: step === 1 ? 1 : other.chapters };
}
