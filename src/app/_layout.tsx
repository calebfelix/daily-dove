import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { FONT_ASSETS, UI_FONT_BOLD } from '@/constants/fonts';
import { StoreProvider, useStore } from '@/store/store';
import { UpdatePrompt } from '@/update/UpdatePrompt';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StoreProvider>
          <Navigator />
        </StoreProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function Navigator() {
  const { ready, theme } = useStore();
  const [fontsLoaded, fontError] = useFonts(FONT_ASSETS);
  const show = ready && (fontsLoaded || !!fontError);

  useEffect(() => {
    if (show) SplashScreen.hideAsync();
  }, [show]);

  if (!show) return null;

  const base = theme.dark ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider
      value={{ ...base, colors: { ...base.colors, background: theme.bg, card: theme.card, text: theme.text, border: theme.border, primary: theme.accent } }}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <UpdatePrompt />
      <Stack screenOptions={{ headerTitleStyle: { fontFamily: UI_FONT_BOLD }, headerBackButtonDisplayMode: 'minimal' }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Daily Dove' }} />
        <Stack.Screen name="books" options={{ presentation: 'modal', title: 'Choose a passage' }} />
        <Stack.Screen name="editor/[id]" options={{ title: 'Decorate', gestureEnabled: false }} />
      </Stack>
    </ThemeProvider>
  );
}
