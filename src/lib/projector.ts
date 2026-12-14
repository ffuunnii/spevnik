import type { Song } from '../types';

export interface Slide {
  songIndex: number;
  songId: number;
  title: string;
  lines: string[];
  /** 1-based number of this slide within its song, and the song's slide count. */
  part: number;
  parts: number;
}

/** Longest slide before a long stanza is split, so text stays readable from the back of a church. */
const MAX_LINES_PER_SLIDE = 8;

/** Slide size for songs without recognisable stanzas. */
const RUNNING_TEXT_LINES = 4;

function chunk(lines: string[], max = MAX_LINES_PER_SLIDE): string[][] {
  if (lines.length <= max) return [lines];
  const count = Math.ceil(lines.length / max);
  const size = Math.ceil(lines.length / count);
  return Array.from({ length: count }, (_, i) => lines.slice(i * size, (i + 1) * size));
}

/**
 * Lyrics only, split into stanzas at empty lines. Some songs put an empty line after every
 * lyric line and two or more between stanzas – if a song has any such longer gap, only those
 * count as stanza breaks.
 */
export function songStanzas(song: Song): string[][] {
  const texts = song.content.map((l) => (l.text ?? '').trim());
  const gaps: number[] = [];
  let run = 0;
  for (const t of texts) {
    if (t) {
      if (run) gaps.push(run);
      run = 0;
    } else run++;
  }
  const breakAt = gaps.some((g) => g >= 2) ? 2 : 1;

  const stanzas: string[][] = [];
  let current: string[] = [];
  run = 0;
  for (const t of texts) {
    if (!t) {
      run++;
      continue;
    }
    if (run >= breakAt && current.length) {
      stanzas.push(current);
      current = [];
    }
    run = 0;
    current.push(t);
  }
  if (current.length) stanzas.push(current);

  // Double-spaced all the way through: no real stanzas, so show it as running text.
  const singles = stanzas.filter((st) => st.length === 1).length;
  if (stanzas.length > 2 && singles * 2 >= stanzas.length) return chunk(stanzas.flat(), RUNNING_TEXT_LINES);
  return stanzas.flatMap((st) => chunk(st));
}

/** All slides of several songs in a row (e.g. a whole playlist). */
export function buildSlides(songs: Song[]): Slide[] {
  return songs.flatMap((song, songIndex) => {
    const stanzas = songStanzas(song);
    const parts = stanzas.length || 1;
    if (stanzas.length === 0) return [{ songIndex, songId: song.id, title: song.name, lines: [], part: 1, parts }];
    return stanzas.map((lines, i) => ({ songIndex, songId: song.id, title: song.name, lines, part: i + 1, parts }));
  });
}
