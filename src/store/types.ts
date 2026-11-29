export type Settings = {
  translation: string;
  themeId: string;
  fontId: string;
  fontSize: number;
  lineSpacing: number;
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

export type Design = {
  id: string;
  verseKey: string;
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
  highlights: Record<string, string>;
  bookmarks: Record<string, number>;
  notes: Record<string, Note>;
  verseStickers: Record<string, string[]>;
  designs: Record<string, Design>;
};

export const DEFAULT_DATA: UserData = {
  // Without a NIV key the app shows BSB instead (see store.tsx).
  settings: { translation: 'niv', themeId: 'dove', fontId: 'lora', fontSize: 19, lineSpacing: 1.6, defaultsVersion: 2 },
  lastRead: { bookId: 'JOH', chapter: 1 },
  highlights: {},
  bookmarks: {},
  notes: {},
  verseStickers: {},
  designs: {},
};
