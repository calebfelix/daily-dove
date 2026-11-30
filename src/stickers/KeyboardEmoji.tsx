import { useRef, useState, type ComponentRef } from 'react';
import { Modal, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, IconButton, Label } from '@/components/ui';
import { UI_FONT } from '@/constants/fonts';
import { useStore } from '@/store/store';
import { findEmoji } from './emoji';

/**
 * Lets the phone's own keyboard supply the emoji, so every emoji the phone has is available.
 * The box opens near the top of the screen, where the keyboard cannot cover it.
 */
export function KeyboardEmoji({ onPick }: { onPick: (emoji: string) => void }) {
  const { theme } = useStore();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  const typed = (text: string) => {
    const emoji = findEmoji(text).pop();
    if (!emoji) return;
    setOpen(false);
    onPick(emoji);
  };

  return (
    <View style={{ alignItems: 'center', gap: 10, paddingVertical: 16 }}>
      <Button icon="happy-outline" label="Choose from your keyboard" onPress={() => setOpen(true)} />
      <Label muted size={13} style={{ textAlign: 'center', paddingHorizontal: 12 }}>
        When the keyboard opens, tap its emoji button and pick any emoji.
      </Label>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
        // Android only raises the keyboard once the window is showing.
        onShow={() => {
          setTimeout(() => input.current?.focus(), 100);
        }}>
        <Pressable accessibilityLabel="Close the emoji box" onPress={() => setOpen(false)} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: '#00000055' }} />
        <View style={{ marginTop: insets.top + 70, marginHorizontal: 20, width: '90%', maxWidth: 420, alignSelf: 'center', gap: 12, padding: 16, borderRadius: 22, backgroundColor: theme.card }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Label bold size={17} style={{ flex: 1 }}>Pick an emoji</Label>
            <IconButton icon="close" label="Cancel" onPress={() => setOpen(false)} />
          </View>
          <TextInput
            ref={input}
            accessibilityLabel="Emoji from your keyboard"
            value=""
            onChangeText={typed}
            autoCorrect={false}
            placeholder="Tap an emoji on your keyboard"
            placeholderTextColor={theme.muted}
            style={{ borderWidth: 2, borderColor: theme.accent, borderRadius: 16, padding: 14, fontSize: 18, color: theme.text, fontFamily: UI_FONT, textAlign: 'center' }}
          />
        </View>
      </Modal>
    </View>
  );
}
