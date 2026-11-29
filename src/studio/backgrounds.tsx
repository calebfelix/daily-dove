import { useId } from 'react';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

type Pattern = 'dots' | 'gingham' | 'lined' | 'grid' | 'hearts' | 'stars' | 'checker' | 'daisies' | 'waves' | 'stripes';
export type Background = { id: string; label: string; colors: [string, string]; pattern?: Pattern; ink?: string };

export const BACKGROUNDS: Background[] = [
  { id: 'sky', label: 'Dove sky', colors: ['#d5e0ff', '#ffe1ec'] },
  { id: 'blush', label: 'Blush', colors: ['#ffe3ea', '#ffd0de'] },
  { id: 'sunrise', label: 'Sunrise', colors: ['#fff0b8', '#ffc2b0'] },
  { id: 'meadow', label: 'Meadow', colors: ['#e9f8d9', '#bfe6cf'] },
  { id: 'lilac', label: 'Lilac', colors: ['#efe6ff', '#cfc0fa'] },
  { id: 'paper', label: 'Paper', colors: ['#fffaf0', '#f8eedb'] },
  { id: 'white', label: 'White', colors: ['#ffffff', '#ffffff'] },
  { id: 'night', label: 'Starry night', colors: ['#1c2247', '#4a3d74'], pattern: 'dots', ink: '#ffffff55' },
  { id: 'dots', label: 'Polka dots', colors: ['#fff4f7', '#fff4f7'], pattern: 'dots', ink: '#ffc4d4' },
  { id: 'gingham', label: 'Gingham', colors: ['#f4f8ff', '#f4f8ff'], pattern: 'gingham', ink: '#9bb8f055' },
  { id: 'lined', label: 'Notebook', colors: ['#fffdf5', '#fffdf5'], pattern: 'lined', ink: '#b8cdf2' },
  { id: 'grid', label: 'Grid', colors: ['#fbfdf8', '#fbfdf8'], pattern: 'grid', ink: '#d3e3cc' },
  { id: 'hearts', label: 'Hearts', colors: ['#fff0f3', '#ffe6ee'], pattern: 'hearts', ink: '#ffb6c8' },
  { id: 'peachFuzz', label: 'Peach', colors: ['#ffe6d5', '#ffc9b0'] },
  { id: 'mintCream', label: 'Mint cream', colors: ['#e6fbf2', '#c2efdc'] },
  { id: 'cottonCandy', label: 'Cotton candy', colors: ['#ffd7ee', '#cfe3ff'] },
  { id: 'butterMilk', label: 'Buttermilk', colors: ['#fffbe0', '#ffefab'] },
  { id: 'ocean', label: 'Ocean', colors: ['#d4f2ff', '#a5d4f5'] },
  { id: 'grape', label: 'Grape', colors: ['#e8d8ff', '#b9a3ee'] },
  { id: 'matchaLatte', label: 'Matcha', colors: ['#eef3d8', '#cfdca6'] },
  { id: 'latte', label: 'Latte', colors: ['#f3e5d8', '#d9bfa8'] },
  { id: 'rosewood', label: 'Rosewood', colors: ['#f2c9cc', '#c98a94'] },
  { id: 'sage', label: 'Sage', colors: ['#dfe8da', '#b5c7ae'] },
  { id: 'goldenHour', label: 'Golden hour', colors: ['#ffe9a8', '#ff9fa0'] },
  { id: 'aurora', label: 'Aurora', colors: ['#c9f5e4', '#dccbff'] },
  { id: 'plumNight', label: 'Plum night', colors: ['#34204a', '#7a3f70'] },
  { id: 'forestNight', label: 'Forest night', colors: ['#12251d', '#2f5745'] },
  { id: 'blackboard', label: 'Blackboard', colors: ['#26262c', '#383842'] },
  { id: 'starsCream', label: 'Little stars', colors: ['#fff9e8', '#fff1d0'], pattern: 'stars', ink: '#f5c95c' },
  { id: 'starsNavy', label: 'Gold stars', colors: ['#1b2349', '#2e3a6e'], pattern: 'stars', ink: '#ffe08a' },
  { id: 'starsLilac', label: 'Lilac stars', colors: ['#f1ebff', '#e2d6ff'], pattern: 'stars', ink: '#ffffff' },
  { id: 'checkerPink', label: 'Pink checks', colors: ['#fff2f5', '#fff2f5'], pattern: 'checker', ink: '#ffd0dc' },
  { id: 'checkerLilac', label: 'Lilac checks', colors: ['#f7f3ff', '#f7f3ff'], pattern: 'checker', ink: '#ded2ff' },
  { id: 'checkerLatte', label: 'Latte checks', colors: ['#fbf3ea', '#fbf3ea'], pattern: 'checker', ink: '#e6cfb8' },
  { id: 'daisySage', label: 'Daisy field', colors: ['#cfdfc6', '#bcd2b2'], pattern: 'daisies', ink: '#ffffff' },
  { id: 'daisyPink', label: 'Pink daisies', colors: ['#ffd5df', '#ffc4d3'], pattern: 'daisies', ink: '#ffffff' },
  { id: 'daisyBlue', label: 'Blue daisies', colors: ['#cfe3ff', '#bcd6fa'], pattern: 'daisies', ink: '#ffffff' },
  { id: 'wavesPeach', label: 'Peach waves', colors: ['#fff0e4', '#fff0e4'], pattern: 'waves', ink: '#ffc8a8' },
  { id: 'wavesAqua', label: 'Sea waves', colors: ['#e5f8fa', '#e5f8fa'], pattern: 'waves', ink: '#a8dfe6' },
  { id: 'stripesPink', label: 'Candy stripes', colors: ['#fff6f8', '#fff6f8'], pattern: 'stripes', ink: '#ffd6e0' },
  { id: 'stripesSage', label: 'Sage stripes', colors: ['#f7faf4', '#f7faf4'], pattern: 'stripes', ink: '#d6e4cc' },
  { id: 'dotsBlue', label: 'Blue dots', colors: ['#f2f8ff', '#f2f8ff'], pattern: 'dots', ink: '#bcd8fb' },
  { id: 'dotsLatte', label: 'Latte dots', colors: ['#f8f0e6', '#f8f0e6'], pattern: 'dots', ink: '#d8bea4' },
  { id: 'ginghamPink', label: 'Pink gingham', colors: ['#fff7f9', '#fff7f9'], pattern: 'gingham', ink: '#f2a0b655' },
  { id: 'ginghamSage', label: 'Sage gingham', colors: ['#fafcf7', '#fafcf7'], pattern: 'gingham', ink: '#98b58a55' },
  { id: 'heartsRed', label: 'Love letters', colors: ['#fff8f2', '#fff1ea'], pattern: 'hearts', ink: '#e8838f' },
];

