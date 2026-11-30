import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { UI_FONT } from '@/constants/fonts';
import { HIGHLIGHTS } from '@/constants/themes';
import { FALLBACK_TRANSLATION, offlineTranslation, refLabel, translationShort } from '@/data/bible';
import { NivCredit } from '@/online/NivCredit';
import { createDesign, useStore, withEntry } from '@/store/store';
import { Sticker } from '@/stickers/Sticker';
import { StickerPicker } from '@/stickers/StickerPicker';
import { Button, Label, Sheet } from './ui';

const MAX_VERSE_STICKERS = 8;

/** Actions for one verse. Mount it with key={verseKey} so its draft state resets per verse. */
type Props = { verseKey: string; text: string; footnotes: string[]; onClose: () => void };

export function VerseSheet({ verseKey, text, footnotes, onClose }: Props) {
  const { data, update, theme } = useStore();
  const [showStickers, setShowStickers] = useState(false);
  const [copyStatus, setCopyStatus] = useState('Copy');

  const translation = data.settings.translation;
  const highlight = data.highlights[verseKey];
  const bookmarked = data.bookmarks[verseKey] !== undefined;
  const stickers = data.verseStickers[verseKey] ?? [];
  const note = data.notes[verseKey]?.text ?? '';

  const setHighlight = (id: string | undefined) => update((d) => ({ ...d, highlights: withEntry(d.highlights, verseKey, id) }));
  const setStickers = (next: string[]) =>
    update((d) => ({ ...d, verseStickers: withEntry(d.verseStickers, verseKey, next.length ? next : undefined) }));
  const setNote = (value: string) =>
    update((d) => ({ ...d, notes: withEntry(d.notes, verseKey, value ? { text: value, updatedAt: Date.now() } : undefined) }));

  const copy = () =>
    Clipboard.setStringAsync(`"${text}" ${refLabel(verseKey)} (${translationShort(translation)})`)
      .then(() => setCopyStatus('Copied!'))
      .catch(() => setCopyStatus('Copy failed'));

  const decorate = () => {
    const design = createDesign(verseKey, offlineTranslation(translation));
    update((d) => ({ ...d, designs: { ...d.designs, [design.id]: design } }));
    onClose();
    router.push({ pathname: '/editor/[id]', params: { id: design.id } });
  };

  return (
    <Sheet visible onClose={onClose} title={refLabel(verseKey)}>
      {footnotes.length > 0 && (
        <View style={{ gap: 6 }}>
          <Label bold>Footnotes</Label>
          {footnotes.map((footnote, i) => (
            <Label key={i} size={14}>† {footnote}</Label>
          ))}
          <NivCredit />
        </View>
      )}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        {HIGHLIGHTS.map((h) => (
          <Pressable
            key={h.id}
            accessibilityRole="button"
            accessibilityLabel={`Highlight ${h.id}`}
            accessibilityState={{ selected: highlight === h.id }}
            onPress={() => setHighlight(highlight === h.id ? undefined : h.id)}
            style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: h.color, borderWidth: 3, borderColor: highlight === h.id ? theme.text : 'transparent' }}
          />
        ))}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Button
          outline={!bookmarked}
          icon={bookmarked ? 'bookmark' : 'bookmark-outline'}
          label={bookmarked ? 'Saved' : 'Bookmark'}
          onPress={() => update((d) => ({ ...d, bookmarks: withEntry(d.bookmarks, verseKey, bookmarked ? undefined : Date.now()) }))}
        />
        {translation !== 'niv' && <Button outline icon="copy-outline" label={copyStatus} onPress={copy} />}
        <Button icon="color-wand" label="Decorate" onPress={decorate} />
      </View>

      {translation === 'niv' && <Label muted size={12}>Verse cards use {translationShort(FALLBACK_TRANSLATION)}, because NIV is only shown in the reader.</Label>}

      <View style={{ gap: 8 }}>
        <Button outline icon="happy-outline" label={showStickers ? 'Hide stickers' : 'Add stickers to verse'} onPress={() => setShowStickers((v) => !v)} />
        {stickers.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            {stickers.map((id, i) => (
              <Pressable key={`${id}-${i}`} accessibilityLabel="Remove sticker" onPress={() => setStickers(stickers.filter((_, j) => j !== i))}>
                <Sticker id={id} size={40} />
              </Pressable>
            ))}
            <Label muted size={12}>Tap a sticker to remove it</Label>
          </View>
        )}
        {showStickers &&
          (stickers.length < MAX_VERSE_STICKERS ? (
            <StickerPicker height={190} onPick={(id) => setStickers([...stickers, id])} />
          ) : (
            <Label muted size={13}>This verse is full ({MAX_VERSE_STICKERS} stickers).</Label>
          ))}
      </View>

      <TextInput
        accessibilityLabel="Note"
        multiline
        value={note}
        onChangeText={setNote}
        placeholder="Write a note or a prayer…"
        placeholderTextColor={theme.muted}
        style={{ minHeight: 100, borderWidth: 1, borderColor: theme.border, borderRadius: 16, padding: 12, color: theme.text, fontFamily: UI_FONT, fontSize: 15, textAlignVertical: 'top' }}
      />
    </Sheet>
  );
}
