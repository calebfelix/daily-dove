import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Card, Screen } from '@/components/Screen';
import { Chip, Label } from '@/components/ui';
import { UI_FONT } from '@/constants/fonts';
import { cardLabel, compareKeys, offlineTranslation, parseKey, verseText } from '@/data/bible';
import { HighlightedText } from '@/highlight/HighlightedText';
import { useStore } from '@/store/store';
import { Sticker } from '@/stickers/Sticker';

const FILTERS = ['Notes', 'Highlights', 'Bookmarks', 'Stickers'] as const;
type Filter = (typeof FILTERS)[number];

/** How many verses of one entry are written out before the rest are only counted. */
const PREVIEW_VERSES = 6;

/** Verse keys that belong to one entry: highlights made together, otherwise a single verse. */
function toEntries(keys: string[], groupOf: (key: string) => string | undefined) {
  const entries = new Map<string, string[]>();
  // Keys arrive in Bible order, so each entry and the list of entries stay in that order.
  for (const key of keys) {
    const id = groupOf(key) ?? key;
    entries.set(id, [...(entries.get(id) ?? []), key]);
  }
  return [...entries.values()];
}

export default function JournalScreen() {
  const { data, update, theme } = useStore();
  const [filter, setFilter] = useState<Filter>('Notes');

  const source = { Notes: data.notes, Highlights: data.highlights, Bookmarks: data.bookmarks, Stickers: data.verseStickers }[filter];
  const keys = Object.keys(source).sort(compareKeys);
  const entries = toEntries(keys, (key) => (filter === 'Highlights' ? data.highlights[key]?.group : undefined));
  const translation = offlineTranslation(data.settings.translation);

  const open = (key: string) => {
    const { bookId, chapter } = parseKey(key);
    update((d) => ({ ...d, lastRead: { bookId, chapter } }));
    router.navigate('/');
  };

  return (
    <Screen title="Journal">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {FILTERS.map((f) => <Chip key={f} label={f} active={f === filter} onPress={() => setFilter(f)} />)}
      </View>
      {keys.length === 0 && <Label muted>No {filter.toLowerCase()} yet. Tap a verse while reading to add one.</Label>}
      {entries.map((entry) => {
        const key = entry[0];
        const numbers = entry.map((k) => parseKey(k).verse);
        const together = entry.length > 1;
        return (
          <Pressable key={key} accessibilityRole="button" onPress={() => open(key)}>
            <Card>
              <Label bold style={{ color: theme.accent }}>{cardLabel(key, together ? numbers : undefined)}</Label>
              {entry.slice(0, PREVIEW_VERSES).map((verse, i) => (
                <View key={verse}>
                  {i > 0 && numbers[i] !== numbers[i - 1] + 1 && <Label muted>…</Label>}
                  <HighlightedText
                    seed={verse}
                    numberOfLines={4}
                    highlight={filter === 'Highlights' ? data.highlights[verse] : undefined}
                    style={{ fontFamily: UI_FONT, fontSize: 15, lineHeight: 23, color: theme.text }}
                    before={together ? <Text style={{ fontSize: 11, color: theme.accent }}>{numbers[i]} </Text> : undefined}
                    beforeWidth={together ? 11 * (String(numbers[i]).length * 0.55 + 0.25) : 0}>
                    {verseText(translation, verse)}
                  </HighlightedText>
                </View>
              ))}
              {entry.length > PREVIEW_VERSES && <Label muted size={13}>+ {entry.length - PREVIEW_VERSES} more verses</Label>}
              {filter === 'Notes' && <Label muted>{data.notes[key]?.text}</Label>}
              {filter === 'Stickers' && (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {data.verseStickers[key]?.map((s) => <Sticker key={s.uid} id={s.stickerId} size={40} />)}
                </View>
              )}
            </Card>
          </Pressable>
        );
      })}
    </Screen>
  );
}
