import { useRef, useState } from 'react';
import { View } from 'react-native';
import { GestureDetector, usePanGesture, usePinchGesture, useRotationGesture, useSimultaneousGestures, useTapGesture } from 'react-native-gesture-handler';

import { Sticker } from '@/stickers/Sticker';
import type { PlacedSticker } from '@/store/types';
import { CARD_BASE_WIDTH, STICKER_BASE_SIZE } from './DesignCard';

export const MIN_SCALE = 0.35;
export const MAX_SCALE = 4;
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Places a sticker centered on its (x, y) fraction of the card. */
function Placement({ item, width, height, children }: { item: PlacedSticker; width: number; height: number; children: React.ReactNode }) {
  // A large zero-offset box keeps wide stickers (words, tape) from being squeezed near the edges.
  const box = width * 2;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: item.x * width - box / 2, top: item.y * height - box / 2, width: box, height: box, alignItems: 'center', justifyContent: 'center' }}>
      {children}
    </View>
  );
}

const stickerSize = (item: PlacedSticker, width: number) => STICKER_BASE_SIZE * item.scale * (width / CARD_BASE_WIDTH);

export function StaticSticker({ item, width, height }: { item: PlacedSticker; width: number; height: number }) {
  return (
    <Placement item={item} width={width} height={height}>
      <View style={{ transform: [{ rotate: `${item.rotation}deg` }] }}>
        <Sticker id={item.stickerId} size={stickerSize(item, width)} />
      </View>
    </Placement>
  );
}

type Props = {
  item: PlacedSticker;
  width: number;
  height: number;
  selected: boolean;
  onSelect: () => void;
  onCommit: (patch: Partial<PlacedSticker>) => void;
};

/** One finger drags; two fingers pinch to resize and twist to rotate. */
export function DraggableSticker({ item, width, height, selected, onSelect, onCommit }: Props) {
  const [live, setLive] = useState<Partial<PlacedSticker> | null>(null);
  // The ref holds the newest values so overlapping gestures never read stale state.
  const draft = useRef<PlacedSticker>(item);
  const active = useRef(0);
  const current = { ...item, ...live };

  const begin = () => {
    if (active.current === 0) {
      draft.current = item;
      onSelect();
    }
    active.current += 1;
  };
  const change = (patch: Partial<PlacedSticker>) => {
    draft.current = { ...draft.current, ...patch };
    setLive(draft.current);
  };
  const end = () => {
    active.current = Math.max(0, active.current - 1);
    if (active.current > 0) return;
    const { x, y, scale, rotation } = draft.current;
    onCommit({ x, y, scale, rotation });
    setLive(null);
  };

  const pan = usePanGesture({
    runOnJS: true,
    minDistance: 2,
    averageTouches: true,
    onActivate: begin,
    onUpdate: (e) =>
      change({ x: clamp(draft.current.x + e.changeX / width, 0, 1), y: clamp(draft.current.y + e.changeY / height, 0, 1) }),
    onDeactivate: end,
  });
  const pinch = usePinchGesture({
    runOnJS: true,
    onActivate: begin,
    onUpdate: (e) => change({ scale: clamp(draft.current.scale * e.scaleChange, MIN_SCALE, MAX_SCALE) }),
    onDeactivate: end,
  });
  const rotate = useRotationGesture({
    runOnJS: true,
    onActivate: begin,
    onUpdate: (e) => change({ rotation: draft.current.rotation + (e.rotationChange * 180) / Math.PI }),
    onDeactivate: end,
  });
  const tap = useTapGesture({ runOnJS: true, onActivate: onSelect });
  const gesture = useSimultaneousGestures(pan, pinch, rotate, tap);

  return (
    <Placement item={current} width={width} height={height}>
      <GestureDetector gesture={gesture}>
        <View
          collapsable={false}
          accessibilityLabel="Sticker on card"
          style={{
            padding: 6,
            borderWidth: 1.5,
            borderStyle: 'dashed',
            borderRadius: 10,
            borderColor: selected ? '#6c7fd8' : 'transparent',
            transform: [{ rotate: `${current.rotation}deg` }],
          }}>
          <View pointerEvents="none">
            <Sticker id={current.stickerId} size={stickerSize(current, width)} />
          </View>
        </View>
      </GestureDetector>
    </Placement>
  );
}
