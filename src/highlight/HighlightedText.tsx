import { type ReactNode } from 'react';
import { Text, View, type TextStyle } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

import { highlightColor } from '@/constants/themes';
import { useStore } from '@/store/store';
import type { Highlight } from '@/store/types';
import { scribblePath, scribbleWidth, seedFrom, strengthOpacity, wavyPath } from './shapes';
import { useLineBoxes } from './useLineBoxes';

/** Room around the text so the drawn edges are not cut off. */
const PAD = 8;

type Props = {
  children: string;
  highlight?: Highlight;
  /** Must include lineHeight. */
  style: TextStyle & { lineHeight: number };
  /** Shown before the words and left unmarked, with its approximate width. */
  before?: ReactNode;
  beforeWidth?: number;
  after?: ReactNode;
  numberOfLines?: number;
  /** Keeps a scribble the same shape each time. */
  seed: string;
};

/** Text with a highlight: a plain box, or a wavy or scribbled mark drawn behind the words. */
export function HighlightedText({ children, highlight, style, before, beforeWidth = 0, after, numberOfLines, seed }: Props) {
  const { theme } = useStore();
  const { boxes, containerRef, markRef, onTextLayout } = useLineBoxes({ skip: beforeWidth, lineHeight: style.lineHeight, maxLines: numberOfLines });

  const color = highlight && highlightColor(highlight.color);
  const opacity = highlight ? strengthOpacity(highlight.strength, theme.dark) : 0;
  const drawn = color && highlight.style !== 'box' && boxes.length > 0;
  const width = Math.max(0, ...boxes.map((b) => b.x + b.width)) + PAD * 2;
  const height = Math.max(0, ...boxes.map((b) => b.y + b.height)) + PAD * 2;

  return (
    <View ref={containerRef} collapsable={false}>
      {drawn && (
        <View pointerEvents="none" style={{ position: 'absolute', left: -PAD, top: -PAD }}>
          <Svg width={width} height={height}>
            <G x={PAD} y={PAD}>
              {boxes.map((box, i) =>
                highlight.style === 'wavy' ? (
                  <Path key={i} d={wavyPath(box)} fill={color} fillOpacity={opacity} />
                ) : (
                  <Path
                    key={i}
                    d={scribblePath(box, seedFrom(`${seed}.${i}`))}
                    fill="none"
                    stroke={color}
                    strokeOpacity={opacity}
                    strokeWidth={scribbleWidth(box.height)}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ),
              )}
            </G>
          </Svg>
        </View>
      )}
      <Text style={style} numberOfLines={numberOfLines} onTextLayout={onTextLayout}>
        {before}
        {/* The box style is the text's own background; the alpha is added to the color as hex. */}
        <Text
          ref={markRef}
          style={color && highlight.style === 'box' ? { backgroundColor: color + Math.round(opacity * 255).toString(16).padStart(2, '0') } : undefined}>
          {children}
        </Text>
        {after}
      </Text>
    </View>
  );
}
