// Web preview version: react-native-web has no onTextLayout, so the lines are read from the page.
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import type { Text, TextLayoutEvent, View } from 'react-native';

import type { LineBoxOptions } from './useLineBoxes';
import type { LineBox } from './shapes';

export function useLineBoxes({ lineHeight, maxLines }: LineBoxOptions) {
  const [boxes, setBoxes] = useState<LineBox[]>([]);
  const containerRef = useRef<ComponentRef<typeof View>>(null);
  const markRef = useRef<ComponentRef<typeof Text>>(null);

  const measure = () => {
    const container = containerRef.current as unknown as HTMLElement | null;
    const mark = markRef.current as unknown as HTMLElement | null;
    if (!container || !mark) return;
    const origin = container.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(mark);
    const lines: LineBox[] = [];
    for (const r of Array.from(range.getClientRects())) {
      if (r.width < 1) continue;
      const middle = r.top + r.height / 2 - origin.top;
      const same = lines.find((l) => Math.abs(l.y + l.height / 2 - middle) < lineHeight / 2);
      const x = r.left - origin.left;
      if (!same) lines.push({ x, y: middle - lineHeight / 2, width: r.width, height: lineHeight });
      else {
        const right = Math.max(same.x + same.width, x + r.width);
        same.x = Math.min(same.x, x);
        same.width = right - same.x;
      }
    }
    const next = lines.slice(0, maxLines);
    setBoxes((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
  };

  // Runs after every render (the text or font may have changed) and whenever the width changes.
  useEffect(() => {
    measure();
    const container = containerRef.current as unknown as HTMLElement | null;
    if (!container) return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  });

  const onTextLayout: ((e: TextLayoutEvent) => void) | undefined = undefined;
  return { boxes, containerRef, markRef, onTextLayout };
}
