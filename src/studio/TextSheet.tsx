import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Button, Chip, FontPicker, Label, Sheet } from '@/components/ui';
import { UI_FONT } from '@/constants/fonts';
import { useStore } from '@/store/store';
import type { PlacedText } from '@/store/types';
import { ItemContent, TEXT_STYLES } from './ItemContent';

export const NEW_TEXT: PlacedText = { value: '', fontId: 'caveat', color: '#2f3557', style: 'bubble' };

const COLORS = ['#2f3557', '#111111', '#ffffff', '#6b3f2a', '#a8323c', '#c2486c', '#7b2d84', '#5842a8', '#27548f', '#1f6b60', '#2d4a34', '#8a6500'];

type Props = { initial: PlacedText; onSave: (text: PlacedText) => void; onClose: () => void };

/** Writes or edits a text box. Mount it only while open, so it starts from `initial`. */
export function TextSheet({ initial, onSave, onClose }: Props) {
  const { theme } = useStore();
  const [draft, setDraft] = useState(initial);
  const set = (patch: Partial<PlacedText>) => setDraft((d) => ({ ...d, ...patch }));
  const value = draft.value.trim();

  return (
    <Sheet visible onClose={onClose} title={initial.value ? 'Edit text' : 'Add text'}>
      <TextInput
        accessibilityLabel="Your text"
        autoFocus
        multiline
        maxLength={300}
        value={draft.value}
        onChangeText={(next) => set({ value: next })}
        placeholder="Type anything…"
        placeholderTextColor={theme.muted}
        style={{ minHeight: 80, borderWidth: 1, borderColor: theme.border, borderRadius: 16, padding: 12, color: theme.text, fontFamily: UI_FONT, fontSize: 16, textAlignVertical: 'top' }}
      />
      {!!value && (
        <View style={{ alignItems: 'center', padding: 12, borderRadius: 16, backgroundColor: '#cfd5ea' }}>
          <ItemContent item={{ uid: 'preview', stickerId: 'text', x: 0, y: 0, scale: 1, rotation: 0, text: { ...draft, value } }} size={72} />
        </View>
      )}
      {/* The button comes before the style choices, so it stays reachable with the keyboard open. */}
      <Button icon="checkmark" label={value ? 'Put it on the card' : 'Type something first'} onPress={() => value && onSave({ ...draft, value })} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {TEXT_STYLES.map((s) => (
          <Chip
            key={s.id}
            label={s.label}
            active={draft.style === s.id}
            // A dark label needs light text, and light labels need dark text.
            onPress={() => set({ style: s.id, color: s.id === 'dark' ? '#ffffff' : draft.color === '#ffffff' && s.bg ? '#2f3557' : draft.color })}
          />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {COLORS.map((color) => (
          <Pressable
            key={color}
            accessibilityRole="button"
            accessibilityLabel={`Text color ${color}`}
            accessibilityState={{ selected: draft.color === color }}
            onPress={() => set({ color })}
            style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: color, borderWidth: 3, borderColor: draft.color === color ? theme.accent : theme.border }}
          />
        ))}
      </View>
      <Label bold>Font</Label>
      <FontPicker value={draft.fontId} onChange={(fontId) => set({ fontId })} />
    </Sheet>
  );
}
