import { type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '@/store/store';
import { Label } from './ui';

export function StorageWarning() {
  const { storageError } = useStore();
  if (!storageError) return null;
  return (
    <View accessibilityRole="alert" style={{ backgroundColor: '#ffe3a3', padding: 10 }}>
      <Label size={13} style={{ color: '#4a3300', textAlign: 'center' }}>{storageError}</Label>
    </View>
  );
}

/** Scrolling tab screen with a big title. */
export function Screen({ title, children }: { title: string; children: ReactNode }) {
  const { theme } = useStore();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: theme.bg, paddingTop: insets.top }}>
      <StorageWarning />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
        <Label bold size={30}>{title}</Label>
        {children}
      </ScrollView>
    </View>
  );
}

export function Card({ children }: { children: ReactNode }) {
  const { theme } = useStore();
  return (
    <View style={{ backgroundColor: theme.card, borderRadius: 20, borderWidth: 1, borderColor: theme.border, padding: 16, gap: 10 }}>
      {children}
    </View>
  );
}
