import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Label } from '@/components/ui';
import { useStore } from '@/store/store';
import { CATEGORIES, STICKERS, emojiId, type Category } from './catalog';
import { KeyboardEmoji } from './KeyboardEmoji';
import { Sticker } from './Sticker';

const GAP = 8;

/** The first sticker of each category pictures it. Word stickers are too wide, so they use an icon. */
const COVERS = Object.fromEntries(CATEGORIES.map((c) => [c, c === 'Emoji' ? emojiId('\u{1F60A}') : (STICKERS.find((s) => s.category === c)?.id ?? '')])) as Record<Category, string>;

/**
 * Categories are picture tiles in their own tray, so they do not look like the pill buttons
 * of the menu above. Under them is a titled, evenly spaced grid of stickers.
 */
export function StickerPicker({ onPick, height = 220 }: { onPick: (id: string) => void; height?: number }) {
  const { theme } = useStore();
  const [category, setCategory] = useState<Category>('Faith');
  const [width, setWidth] = useState(0);
  const wide = category === 'Words' || category === 'Tape';
  const stickers = STICKERS.filter((s) => s.category === category);

  // As many equal columns as fit.
  const minimum = wide ? 108 : 60;
  const columns = Math.max(1, Math.floor((width + GAP) / (minimum + GAP)));
  // One point to spare: a width rounded up by the layout would otherwise push the last column down.
  const cell = width ? Math.floor((width - 1 - GAP * (columns - 1)) / columns) : minimum;
  const surface = theme.dark ? '#ffffff12' : theme.bg;

  return (
    <View style={{ gap: 8 }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <View style={{ backgroundColor: surface, borderRadius: 18, borderWidth: 1, borderColor: theme.border }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ padding: 6, gap: 2 }}>
          {CATEGORIES.map((c) => {
            const active = c === category;
            return (
              <Pressable
                key={c}
                accessibilityRole="tab"
                accessibilityLabel={`${c} stickers`}
                accessibilityState={{ selected: active }}
                onPress={() => setCategory(c)}
                style={({ pressed }) => ({ width: 66, alignItems: 'center', gap: 3, paddingVertical: 4, opacity: pressed ? 0.5 : 1 })}>
                <View
                  style={{
                    width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
                    backgroundColor: active ? theme.card : 'transparent',
                    borderWidth: 2.5, borderColor: active ? theme.accent : 'transparent',
                  }}>
                  <View pointerEvents="none">
                    {c === 'Words' ? (
                      <Ionicons name="chatbubble-ellipses" size={24} color={theme.accent} />
                    ) : (
                      <Sticker id={COVERS[c]} size={c === 'Tape' ? 22 : 30} />
                    )}
                  </View>
                </View>
                <Label size={11} bold={active} muted={!active} numberOfLines={1} style={active ? { color: theme.accent } : undefined}>
                  {c}
                </Label>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 4 }}>
        <Label bold size={14}>{category}</Label>
        <Label muted size={12}>{category === 'Emoji' ? 'From your phone' : `${stickers.length} stickers`}</Label>
      </View>

      {category === 'Emoji' ? (
        <View style={{ height }}>
          <KeyboardEmoji onPick={(char) => onPick(emojiId(char))} />
        </View>
      ) : (
      // The key starts each category at the top of its list.
      <ScrollView key={category} nestedScrollEnabled showsVerticalScrollIndicator={false} style={{ height }} contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP, paddingBottom: 12 }}>
        {stickers.map((s) => (
          <Pressable
            key={s.id}
            accessibilityRole="button"
            accessibilityLabel={`Sticker ${s.kind === 'word' ? s.text : s.kind === 'emoji' ? s.char : s.id}`}
            onPress={() => onPick(s.id)}
            style={({ pressed }) => ({
              width: cell,
              height: 60,
              borderRadius: 16,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              backgroundColor: surface,
              opacity: pressed ? 0.5 : 1,
            })}>
            <Sticker id={s.id} size={wide ? 52 : 46} />
          </Pressable>
        ))}
      </ScrollView>
      )}
    </View>
  );
}
