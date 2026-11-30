import { View } from 'react-native';

import { Button, IconButton, Label } from '@/components/ui';
import { useStore } from '@/store/store';
import { putSticker, removeSticker, type PlacedOnPage } from './pageLayout';
import { clampScale } from './PageSticker';

/** Buttons for the selected sticker, for when a button is easier than a gesture. */
export function StickerBar({ item, onDone }: { item: PlacedOnPage; onDone: () => void }) {
  const { update, theme } = useStore();
  const change = (patch: Partial<PlacedOnPage>) => update((d) => ({ ...d, verseStickers: putSticker(d.verseStickers, { ...item, ...patch }) }));

  return (
    <View style={{ gap: 6, paddingVertical: 8, paddingHorizontal: 8, backgroundColor: theme.card, borderTopWidth: 1, borderColor: theme.border }}>
      <Label muted size={12} style={{ textAlign: 'center' }}>Drag to move · pull the corner to resize and turn</Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
        <IconButton icon="remove" label="Smaller" onPress={() => change({ scale: clampScale(item.scale / 1.15) })} />
        <IconButton icon="add" label="Bigger" onPress={() => change({ scale: clampScale(item.scale * 1.15) })} />
        <IconButton icon="arrow-undo" label="Rotate left" onPress={() => change({ rotation: item.rotation - 15 })} />
        <IconButton icon="arrow-redo" label="Rotate right" onPress={() => change({ rotation: item.rotation + 15 })} />
        <IconButton icon="layers" label="Bring to front" onPress={() => change({ z: Date.now() })} />
        <IconButton
          icon="trash"
          label="Remove from page"
          onPress={() => {
            update((d) => ({ ...d, verseStickers: removeSticker(d.verseStickers, item.uid) }));
            onDone();
          }}
        />
        <Button compact label="Done" onPress={onDone} />
      </View>
    </View>
  );
}
