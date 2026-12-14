import type { Chord, Line } from '../types';

/** Longest lyric line (in characters) that fits a phone screen in the monospace song view. */
export const MAX_LINE_LENGTH = 36;

function mostCommon(values: number[]): number {
  const counts = new Map<number, number>();
  let best = 0;
  let bestCount = 0;
  for (const v of values) {
    const c = (counts.get(v) ?? 0) + 1;
    counts.set(v, c);
    if (c > bestCount) {
      best = v;
      bestCount = c;
    }
  }
  return best;
}

function wrapLine(line: Line, max: number, indent: string): Line[] {
  const { text, chords } = line;
  if (text.length <= max) return [line];

  const splitAt = text.lastIndexOf(' ', max - 1);
  const firstNonSpace = text.search(/\S/);
  // No sensible place to break – keep the line as it is (it will scroll horizontally).
  if (splitAt <= Math.max(firstNonSpace, indent.length)) return [line];

  const restOffset = text.slice(splitAt).search(/\S/);
  if (restOffset === -1) return [{ ...line, text: text.trimEnd() }];
  const restStart = splitAt + restOffset;
  const shift = restStart - indent.length;

  const first: Line = { text: text.slice(0, splitAt), chords: chords.filter((c) => c.pos < splitAt) };
  const second: Line = {
    text: indent + text.slice(restStart),
    chords: chords.filter((c) => c.pos >= splitAt).map((c) => ({ chord: c.chord, pos: Math.max(c.pos - shift, 0) })),
  };
  return [first, ...wrapLine(second, max, indent)];
}

/**
 * Breaks lines longer than `max` characters at a space. Continuation lines get the song's
 * most common indentation and carry the chords that belonged to their part of the line.
 * Never mutates the input.
 */
export function wrapLines(lines: Line[], max = MAX_LINE_LENGTH): Line[] {
  const indents = lines.map((l) => l.text.search(/\S/)).filter((i) => i >= 0);
  const indent = ' '.repeat(mostCommon(indents));
  return lines.flatMap((line) => wrapLine(line, max, indent));
}

/** Renders the chords of one line as a string of chord names placed at their columns. */
export function renderChordLine(chords: Chord[]): string {
  let out = '';
  for (const { chord, pos } of chords) {
    // Keep at least one space between neighbouring chords even if their positions collide.
    out += ' '.repeat(Math.max(pos - out.length, out.length > 0 ? 1 : 0)) + chord;
  }
  return out;
}
