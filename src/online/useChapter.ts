import { useEffect, useState } from 'react';

import { getChapter } from '@/data/bible';
import { useNivKey } from './key';
import { fetchNivChapter, type OnlineChapter } from './youversion';

type State = { key: string; chapter?: OnlineChapter; error?: string };

/** One chapter in any translation: bundled ones are instant, NIV is fetched. */
export function useChapter(translation: string, bookId: string, chapter: number) {
  const online = translation === 'niv';
  const { revision } = useNivKey();
  // Includes the key's revision, so text loaded with an old key is not shown after it changes.
  const key = `${bookId}.${chapter}.${revision}`;
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ key: '' });

  useEffect(() => {
    if (!online) return;
    let stale = false;
    fetchNivChapter(bookId, chapter)
      .then((loaded) => !stale && setState({ key, chapter: loaded }))
      .catch((e: unknown) => !stale && setState({ key, error: e instanceof Error ? e.message : 'Could not load NIV.' }));
    return () => {
      stale = true;
    };
  }, [online, bookId, chapter, key, attempt]);

  if (!online) {
    return {
      verses: getChapter(translation, bookId, chapter),
      notes: [] as string[][],
      title: '',
      savedCopy: false,
      loading: false,
      error: undefined,
      attribution: undefined,
      retry: () => {},
    };
  }
  // A result for another chapter must never show under this heading.
  const current = state.key === key ? state : undefined;
  return {
    verses: current?.chapter?.verses ?? [],
    notes: current?.chapter?.notes ?? [],
    title: current?.chapter?.title ?? '',
    savedCopy: !!current?.chapter?.savedCopy,
    attribution: current?.chapter?.attribution,
    error: current?.error,
    loading: !current,
    retry: () => {
      setState({ key: '' });
      setAttempt((n) => n + 1);
    },
  };
}
