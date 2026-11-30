import { memo, useId, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, Line, Path, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useStore } from '@/store/store';
import { getPaper, type PaperTexture } from './papers';

const n = (v: number) => Math.round(v * 10) / 10;

/** The same seed always scatters the same way, so the paper does not shimmer when it redraws. */
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Many small dots written as one path, which is much cheaper to draw than separate shapes. */
function specks(width: number, height: number, count: number, radius: number, seed: number) {
  const next = random(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const r = radius * (0.4 + next() * 0.9);
    d += `M${n(next() * width)} ${n(next() * height)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0`;
  }
  return d;
}

/** Short curved paper fibers, also as one path. */
function fibers(width: number, height: number, count: number, length: number, seed: number) {
  const next = random(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const angle = next() * Math.PI * 2;
    const size = length * (0.4 + next());
    d += `M${n(next() * width)} ${n(next() * height)}q${n(Math.cos(angle) * size * 0.5 + (next() - 0.5) * 4)} ${n(Math.sin(angle) * size * 0.5 + (next() - 0.5) * 4)} ${n(Math.cos(angle) * size)} ${n(Math.sin(angle) * size)}`;
  }
  return d;
}

/** Soft round patches of color: x, y and radius as fractions of the page. */
function Blotches({ id, width, height, spots }: { id: string; width: number; height: number; spots: [number, number, number, string, number][] }) {
  return (
    <>
      <Defs>
        {spots.map(([, , , color, opacity], i) => (
          <RadialGradient key={i} id={`${id}-b${i}`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={opacity} />
            <Stop offset="0.65" stopColor={color} stopOpacity={opacity * 0.55} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        ))}
      </Defs>
      {spots.map(([x, y, r], i) => (
        <Ellipse key={i} cx={x * width} cy={y * height} rx={r * width} ry={r * width * 0.82} fill={`url(#${id}-b${i})`} />
      ))}
    </>
  );
}

/** Darker edges, as old paper has. */
function Edges({ id, width, height, color, opacity }: { id: string; width: number; height: number; color: string; opacity: number }) {
  return (
    <>
      <Defs>
        <RadialGradient id={`${id}-edge`} cx="50%" cy="50%" r="72%">
          <Stop offset="0.55" stopColor={color} stopOpacity={0} />
          <Stop offset="1" stopColor={color} stopOpacity={opacity} />
        </RadialGradient>
      </Defs>
      <Rect width={width} height={height} fill={`url(#${id}-edge)`} />
    </>
  );
}

function Texture({ texture, width, height, ink, dark, id }: { texture: PaperTexture; width: number; height: number; ink: string; dark: boolean; id: string }) {
  /** Roughly how many marks fit, so small samples and large pages look alike. */
  const area = (width * height) / 1000;
  const light = '#ffffff';
  const brown = dark ? '#d9b27a' : '#7a4a1e';
  const grain = (amount: number, opacity: number, color = ink, radius = 0.7, seed = 11) => (
    <Path d={specks(width, height, Math.round(area * amount), radius, seed)} fill={color} opacity={opacity} />
  );
  const hairs = (amount: number, opacity: number, color = ink, seed = 29) => (
    <Path d={fibers(width, height, Math.round(area * amount), 9, seed)} stroke={color} strokeWidth={0.7} strokeLinecap="round" fill="none" opacity={opacity} />
  );
  const tile = (size: number, children: React.ReactNode) => (
    <>
      <Defs>
        <Pattern id={`${id}-tile`} width={size} height={size} patternUnits="userSpaceOnUse">
          {children}
        </Pattern>
      </Defs>
      <Rect width={width} height={height} fill={`url(#${id}-tile)`} />
    </>
  );

  switch (texture) {
    case 'cotton':
      return (
        <>
          {grain(5, dark ? 0.2 : 0.24, ink, 0.8)}
          {grain(2, dark ? 0.06 : 0.9, light, 0.9, 71)}
          {hairs(0.7, 0.18)}
        </>
      );
    case 'recycled':
      return (
        <>
          {grain(1.8, 0.2, ink, 0.8)}
          {grain(0.15, 0.28, brown, 1.9, 43)}
          {hairs(1.3, 0.24, brown)}
          {hairs(0.6, 0.18, ink, 97)}
        </>
      );
    case 'linen':
      return (
        <>
          {tile(
            6,
            <>
              <Line x1={0} y1={1} x2={6} y2={1} stroke={ink} strokeWidth={0.8} opacity={0.09} />
              <Line x1={0} y1={4} x2={6} y2={4} stroke={ink} strokeWidth={0.5} opacity={0.05} />
              <Line x1={1.5} y1={0} x2={1.5} y2={6} stroke={ink} strokeWidth={0.8} opacity={0.08} />
              <Line x1={4.5} y1={0} x2={4.5} y2={6} stroke={ink} strokeWidth={0.5} opacity={0.04} />
            </>,
          )}
          {grain(0.8, 0.12)}
        </>
      );
    case 'watercolor': {
      const strength = dark ? 0.16 : 0.34;
      return (
        <>
          <Blotches
            id={id}
            width={width}
            height={height}
            spots={[
              [0.05, 0.08, 0.6, '#ffb6c9', strength],
              [0.98, 0.3, 0.55, '#a9d8ff', strength],
              [0.1, 0.62, 0.55, '#d6c2ff', strength],
              [0.9, 0.9, 0.65, '#bdeccb', strength],
              [0.55, 0.45, 0.4, '#ffe3a8', strength * 0.6],
            ]}
          />
          {grain(1.8, 0.09)}
        </>
      );
    }
    case 'parchment':
      return (
        <>
          <Blotches
            id={id}
            width={width}
            height={height}
            spots={[
              [0.2, 0.18, 0.45, '#b98a3e', 0.16],
              [0.85, 0.5, 0.4, '#b98a3e', 0.13],
              [0.3, 0.82, 0.5, '#b98a3e', 0.15],
              [0.7, 0.12, 0.3, '#fffaf0', dark ? 0.04 : 0.45],
              [0.55, 0.65, 0.35, '#fffaf0', dark ? 0.03 : 0.4],
            ]}
          />
          {grain(2.2, 0.15, brown)}
          {hairs(0.4, 0.13, brown)}
          <Edges id={id} width={width} height={height} color={dark ? '#000000' : '#8a5a1c'} opacity={0.3} />
        </>
      );
    case 'vintage': {
      const next = random(5);
      return (
        <>
          <Blotches
            id={id}
            width={width}
            height={height}
            spots={[
              [0.08, 0.3, 0.3, '#9a6a35', 0.2],
              [0.92, 0.08, 0.35, '#9a6a35', 0.18],
              [0.8, 0.76, 0.45, '#9a6a35', 0.17],
              [0.15, 0.95, 0.35, '#7d4f24', 0.2],
            ]}
          />
          {/* Small age spots, a few with a darker rim. */}
          {Array.from({ length: Math.round(area * 0.06) }, (_, i) => (
            <Circle key={i} cx={n(next() * width)} cy={n(next() * height)} r={n(1 + next() * 2.6)} fill={brown} opacity={n(0.08 + next() * 0.18)} />
          ))}
          {grain(2.6, 0.17, brown)}
          <Edges id={id} width={width} height={height} color={dark ? '#000000' : '#5c3410'} opacity={0.42} />
        </>
      );
    }
    case 'kraft':
      return (
        <>
          {grain(3.4, 0.24, brown, 0.7)}
          {grain(1.2, dark ? 0.08 : 0.4, '#fff3dc', 0.7, 83)}
          {hairs(1.3, 0.24, brown)}
          {hairs(0.5, dark ? 0.08 : 0.35, '#fff3dc', 61)}
        </>
      );
    case 'grid':
      return tile(22, <Path d="M22 0 H0 V22" stroke={ink} strokeWidth={1.2} fill="none" opacity={0.17} />);
    case 'dotted':
      return tile(20, <Circle cx={10} cy={10} r={1.3} fill={ink} opacity={0.24} />);
    case 'lined':
      // The rules are drawn with the text so they line up with it; this adds the red margin.
      return (
        <>
          <Line x1={13} y1={0} x2={13} y2={height} stroke="#e2788c" strokeWidth={1.2} opacity={0.55} />
          {grain(0.9, 0.08)}
        </>
      );
    default:
      return null;
  }
}

/** Fills its parent. It stays still while the text scrolls over it. */
export const PaperBackground = memo(function PaperBackground({ paperId }: { paperId: string }) {
  const { theme } = useStore();
  const [size, setSize] = useState({ width: 0, height: 0 });
  // Gradient and pattern names must be unique when several samples are on screen.
  const id = `paper${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const paper = getPaper(paperId);
  const background = paper.color ? paper.color[theme.dark ? 'dark' : 'light'] : theme.bg;

  return (
    <View
      pointerEvents="none"
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setSize((old) => (old.width === width && old.height === height ? old : { width, height }));
      }}
      style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: background, overflow: 'hidden' }}>
      {paper.id !== 'none' && size.width > 0 && (
        <Svg width={size.width} height={size.height}>
          <Texture texture={paper.id} width={size.width} height={size.height} ink={theme.text} dark={theme.dark} id={id} />
        </Svg>
      )}
    </View>
  );
});
