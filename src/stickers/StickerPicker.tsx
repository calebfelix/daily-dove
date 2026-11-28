import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Chip } from '@/components/ui';
import { useStore } from '@/store/store';
import { CATEGORIES, STICKERS, type Category } from './catalog';
import { Sticker } from './Sticker';

export function StickerPicker({ onPick, height = 220 }: { onPick: (id: string) => void; height?: number }) {
  const { theme } = useStore();
  const [category, setCategory] = useState<Category>('Faith');
  const wide = category === 'Words' || category === 'Tape';

  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 8 }}>
        {CATEGORIES.map((c) => (
          <Chip key={c} label={c} active={c === category} onPress={() => setCategory(c)} />
        ))}
      </ScrollView>
      <ScrollView style={{ height }} contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 12 }}>
        {STICKERS.filter((s) => s.category === category).map((s) => (
          <Pressable
            key={s.id}
            accessibilityRole="button"
            accessibilityLabel={`Sticker ${s.kind === 'word' ? s.text : s.kind === 'emoji' ? s.char : s.id}`}
            onPress={() => onPick(s.id)}
            style={({ pressed }) => ({
              minWidth: wide ? 108 : 60,
              flexGrow: wide ? 1 : 0,
              height: 60,
              borderRadius: 16,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.dark ? '#ffffff14' : theme.bg,
              opacity: pressed ? 0.5 : 1,
            })}>
            <Sticker id={s.id} size={wide ? 52 : 46} />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
