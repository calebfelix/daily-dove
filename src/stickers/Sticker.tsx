import { memo } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Path, Rect, SvgXml } from 'react-native-svg';

import { fontFamily } from '@/constants/fonts';
import { ART } from './art';
import { getSticker, type StickerDef } from './catalog';

type Tape = Extract<StickerDef, { kind: 'tape' }>;

function WashiTape({ def, size }: { def: Tape; size: number }) {
  // Drawn in a 160 x 44 box with torn ends. Patterns are plain shapes so they also export to PNG.
  const range = (n: number) => Array.from({ length: n }, (_, i) => i);
  return (
    <Svg width={size * 1.6} height={size * 0.44} viewBox="0 0 160 44">
      <Path d="M4 2 L156 2 L150 9 L157 16 L150 23 L157 30 L150 37 L156 42 L4 42 L10 35 L3 28 L10 21 L3 14 L10 8 Z" fill={def.color} opacity={0.85} />
      {def.pattern === 'stripes' &&
        range(9).map((i) => <Path key={i} d={`M${14 + i * 16} 2 L${22 + i * 16} 2 L${8 + i * 16 + 6} 42 L${i * 16 + 6} 42 Z`} fill="#ffffff" opacity={0.45} />)}
      {def.pattern === 'dots' &&
        range(18).map((i) => <Circle key={i} cx={20 + Math.floor(i / 2) * 15} cy={i % 2 ? 31 : 14} r={3.5} fill="#ffffff" opacity={0.8} />)}
      {def.pattern === 'gingham' && (
        <>
          {range(7).map((i) => <Rect key={i} x={16 + i * 20} y={2} width={10} height={40} fill="#ffffff" opacity={0.38} />)}
          <Rect x={12} y={12} width={136} height={9} fill="#ffffff" opacity={0.38} />
          <Rect x={12} y={30} width={136} height={9} fill="#ffffff" opacity={0.38} />
        </>
      )}
    </Svg>
  );
}

/** Renders any sticker. `size` is the width of a square sticker; words and tape are wider. */
export const Sticker = memo(function Sticker({ id, size }: { id: string; size: number }) {
  const def = getSticker(id);
  if (!def) return null;

  if (def.kind === 'art') return <SvgXml xml={ART[def.id]} width={size} height={size} />;
  if (def.kind === 'tape') return <WashiTape def={def} size={size} />;
  if (def.kind === 'emoji') {
    return (
      <Text allowFontScaling={false} style={{ fontSize: size * 0.76, lineHeight: size, width: size, textAlign: 'center', color: '#000' }}>
        {def.char}
      </Text>
    );
  }
  return (
    <View
      style={{
        backgroundColor: def.bg,
        borderRadius: size,
        borderWidth: Math.max(1, size * 0.03),
        borderColor: '#ffffff',
        paddingHorizontal: size * 0.2,
        paddingVertical: size * 0.04,
        boxShadow: '0px 1px 3px rgba(0,0,0,0.18)',
      }}>
      <Text allowFontScaling={false} numberOfLines={1} style={{ fontFamily: fontFamily(def.fontId), fontSize: size * 0.34, lineHeight: size * 0.54, color: def.color }}>
        {def.text}
      </Text>
    </View>
  );
});
