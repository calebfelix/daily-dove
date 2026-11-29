import Ionicons from '@expo/vector-icons/Ionicons';
import { type ComponentProps, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View, type TextProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FONTS, FONT_CATEGORIES, UI_FONT, UI_FONT_BOLD } from '@/constants/fonts';
import { useStore } from '@/store/store';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function Label({ bold, muted, size = 15, style, ...rest }: TextProps & { bold?: boolean; muted?: boolean; size?: number }) {
  const { theme } = useStore();
  return <Text {...rest} style={[{ fontFamily: bold ? UI_FONT_BOLD : UI_FONT, fontSize: size, color: muted ? theme.muted : theme.text }, style]} />;
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  const { theme } = useStore();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: active ? theme.accent : theme.card,
        borderWidth: 1,
        borderColor: active ? theme.accent : theme.border,
      }}>
      <Label bold={active} size={13} style={active ? { color: theme.onAccent } : undefined}>
        {label}
      </Label>
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, disabled, active, size = 22 }: {
  icon: IconName; label: string; onPress: () => void; disabled?: boolean; active?: boolean; size?: number;
}) {
  const { theme } = useStore();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => ({
        width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center',
        backgroundColor: active ? theme.accent : theme.card, borderWidth: 1, borderColor: theme.border,
        opacity: disabled ? 0.35 : pressed ? 0.6 : 1,
      })}>
      <Ionicons name={icon} size={size} color={active ? theme.onAccent : theme.accent} />
    </Pressable>
  );
}

export function Button({ label, icon, onPress, outline, compact }: { label: string; icon?: IconName; onPress: () => void; outline?: boolean; compact?: boolean }) {
  const { theme } = useStore();
  const color = outline ? theme.accent : theme.onAccent;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: compact ? 5 : 8,
        paddingHorizontal: compact ? 12 : 18, paddingVertical: 12, borderRadius: 999,
        backgroundColor: outline ? 'transparent' : theme.accent, borderWidth: 1.5, borderColor: theme.accent,
        opacity: pressed ? 0.7 : 1,
      })}>
      {icon && <Ionicons name={icon} size={18} color={color} />}
      <Label bold style={{ color }}>{label}</Label>
    </Pressable>
  );
}

export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const { theme } = useStore();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable accessibilityLabel="Close" onPress={onClose} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: '#00000040' }} />
        <View style={{ maxHeight: '80%', width: '100%', maxWidth: 640, alignSelf: 'center', backgroundColor: theme.card, borderTopLeftRadius: 28, borderTopRightRadius: 28 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 14 }}>
            <Label bold size={18} numberOfLines={1} style={{ flex: 1 }}>{title}</Label>
            <IconButton icon="close" label="Close" onPress={onClose} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingTop: 12, paddingBottom: 20 + insets.bottom, gap: 16 }}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function FontPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { theme } = useStore();
  return (
    <View style={{ gap: 10 }}>
      {FONT_CATEGORIES.map((category) => (
        <View key={category} style={{ gap: 6 }}>
          <Label muted size={12}>{category.toUpperCase()}</Label>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {FONTS.filter((f) => f.category === category).map((f) => (
              <Pressable
                key={f.id}
                accessibilityRole="button"
                accessibilityState={{ selected: f.id === value }}
                onPress={() => onChange(f.id)}
                style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, borderWidth: 2, borderColor: f.id === value ? theme.accent : theme.border }}>
                <Text style={{ fontFamily: f.family, fontSize: 17, color: theme.text }}>{f.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}
