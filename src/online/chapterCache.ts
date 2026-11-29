// Rules for keeping recently opened online chapters: encrypted, limited in number and in age.
// This is deliberately not a way to download a whole Bible.

export const MAX_SAVED_CHAPTERS = 50;
export const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
export const CACHE_PREFIX = 'daily-dove:niv:';
const INDEX = `${CACHE_PREFIX}index`;

export type CacheDeps = {
  storage: {
    get: (key: string) => Promise<string | null>;
    set: (key: string, value: string) => Promise<void>;
    remove: (keys: string[]) => Promise<void>;
    keys: () => Promise<readonly string[]>;
  };
  cipher: {
    encrypt: (text: string) => Promise<string>;
    decrypt: (sealed: string) => Promise<string>;
    /** Destroys the encryption key, so any leftover copy cannot be read. */
    forgetKey: () => Promise<void>;
  };
  now: () => number;
};

export function createChapterCache<T>({ storage, cipher, now }: CacheDeps) {
  // Operations run one at a time, so two of them cannot overwrite each other's index.
  let queue: Promise<unknown> = Promise.resolve();
  const inTurn = <R>(task: () => Promise<R>) => {
    const next = queue.then(task, task);
    queue = next.catch(() => {});
    return next;
  };

  const entryKey = (passage: string) => `${CACHE_PREFIX}chapter:${passage}`;
  const expired = (savedAt: number) => !(now() - savedAt < MAX_AGE_MS && savedAt <= now() + 60000);

  const readIndex = async (): Promise<Record<string, number>> => {
    try {
      return JSON.parse((await storage.get(INDEX)) ?? '{}');
    } catch {
      return {};
    }
  };

  /** Drops expired chapters, then the oldest ones above the limit, plus anything the index does not list. */
  const tidy = async (index: Record<string, number>) => {
    const keep = Object.entries(index)
      .filter(([, savedAt]) => !expired(savedAt))
      .sort((a, b) => b[1] - a[1])
      .slice(0, MAX_SAVED_CHAPTERS);
    const wanted = new Set([INDEX, ...keep.map(([passage]) => entryKey(passage))]);
    const stale = (await storage.keys()).filter((k) => k.startsWith(CACHE_PREFIX) && !wanted.has(k));
    if (stale.length) await storage.remove(stale);
    await storage.set(INDEX, JSON.stringify(Object.fromEntries(keep)));
  };

  return {
    put: (passage: string, value: T) =>
      inTurn(async () => {
        const savedAt = now();
        await storage.set(entryKey(passage), await cipher.encrypt(JSON.stringify({ passage, savedAt, value })));
        await tidy({ ...(await readIndex()), [passage]: savedAt });
      }),

    get: (passage: string) =>
      inTurn(async (): Promise<T | null> => {
        const sealed = await storage.get(entryKey(passage));
        if (!sealed) return null;
        try {
          const saved = JSON.parse(await cipher.decrypt(sealed));
          // The date and passage inside the encrypted data are the ones trusted.
          if (saved.passage === passage && !expired(saved.savedAt)) return saved.value as T;
        } catch {
          // Unreadable or altered: remove it below.
        }
        await storage.remove([entryKey(passage)]);
        return null;
      }),

    purgeExpired: () => inTurn(async () => tidy(await readIndex())),

    clear: () =>
      inTurn(async () => {
        const mine = (await storage.keys()).filter((k) => k.startsWith(CACHE_PREFIX));
        if (mine.length) await storage.remove(mine);
        await cipher.forgetKey();
      }),
  };
}
