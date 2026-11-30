import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { UI_FONT } from '@/constants/fonts';
import { HIGHLIGHTS } from '@/constants/themes';
import { FALLBACK_TRANSLATION, offlineTranslation, refLabel, translationShort } from '@/data/bible';
import { HighlightStylePicker } from '@/highlight/HighlightStylePicker';
import { NivCredit } from '@/online/NivCredit';
import { removeSticker } from '@/reader/pageLayout';
import { createDesign, useStore, withEntry } from '@/store/store';
import { Sticker } from '@/stickers/Sticker';
import { StickerPicker } from '@/stickers/StickerPicker';
import { Button, Label, Sheet } from './ui';

/** Actions for one verse. Mount it with key={verseKey} so its draft state resets per verse. */
type Props = {
  verseKey: string;
  text: string;
  footnotes: string[];
  /** Starts choosing several verses, beginning with this one. */
  onSelectMore: () => void;
  /** Places a sticker on the page beside this verse. */
  onAddSticker: (stickerId: string) => void;
  onClose: () => void;
};

export function VerseSheet({ verseKey, text, footnotes, onSelectMore, onAddSticker, onClose }: Props) {
  const { data, update, theme } = useStore();
  const [showStickers, setShowStickers] = useState(false);
  const [copyStatus, setCopyStatus] = useState('Copy');

  const translation = data.settings.translation;
  const highlight = data.highlights[verseKey];
  /** What a color tap will use: this verse's own style, or the default for a new highlight. */
  const [draft, setDraft] = useState(() => ({
    style: highlight?.style ?? data.settings.highlightStyle,
    strength: highlight?.strength ?? data.settings.highlightStrength,
  }));
  const bookmarked = data.bookmarks[verseKey] !== undefined;
  const stickers = data.verseStickers[verseKey] ?? [];
  const note = data.notes[verseKey]?.text ?? '';

  const setHighlight = (color: string | undefined, look = draft) =>
    update((d) => {
      // A verse stays with the ones it was highlighted with when only its look changes.
      const group = d.highlights[verseKey]?.group;
      return { ...d, highlights: withEntry(d.highlights, verseKey, color ? { color, ...look, ...(group && { group }) } : undefined) };
    });
  const changeLook = (patch: Partial<typeof draft>) => {
    const look = { ...draft, ...patch };
    setDraft(look);
    if (highlight) setHighlight(highlight.color, look);
  };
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

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Label bold style={{ flex: 1 }}>Highlight</Label>
        <Button compact outline icon="checkmark-done" label="Select more verses" onPress={onSelectMore} />
      </View>
      <HighlightStylePicker {...draft} color={highlight?.color ?? 'rose'} onChange={changeLook} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        {HIGHLIGHTS.map((h) => (
          <Pressable
            key={h.id}
            accessibilityRole="button"
            accessibilityLabel={`Highlight ${h.id}`}
            accessibilityState={{ selected: highlight?.color === h.id }}
            onPress={() => setHighlight(highlight?.color === h.id ? undefined : h.id)}
            style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: h.color, borderWidth: 3, borderColor: highlight?.color === h.id ? theme.text : 'transparent' }}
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
            {stickers.map((s) => (
              <Pressable key={s.uid} accessibilityLabel="Remove sticker" onPress={() => update((d) => ({ ...d, verseStickers: removeSticker(d.verseStickers, s.uid) }))}>
                <Sticker id={s.stickerId} size={40} />
              </Pressable>
            ))}
            <Label muted size={12}>Tap a sticker to remove it</Label>
          </View>
        )}
        {showStickers && <StickerPicker height={190} onPick={onAddSticker} />}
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
