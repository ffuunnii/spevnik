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

/** A wrapped line; `chordsOnly` rows continue the chords of the row above and have no text. */
export interface WrappedLine extends Line {
  chordsOnly?: boolean;
}

/** Where each chord really ends up in `renderChordLine` (collisions push chords to the right). */
function placeChords(chords: Chord[]): { chord: string; start: number; end: number }[] {
  let end = 0;
  return chords.map(({ chord, pos }) => {
    const start = Math.max(pos, end > 0 ? end + 1 : 0);
    end = start + chord.length;
    return { chord, start, end };
  });
}

/**
 * A chord row can be wider than its text (an intro "E C#m F#m H…" over "Medzihra", or chords
 * after the last word). The chords that don't fit move to chords-only rows below, starting at
 * the song's indentation and keeping their spacing. A single chord wider than the screen stays.
 */
function fitChords(line: WrappedLine, max: number, indent: number): WrappedLine[] {
  const placed = placeChords(line.chords);
  const cut = placed.findIndex((p) => p.end > max);
  if (cut === -1) return [line];
  // Already starts at the indentation: moving it would change nothing.
  if (cut === 0 && placed[0].start <= indent) return [line];
  const shift = placed[cut].start - indent;
  const kept: WrappedLine = { ...line, chords: line.chords.slice(0, cut) };
  const moved: WrappedLine = {
    text: '',
    chordsOnly: true,
    chords: placed.slice(cut).map((p) => ({ chord: p.chord, pos: p.start - shift })),
  };
  return [kept, ...fitChords(moved, max, indent)];
}

/**
 * Breaks lines longer than `max` characters at a space. Continuation lines get the song's
 * most common indentation and carry the chords that belonged to their part of the line.
 * Chord rows wider than `max` continue on chords-only rows. Never mutates the input.
 */
export function wrapLines(lines: Line[], max = MAX_LINE_LENGTH): WrappedLine[] {
  const indents = lines.map((l) => l.text.search(/\S/)).filter((i) => i >= 0);
  const indent = ' '.repeat(mostCommon(indents));
  return lines.flatMap((line) => wrapLine(line, max, indent)).flatMap((line) => fitChords(line, max, indent.length));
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

/**
 * For paper: puts two neighbouring lines of a stanza on one row, the second right after the
 * first with `gap` spaces, when each fits in half of `max` characters, chords included.
 * A longer line keeps its own row, which keeps the couplets paired. null marks a stanza
 * break; chords-only rows and empty lines are never joined.
 */
/** A line that opens a verse or refrain: "2.", "↑2.", "R.", "R:", "REF", "Ref.". Songs without empty lines between verses still start a new row there. */
const VERSE_START = /^\s*↑?\s*(\d+\.|R[.:]|REF\b)/i;

export function joinLinePairs(rows: (WrappedLine | null)[], max: number, gap = 2): (WrappedLine | null)[] {
  const out: (WrappedLine | null)[] = [];
  // A marker such as "R" or "REF" on its own line keeps its row.
  const joinable = (l: WrappedLine | null): l is WrappedLine => !!l && !l.chordsOnly && l.text.trim().length > 3;
  for (let i = 0; i < rows.length; i++) {
    const a = rows[i];
    const b = rows[i + 1];
    if (joinable(a) && joinable(b) && !VERSE_START.test(b.text)) {
      const lead = b.text.length - b.text.trimStart().length;
      const bText = b.text.trimStart();
      const bChords = b.chords.map((c) => ({ ...c, pos: Math.max(0, c.pos - lead) }));
      const aText = a.text.trimEnd();
      const half = Math.floor(max / 2);
      const aWidth = Math.max(aText.length, renderChordLine(a.chords).length);
      const bWidth = Math.max(bText.length, renderChordLine(bChords).length);
      const offset = aWidth + gap;
      if (aWidth <= half && bWidth <= half) {
        out.push({
          text: aText.padEnd(offset) + bText,
          chords: [...a.chords, ...bChords.map((c) => ({ ...c, pos: c.pos + offset }))],
        });
        i++;
        continue;
      }
    }
    out.push(a);
  }
  return out;
}
