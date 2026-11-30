// The papers the Bible page can be printed on. They are all drawn in code, so there are no image files.

export type PaperTexture =
  | 'none'
  | 'cotton'
  | 'recycled'
  | 'linen'
  | 'watercolor'
  | 'parchment'
  | 'vintage'
  | 'kraft'
  | 'lined'
  | 'grid'
  | 'dotted';

export type Paper = {
  id: PaperTexture;
  label: string;
  /** A paper with its own color. Others take the theme's background. */
  color?: { light: string; dark: string };
  /** Draws a rule under every line of Bible text. */
  ruled?: boolean;
};

export const PAPERS: Paper[] = [
  { id: 'none', label: 'Plain' },
  { id: 'cotton', label: 'Cotton' },
  { id: 'recycled', label: 'Recycled' },
  { id: 'linen', label: 'Linen' },
  { id: 'watercolor', label: 'Watercolor' },
  { id: 'parchment', label: 'Parchment', color: { light: '#f5e9cc', dark: '#2b2518' } },
  { id: 'vintage', label: 'Vintage', color: { light: '#efe0c4', dark: '#2a2119' } },
  { id: 'kraft', label: 'Kraft', color: { light: '#d9bd94', dark: '#33271a' } },
  { id: 'lined', label: 'Lined', ruled: true },
  { id: 'grid', label: 'Grid' },
  { id: 'dotted', label: 'Dot journal' },
];

export const getPaper = (id: string) => PAPERS.find((p) => p.id === id) ?? PAPERS[0];