export const getBackground = (id: string) => BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS[0];

/** Backgrounds that need light text. */
export const DARK_BACKGROUNDS = new Set(['night', 'plumNight', 'forestNight', 'blackboard', 'starsNavy']);

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Fills its parent. Patterns are drawn as plain shapes in a 360 x 450 box so they export reliably. */
export function BackgroundArt({ id }: { id: string }) {
  const bg = getBackground(id);
  const gradientId = `bg${useId().replace(/\W/g, '')}`;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 360 450" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id={gradientId} x1="0" y1="0" x2="0.4" y2="1">
          <Stop offset="0" stopColor={bg.colors[0]} />
          <Stop offset="1" stopColor={bg.colors[1]} />
        </LinearGradient>
      </Defs>
      <Rect width={360} height={450} fill={`url(#${gradientId})`} />
      {bg.pattern === 'dots' &&
        range(140).map((i) => (
          <Circle key={i} cx={(i % 10) * 38 + (Math.floor(i / 10) % 2 ? 28 : 9)} cy={Math.floor(i / 10) * 34 + 12} r={bg.id === 'night' ? 1.2 + (i % 3) * 0.7 : 5} fill={bg.ink} />
        ))}
      {bg.pattern === 'gingham' && (
        <>
          {range(9).map((i) => <Rect key={`v${i}`} x={i * 44} y={0} width={22} height={450} fill={bg.ink} />)}
          {range(11).map((i) => <Rect key={`h${i}`} x={0} y={i * 44} width={360} height={22} fill={bg.ink} />)}
        </>
      )}
      {(bg.pattern === 'lined' || bg.pattern === 'grid') && range(16).map((i) => <Rect key={`h${i}`} x={0} y={30 + i * 28} width={360} height={1.2} fill={bg.ink} />)}
      {bg.pattern === 'grid' && range(13).map((i) => <Rect key={`v${i}`} x={12 + i * 28} y={0} width={1.2} height={450} fill={bg.ink} />)}
      {bg.pattern === 'lined' && <Rect x={34} y={0} width={1.5} height={450} fill="#f5b3bd" />}
      {bg.pattern === 'stars' &&
        range(48).map((i) => (
          <Path
            key={i}
            d="M0 -9 C1 -3 3 -1 9 0 C3 1 1 3 0 9 C-1 3 -3 1 -9 0 C-3 -1 -1 -3 0 -9 Z"
            transform={`translate(${(i % 6) * 64 + (Math.floor(i / 6) % 2 ? 46 : 16)} ${Math.floor(i / 6) * 58 + 24}) scale(${i % 3 ? 0.65 : 1})`}
            fill={bg.ink}
          />
        ))}
      {bg.pattern === 'checker' &&
        range(120).map((i) => ((i % 10) + Math.floor(i / 10)) % 2 === 0 && <Rect key={i} x={(i % 10) * 40} y={Math.floor(i / 10) * 40} width={40} height={40} fill={bg.ink} />)}
      {bg.pattern === 'daisies' &&
        range(30).map((i) => {
          const x = (i % 5) * 80 + (Math.floor(i / 5) % 2 ? 56 : 18);
          const y = Math.floor(i / 5) * 78 + 28;
          return (
            <G key={i} transform={`translate(${x} ${y})`}>
              {range(6).map((p) => (
                <Circle key={p} cx={Math.cos((p * Math.PI) / 3) * 8} cy={Math.sin((p * Math.PI) / 3) * 8} r={5.5} fill={bg.ink} />
              ))}
              <Circle r={4.5} fill="#ffd23f" />
            </G>
          );
        })}
      {bg.pattern === 'waves' &&
        range(14).map((i) => (
          <Path key={i} d={`M-10 ${i * 36 + 12} ${range(8).map((n) => `q 25 ${n % 2 ? 18 : -18} 50 0`).join(' ')}`} fill="none" stroke={bg.ink} strokeWidth={9} strokeLinecap="round" />
        ))}
      {bg.pattern === 'stripes' && range(10).map((i) => <Rect key={i} x={i * 38 + 8} y={0} width={18} height={450} fill={bg.ink} />)}
      {bg.pattern === 'hearts' &&
        range(56).map((i) => (
          <Path
            key={i}
            d="M0 12 C-9 6 -12 1 -12 -4 C-12 -11 -3 -13 0 -6 C3 -13 12 -11 12 -4 C12 1 9 6 0 12 Z"
            transform={`translate(${(i % 7) * 56 + (Math.floor(i / 7) % 2 ? 40 : 12)} ${Math.floor(i / 7) * 60 + 24}) scale(0.62)`}
            fill={bg.ink}
          />
        ))}
    </Svg>
  );
}
