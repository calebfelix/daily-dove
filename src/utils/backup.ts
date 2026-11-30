import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { parseUserData } from '@/store/parse';
import { readPhotos, writePhotos } from '@/studio/photos';
import type { UserData } from '@/store/types';

const APP_TAG = 'daily-dove';

export async function exportBackup(data: UserData) {
  const photos = await readPhotos(Object.values(data.designs));
  const json = JSON.stringify({ app: APP_TAG, version: 1, data, photos }, null, 2);
  const name = `daily-dove-backup-${new Date().toISOString().slice(0, 10)}.json`;

  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }

  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  await file.write(json);
  if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not available on this device.');
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Save your backup' });
}

/** Returns null if the user cancels. */
export async function pickBackup(): Promise<UserData | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain'], copyToCacheDirectory: true });
  if (result.canceled) return null;
  const asset = result.assets[0];
  const text = asset.file ? await asset.file.text() : await new File(asset.uri).text();

  let parsed: { app?: unknown; data?: unknown; photos?: unknown };
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('That file is not a Daily Dove backup.');
  }
  if (parsed?.app !== APP_TAG) throw new Error('That file is not a Daily Dove backup.');
  await writePhotos(parsed.photos);
  return parseUserData(parsed.data);
}

/** Keeps every sticker once. One that was moved since the backup stays where it is now. */
function mergeStickers(current: UserData['verseStickers'], backup: UserData['verseStickers']) {
  const here = new Set(Object.values(current).flat().map((s) => s.uid));
  const out = { ...current };
  for (const [key, list] of Object.entries(backup)) {
    const missing = list.filter((s) => !here.has(s.uid));
    if (missing.length) out[key] = [...(out[key] ?? []), ...missing];
  }
  return out;
}

/** Adds the backup to what is already here, so restoring never deletes anything made since. */
export function mergeBackup(current: UserData, backup: UserData): UserData {
  // For notes and designs the newer edit wins.
  const newest = <T extends { updatedAt: number }>(a: Record<string, T>, b: Record<string, T>) => {
    const out = { ...a };
    for (const [key, value] of Object.entries(b)) if (!out[key] || value.updatedAt > out[key].updatedAt) out[key] = value;
    return out;
  };
  return {
    settings: backup.settings,
    lastRead: current.lastRead,
    highlights: { ...backup.highlights, ...current.highlights },
    bookmarks: { ...backup.bookmarks, ...current.bookmarks },
    verseStickers: mergeStickers(current.verseStickers, backup.verseStickers),
    notes: newest(current.notes, backup.notes),
    designs: newest(current.designs, backup.designs),
  };
}
