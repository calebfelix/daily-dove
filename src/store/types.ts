export type HighlightStyle = 'wavy' | 'box' | 'scribble';
export type HighlightStrength = 'light' | 'medium' | 'bold';
/** `color` is an id from HIGHLIGHTS. Verses highlighted together share a `group`. */
export type Highlight = { color: string; style: HighlightStyle; strength: HighlightStrength; group?: string };

export type Settings = {
  translation: string;
  themeId: string;
  /** The texture of the Bible page; an id from PAPERS. */
  paperId: string;
  fontId: string;
  fontSize: number;
  lineSpacing: number;
  /** Used for new highlights. */
  highlightStyle: HighlightStyle;
  highlightStrength: HighlightStrength;
  /** Raised when a default changes and saved settings should adopt it once. */
  defaultsVersion: number;
};

export type PhotoFrame = 'polaroid' | 'rounded' | 'circle' | 'plain';
/** `file` is a file name in the app's photo folder (a data URI in the web preview). */
export type PlacedPhoto = { file: string; ratio: number; frame: PhotoFrame };
export type TextStyleId = 'plain' | 'bubble' | 'note' | 'pink' | 'lilac' | 'mint' | 'dark';
export type PlacedText = { value: string; fontId: string; color: string; style: TextStyleId };

/** Anything placed on a card. Photos and text boxes carry their own content. */
export type PlacedSticker = {
  uid: string;
  photo?: PlacedPhoto;
  text?: PlacedText;
  stickerId: string;
  /** Center position as a fraction of the canvas, so designs look the same on every screen. */
  x: number;
  y: number;
  scale: number;
  /** Degrees. */
  rotation: number;
};

/** A sticker placed freely on the Bible page. It is saved under the verse it sits on. */
export type PageSticker = {
  uid: string;
  stickerId: string;
  /** Center across the page, as a fraction of its width. */
  x: number;
  /** Center below the top of its verse, in lines of text. */
  y: number;
  scale: number;
  /** Degrees. */
  rotation: number;
  /** Stacking order; the highest is on top. */
  z: number;
};

export type Design = {
  id: string;
  /** The card's verse, or the first of several. */
  verseKey: string;
  /** Set on a card with several verses: all their numbers in that chapter, in order. */
  verses?: number[];
  translation: string;
  backgroundId: string;
  fontId: string;
  textColor: string;
  textSize: number;
  stickers: PlacedSticker[];
  updatedAt: number;
};

export type Note = { text: string; updatedAt: number };

export type UserData = {
  settings: Settings;
  lastRead: { bookId: string; chapter: number };
  highlights: Record<string, Highlight>;
  bookmarks: Record<string, number>;
  notes: Record<string, Note>;
  verseStickers: Record<string, PageSticker[]>;
  designs: Record<string, Design>;
};

export const DEFAULT_DATA: UserData = {
  // Without a NIV key the app shows BSB instead (see store.tsx).
  settings: { translation: 'niv', themeId: 'dove', paperId: 'none', fontId: 'lora', fontSize: 19, lineSpacing: 1.6, highlightStyle: 'wavy', highlightStrength: 'medium', defaultsVersion: 2 },
  lastRead: { bookId: 'JOH', chapter: 1 },
  highlights: {},
  bookmarks: {},
  notes: {},
  verseStickers: {},
  designs: {},
};
