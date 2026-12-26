/**
 * Chord transposition in Slovak notation (H = B natural, B = B flat).
 *
 * Understands the spellings found in the songbook: C#, E♭, Eb, Es, As, Fis, lowercase minor
 * chords (a, fis, h4), slash chords (D/F#) and several chords in one entry (Cadd4C, DmC).
 */

const PITCH: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 10, H: 11 };

const NAMES = {
  sharp: ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'B', 'H'],
  flat: ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B', 'H'],
  german: ['C', 'Cis', 'D', 'Es', 'E', 'F', 'Fis', 'G', 'As', 'A', 'B', 'H'],
} as const;
type Style = keyof typeof NAMES;

/** Any capital A–H starts a chord (qualities like sus, maj, add, dim are lowercase). "s" alone is a flat (Es, As) unless it starts "sus". */
const UPPER_ROOT = /([A-H])(is|es|s(?!us)|#|♯|♭|b)?/g;
/** Lowercase roots (minor chords in German style) only at the start of an entry. */
const LOWER_ROOT = /^([a-h])(is|es|#|♯|♭|b)?(?=$|[\d\s/])/;

function pitchOf(letter: string, accidental: string | undefined): number {
  const base = PITCH[letter.toUpperCase()];
  // "B♭" is an English leftover that already means Slovak B – don't lower it again.
  if (!accidental || letter.toUpperCase() === 'B') return base;
  return (base + (/^(#|♯|is)$/.test(accidental) ? 1 : 11)) % 12;
}

function styleOf(accidental: string | undefined): Style {
  if (!accidental) return 'sharp';
  if (/^(is|es|s)$/.test(accidental)) return 'german';
  if (/^(♭|b)$/.test(accidental)) return 'flat';
  return 'sharp';
}

function nameOf(pitch: number, style: Style, lowercase: boolean): string {
  const name = NAMES[style][pitch];
  return lowercase ? name.toLowerCase() : name;
}

function transposeUpper(text: string, shift: number): string {
  return text.replace(UPPER_ROOT, (_, letter: string, accidental?: string) =>
    nameOf((pitchOf(letter, accidental) + shift) % 12, styleOf(accidental), false),
  );
}

/** Transposes every chord root in `chord` by `semitones` (may be negative). */
export function transposeChord(chord: string, semitones: number): string {
  const shift = ((semitones % 12) + 12) % 12;
  if (shift === 0) return chord;
  const lower = chord.match(LOWER_ROOT);
  if (lower) {
    const root = nameOf((pitchOf(lower[1], lower[2]) + shift) % 12, styleOf(lower[2]), true);
    return root + transposeUpper(chord.slice(lower[0].length), shift);
  }
  return transposeUpper(chord, shift);
}

/** "+2", "−3" or "" for display. */
export function formatSemitones(semitones: number): string {
  if (semitones === 0) return '';
  return semitones > 0 ? `+${semitones}` : `−${-semitones}`;
}

/** The song's lines with every chord moved by `semitones` (the same lines when 0). */
export function transposeLines<T extends { chords: { chord: string; pos: number }[] }>(lines: T[], semitones: number): T[] {
  if (semitones === 0) return lines;
  return lines.map((l) => ({ ...l, chords: l.chords.map((c) => ({ ...c, chord: transposeChord(c.chord, semitones) })) }));
}
