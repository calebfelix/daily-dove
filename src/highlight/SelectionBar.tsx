import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Button, Chip, Label } from '@/components/ui';
import { HIGHLIGHTS } from '@/constants/themes';
import { CARD_TEXT_LIMIT, cardText, compareKeys, offlineTranslation, parseKey, translationShort } from '@/data/bible';
import { createDesign, newId, useStore, withEntry } from '@/store/store';
import type { Highlight } from '@/store/types';
import { HIGHLIGHT_STRENGTHS, HIGHLIGHT_STYLES } from './shapes';

type Props = {
  /** The selected verses. */
  keys: string[];
  onDone: () => void;
};

/** Highlights or decorates every selected verse at once. It sits under the text, so the verses stay in view. */
export function SelectionBar({ keys, onDone }: Props) {
  const { data, update, theme } = useStore();
  const [look, setLook] = useState(() => ({ style: data.settings.highlightStyle, strength: data.settings.highlightStrength }));
  const marked = keys.filter((key) => data.highlights[key]);
  const [problem, setProblem] = useState<{ text: string; count: number } | null>(null);

  /** Makes one card from all the selected verses, in Bible order. */
  const decorate = () => {
    const ordered = [...keys].sort(compareKeys);
    const translation = offlineTranslation(data.settings.translation);
    const verses = ordered.length > 1 ? ordered.map((key) => parseKey(key).verse) : undefined;
    const length = cardText(translation, ordered[0], verses).length;
    if (!length) return setProblem({ text: `${translationShort(translation)} does not include these verses.`, count: keys.length });
    if (verses && length > CARD_TEXT_LIMIT) return setProblem({ text: 'Too much text for one card. Choose fewer verses.', count: keys.length });
    const design = createDesign(ordered[0], translation, verses, length);
    update((d) => ({ ...d, designs: { ...d.designs, [design.id]: design } }));
    onDone();
    router.push({ pathname: '/editor/[id]', params: { id: design.id } });
  };

  /** Sets each listed verse's highlight to what `next` returns for it. */
  const apply = (list: string[], next: (current: Highlight | undefined) => Highlight | undefined) =>
    update((d) => ({ ...d, highlights: list.reduce((all, key) => withEntry(all, key, next(all[key])), d.highlights) }));

  const changeLook = (patch: Partial<typeof look>) => {
    const next = { ...look, ...patch };
    setLook(next);
    // Verses that already have a highlight keep their color and take the new look.
    apply(marked, (current) => current && { ...current, ...next });
  };

  const row = { gap: 8, paddingHorizontal: 12, alignItems: 'center' as const };

  return (
    <View style={{ gap: 10, paddingVertical: 10, backgroundColor: theme.card, borderTopWidth: 1, borderColor: theme.border }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12 }}>
        <View style={{ flex: 1 }}>
          <Label bold>{keys.length === 1 ? '1 verse' : `${keys.length} verses`}</Label>
          <Label muted size={11}>Tap to change · hold for a range</Label>
        </View>
        <Button compact icon="color-wand" label="Decorate" onPress={decorate} />
        <Button compact outline label="Done" onPress={onDone} />
      </View>
      {/* The warning goes away once the selection changes. */}
      {problem?.count === keys.length && <Label size={12} style={{ paddingHorizontal: 12 }}>{problem.text}</Label>}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={row}>
        {HIGHLIGHT_STYLES.map((s) => (
          <Chip key={s.id} label={s.label} active={look.style === s.id} onPress={() => changeLook({ style: s.id })} />
        ))}
        <View style={{ width: 1, height: 24, backgroundColor: theme.border }} />
        {HIGHLIGHT_STRENGTHS.map((s) => (
          <Chip key={s.id} label={s.label} active={look.strength === s.id} onPress={() => changeLook({ strength: s.id })} />
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={row}>
        {marked.length > 0 && <Chip label="Remove highlight" onPress={() => apply(marked, () => undefined)} />}
        {HIGHLIGHTS.map((h) => {
          const all = keys.length > 0 && keys.every((key) => data.highlights[key]?.color === h.id);
          return (
            <Pressable
              key={h.id}
              accessibilityRole="button"
              accessibilityLabel={`Highlight selected verses ${h.id}`}
              accessibilityState={{ selected: all }}
              onPress={() => {
                // The shared id keeps these verses together in the Journal.
                const group = keys.length > 1 ? newId() : undefined;
                apply(keys, () => ({ color: h.id, ...look, ...(group && { group }) }));
              }}
              style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: h.color, borderWidth: 3, borderColor: all ? theme.text : 'transparent' }}
            />
          );
        })}
      </ScrollView>
    </View>
  );
}
