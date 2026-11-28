import { useId } from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

type Pattern = 'dots' | 'gingham' | 'lined' | 'grid' | 'hearts';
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
];

export const getBackground = (id: string) => BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS[0];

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
