import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Card, Screen } from '@/components/Screen';
import { Chip, Label } from '@/components/ui';
import { highlightFill } from '@/constants/themes';
import { compareKeys, offlineTranslation, parseKey, refLabel, verseText } from '@/data/bible';
import { useStore } from '@/store/store';
import { Sticker } from '@/stickers/Sticker';

const FILTERS = ['Notes', 'Highlights', 'Bookmarks', 'Stickers'] as const;
type Filter = (typeof FILTERS)[number];

export default function JournalScreen() {
  const { data, update, theme } = useStore();
  const [filter, setFilter] = useState<Filter>('Notes');

  const source = { Notes: data.notes, Highlights: data.highlights, Bookmarks: data.bookmarks, Stickers: data.verseStickers }[filter];
  const keys = Object.keys(source).sort(compareKeys);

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
      {keys.map((key) => (
        <Pressable key={key} accessibilityRole="button" onPress={() => open(key)}>
          <Card>
            <Label bold style={{ color: theme.accent }}>{refLabel(key)}</Label>
            <Label
              numberOfLines={4}
              style={filter === 'Highlights' ? { backgroundColor: highlightFill(data.highlights[key], theme.dark), alignSelf: 'flex-start' } : undefined}>
              {verseText(offlineTranslation(data.settings.translation), key)}
            </Label>
            {filter === 'Notes' && <Label muted>{data.notes[key]?.text}</Label>}
            {filter === 'Stickers' && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {data.verseStickers[key]?.map((id, i) => <Sticker key={`${id}-${i}`} id={id} size={40} />)}
              </View>
            )}
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}
