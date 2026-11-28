import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';

import type { IconName } from '@/components/ui';
import { UI_FONT } from '@/constants/fonts';
import { useStore } from '@/store/store';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Read', icon: 'book' },
  { name: 'studio', title: 'Studio', icon: 'color-palette' },
  { name: 'journal', title: 'Journal', icon: 'heart' },
  { name: 'settings', title: 'Settings', icon: 'settings' },
];

export default function TabLayout() {
  const { theme } = useStore();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.muted,
        tabBarStyle: { backgroundColor: theme.card, borderTopColor: theme.border },
        tabBarLabelStyle: { fontFamily: UI_FONT, fontSize: 11 },
      }}>
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{ title: t.title, tabBarIcon: ({ focused, size }) => <Ionicons name={t.icon} color={focused ? theme.accent : theme.muted} size={size} /> }}
        />
      ))}
    </Tabs>
  );
}
