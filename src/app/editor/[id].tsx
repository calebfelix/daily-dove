import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StorageWarning } from '@/components/Screen';
import { Button, Chip, FontPicker, IconButton, Label } from '@/components/ui';
import { TRANSLATIONS } from '@/data/bible';
import { newId, useStore, withEntry } from '@/store/store';
import type { Design, PlacedSticker } from '@/store/types';
import { StickerPicker } from '@/stickers/StickerPicker';
import { BACKGROUNDS, BackgroundArt } from '@/studio/backgrounds';
import { CARD_RATIO, DesignCard, type CardRef } from '@/studio/DesignCard';
import { DraggableSticker, MAX_SCALE, MIN_SCALE, StaticSticker, clamp } from '@/studio/StickerLayer';
import { shareViewAsImage } from '@/utils/shareImage';

const TEXT_COLORS = ['#2f3557', '#4a2e38', '#2d4a34', '#8a3d62', '#5842a8', '#8a4b12', '#111111', '#ffffff', '#fff1b8'];
const PANELS = ['Stickers', 'Background', 'Font', 'Text'] as const;

export default function EditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, update, theme } = useStore();
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [panel, setPanel] = useState<(typeof PANELS)[number]>('Stickers');
  const [selected, setSelected] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const card = useRef<CardRef>(null);

  const design = data.designs[id];
  if (!design) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, backgroundColor: theme.bg }}>
        <Label>This design no longer exists.</Label>
        <Button label="Back to Studio" onPress={() => router.replace('/studio')} />
      </View>
    );
  }

  // The card shrinks on short screens so the tools stay reachable.
  const width = Math.round(Math.min(window.width - 32, 420, (window.height * 0.5) / CARD_RATIO));
  const height = width * CARD_RATIO;

  const change = (apply: (d: Design) => Design) =>
    update((state) => {
      const current = state.designs[id];
      if (!current) return state;
      return { ...state, designs: { ...state.designs, [id]: { ...apply(current), updatedAt: Date.now() } } };
    });
  const changeSticker = (uid: string, apply: (s: PlacedSticker) => PlacedSticker) =>
    change((d) => ({ ...d, stickers: d.stickers.map((s) => (s.uid === uid ? apply(s) : s)) }));

  const addSticker = (stickerId: string) => {
    const uid = newId();
    // Each new sticker lands a little further along so they do not stack exactly.
    const n = design.stickers.length;
    const placed: PlacedSticker = { uid, stickerId, x: 0.25 + (n % 5) * 0.125, y: 0.14 + (n % 3) * 0.05, scale: 1, rotation: 0 };
    change((d) => ({ ...d, stickers: [...d.stickers, placed] }));
    setSelected(uid);
  };

  const active = design.stickers.find((s) => s.uid === selected);

  const share = async () => {
    setSelected(null);
    setStatus(null);
    setExporting(true);
    try {
      // Wait two frames so the selection outline is gone before the picture is taken.
      await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
      await shareViewAsImage(card);
    } catch (e) {
      setStatus(`Could not export the image. ${e instanceof Error ? e.message : ''}`);
    } finally {
      setExporting(false);
    }
  };

  const remove = () => {
    router.back();
    update((state) => ({ ...state, designs: withEntry(state.designs, id, undefined) }));
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <StorageWarning />
      <View style={{ alignItems: 'center', paddingTop: 10 }}>
        <DesignCard ref={card} design={design} width={width} rounded={!exporting}>
          {!exporting && <Pressable accessibilityLabel="Deselect sticker" onPress={() => setSelected(null)} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />}
          {design.stickers.map((s) =>
            exporting ? (
              <StaticSticker key={s.uid} item={s} width={width} height={height} />
            ) : (
              <DraggableSticker
                key={s.uid}
                item={s}
                width={width}
                height={height}
                selected={s.uid === selected}
                onSelect={() => setSelected(s.uid)}
                onCommit={(patch) => changeSticker(s.uid, (old) => ({ ...old, ...patch }))}
              />
            ),
          )}
        </DesignCard>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, paddingVertical: 10, minHeight: 62 }}>
        {active ? (
          <>
            <IconButton icon="remove" label="Smaller" onPress={() => changeSticker(active.uid, (s) => ({ ...s, scale: clamp(s.scale / 1.15, MIN_SCALE, MAX_SCALE) }))} />
            <IconButton icon="add" label="Bigger" onPress={() => changeSticker(active.uid, (s) => ({ ...s, scale: clamp(s.scale * 1.15, MIN_SCALE, MAX_SCALE) }))} />
            <IconButton icon="arrow-undo" label="Rotate left" onPress={() => changeSticker(active.uid, (s) => ({ ...s, rotation: s.rotation - 15 }))} />
            <IconButton icon="arrow-redo" label="Rotate right" onPress={() => changeSticker(active.uid, (s) => ({ ...s, rotation: s.rotation + 15 }))} />
            <IconButton icon="layers" label="Bring to front" onPress={() => change((d) => ({ ...d, stickers: [...d.stickers.filter((s) => s.uid !== active.uid), active] }))} />
            <IconButton icon="trash" label="Remove sticker" onPress={() => change((d) => ({ ...d, stickers: d.stickers.filter((s) => s.uid !== active.uid) }))} />
          </>
        ) : (
          <>
            <Button icon="share-outline" label={exporting ? 'Saving…' : 'Share'} onPress={() => { if (!exporting) share(); }} />
            <DeleteButton onConfirm={remove} />
          </>
        )}
      </View>
      {status && <Label size={13} style={{ textAlign: 'center', paddingHorizontal: 16 }}>{status}</Label>}

      <View style={{ flex: 1, backgroundColor: theme.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderColor: theme.border }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, padding: 10 }}>
          {PANELS.map((p) => <Chip key={p} label={p} active={p === panel} onPress={() => setPanel(p)} />)}
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 + insets.bottom, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
          {panel === 'Stickers' && <StickerPicker height={240} onPick={addSticker} />}
          {panel === 'Background' && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {BACKGROUNDS.map((b) => (
                <Pressable
                  key={b.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Background ${b.label}`}
                  onPress={() => change((d) => ({ ...d, backgroundId: b.id, textColor: b.id === 'night' ? '#ffffff' : d.backgroundId === 'night' ? '#2f3557' : d.textColor }))}
                  style={{ width: 64, height: 80, borderRadius: 12, overflow: 'hidden', borderWidth: 3, borderColor: design.backgroundId === b.id ? theme.accent : theme.border }}>
                  <View pointerEvents="none" style={{ flex: 1 }}><BackgroundArt id={b.id} /></View>
                </Pressable>
              ))}
            </View>
          )}
          {panel === 'Font' && <FontPicker value={design.fontId} onChange={(fontId) => change((d) => ({ ...d, fontId }))} />}
          {panel === 'Text' && (
            <View style={{ gap: 14 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {TEXT_COLORS.map((color) => (
                  <Pressable
                    key={color}
                    accessibilityRole="button"
                    accessibilityLabel={`Text color ${color}`}
                    onPress={() => change((d) => ({ ...d, textColor: color }))}
                    style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: color, borderWidth: 3, borderColor: design.textColor === color ? theme.accent : theme.border }}
                  />
                ))}
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Label style={{ flex: 1 }}>Text size</Label>
                <IconButton icon="remove" label="Smaller text" onPress={() => change((d) => ({ ...d, textSize: clamp(d.textSize - 2, 12, 56) }))} />
                <Label bold>{design.textSize}</Label>
                <IconButton icon="add" label="Bigger text" onPress={() => change((d) => ({ ...d, textSize: clamp(d.textSize + 2, 12, 56) }))} />
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {TRANSLATIONS.map((t) => (
                  <Chip key={t.id} label={t.short} active={design.translation === t.id} onPress={() => change((d) => ({ ...d, translation: t.id }))} />
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

/** Asks for a second tap before deleting. */
function DeleteButton({ onConfirm }: { onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  return <Button outline icon="trash-outline" label={armed ? 'Tap again to delete' : 'Delete'} onPress={() => (armed ? onConfirm() : setArmed(true))} />;
}
