// Update check for the APK installed from GitHub. No server: it reads build/version.json from the repository.
import * as Application from 'expo-application';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Linking, Platform } from 'react-native';

import release from '../../release.config.json';

export type Update = { versionCode: number; versionName: string; apkUrl: string; notes: string };

const base = release.githubRepo ? `https://raw.githubusercontent.com/${release.githubRepo}/${release.branch}/build/` : '';

/** Only an installed Android build can update itself. Expo Go and the web version cannot. */
export const UPDATES_SUPPORTED =
  Platform.OS === 'android' && !!base && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

export const installedVersion = Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? '';

/** Returns the newer release, or null when this one is current. Throws if it cannot check. */
export async function checkForUpdate(): Promise<Update | null> {
  const installed = Number(Application.nativeBuildVersion);
  if (!UPDATES_SUPPORTED || !installed) throw new Error('Update checks work only in the installed Android app.');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  let response: Response;
  try {
    // The query string avoids an old cached copy.
    response = await fetch(`${base}version.json?t=${Date.now()}`, { signal: controller.signal, headers: { 'Cache-Control': 'no-cache' } });
  } catch {
    throw new Error('Could not check. Are you online?');
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) throw new Error(`Could not check for updates (error ${response.status}).`);

  const manifest = (await response.json()) as { versionCode?: unknown; versionName?: unknown; file?: unknown; notes?: unknown };
  const { versionCode, versionName, file, notes } = manifest;
  // Only a plain APK file name is accepted, so downloads always come from this repository's build folder.
  if (typeof versionCode !== 'number' || typeof versionName !== 'string' || typeof file !== 'string' || !/^[\w.-]+\.apk$/.test(file)) {
    throw new Error('The update information on GitHub is not valid.');
  }
  if (versionCode <= installed) return null;
  return { versionCode, versionName, apkUrl: base + file, notes: typeof notes === 'string' ? notes : '' };
}

/** Opens the browser to download the APK. Android then asks the user to confirm the install. */
export const downloadUpdate = (update: Update) => Linking.openURL(update.apkUrl);
