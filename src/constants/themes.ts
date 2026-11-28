export type Theme = {
  id: string;
  label: string;
  dark: boolean;
  bg: string;
  card: string;
  text: string;
  muted: string;
  accent: string;
  onAccent: string;
  border: string;
};

const light = (id: string, label: string, bg: string, card: string, text: string, muted: string, accent: string, border: string): Theme =>
  ({ id, label, dark: false, bg, card, text, muted, accent, onAccent: '#ffffff', border });

// "Dove" is the Daily Dove brand theme and the default.
export const THEMES: Theme[] = [
  light('dove', 'Dove', '#f7f9ff', '#ffffff', '#2f3557', '#7f86a8', '#6c7fd8', '#e2e7fa'),
  light('cream', 'Cream', '#fdf8f0', '#ffffff', '#3b3330', '#948780', '#b5705b', '#eee3d6'),
  light('blossom', 'Blossom', '#fff2f5', '#ffffff', '#4a2e38', '#a57f8b', '#d9628a', '#f8dbe3'),
  light('lavender', 'Lavender', '#f5f2ff', '#ffffff', '#332e4d', '#847da6', '#7c66c9', '#e4defa'),
  light('sage', 'Sage', '#f1f6ee', '#ffffff', '#2d3a2c', '#778873', '#5f8a5b', '#dde8d8'),
  light('sepia', 'Sepia', '#f1e4cc', '#f8eeda', '#4b3a24', '#8c7555', '#8d5a2b', '#ddcaa8'),
  { id: 'dark', label: 'Dark', dark: true, bg: '#17151a', card: '#232027', text: '#ece7ee', muted: '#9c94a3', accent: '#e59ab2', onAccent: '#2b111b', border: '#35303b' },
  { id: 'midnight', label: 'Midnight', dark: true, bg: '#0f1626', card: '#19223a', text: '#e5eaf6', muted: '#8e99b5', accent: '#9db8ff', onAccent: '#0f1626', border: '#2a3552' },
];

export const HIGHLIGHTS = [
  { id: 'butter', color: '#ffe066' },
  { id: 'peach', color: '#ffb38a' },
  { id: 'rose', color: '#ff9ebb' },
  { id: 'lilac', color: '#c5a3ff' },
  { id: 'sky', color: '#8fd3ff' },
  { id: 'mint', color: '#8fe3b0' },
];

/** Translucent so verse text stays readable on both light and dark themes. */
export const highlightFill = (id: string, dark: boolean) => {
  const h = HIGHLIGHTS.find((x) => x.id === id);
  return h ? h.color + (dark ? '55' : '80') : 'transparent';
};
