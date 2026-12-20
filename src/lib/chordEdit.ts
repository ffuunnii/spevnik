import type { Chord, Line } from '../types';

/** A chord as it appears on screen: `renderChordLine` pushes colliding chords to the right. */
export interface PlacedChord extends Chord {
  /** Column where the chord name is drawn. */
  start: number;
  /** Column just after the chord name. */
  end: number;
}

/** Where each chord of a line is drawn – the same rule as `renderChordLine`. */
export function layoutChords(chords: Chord[]): PlacedChord[] {
  let end = 0;
  return chords.map((c, i) => {
    const start = i === 0 ? Math.max(c.pos, 0) : Math.max(c.pos, end + 1);
    end = start + c.chord.length;
    return { ...c, start, end };
  });
}

/** The chord drawn over column `col` of the chord row, if any. */
export function chordAt(chords: Chord[], col: number): PlacedChord | undefined {
  return layoutChords(chords).find((c) => col >= c.start && col < c.end);
}

function replaceLine(lines: Line[], index: number, chords: Chord[]): Line[] {
  return lines.map((l, i) => (i === index ? { ...l, chords } : l));
}

/**
 * Sets the chord at column `pos` of line `lineIndex`: replaces the chord already there, adds a new
 * one (kept in column order), or removes it when `chord` is empty. Other chords stay untouched.
 */
export function setChordAt(lines: Line[], lineIndex: number, pos: number, chord: string): Line[] {
  const chords = lines[lineIndex].chords;
  const existing = chords.findIndex((c) => c.pos === pos);
  if (!chord) return existing === -1 ? lines : replaceLine(lines, lineIndex, chords.filter((_, i) => i !== existing));
  if (existing !== -1) {
    if (chords[existing].chord === chord) return lines;
    return replaceLine(lines, lineIndex, chords.map((c, i) => (i === existing ? { ...c, chord } : c)));
  }
  const next = [...chords, { chord, pos }].sort((a, b) => a.pos - b.pos);
  return replaceLine(lines, lineIndex, next);
}

/**
 * Moves the chord at column `pos` by `delta` columns. Returns null when it can't move (start of
 * the line, or it would land on or pass a neighbouring chord) so the order of chords never changes.
 */
export function moveChord(lines: Line[], lineIndex: number, pos: number, delta: number): Line[] | null {
  const chords = lines[lineIndex].chords;
  const i = chords.findIndex((c) => c.pos === pos);
  if (i === -1) return null;
  const target = pos + delta;
  if (target < 0) return null;
  if (i > 0 && target <= chords[i - 1].pos) return null;
  if (i < chords.length - 1 && target >= chords[i + 1].pos) return null;
  return replaceLine(lines, lineIndex, chords.map((c, j) => (j === i ? { ...c, pos: target } : c)));
}

/** Chords used in the song, most frequent first (ties in order of first appearance). */
export function songChords(lines: Line[]): string[] {
  const counts = new Map<string, number>();
  for (const l of lines) for (const c of l.chords) counts.set(c.chord, (counts.get(c.chord) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([chord]) => chord);
}

/**
 * Chord builder used by the editor's keypad. Pressing a root starts a new chord, unless the chord
 * ends with "/" – then the root becomes the bass note. Everything else is appended.
 */
export function pressRoot(current: string, root: string): string {
  return current.endsWith('/') ? current + root : root;
}

/**
 * Puts ♯ or ♭ right after the last root (the chord root, or the bass after "/"), wherever the
 * chord is: "Dm" + # → "D#m", "Am/G" + ♭ → "Am/G♭". Pressing the same accidental again removes it,
 * the other one replaces it. Ignored without a root.
 */
export function pressAccidental(current: string, accidental: '#' | '♭'): string {
  const slash = current.lastIndexOf('/');
  const at = slash === -1 ? 0 : slash + 1;
  if (!/[A-H]/.test(current[at] ?? '')) return current;
  const head = current.slice(0, at + 1);
  const rest = current.slice(at + 1);
  const present = rest[0] === '#' || rest[0] === '♭' || rest[0] === 'b' ? rest[0] : '';
  const tail = present ? rest.slice(1) : rest;
  if (present === accidental) return head + tail;
  return head + accidental + tail;
}

/** Appends a quality like "m", "7" or "sus4". Ignored for an empty chord. */
export function pressSuffix(current: string, suffix: string): string {
  return current ? current + suffix : current;
}
