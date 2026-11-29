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
  light('peach', 'Peach', '#fff4ec', '#ffffff', '#4a3028', '#a68275', '#d9704a', '#fadfd0'),
  light('strawberry', 'Strawberry Milk', '#fff0f1', '#fffafa', '#4b2830', '#a8737f', '#cf4f68', '#fbd5db'),
  light('matcha', 'Matcha', '#f3f6e9', '#fdfef8', '#34391f', '#7d8460', '#6f8538', '#e0e7c8'),
  light('mint', 'Mint', '#edf9f5', '#ffffff', '#203c34', '#6b8d82', '#2f9479', '#d4eee5'),
  light('sky', 'Cloudy Sky', '#eef7fd', '#ffffff', '#22384b', '#6c8799', '#3786bb', '#d6eaf7'),
  light('butter', 'Butter', '#fffbe8', '#ffffff', '#433a1c', '#958757', '#a97c0c', '#f4ebc2'),
  light('mocha', 'Mocha', '#f4ece6', '#fdf8f4', '#3d2d24', '#8d7566', '#8a5a40', '#e4d4c8'),
  light('coquette', 'Coquette', '#fdf3f4', '#ffffff', '#4a2432', '#a4707f', '#a8324f', '#f4d8de'),
  light('sepia', 'Sepia', '#f1e4cc', '#f8eeda', '#4b3a24', '#8c7555', '#8d5a2b', '#ddcaa8'),
  { id: 'dark', label: 'Dark', dark: true, bg: '#17151a', card: '#232027', text: '#ece7ee', muted: '#9c94a3', accent: '#e59ab2', onAccent: '#2b111b', border: '#35303b' },
  { id: 'plum', label: 'Plum', dark: true, bg: '#1f1424', card: '#2c1e33', text: '#f1e6f4', muted: '#a993b0', accent: '#d9a6ec', onAccent: '#2a1033', border: '#43304c' },
  { id: 'forest', label: 'Forest', dark: true, bg: '#101a15', card: '#1a2820', text: '#e4efe6', muted: '#8da596', accent: '#9fd6ad', onAccent: '#0f2517', border: '#2b3f33' },
  { id: 'cocoa', label: 'Cocoa', dark: true, bg: '#1d1512', card: '#2a1f1a', text: '#f3e8e0', muted: '#ab978a', accent: '#e8b48f', onAccent: '#33190a', border: '#40302a' },
  { id: 'midnight', label: 'Midnight', dark: true, bg: '#0f1626', card: '#19223a', text: '#e5eaf6', muted: '#8e99b5', accent: '#9db8ff', onAccent: '#0f1626', border: '#2a3552' },
];

export const HIGHLIGHTS = [
  { id: 'butter', color: '#ffe066' },
  { id: 'peach', color: '#ffb38a' },
  { id: 'rose', color: '#ff9ebb' },
  { id: 'lilac', color: '#c5a3ff' },
  { id: 'sky', color: '#8fd3ff' },
  { id: 'mint', color: '#8fe3b0' },
  { id: 'coral', color: '#ff8f8f' },
  { id: 'apricot', color: '#ffc66e' },
  { id: 'lime', color: '#d2ee6b' },
  { id: 'aqua', color: '#7fe6e0' },
  { id: 'periwinkle', color: '#a9b8ff' },
  { id: 'orchid', color: '#efa3ef' },
  { id: 'sand', color: '#e3caa0' },
  { id: 'stone', color: '#c3c6d1' },
];

/** Translucent so verse text stays readable on both light and dark themes. */
export const highlightFill = (id: string, dark: boolean) => {
  const h = HIGHLIGHTS.find((x) => x.id === id);
  return h ? h.color + (dark ? '55' : '80') : 'transparent';
};
