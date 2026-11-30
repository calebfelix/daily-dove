import Ionicons from '@expo/vector-icons/Ionicons';
import { useRef, useState } from 'react';
import { View } from 'react-native';
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useRotationGesture,
  useSimultaneousGestures,
  useTapGesture,
  type NativeGesture,
} from 'react-native-gesture-handler';

import { Sticker } from '@/stickers/Sticker';
import { useStore } from '@/store/store';

export const PAGE_STICKER_SIZE = 56;
export const MIN_PAGE_SCALE = 0.35;
export const MAX_PAGE_SCALE = 5;
export const clampScale = (v: number) => Math.min(MAX_PAGE_SCALE, Math.max(MIN_PAGE_SCALE, v));

const HANDLE = 30;

/** Center in page pixels, plus size and angle. */
export type Shape = { x: number; y: number; scale: number; rotation: number };

type Props = Shape & {
  stickerId: string;
  selected: boolean;
  pageWidth: number;
  pageBottom: number;
  /** The page's scrolling. A selected sticker takes the finger before the page can scroll. */
  scrollGesture: NativeGesture | null;
  onSelect: () => void;
  onRemove: () => void;
  onCommit: (shape: Shape) => void;
};

/**
 * Tap to select. Then drag to move, pull the corner handle to resize and turn,
 * or use two fingers to pinch and twist. Unselected stickers let the page scroll.
 */
export function PageStickerView(props: Props) {
  const { stickerId, selected, pageWidth, pageBottom, scrollGesture } = props;
  const { theme } = useStore();
  const [live, setLive] = useState<Shape | null>(null);
  const shape = live ?? { x: props.x, y: props.y, scale: props.scale, rotation: props.rotation };
  // The ref holds the newest values so overlapping gestures never read stale state.
  const draft = useRef<Shape>(shape);
  const active = useRef(0);
  /** The unrotated size of the sticker's frame, used to place the handle. */
  const frame = useRef({ width: PAGE_STICKER_SIZE, height: PAGE_STICKER_SIZE });
  const handleStart = useRef({ shape, dx: 0, dy: 0 });

  const begin = () => {
    if (active.current === 0) draft.current = { x: props.x, y: props.y, scale: props.scale, rotation: props.rotation };
    active.current += 1;
  };
  const change = (patch: Partial<Shape>) => {
    draft.current = { ...draft.current, ...patch };
    setLive(draft.current);
  };
  const end = () => {
    active.current = Math.max(0, active.current - 1);
    if (active.current > 0) return;
    props.onCommit(draft.current);
    setLive(null);
  };

  const block = scrollGesture ?? undefined;
  const pan = usePanGesture({
    runOnJS: true,
    enabled: selected,
    minDistance: 1,
    averageTouches: true,
    block,
    onActivate: begin,
    onUpdate: (e) =>
      change({
        x: Math.min(pageWidth, Math.max(0, draft.current.x + e.changeX)),
        y: Math.min(pageBottom, Math.max(0, draft.current.y + e.changeY)),
      }),
    onDeactivate: end,
  });
  const pinch = usePinchGesture({
    runOnJS: true,
    enabled: selected,
    block,
    onActivate: begin,
    onUpdate: (e) => change({ scale: clampScale(draft.current.scale * e.scaleChange) }),
    onDeactivate: end,
  });
  const rotate = useRotationGesture({
    runOnJS: true,
    enabled: selected,
    block,
    onActivate: begin,
    onUpdate: (e) => change({ rotation: draft.current.rotation + (e.rotationChange * 180) / Math.PI }),
    onDeactivate: end,
  });
  const select = useTapGesture({ runOnJS: true, onActivate: props.onSelect });
  const body = useSimultaneousGestures(pan, pinch, rotate, select);

  // One finger on the corner: its distance from the center sets the size, its angle sets the turn.
  const handle = usePanGesture({
    runOnJS: true,
    minDistance: 0,
    block,
    onActivate: () => {
      begin();
      const angle = (draft.current.rotation * Math.PI) / 180;
      const halfW = frame.current.width / 2;
      const halfH = frame.current.height / 2;
      handleStart.current = {
        shape: draft.current,
        dx: halfW * Math.cos(angle) - halfH * Math.sin(angle),
        dy: halfW * Math.sin(angle) + halfH * Math.cos(angle),
      };
    },
    onUpdate: (e) => {
      const start = handleStart.current;
      const dx = start.dx + e.translationX;
      const dy = start.dy + e.translationY;
      const turned = ((Math.atan2(dy, dx) - Math.atan2(start.dy, start.dx)) * 180) / Math.PI;
      change({
        scale: clampScale(start.shape.scale * (Math.hypot(dx, dy) / Math.hypot(start.dx, start.dy))),
        rotation: start.shape.rotation + turned,
      });
    },
    onDeactivate: end,
  });
  const remove = useTapGesture({ runOnJS: true, onActivate: props.onRemove });

  // A large box centered on the point keeps wide stickers from being squeezed near the edges.
  const box = pageWidth * 2;
  const round = {
    position: 'absolute' as const,
    width: HANDLE,
    height: HANDLE,
    borderRadius: HANDLE / 2,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.accent,
    borderWidth: 2,
    borderColor: '#ffffff',
  };

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: shape.x - box / 2, top: shape.y - box / 2, width: box, height: box, alignItems: 'center', justifyContent: 'center' }}>
      <View pointerEvents="box-none" style={{ transform: [{ rotate: `${shape.rotation}deg` }] }}>
        <GestureDetector gesture={body}>
          <View
            collapsable={false}
            accessibilityLabel="Sticker on page"
            onLayout={(e) => {
              frame.current = e.nativeEvent.layout;
            }}
            style={{
              // Room for the corner buttons, which must stay inside the parent to be touchable on Android.
              margin: HANDLE / 2,
              padding: 4,
              borderWidth: 1.5,
              borderStyle: 'dashed',
              borderRadius: 10,
              borderColor: selected ? theme.accent : 'transparent',
            }}>
            <View pointerEvents="none">
              <Sticker id={stickerId} size={PAGE_STICKER_SIZE * shape.scale} />
            </View>
          </View>
        </GestureDetector>
        {selected && (
          <>
            <GestureDetector gesture={remove}>
              <View collapsable={false} accessibilityRole="button" accessibilityLabel="Delete this sticker" style={[round, { left: 0, top: 0 }]}>
                <Ionicons name="close" size={16} color={theme.onAccent} />
              </View>
            </GestureDetector>
            <GestureDetector gesture={handle}>
              <View collapsable={false} accessibilityLabel="Drag to resize and rotate" style={[round, { right: 0, bottom: 0 }]}>
                <Ionicons name="resize" size={16} color={theme.onAccent} />
              </View>
            </GestureDetector>
          </>
        )}
      </View>
    </View>
  );
}
