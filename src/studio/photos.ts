// The user's own photos on verse cards. They are copied into the app's private storage and stay on the device.
import * as ImagePicker from 'expo-image-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { isPhotoName } from '@/store/parse';
import type { Design } from '@/store/types';

const web = Platform.OS === 'web';
/** The web preview keeps photos inside browser storage, which is small. */
const WEB_LIMIT = 1_500_000;

const folder = () => new Directory(Paths.document, 'photos');
const photoFile = (name: string) => new File(Paths.document, 'photos', name);

/** What to hand to <Image>. On the web the stored value is already a data URI. */
export const photoUri = (file: string) => (file.startsWith('data:') ? file : photoFile(file).uri);

/** Lets the user choose a photo. Returns null if they cancel. */
export async function pickPhoto(id: string): Promise<{ file: string; ratio: number } | null> {
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7, base64: web });
  if (result.canceled) return null;
  const asset = result.assets[0];
  const ratio = asset.width > 0 && asset.height > 0 ? asset.width / asset.height : 1;

  if (web) {
    const data = asset.base64 ? `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}` : asset.uri;
    if (!data.startsWith('data:image/') || data.length > WEB_LIMIT) throw new Error('That photo is too large for the web preview.');
    return { file: data, ratio };
  }

  const extension = asset.uri.split('?')[0].split('.').pop()?.toLowerCase() ?? '';
  const name = `${id}.${extension}`;
  const file = isPhotoName(name) ? name : `${id}.jpg`;
  folder().create({ intermediates: true, idempotent: true });
  await new File(asset.uri).copy(photoFile(file));
  return { file, ratio };
}

/** Deletes a photo file unless another card still shows it. */
export function deleteUnusedPhoto(file: string, remaining: Design[]) {
  if (web || !isPhotoName(file)) return;
  if (remaining.some((d) => d.stickers.some((s) => s.photo?.file === file))) return;
  try {
    const target = photoFile(file);
    if (target.exists) target.delete();
  } catch {
    // A leftover file is harmless, so a failed delete does not interrupt the user.
  }
}

/** Photo contents for a backup file, keyed by file name. Missing files are skipped. */
export async function readPhotos(designs: Design[]) {
  const photos: Record<string, string> = {};
  if (web) return photos;
  for (const design of designs) {
    for (const { photo } of design.stickers) {
      if (photo && isPhotoName(photo.file) && !photos[photo.file] && photoFile(photo.file).exists) {
        photos[photo.file] = await photoFile(photo.file).base64();
      }
    }
  }
  return photos;
}

/** Restores photos from a backup without overwriting any that are already here. */
export async function writePhotos(photos: unknown) {
  if (web || typeof photos !== 'object' || photos === null) return;
  folder().create({ intermediates: true, idempotent: true });
  for (const [name, content] of Object.entries(photos)) {
    // Only plain file names are accepted, so a backup cannot write outside the photo folder.
    if (!isPhotoName(name) || typeof content !== 'string') continue;
    const target = photoFile(name);
    if (target.exists) continue;
    target.create();
    await target.write(content, { encoding: 'base64' });
  }
}
