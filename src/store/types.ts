export type Settings = {
  translation: string;
  themeId: string;
  fontId: string;
  fontSize: number;
  lineSpacing: number;
};

export type PlacedSticker = {
  uid: string;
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
  settings: { translation: 'bsb', themeId: 'dove', fontId: 'lora', fontSize: 19, lineSpacing: 1.6 },
  lastRead: { bookId: 'JOH', chapter: 1 },
  highlights: {},
  bookmarks: {},
  notes: {},
  verseStickers: {},
  designs: {},
};
