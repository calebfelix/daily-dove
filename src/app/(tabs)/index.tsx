import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';

import { ReadingSettings } from '@/components/ReadingSettings';
import { TranslationMenu } from '@/components/TranslationMenu';
import { StorageWarning } from '@/components/Screen';
import { VerseSheet } from '@/components/VerseSheet';
import { Button, IconButton, Label, Sheet } from '@/components/ui';
import { fontFamily } from '@/constants/fonts';
import { DOVE_MARK } from '@/constants/logo';
import { FALLBACK_TRANSLATION, adjacentChapter, getBook, translationShort, verseKey } from '@/data/bible';
import { HighlightedText } from '@/highlight/HighlightedText';
import { SelectionBar } from '@/highlight/SelectionBar';
import { NivCredit } from '@/online/NivCredit';
import { useChapter } from '@/online/useChapter';
import { PaperBackground } from '@/paper/PaperBackground';
import { getPaper } from '@/paper/papers';
import { ChapterPage, type ChapterPageHandle } from '@/reader/ChapterPage';
import { chapterStickers } from '@/reader/pageLayout';
import { StickerBar } from '@/reader/StickerBar';
import { newId, useStore } from '@/store/store';
import { StickerPicker } from '@/stickers/StickerPicker';

export default function ReaderScreen() {
  const { data, update, theme } = useStore();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [picking, setPicking] = useState(false);
  /** The sticker on the page that can be moved right now. */
  const [activeSticker, setActiveSticker] = useState<string | null>(null);
  const page = useRef<ChapterPageHandle>(null);
  /** Choosing several verses to highlight. `last` is where a range starts from. */
  const [selection, setSelection] = useState<{ chapterKey: string; verses: number[]; last: number } | null>(null);

  const { bookId, chapter } = data.lastRead;
  const { translation, fontId, fontSize, lineSpacing, paperId } = data.settings;
  const ruled = getPaper(paperId).ruled;
  const { verses, notes, title, savedCopy, loading, error, attribution, retry } = useChapter(translation, bookId, chapter);
  const previous = adjacentChapter(bookId, chapter, -1);
  const next = adjacentChapter(bookId, chapter, 1);

  const go = (target: { bookId: string; chapter: number } | null) => {
    if (!target) return;
    setActiveSticker(null);
    setSelection(null);
    update((d) => ({ ...d, lastRead: target }));
  };

  const chapterKey = `${bookId}.${chapter}`;
  const lineHeight = Math.round(fontSize * lineSpacing);
  const active = chapterStickers(data.verseStickers, chapterKey).find((s) => s.uid === activeSticker);

  // A selection made in another chapter is ignored.
  const picked = selection?.chapterKey === chapterKey ? selection : null;

  const startSelection = (verse: number) => {
    setActiveSticker(null);
    setSelection({ chapterKey, verses: [verse], last: verse });
  };
  const toggleVerse = (verse: number) => {
    if (!picked) return;
    const chosen = picked.verses.includes(verse) ? picked.verses.filter((v) => v !== verse) : [...picked.verses, verse];
    setSelection(chosen.length ? { chapterKey, verses: chosen, last: verse } : null);
  };
  /** Adds every verse from the last one tapped up to this one. */
  const selectRange = (verse: number) => {
    if (!picked) return startSelection(verse);
    const from = Math.min(picked.last, verse);
    const range = Array.from({ length: Math.abs(picked.last - verse) + 1 }, (_, i) => from + i).filter((v) => verses[v - 1]);
    setSelection({ chapterKey, verses: [...new Set([...picked.verses, ...range])], last: verse });
  };

  /** Places a sticker beside a verse, or mid-screen, and leaves it selected so it can be dragged. */
  const addSticker = (stickerId: string, verse?: number) => {
    const uid = newId();
    if (page.current?.addSticker(uid, stickerId, verse)) setActiveSticker(uid);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg, paddingTop: insets.top }}>
      <PaperBackground paperId={paperId} />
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
        <TranslationMenu />
        {verses.length > 0 && <IconButton icon="happy-outline" label="Add a sticker to this page" onPress={() => setPicking(true)} />}
        <IconButton icon="text" label="Reading settings" onPress={() => setShowSettings(true)} />
      </View>

      {translation === 'niv' && verses.length > 0 && <NivCredit />}
      {savedCopy && <Label muted size={12} style={{ textAlign: 'center' }}>Offline · showing your saved copy</Label>}

      <ChapterPage
        // A new page per chapter and version starts at the top and is measured again.
        key={`${chapterKey}.${translation}`}
        ref={page}
        chapterKey={chapterKey}
        verses={verses}
        lineHeight={lineHeight}
        ruleColor={ruled ? theme.text : undefined}
        selected={activeSticker}
        onSelect={setActiveSticker}
        renderVerse={(item, index) => {
          const key = verseKey(bookId, chapter, index + 1);
          const highlight = data.highlights[key];
          const chosen = !!picked?.verses.includes(index + 1);
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={picked ? { selected: chosen } : undefined}
              // While a sticker is selected, tapping the text only puts it down.
              onPress={() => {
                if (picked) toggleVerse(index + 1);
                else if (active) setActiveSticker(null);
                else setSelected(key);
              }}
              onLongPress={() => selectRange(index + 1)}
              // On lined paper verses sit directly under each other, so every line of text meets a rule.
              // The side padding and margin cancel out, so selecting a verse never rewraps it.
              style={{
                paddingVertical: ruled ? 0 : 5,
                paddingHorizontal: 6,
                marginHorizontal: -6,
                borderRadius: 10,
                backgroundColor: chosen ? `${theme.accent}2e` : undefined,
              }}>
              <HighlightedText
                seed={key}
                highlight={highlight}
                style={{ fontFamily: fontFamily(fontId), fontSize, lineHeight, color: theme.text }}
                before={<Text style={{ fontSize: fontSize * 0.65, color: theme.accent }}>{index + 1} </Text>}
                // Digits and the space after them are about half as wide as the small number's size.
                beforeWidth={fontSize * 0.65 * (String(index + 1).length * 0.55 + 0.25)}
                after={
                  <>
                    {data.bookmarks[key] !== undefined && <Text style={{ color: theme.accent }}> <Ionicons name="bookmark" size={fontSize * 0.75} /></Text>}
                    {data.notes[key] && <Text style={{ color: theme.accent }}> <Ionicons name="create" size={fontSize * 0.75} /></Text>}
                  </>
                }>
                {item}
              </HighlightedText>
            </Pressable>
          );
        }}
        header={
          title ? (
            <Text style={{ fontFamily: fontFamily(fontId), fontSize: fontSize * 0.85, lineHeight, color: theme.muted, paddingVertical: 6 }}>
              {title}
            </Text>
          ) : null
        }
        empty={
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
        footer={
          <View style={{ gap: 14, paddingTop: 20 }}>
            {attribution && <Label muted size={12}>{attribution}</Label>}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              {previous ? <Button outline icon="chevron-back" label="Previous" onPress={() => go(previous)} /> : <View />}
              {next ? <Button icon="chevron-forward" label="Next" onPress={() => go(next)} /> : <View />}
            </View>
          </View>
        }
      />

      {active && <StickerBar item={active} onDone={() => setActiveSticker(null)} />}
      {picked && (
        <SelectionBar keys={picked.verses.map((v) => `${chapterKey}.${v}`)} onDone={() => setSelection(null)} />
      )}

      {selected && (
        <VerseSheet
          key={selected}
          verseKey={selected}
          text={verses[Number(selected.split('.')[2]) - 1] ?? ''}
          footnotes={notes[Number(selected.split('.')[2]) - 1] ?? []}
          onSelectMore={() => {
            setSelected(null);
            startSelection(Number(selected.split('.')[2]));
          }}
          onAddSticker={(stickerId) => {
            setSelected(null);
            addSticker(stickerId, Number(selected.split('.')[2]));
          }}
          onClose={() => setSelected(null)}
        />
      )}
      <Sheet visible={picking} onClose={() => setPicking(false)} title="Add a sticker">
        <StickerPicker
          height={280}
          onPick={(stickerId) => {
            setPicking(false);
            addSticker(stickerId);
          }}
        />
      </Sheet>
      <Sheet visible={showSettings} onClose={() => setShowSettings(false)} title="Make it yours">
        <ReadingSettings />
      </Sheet>
    </View>
  );
}
