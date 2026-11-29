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
import { BACKGROUNDS, BackgroundArt, DARK_BACKGROUNDS } from '@/studio/backgrounds';
import { CARD_RATIO, DesignCard, type CardRef } from '@/studio/DesignCard';
import { PHOTO_FRAMES } from '@/studio/ItemContent';
import { deleteUnusedPhoto, pickPhoto } from '@/studio/photos';
import { NEW_TEXT, TextSheet } from '@/studio/TextSheet';
import { DraggableSticker, MAX_SCALE, MIN_SCALE, StaticSticker, clamp } from '@/studio/StickerLayer';
import { shareViewAsImage } from '@/utils/shareImage';

const TEXT_COLORS = [
  '#2f3557', '#111111', '#4a4668', '#ffffff', '#4a2e38', '#6b3f2a', '#8a4b12', '#b0451f',
  '#a8323c', '#c2486c', '#d9628a', '#8a3d62', '#7b2d84', '#5842a8', '#6c7fd8', '#27548f',
  '#1f6b86', '#1f6b60', '#2d4a34', '#5f7a2e', '#8a6500', '#fff1b8', '#ffd1dc', '#d9ccff', '#c5e8ff', '#cdf2d8',
];
const PANELS = ['Stickers', 'Background', 'Font', 'Verse'] as const;

export default function EditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, update, theme } = useStore();
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [panel, setPanel] = useState<(typeof PANELS)[number]>('Stickers');
  const [selected, setSelected] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  /** Open text editor: 'new', or the uid of the text box being edited. */
  const [writing, setWriting] = useState<string | null>(null);
  const picking = useRef(false);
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

  const place = (item: Omit<PlacedSticker, 'x' | 'y' | 'scale' | 'rotation'>, y: number) => {
    change((d) => ({ ...d, stickers: [...d.stickers, { ...item, x: 0.5, y, scale: 1, rotation: 0 }] }));
    setSelected(item.uid);
  };

  const addPhoto = async () => {
    if (picking.current) return;
    picking.current = true;
    setStatus(null);
    try {
      const uid = newId();
      const photo = await pickPhoto(uid);
      if (photo) place({ uid, stickerId: 'photo', photo: { ...photo, frame: 'polaroid' } }, 0.81);
    } catch (e) {
      setStatus(`Could not add the photo. ${e instanceof Error ? e.message : ''}`);
    } finally {
      picking.current = false;
    }
  };

  const removeItem = (item: PlacedSticker) => {
    change((d) => ({ ...d, stickers: d.stickers.filter((s) => s.uid !== item.uid) }));
    if (item.photo) {
      const others = Object.values(data.designs).map((d) => (d.id === id ? { ...d, stickers: d.stickers.filter((s) => s.uid !== item.uid) } : d));
      deleteUnusedPhoto(item.photo.file, others);
    }
  };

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
    const others = Object.values(data.designs).filter((d) => d.id !== id);
    for (const s of design.stickers) if (s.photo) deleteUnusedPhoto(s.photo.file, others);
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

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 6, paddingVertical: 10, paddingHorizontal: 8, minHeight: 62 }}>
        {active ? (
          <>
            <IconButton icon="remove" label="Smaller" onPress={() => changeSticker(active.uid, (s) => ({ ...s, scale: clamp(s.scale / 1.15, MIN_SCALE, MAX_SCALE) }))} />
            <IconButton icon="add" label="Bigger" onPress={() => changeSticker(active.uid, (s) => ({ ...s, scale: clamp(s.scale * 1.15, MIN_SCALE, MAX_SCALE) }))} />
            <IconButton icon="arrow-undo" label="Rotate left" onPress={() => changeSticker(active.uid, (s) => ({ ...s, rotation: s.rotation - 15 }))} />
            <IconButton icon="arrow-redo" label="Rotate right" onPress={() => changeSticker(active.uid, (s) => ({ ...s, rotation: s.rotation + 15 }))} />
            <IconButton icon="layers" label="Bring to front" onPress={() => change((d) => ({ ...d, stickers: [...d.stickers.filter((s) => s.uid !== active.uid), active] }))} />
            {active.text && <IconButton icon="pencil" label="Edit text" onPress={() => setWriting(active.uid)} />}
            {active.photo && (
              <IconButton
                icon="shapes"
                label="Change photo frame"
                onPress={() => changeSticker(active.uid, (s) => (s.photo ? { ...s, photo: { ...s.photo, frame: PHOTO_FRAMES[(PHOTO_FRAMES.indexOf(s.photo.frame) + 1) % PHOTO_FRAMES.length] } } : s))}
              />
            )}
            <IconButton icon="trash" label="Remove from card" onPress={() => removeItem(active)} />
          </>
        ) : (
          <>
            <Button compact outline icon="image-outline" label="Photo" onPress={addPhoto} />
            <Button compact outline icon="text-outline" label="Text" onPress={() => setWriting('new')} />
            <Button compact icon="share-outline" label={exporting ? 'Saving…' : 'Share'} onPress={() => { if (!exporting) share(); }} />
            <DeleteButton onConfirm={remove} />
          </>
        )}
      </View>
      {writing && (
        <TextSheet
          initial={design.stickers.find((s) => s.uid === writing)?.text ?? NEW_TEXT}
          onClose={() => setWriting(null)}
          onSave={(text) => {
            if (writing === 'new') place({ uid: newId(), stickerId: 'text', text }, 0.15);
            else changeSticker(writing, (s) => ({ ...s, text }));
            setWriting(null);
          }}
        />
      )}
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
                  onPress={() =>
                    change((d) => ({
                      ...d,
                      backgroundId: b.id,
                      // Keeps the verse readable when moving between light and dark backgrounds.
                      textColor: DARK_BACKGROUNDS.has(b.id) === DARK_BACKGROUNDS.has(d.backgroundId) ? d.textColor : DARK_BACKGROUNDS.has(b.id) ? '#ffffff' : '#2f3557',
                    }))
                  }
                  style={{ width: 64, height: 80, borderRadius: 12, overflow: 'hidden', borderWidth: 3, borderColor: design.backgroundId === b.id ? theme.accent : theme.border }}>
                  <View pointerEvents="none" style={{ flex: 1 }}><BackgroundArt id={b.id} /></View>
                </Pressable>
              ))}
            </View>
          )}
          {panel === 'Font' && <FontPicker value={design.fontId} onChange={(fontId) => change((d) => ({ ...d, fontId }))} />}
          {panel === 'Verse' && (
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
  if (!armed) return <IconButton icon="trash-outline" label="Delete card" onPress={() => setArmed(true)} />;
  return <Button outline icon="trash-outline" label="Tap again to delete" onPress={onConfirm} />;
}
