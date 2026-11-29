// Offline copies on the phone: AES-256-GCM encrypted, with the encryption key in the phone's secure storage.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AESEncryptionKey, AESKeySize, AESSealedData, aesDecryptAsync, aesEncryptAsync } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { createChapterCache } from './chapterCache';
import type { OnlineChapter } from './youversion';

/** The web preview has no secure place for the encryption key, so it saves nothing. */
export const OFFLINE_SUPPORTED = Platform.OS !== 'web';

const KEY_NAME = 'daily-dove.niv-cache-key';
let key: Promise<AESEncryptionKey> | null = null;

function encryptionKey() {
  key ??= (async () => {
    const stored = await SecureStore.getItemAsync(KEY_NAME);
    if (stored) return AESEncryptionKey.import(stored, 'base64');
    const created = await AESEncryptionKey.generate(AESKeySize.AES256);
    await SecureStore.setItemAsync(KEY_NAME, await created.encoded('base64'));
    return created;
  })().catch((error) => {
    key = null;
    throw error;
  });
  return key;
}

const cache = createChapterCache<OnlineChapter>({
  storage: {
    get: (k) => AsyncStorage.getItem(k),
    set: (k, v) => AsyncStorage.setItem(k, v),
    remove: (keys) => AsyncStorage.multiRemove(keys),
    keys: () => AsyncStorage.getAllKeys(),
  },
  cipher: {
    encrypt: async (text) => (await aesEncryptAsync(new TextEncoder().encode(text), await encryptionKey())).combined('base64'),
    decrypt: async (sealed) => new TextDecoder().decode(await aesDecryptAsync(AESSealedData.fromCombined(sealed), await encryptionKey())),
    forgetKey: async () => {
      key = null;
      await SecureStore.deleteItemAsync(KEY_NAME);
    },
  },
  now: Date.now,
});

/** Saving is a bonus: if it fails, reading online still works. */
export const saveOffline = (passage: string, chapter: OnlineChapter) =>
  OFFLINE_SUPPORTED ? cache.put(passage, chapter).catch(() => {}) : Promise.resolve();

export const loadOffline = (passage: string) =>
  OFFLINE_SUPPORTED ? cache.get(passage).catch(() => null) : Promise.resolve(null);

/** Throws if the copies could not be deleted, so the user can be told. */
export const clearOffline = () => (OFFLINE_SUPPORTED ? cache.clear() : Promise.resolve());

// Removes copies that have aged out, each time the app starts.
if (OFFLINE_SUPPORTED) cache.purgeExpired().catch(() => {});
