// Phone version: React Native reports where each line of text landed.
import { useRef, useState, type ComponentRef } from 'react';
import type { Text, TextLayoutEvent, View } from 'react-native';

import type { LineBox } from './shapes';

export type LineBoxOptions = {
  /** Width of what comes before the highlighted words on the first line, such as the verse number. */
  skip: number;
  lineHeight: number;
  maxLines?: number;
};

export function useLineBoxes({ skip, maxLines }: LineBoxOptions) {
  const [lines, setLines] = useState<LineBox[]>([]);
  const containerRef = useRef<ComponentRef<typeof View>>(null);
  const markRef = useRef<ComponentRef<typeof Text>>(null);

  const onTextLayout = (e: TextLayoutEvent) => {
    const next = e.nativeEvent.lines.map(({ x, y, width, height }) => ({ x, y, width, height }));
    setLines((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
  };

  const boxes = lines
    .slice(0, maxLines)
    .map((line, i) => (i === 0 ? { ...line, x: line.x + skip, width: line.width - skip } : line))
    .filter((line) => line.width > 1);

  return { boxes, containerRef, markRef, onTextLayout };
}
