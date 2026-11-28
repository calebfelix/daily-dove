import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { Chip, Label } from '@/components/ui';
import { UI_FONT } from '@/constants/fonts';
import { BOOKS, getBook } from '@/data/bible';
import { useStore } from '@/store/store';

export default function BooksScreen() {
  const { data, update, theme } = useStore();
  const [picked, setPicked] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [testament, setTestament] = useState(getBook(data.lastRead.bookId).testament);

  const book = picked ? getBook(picked) : null;
  const q = query.trim().toLowerCase();
  const books = BOOKS.filter((b) => (q ? b.name.toLowerCase().includes(q) : b.testament === testament));

  const open = (chapter: number) => {
    update((d) => ({ ...d, lastRead: { bookId: book!.id, chapter } }));
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <ScrollView
      style={{ backgroundColor: theme.bg }}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 18, gap: 14, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
      {book ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Chip label="← Books" onPress={() => setPicked(null)} />
            <Label bold size={20}>{book.name}</Label>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {Array.from({ length: book.chapters }, (_, i) => i + 1).map((c) => (
              <Pressable
                key={c}
                accessibilityRole="button"
                accessibilityLabel={`Chapter ${c}`}
                onPress={() => open(c)}
                style={{ width: 54, height: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }}>
                <Label bold>{c}</Label>
              </Pressable>
            ))}
          </View>
        </>
      ) : (
        <>
          <TextInput
            accessibilityLabel="Find a book"
            value={query}
            onChangeText={setQuery}
            placeholder="Find a book…"
            placeholderTextColor={theme.muted}
            autoCorrect={false}
            style={{ backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10, color: theme.text, fontFamily: UI_FONT, fontSize: 16 }}
          />
          {!q && (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Chip label="Old Testament" active={testament === 'OT'} onPress={() => setTestament('OT')} />
              <Chip label="New Testament" active={testament === 'NT'} onPress={() => setTestament('NT')} />
            </View>
          )}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {books.map((b) => (
              <Chip key={b.id} label={b.name} active={b.id === data.lastRead.bookId} onPress={() => setPicked(b.id)} />
            ))}
          </View>
          {books.length === 0 && <Label muted>No book matches “{query}”.</Label>}
        </>
      )}
    </ScrollView>
  );
}
