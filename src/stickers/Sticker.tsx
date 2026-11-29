import { Fragment, memo } from 'react';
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
      {def.pattern === 'hearts' &&
        range(7).map((i) => (
          <Path key={i} d="M0 8 C-6 4 -8 1 -8 -3 C-8 -8 -2 -9 0 -4 C2 -9 8 -8 8 -3 C8 1 6 4 0 8 Z" transform={`translate(${24 + i * 19} ${i % 2 ? 25 : 21})`} fill="#ffffff" opacity={0.9} />
        ))}
      {def.pattern === 'daisy' &&
        range(6).map((i) => (
          <Fragment key={i}>
            {range(6).map((p) => (
              <Circle key={p} cx={26 + i * 22 + Math.cos((p * Math.PI) / 3) * 5.5} cy={(i % 2 ? 26 : 18) + Math.sin((p * Math.PI) / 3) * 5.5} r={3.6} fill="#ffffff" />
            ))}
            <Circle cx={26 + i * 22} cy={i % 2 ? 26 : 18} r={3} fill="#ffd23f" />
          </Fragment>
        ))}
      {def.pattern === 'zigzag' &&
        [12, 27].map((y) => (
          <Path key={y} d={`M14 ${y + 7} ${range(11).map((i) => `L${26 + i * 12} ${i % 2 ? y + 7 : y}`).join(' ')}`} fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.8} />
        ))}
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
        backgroundColor: def.shape === 'outline' ? '#ffffff' : def.bg,
        borderRadius: def.shape === 'label' ? size * 0.08 : def.shape === 'tag' ? size * 0.16 : size,
        ...(def.shape === 'tag' ? { borderTopRightRadius: size * 0.5, borderBottomLeftRadius: size * 0.5 } : null),
        borderWidth: Math.max(1, size * (def.shape === 'outline' ? 0.05 : 0.03)),
        borderStyle: def.shape === 'label' ? 'dashed' : 'solid',
        // A dark word color on white, or the soft background color when the word itself is white.
        borderColor: def.shape === 'outline' ? (def.color === '#ffffff' ? def.bg : def.color) : def.shape === 'label' ? def.color : '#ffffff',
        paddingHorizontal: size * 0.2,
        paddingVertical: size * 0.04,
        boxShadow: '0px 1px 3px rgba(0,0,0,0.18)',
      }}>
      <Text allowFontScaling={false} numberOfLines={1} style={{ fontFamily: fontFamily(def.fontId), fontSize: size * 0.34, lineHeight: size * 0.54, color: def.shape === 'outline' && def.color === '#ffffff' ? def.bg : def.color }}>
        {def.text}
      </Text>
    </View>
  );
});
