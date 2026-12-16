import type { Chord, Line } from '../types';
import { renderChordLine } from './songFormat';

/*
 * Plain-text form of a song for the editor's "Text" mode: every line with chords is preceded by
 * a line of chord names placed over their syllables, exactly as the song page shows it.
 */

/**
 * One chord name: a root (also lowercase for minor and German names like fis, As), then anything
 * built from qualities, numbers, accidentals and bass notes (Dmaj7, Asus4A, Bm_maj7, D/F#, A4-3).
 */
const CHORD_TOKEN =
  /^\(?(?:[A-H]|[a-h](?=$|[\d\s/)]|is|es))(?:is|es|s|#|♯|♭|b|m|maj|min|dim|aug|sus|add|no|omit|[-+_/()\d]|[A-H])*\)?$/;
/** Annotations that may stand on a chord line next to real chords. */
const ANNOTATION_TOKEN = /^(?:-|\||\/:|:\/|x?\d+x?|\(.*\)|\(|\)|simile)$/i;

export function isChordToken(token: string): boolean {
  return CHORD_TOKEN.test(token);
}

/** A line holds only chords (and maybe annotations such as "(simile)" or "-"), at least one real chord. */
export function looksLikeChordLine(line: string): boolean {
  const tokens = line.split(/\s+/).filter(Boolean);
  return tokens.some(isChordToken) && tokens.every((t) => isChordToken(t) || ANNOTATION_TOKEN.test(t));
}

export function contentToText(lines: Line[]): string {
  const out: string[] = [];
  for (const line of lines) {
    if (line.chords.length > 0) out.push(renderChordLine(line.chords));
    out.push(line.text);
  }
  return out.join('\n');
}

function parseChordRow(row: string): Chord[] {
  return [...row.matchAll(/\S+/g)].map((m) => ({ chord: m[0], pos: m.index }));
}

/**
 * Parses the text form back into lines. A chord line belongs to the line under it; two chord
 * lines in a row (or a chord line at the end) mean chords without lyrics – the same rules as the
 * Chordastic import.
 *
 * Chord lines the user did not change keep the chord objects of `original` exactly (chord names
 * may contain spaces, like "C (Am)", and their stored columns may collide), so editing one line
 * never rewrites the chords of the others.
 */
export function textToContent(text: string, original: Line[] = []): Line[] {
  // Stored chords by how they look on screen, with the lyrics they stood over.
  const known = new Map<string, { line: Line; index: number }[]>();
  original.forEach((line, index) => {
    if (line.chords.length === 0) return;
    const key = renderChordLine(line.chords).trimEnd();
    known.set(key, [...(known.get(key) ?? []), { line, index }]);
  });
  // Colliding chords can look alike but be stored differently: prefer the stored line with the
  // same lyrics, and of those the one closest to the same place in the song.
  const storedChords = (key: string, lyrics: string, index: number): Chord[] => {
    const candidates = known.get(key);
    if (!candidates) return parseChordRow(key);
    const sameText = candidates.filter((c) => c.line.text === lyrics);
    const pool = sameText.length > 0 ? sameText : candidates;
    const best = pool.reduce((a, b) => (Math.abs(b.index - index) < Math.abs(a.index - index) ? b : a));
    return best.line.chords;
  };

  const rows = text.replace(/\r/g, '').split('\n');
  const content: Line[] = [];
  let pending: string | null = null;
  for (const row of rows) {
    const key = row.trimEnd();
    const isChords = key.length > 0 && (known.has(key) || looksLikeChordLine(row));
    if (isChords) {
      if (pending !== null) content.push({ chords: storedChords(pending, '', content.length), text: '' });
      pending = key;
    } else {
      content.push({ chords: pending !== null ? storedChords(pending, row, content.length) : [], text: row });
      pending = null;
    }
  }
  if (pending !== null) content.push({ chords: storedChords(pending, '', content.length), text: '' });
  return content;
}
