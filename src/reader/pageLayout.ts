// Where stickers sit on a Bible page. A sticker is tied to a verse, so it stays with that verse
// when the font, text size or screen width changes the way the text wraps.
import type { PageSticker, UserData } from '@/store/types';

export type PlacedOnPage = PageSticker & { verseKey: string };

/** The measured chapter: the top and height of every verse, in page pixels. */
export type PageMetrics = { width: number; tops: number[]; heights: number[]; bottom: number };

/** Returns null until every verse that is drawn has been measured. */
export function measurePage(
  verses: string[],
  width: number,
  headerHeight: number,
  rowHeights: Record<number, number>,
): PageMetrics | null {
  if (!width || !verses.length) return null;
  const tops: number[] = [];
  const heights: number[] = [];
  let y = headerHeight;
  for (let i = 0; i < verses.length; i++) {
    const height = verses[i] ? rowHeights[i] : 0;
    if (height === undefined) return null;
    tops.push(y);
    heights.push(height);
    y += height;
  }
  return { width, tops, heights, bottom: y };
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** The sticker's center in page pixels. */
export function toPoint(item: PlacedOnPage, page: PageMetrics, lineHeight: number) {
  // A version with fewer verses keeps the sticker on its last verse.
  const index = clamp(Number(item.verseKey.split('.')[2]) - 1, 0, page.tops.length - 1);
  return {
    x: item.x * page.width,
    y: clamp(page.tops[index] + item.y * lineHeight, 0, page.bottom),
  };
}

/** The reverse: ties a point on the page to the verse under it. */
export function toAnchor(chapterKey: string, point: { x: number; y: number }, page: PageMetrics, lineHeight: number) {
  const y = clamp(point.y, 0, page.bottom);
  let index = -1;
  for (let i = 0; i < page.tops.length; i++) {
    if (page.heights[i] > 0 && (index < 0 || page.tops[i] <= y)) index = i;
  }
  index = Math.max(0, index);
  return {
    verseKey: `${chapterKey}.${index + 1}`,
    x: clamp(point.x / page.width, 0, 1),
    y: (y - page.tops[index]) / lineHeight,
  };
}

/** Every sticker in one chapter ("JOH.3"), bottom layer first. */
export function chapterStickers(all: UserData['verseStickers'], chapterKey: string): PlacedOnPage[] {
  const prefix = `${chapterKey}.`;
  return Object.entries(all)
    .filter(([key]) => key.startsWith(prefix))
    .flatMap(([verseKey, list]) => list.map((s) => ({ ...s, verseKey })))
    .sort((a, b) => a.z - b.z);
}

/** Adds or replaces one sticker, moving it to another verse if its anchor changed. */
export function putSticker(all: UserData['verseStickers'], item: PlacedOnPage): UserData['verseStickers'] {
  const next = removeSticker(all, item.uid);
  const { verseKey, ...sticker } = item;
  next[verseKey] = [...(next[verseKey] ?? []), sticker];
  return next;
}

export function removeSticker(all: UserData['verseStickers'], uid: string): UserData['verseStickers'] {
  const next: UserData['verseStickers'] = {};
  for (const [key, list] of Object.entries(all)) {
    const kept = list.filter((s) => s.uid !== uid);
    if (kept.length) next[key] = kept;
  }
  return next;
}
