import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TRANSLATIONS, translationShort } from '@/data/bible';
import { useNivKey } from '@/online/key';
import { useStore } from '@/store/store';
import { Label } from './ui';

/** The version label in the reader header. Tapping it drops down the list of versions. */
export function TranslationMenu() {
  const { data, update, theme } = useStore();
  const niv = useNivKey();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const current = data.settings.translation;

  const options = [
    ...TRANSLATIONS.map((t) => ({ id: t.id, short: t.short, name: t.name })),
    ...(niv.available ? [{ id: 'niv', short: 'NIV', name: 'NIV (needs internet)' }] : []),
  ];

  const choose = (translation: string) => {
    setOpen(false);
    update((d) => ({ ...d, settings: { ...d.settings, translation } }));
  };

  // Lines up with the right edge of the reading column on wide screens.
  const right = Math.max(12, (window.width - 640) / 2 + 12);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Bible version ${translationShort(current)}. Change version`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(true)}
        hitSlop={6}
        style={({ pressed }) => ({
          flexDirection: 'row', alignItems: 'center', gap: 3, height: 34, paddingHorizontal: 10, borderRadius: 17,
          backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border, opacity: pressed ? 0.6 : 1,
        })}>
        <Label bold size={13} style={{ color: theme.accent }}>{translationShort(current)}</Label>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={13} color={theme.accent} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setOpen(false)}>
        <Pressable accessibilityLabel="Close the version list" onPress={() => setOpen(false)} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: '#00000022' }} />
        <View
          style={{
            position: 'absolute', top: insets.top + 56, right, width: Math.min(290, window.width - 24), maxHeight: window.height * 0.6,
            backgroundColor: theme.card, borderRadius: 18, borderWidth: 1, borderColor: theme.border, overflow: 'hidden', boxShadow: '0px 6px 18px rgba(0,0,0,0.22)',
          }}>
          <ScrollView contentContainerStyle={{ paddingVertical: 6 }}>
            {options.map((o) => (
              <Pressable
                key={o.id}
                accessibilityRole="menuitem"
                accessibilityState={{ selected: o.id === current }}
                onPress={() => choose(o.id)}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12, opacity: pressed ? 0.5 : 1 })}>
                <Label bold style={{ width: 46, color: theme.accent }}>{o.short}</Label>
                <Label size={14} bold={o.id === current} style={{ flex: 1 }}>{o.name.trim()}</Label>
                {o.id === current ? <Ionicons name="checkmark" size={18} color={theme.accent} /> : <View style={{ width: 18 }} />}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}
