import { useMemo } from 'react';
import { matchesAll, normalizeForSearch, searchTerms } from '../lib/search';
import type { Song } from '../types';

/**
 * Songs matching `query`: every word must occur, in any order, without diacritics. Title matches
 * come first, then songs that match in the lyrics. An empty query returns `songs` unchanged.
 */
export function useSongSearch(songs: Song[], query: string): Song[] {
  // Normalized title + lyrics of every song, computed once per list.
  const index = useMemo(
    () =>
      songs.map((song) => ({
        song,
        title: normalizeForSearch(song.name),
        lyrics: normalizeForSearch(song.content.map((l) => l.text ?? '').join('\n')),
      })),
    [songs],
  );

  return useMemo(() => {
    const terms = searchTerms(query);
    if (terms.length === 0) return songs;
    const inTitle = index.filter((e) => matchesAll(e.title, terms));
    const inLyrics = index.filter((e) => !matchesAll(e.title, terms) && matchesAll(`${e.title}\n${e.lyrics}`, terms));
    return [...inTitle, ...inLyrics].map((e) => e.song);
  }, [index, query, songs]);
}
