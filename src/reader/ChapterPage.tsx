import { forwardRef, useCallback, useImperativeHandle, useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { ScrollView, type NativeGesture } from 'react-native-gesture-handler';

import { useStore } from '@/store/store';
import { chapterStickers, measurePage, putSticker, removeSticker, toAnchor, toPoint, type PlacedOnPage } from './pageLayout';
import { PageStickerView } from './PageSticker';

export type ChapterPageHandle = {
  /** Puts a new sticker beside a verse, or in the middle of the screen. Returns false if the page is not ready. */
  addSticker: (uid: string, stickerId: string, verse?: number) => boolean;
};

type Props = {
  /** "JOH.3" */
  chapterKey: string;
  verses: string[];
  lineHeight: number;
  /** Set on lined paper to rule under every line of text. */
  ruleColor?: string;
  renderVerse: (text: string, index: number) => ReactNode;
  header?: ReactNode;
  /** Shown when there is no text. */
  empty: ReactNode;
  footer: ReactNode;
  selected: string | null;
  onSelect: (uid: string | null) => void;
};

/**
 * The chapter text with a free sticker layer on top. The layer is inside the scrolling page,
 * so stickers move with the words. Mount it with a new key for each chapter and version.
 */
export const ChapterPage = forwardRef<ChapterPageHandle, Props>(function ChapterPage(
  { chapterKey, verses, lineHeight, ruleColor, renderVerse, header, empty, footer, selected, onSelect },
  ref,
) {
  const { data, update } = useStore();
  const [width, setWidth] = useState(0);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [rowHeights, setRowHeights] = useState<Record<number, number>>({});
  const [scrollGesture, setScrollGesture] = useState<NativeGesture | null>(null);
  const view = useRef({ offset: 0, height: 0 });
  // The scroll view can report a new object on every render, so this function must stay the same
  // and only store the gesture when it is really a different one. Otherwise it renders forever.
  const rememberScroll = useCallback(
    (gesture: NativeGesture) => setScrollGesture((old) => (old?.handlerTag === gesture.handlerTag ? old : gesture)),
    [],
  );

  const page = measurePage(verses, width, headerHeight, rowHeights);
  const stickers = chapterStickers(data.verseStickers, chapterKey);

  const save = (item: PlacedOnPage) => update((d) => ({ ...d, verseStickers: putSticker(d.verseStickers, item) }));

  useImperativeHandle(ref, () => ({
    addSticker(uid, stickerId, verse) {
      if (!page) return false;
      // A little offset keeps several new stickers from landing exactly on top of each other.
      const step = (stickers.length % 5) * 16;
      const index = verse === undefined ? undefined : verse - 1;
      const point =
        index === undefined
          ? { x: page.width / 2 - 32 + step, y: view.current.offset + view.current.height / 2 - 32 + step }
          : { x: page.width * 0.78 - step, y: (page.tops[index] ?? 0) + (page.heights[index] ?? 0) / 2 };
      const anchor = toAnchor(chapterKey, point, page, lineHeight);
      // From a verse, the sticker is tied to that verse even if it overlaps the next one.
      const anchored =
        index === undefined ? anchor : { ...anchor, verseKey: `${chapterKey}.${verse}`, y: (point.y - (page.tops[index] ?? 0)) / lineHeight };
      save({ uid, stickerId, scale: 1, rotation: 0, z: Date.now(), ...anchored });
      return true;
    },
  }));

  return (
    <ScrollView
      onGestureUpdate_CAN_CAUSE_INFINITE_RERENDER={rememberScroll}
      scrollEventThrottle={32}
      onScroll={(e) => {
        view.current.offset = e.nativeEvent.contentOffset.y;
      }}
      onLayout={(e) => {
        view.current.height = e.nativeEvent.layout.height;
      }}
      contentContainerStyle={{ flexGrow: 1 }}>
      <View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={{ width: '100%', maxWidth: 640, alignSelf: 'center', paddingBottom: 24 }}>
        <View onLayout={(e) => setHeaderHeight(e.nativeEvent.layout.height)} style={{ paddingHorizontal: 20 }}>
          {header}
        </View>
        {verses.map((text, index) =>
          // Some translations omit a few verses; those numbers are skipped.
          text ? (
            <View
              key={index}
              onLayout={(e) => {
                const { height } = e.nativeEvent.layout;
                setRowHeights((old) => (old[index] === height ? old : { ...old, [index]: height }));
              }}
              style={{ paddingHorizontal: 20 }}>
              {ruleColor &&
                Array.from({ length: Math.round((rowHeights[index] ?? 0) / lineHeight) }, (_, line) => (
                  <View
                    key={line}
                    pointerEvents="none"
                    style={{ position: 'absolute', left: 0, right: 0, top: (line + 1) * lineHeight - 2, height: 1, backgroundColor: ruleColor, opacity: 0.16 }}
                  />
                ))}
              {renderVerse(text, index)}
            </View>
          ) : null,
        )}
        <View style={{ paddingHorizontal: 20 }}>
          {!verses.length && empty}
          {footer}
        </View>

        {page && stickers.length > 0 && (
          <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, overflow: 'hidden' }}>
            {stickers.map((s) => {
              const point = toPoint(s, page, lineHeight);
              return (
                <PageStickerView
                  key={s.uid}
                  stickerId={s.stickerId}
                  x={point.x}
                  y={point.y}
                  scale={s.scale}
                  rotation={s.rotation}
                  selected={s.uid === selected}
                  pageWidth={page.width}
                  pageBottom={page.bottom}
                  scrollGesture={scrollGesture}
                  onSelect={() => onSelect(s.uid)}
                  onRemove={() => {
                    update((d) => ({ ...d, verseStickers: removeSticker(d.verseStickers, s.uid) }));
                    onSelect(null);
                  }}
                  onCommit={(shape) =>
                    save({ ...s, scale: shape.scale, rotation: shape.rotation, ...toAnchor(chapterKey, shape, page, lineHeight) })
                  }
                />
              );
            })}
          </View>
        )}
      </View>
    </ScrollView>
  );
});
