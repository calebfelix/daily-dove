import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { THEMES, type Theme } from '@/constants/themes';
import { offlineTranslation } from '@/data/bible';
import { useNivKey } from '@/online/key';
import { parseUserData } from './parse';
import { DEFAULT_DATA, type Design, type UserData } from './types';

// Everything the user creates lives on the device under this one key. No server needed.
const KEY = 'daily-dove:data:v1';

type Store = {
  data: UserData;
  ready: boolean;
  /** Set when saved data cannot be read or written, so the UI can warn instead of failing silently. */
  storageError: string | null;
  theme: Theme;
  update: (change: (d: UserData) => UserData) => void;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<UserData>(DEFAULT_DATA);
  const [ready, setReady] = useState(false);
  const [canSave, setCanSave] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const niv = useNivKey();

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setData(parseUserData(JSON.parse(raw)));
        setCanSave(true);
      })
      // Saving stays off here, so unreadable data is never overwritten with an empty set.
      .catch(() => setStorageError('Your saved data could not be read. Changes will not be saved.'))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!canSave) return;
    AsyncStorage.setItem(KEY, JSON.stringify(data))
      .then(() => setStorageError(null))
      .catch(() => setStorageError('Could not save your latest changes. Check your device storage.'));
  }, [data, canSave]);

  const value = useMemo<Store>(() => {
    const { translation } = data.settings;
    const usable = translation === 'niv' && niv.available ? translation : offlineTranslation(translation);
    return {
      data: usable === translation ? data : { ...data, settings: { ...data.settings, translation: usable } },
      ready: ready && niv.loaded,
      storageError,
      theme: THEMES.find((t) => t.id === data.settings.themeId) ?? THEMES[0],
      update: setData,
    };
  }, [data, ready, storageError, niv.available, niv.loaded]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/** Sets or removes (value undefined) one entry of a keyed record. */
export function withEntry<T>(record: Record<string, T>, key: string, value: T | undefined): Record<string, T> {
  const next = { ...record };
  if (value === undefined) delete next[key];
  else next[key] = value;
  return next;
}

/** `verses` lists every verse number for a card with more than one; `length` is the length of their text. */
export function createDesign(key: string, translation: string, verses?: number[], length = 0): Design {
  // Longer passages start with smaller lettering so they fit on the card.
  const textSize = verses ? Math.max(12, Math.min(26, Math.floor(Math.sqrt(145000 / Math.max(1, length))))) : 26;
  return {
    id: newId(),
    verseKey: key,
    ...(verses && { verses }),
    translation,
    backgroundId: 'sky',
    fontId: 'dancing',
    textColor: '#2f3557',
    textSize,
    stickers: [],
    updatedAt: Date.now(),
  };
}
