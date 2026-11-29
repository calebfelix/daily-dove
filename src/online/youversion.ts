// NIV through the official YouVersion Platform API.
// Opened chapters can be read again offline from a limited, encrypted copy (see chapterCache.ts).
import { MAX_SAVED_CHAPTERS } from './chapterCache';
import { currentKey } from './key';
import { OFFLINE_SUPPORTED, clearOffline, loadOffline, saveOffline } from './offlineStore';
import { parseChapterHtml } from './parseChapter';

const BASE = 'https://api.youversion.com/v1';

/** Our book codes that differ from the USFM codes the API uses. */
const USFM: Record<string, string> = {
  SOL: 'SNG', EZE: 'EZK', JOE: 'JOL', NAH: 'NAM', MAR: 'MRK', JOH: 'JHN',
  PHI: 'PHP', JAM: 'JAS', '1JO': '1JN', '2JO': '2JN', '3JO': '3JN',
};

export type OnlineChapter = {
  title: string;
  verses: string[];
  notes: string[][];
  attribution: string;
  /** True when this came from the offline copy because the service could not be reached. */
  savedCopy?: boolean;
};

/** The service could not be reached or is busy, so a saved copy may be shown. */
class Unreachable extends Error {}
/** The key or license no longer gives access, so saved copies must go. */
class NoAccess extends Error {}

type Version = { id: number; abbreviation?: string; localized_abbreviation?: string; copyright?: string; promotional_content?: string };

/** The publisher's copyright and trademark notices, in full, without markup or wrapping quotes. */
function notices(version: Version) {
  const clean = [version.copyright, version.promotional_content].map((text) =>
    (text ?? '')
      .replace(/<br\s*\/?>|<\/p>/gi, '\n')
      .replace(/<[^>]*>/g, '')
      .replace(/&copy;/gi, '©')
      .replace(/&reg;/gi, '®')
      .replace(/&trade;/gi, '™')
      .replace(/&amp;/gi, '&')
      .trim()
      .replace(/^"|"$/g, '')
      .trim(),
  );
  return [...new Set(clean.filter(Boolean))].join('\n\n');
}

async function request<T>(path: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  let response: Response;
  try {
    response = await fetch(BASE + path, { headers: { 'X-YVP-App-Key': currentKey() }, signal: controller.signal });
  } catch {
    throw new Unreachable('NIV needs an internet connection.');
  } finally {
    clearTimeout(timer);
  }
  if (response.status === 401 || response.status === 403) throw new NoAccess('YouVersion did not accept the App Key, or NIV is not licensed for it.');
  if (response.status === 429) throw new Unreachable('Too many requests. Wait a moment, then try again.');
  if (response.status === 204) throw new NoAccess('No Bible versions are enabled for this App Key.');
  if (response.status >= 500) throw new Unreachable(`YouVersion is not available right now (error ${response.status}).`);
  if (!response.ok) throw new Error(`YouVersion could not load this (error ${response.status}).`);
  return response.json() as Promise<T>;
}

let version: Promise<{ id: number; attribution: string }> | null = null;
let loadedFor = '';

/** Finds NIV among the versions this App Key is licensed for. */
function findNiv() {
  version ??= (async () => {
    let pageToken = '';
    for (let page = 0; page < 20; page++) {
      const result = await request<{ data: Version[]; next_page_token?: string }>(
        `/bibles?language_ranges[]=en&page_size=99${pageToken ? `&page_token=${encodeURIComponent(pageToken)}` : ''}`,
      );
      // Match NIV and its edition numbers (NIV11), not NIVUK or NIrV.
      const match = result.data.find((v) => [v.abbreviation, v.localized_abbreviation].some((a) => /^NIV(\d+)?$/i.test(a ?? '')));
      if (match) {
        const attribution = notices(await request<Version>(`/bibles/${match.id}`));
        if (!attribution) throw new Error('NIV arrived without its copyright notice, so it cannot be shown.');
        return { id: match.id, attribution };
      }
      if (!result.next_page_token) break;
      pageToken = result.next_page_token;
    }
    throw new NoAccess('NIV is not enabled for this App Key. Check the license in the YouVersion Platform Portal.');
  })().catch((error) => {
    version = null;
    throw error;
  });
  return version;
}

// A few recent chapters, so flipping back and forth does not request them again.
const recent = new Map<string, OnlineChapter>();
const MAX_RECENT = 5;

/** Nothing fetched with one key is reused after the key is changed or removed. */
function forgetIfKeyChanged() {
  if (loadedFor === currentKey()) return;
  loadedFor = currentKey();
  version = null;
  recent.clear();
}

/** Confirms the current key can reach NIV. */
export async function checkNiv() {
  forgetIfKeyChanged();
  await findNiv();
}

export async function fetchNivChapter(bookId: string, chapter: number): Promise<OnlineChapter> {
  forgetIfKeyChanged();
  const requestKey = currentKey();
  const passage = `${USFM[bookId] ?? bookId}.${chapter}`;
  const cached = recent.get(passage);
  if (cached) return cached;

  let loaded: OnlineChapter;
  try {
    const { id, attribution } = await findNiv();
    const result = await request<{ content: string }>(`/bibles/${id}/passages/${passage}?format=html&include_headings=false&include_notes=true`);
    const { title, verses, notes } = parseChapterHtml(result.content);
    if (!verses.some(Boolean)) throw new Error('This chapter arrived in a format the app cannot read.');
    loaded = { title, verses, notes, attribution };
  } catch (error) {
    if (error instanceof NoAccess) {
      recent.clear();
      await clearOffline().catch(() => {});
    }
    if (!(error instanceof Unreachable)) throw error;
    const saved = requestKey === currentKey() ? await loadOffline(passage) : null;
    // Not kept in memory, so the next visit tries for a fresh copy.
    if (saved) return { ...saved, savedCopy: true };
    if (!OFFLINE_SUPPORTED) throw error;
    throw new Error(`${error.message} Only chapters you opened in the last 30 days (up to ${MAX_SAVED_CHAPTERS}) can be read offline.`);
  }

  if (requestKey !== currentKey()) throw new Error('The App Key changed. Try again.');
  await saveOffline(passage, loaded);
  recent.set(passage, loaded);
  if (recent.size > MAX_RECENT) recent.delete(recent.keys().next().value!);
  return loaded;
}
