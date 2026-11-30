import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';

import { ReadingSettings } from '@/components/ReadingSettings';
import { StorageWarning } from '@/components/Screen';
import { VerseSheet } from '@/components/VerseSheet';
import { Button, IconButton, Label, Sheet } from '@/components/ui';
import { fontFamily } from '@/constants/fonts';
import { DOVE_MARK } from '@/constants/logo';
import { highlightFill } from '@/constants/themes';
import { FALLBACK_TRANSLATION, adjacentChapter, getBook, translationShort, verseKey } from '@/data/bible';
import { NivCredit } from '@/online/NivCredit';
import { useChapter } from '@/online/useChapter';
import { useStore } from '@/store/store';
import { Sticker } from '@/stickers/Sticker';

export default function ReaderScreen() {
  const { data, update, theme } = useStore();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const list = useRef<FlatList>(null);

  const { bookId, chapter } = data.lastRead;
  const { translation, fontId, fontSize, lineSpacing } = data.settings;
  const { verses, notes, title, savedCopy, loading, error, attribution, retry } = useChapter(translation, bookId, chapter);
  const previous = adjacentChapter(bookId, chapter, -1);
  const next = adjacentChapter(bookId, chapter, 1);

  useEffect(() => {
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [bookId, chapter]);

  const go = (target: { bookId: string; chapter: number } | null) => {
    if (target) update((d) => ({ ...d, lastRead: target }));
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg, paddingTop: insets.top }}>
      <StorageWarning />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 8 }}>
        <SvgXml xml={DOVE_MARK} width={40} height={40} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Choose book and chapter"
          onPress={() => router.push('/books')}
          style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Label bold size={20} numberOfLines={1} style={{ flexShrink: 1 }}>{getBook(bookId).name} {chapter}</Label>
          <Ionicons name="chevron-down" size={18} color={theme.accent} />
        </Pressable>
        <Label muted bold size={13}>{translationShort(translation)}</Label>
        <IconButton icon="text" label="Reading settings" onPress={() => setShowSettings(true)} />
      </View>

      {translation === 'niv' && verses.length > 0 && <NivCredit />}
      {savedCopy && <Label muted size={12} style={{ textAlign: 'center' }}>Offline · showing your saved copy</Label>}

      <FlatList
        ref={list}
        data={verses}
        keyExtractor={(_, i) => `${bookId}.${chapter}.${i}`}
        extraData={data}
        initialNumToRender={20}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, width: '100%', maxWidth: 640, alignSelf: 'center' }}
        renderItem={({ item, index }) => {
          // Some translations omit a few verses; skip those numbers.
          if (!item) return null;
          const key = verseKey(bookId, chapter, index + 1);
          const stickers = data.verseStickers[key];
          const highlight = data.highlights[key];
          return (
            <Pressable accessibilityRole="button" onPress={() => setSelected(key)} style={{ paddingVertical: 5 }}>
              <Text style={{ fontFamily: fontFamily(fontId), fontSize, lineHeight: Math.round(fontSize * lineSpacing), color: theme.text }}>
                <Text style={{ fontSize: fontSize * 0.65, color: theme.accent }}>{index + 1} </Text>
                <Text style={highlight ? { backgroundColor: highlightFill(highlight, theme.dark) } : undefined}>{item}</Text>
                {data.bookmarks[key] !== undefined && <Text style={{ color: theme.accent }}> <Ionicons name="bookmark" size={fontSize * 0.75} /></Text>}
                {data.notes[key] && <Text style={{ color: theme.accent }}> <Ionicons name="create" size={fontSize * 0.75} /></Text>}
              </Text>
              {stickers && (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', gap: 6, paddingTop: 4 }}>
                  {stickers.map((id, i) => (
                    <View key={`${id}-${i}`} style={{ transform: [{ rotate: `${i % 2 ? 6 : -6}deg` }] }}>
                      <Sticker id={id} size={42} />
                    </View>
                  ))}
                </View>
              )}
            </Pressable>
          );
        }}
        ListHeaderComponent={
          title ? (
            <Text style={{ fontFamily: fontFamily(fontId), fontSize: fontSize * 0.85, lineHeight: Math.round(fontSize * lineSpacing), color: theme.muted, paddingVertical: 6 }}>
              {title}
            </Text>
          ) : undefined
        }
        ListEmptyComponent={
          <View style={{ alignItems: 'center', gap: 14, paddingVertical: 40 }}>
            {loading && <ActivityIndicator color={theme.accent} />}
            {!loading && !error && <Label muted style={{ textAlign: 'center' }}>{translationShort(translation)} does not include this chapter.</Label>}
            {error && (
              <>
                <Label style={{ textAlign: 'center' }}>{error}</Label>
                <Button label="Try again" icon="refresh" onPress={retry} />
                <Button outline label={`Read offline in ${translationShort(FALLBACK_TRANSLATION)}`} onPress={() => update((d) => ({ ...d, settings: { ...d.settings, translation: FALLBACK_TRANSLATION } }))} />
              </>
            )}
          </View>
        }
        ListFooterComponent={
          <View style={{ gap: 14, paddingTop: 20 }}>
            {attribution && <Label muted size={12}>{attribution}</Label>}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              {previous ? <Button outline icon="chevron-back" label="Previous" onPress={() => go(previous)} /> : <View />}
              {next ? <Button icon="chevron-forward" label="Next" onPress={() => go(next)} /> : <View />}
            </View>
          </View>
        }
      />

      {selected && (
        <VerseSheet
          key={selected}
          verseKey={selected}
          text={verses[Number(selected.split('.')[2]) - 1] ?? ''}
          footnotes={notes[Number(selected.split('.')[2]) - 1] ?? []}
          onClose={() => setSelected(null)}
        />
      )}
      <Sheet visible={showSettings} onClose={() => setShowSettings(false)} title="Make it yours">
        <ReadingSettings />
      </Sheet>
    </View>
  );
}
