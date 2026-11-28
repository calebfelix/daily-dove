import * as Sharing from 'expo-sharing';
import type { RefObject } from 'react';
import { Platform } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import type { CardRef } from '@/studio/DesignCard';

/** Saves the view as a PNG: share sheet on phones, download on web. */
export async function shareViewAsImage(ref: RefObject<CardRef | null>) {
  if (!ref.current) throw new Error('Card is not ready yet.');
  const web = Platform.OS === 'web';
  const uri = await captureRef(ref as RefObject<CardRef>, { format: 'png', quality: 1, result: web ? 'data-uri' : 'tmpfile' });
  if (web) {
    const link = document.createElement('a');
    link.href = uri;
    link.download = 'daily-dove-verse.png';
    link.click();
    return;
  }
  if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not available on this device.');
  await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Share your verse' });
}
