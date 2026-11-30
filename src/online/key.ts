// The user's own YouVersion App Key. It is kept apart from the app's data, so it is never in a backup file.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { NIV_ENABLED } from '@/data/translations';

import { clearOffline } from './offlineStore';

const NAME = 'daily-dove.youversion-key';

/** A key from .env.local, for development only. Release builds blank it out. */
const BUILT_IN = process.env.EXPO_PUBLIC_YOUVERSION_APP_KEY?.trim() ?? '';

// Phones use encrypted storage. The web preview has none, so it uses ordinary browser storage.
const storage =
  Platform.OS === 'web'
    ? { get: () => AsyncStorage.getItem(NAME), set: (v: string) => AsyncStorage.setItem(NAME, v), remove: () => AsyncStorage.removeItem(NAME) }
    : { get: () => SecureStore.getItemAsync(NAME), set: (v: string) => SecureStore.setItemAsync(NAME, v), remove: () => SecureStore.deleteItemAsync(NAME) };

type KeyState = { saved: string; loaded: boolean; revision: number };
let state: KeyState = { saved: '', loaded: false, revision: 0 };
const listeners = new Set<() => void>();

function publish(saved: string) {
  state = { saved, loaded: true, revision: state.revision + 1 };
  listeners.forEach((listener) => listener());
}

storage
  .get()
  .then((value) => publish(value ?? ''))
  // An unreadable key only means NIV stays off. The rest of the app keeps working.
  .catch(() => publish(''));

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const snapshot = () => state;

export const currentKey = () => state.saved || BUILT_IN;

export function useNivKey() {
  const { saved, loaded, revision } = useSyncExternalStore(subscribe, snapshot, snapshot);
  return { hasSavedKey: !!saved, available: NIV_ENABLED && !!(saved || BUILT_IN), loaded, revision };
}

export async function saveKey(input: string) {
  const key = input.trim();
  // Spaces, line breaks and curly quotes picked up while copying would break every request.
  if (!/^[\x21-\x7e]{8,512}$/.test(key) || /["']/.test(key)) {
    throw new Error('That does not look like an App Key. Copy only the key, without spaces or quotes.');
  }
  if (key !== state.saved) await clearOffline();
  await storage.set(key);
  publish(key);
}

export async function removeKey() {
  await clearOffline();
  await storage.remove();
  publish('');
}
