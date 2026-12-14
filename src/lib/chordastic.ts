import type { Chord, Line } from '../types';

/** Chordastic uses English chord names; Slovak notation uses H for B and B for B♭. */
const CHORD_NAMES: Record<string, string> = {
  Bm: 'Hm',
  B: 'H',
  // Trailing space keeps the same width as the original two-character "B♭".
  'B♭': 'B ',
  'B♭m': 'Bm ',
};

const TITLE_MARK = "<span class='title_Chordastic'>";
const INFO_MARK = "<span class='info_Chordastic'>";
const CHORD_MARK = "<span class='note_chordastic'>";
const END_MARK = 'Created by Chordastic Software';
/** Lines after the info span that belong to the song header. */
const HEADER_LINES = 4;

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function decodeEntities(s: string): string {
  return s.replace(/&(#\d+|#x[\da-f]+|\w+);/gi, (match, code: string) => {
    if (code[0] === '#') {
      const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

function stripTags(s: string): string {
  return decodeEntities(s.replace(/<[^>]*>/g, '')).trim();
}

export function toSlovakChord(chord: string): string {
  if (chord.includes('/')) {
    // Slash chord, e.g. Bm/A: translate both parts and move any padding to the end.
    const [root, bass] = chord.split('/');
    const joined = `${toSlovakChord(root)}/${toSlovakChord(bass)}`;
    const spaces = (joined.match(/ /g) ?? []).length;
    return joined.replace(/ /g, '') + ' '.repeat(spaces);
  }
  return CHORD_NAMES[chord] ?? chord;
}

/** Turns one Chordastic chord line (spaces + chord spans) into chords at their columns. */
export function parseChordLine(html: string): Chord[] {
  const plain = html.replace(/<span class='note_chordastic'>(.*?)<\/span>/g, (_, inner: string) => stripTags(inner));
  return [...plain.matchAll(/\S+/g)].map((m) => ({ chord: toSlovakChord(m[0]), pos: m.index }));
}

export interface ParsedSong {
  name: string;
  content: Line[];
}

/** Parses an HTML song exported from Chordastic. Throws a Slovak message for unusable files. */
export function parseChordastic(html: string): ParsedSong {
  const lines = html.split('\n').map((l) => l.replace(/\r/g, ''));

  const titleLine = lines.find((l) => l.includes(TITLE_MARK));
  const end = lines.findIndex((l) => l.includes(END_MARK));
  if (!titleLine || end === -1) {
    throw new Error('Súbor nevyzerá ako HTML export z programu Chordastic.');
  }
  const start = lines.findIndex((l) => l.includes(INFO_MARK)) + HEADER_LINES;

  const content: Line[] = [];
  let pendingChords: Chord[] | null = null;
  for (const line of lines.slice(start, end)) {
    if (line.includes(CHORD_MARK)) {
      // Two chord lines in a row: the first one has no lyrics under it.
      if (pendingChords) content.push({ chords: pendingChords, text: '' });
      pendingChords = parseChordLine(line);
    } else {
      const text = line.trim() ? decodeEntities(line) : '';
      content.push({ chords: pendingChords ?? [], text });
      pendingChords = null;
    }
  }
  if (pendingChords) content.push({ chords: pendingChords, text: '' });

  return { name: stripTags(titleLine), content };
}
