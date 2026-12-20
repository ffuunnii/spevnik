import { describe, expect, it } from 'vitest';
import type { Line } from '../types';
import { chordAt, layoutChords, moveChord, pressAccidental, pressRoot, pressSuffix, setChordAt, songChords } from './chordEdit';
import { contentToText, looksLikeChordLine, textToContent } from './chordText';
import { renderChordLine } from './songFormat';

// (No @types/node in this project: reach Node's fs and env untyped.)
const fs: { existsSync(p: string): boolean; readFileSync(p: string, enc: string): string } = await import(
  /* @vite-ignore */ 'node:fs' as string
);
const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;

const song: Line[] = [
  { chords: [{ chord: 'G', pos: 0 }, { chord: 'D', pos: 8 }], text: 'Ruky prázdne mám' },
  { chords: [], text: '' },
  { chords: [{ chord: 'Em', pos: 2 }], text: '' },
  { chords: [], text: 'bez akordov' },
];

describe('chord editing', () => {
  it('lays chords out like renderChordLine, pushing collisions right', () => {
    const chords = [{ chord: 'Asus4', pos: 0 }, { chord: 'A', pos: 3 }];
    expect(layoutChords(chords).map((c) => c.start)).toEqual([0, 6]);
    expect(renderChordLine(chords)).toBe('Asus4 A');
    expect(chordAt(chords, 4)?.chord).toBe('Asus4');
    expect(chordAt(chords, 6)?.chord).toBe('A');
    expect(chordAt(chords, 5)).toBeUndefined();
  });

  it('adds, replaces and removes a chord without touching others', () => {
    const added = setChordAt(song, 0, 4, 'C');
    expect(added[0].chords.map((c) => c.chord)).toEqual(['G', 'C', 'D']);
    expect(added[1]).toBe(song[1]);
    expect(setChordAt(added, 0, 4, 'Am')[0].chords[1]).toEqual({ chord: 'Am', pos: 4 });
    expect(setChordAt(added, 0, 4, '')[0].chords).toEqual(song[0].chords);
    expect(setChordAt(song, 0, 0, 'G')).toBe(song);
    expect(song[0].chords).toHaveLength(2); // input not mutated
  });

  it('moves a chord but never past its neighbour or the line start', () => {
    expect(moveChord(song, 0, 8, 1)?.[0].chords[1].pos).toBe(9);
    expect(moveChord(song, 0, 8, -8)).toBeNull();
    expect(moveChord(song, 0, 0, -1)).toBeNull();
    expect(moveChord(song, 0, 3, 1)).toBeNull();
  });

  it('lists song chords by frequency', () => {
    expect(songChords([...song, ...song.slice(0, 1)])).toEqual(['G', 'D', 'Em']);
  });

  it('builds chords from keypad presses', () => {
    let c = pressRoot('', 'F');
    c = pressAccidental(c, '#');
    c = pressSuffix(c, 'm');
    c = pressSuffix(c, '/');
    c = pressRoot(c, 'C');
    c = pressAccidental(c, '#');
    expect(c).toBe('F#m/C#');
    expect(pressRoot(c, 'G')).toBe('G');
    expect(pressAccidental('Dm', '#')).toBe('D#m');
    expect(pressAccidental('Am7', '♭')).toBe('A♭m7');
    expect(pressAccidental('D#m', '#')).toBe('Dm');
    expect(pressAccidental('F#m', '♭')).toBe('F♭m');
    expect(pressAccidental('C/G', '#')).toBe('C/G#');
    expect(pressAccidental('C/', '#')).toBe('C/');
    expect(pressAccidental('', '#')).toBe('');
    expect(pressSuffix('', 'm')).toBe('');
    expect(pressSuffix('C', '4')).toBe('C4');
    expect(pressSuffix(pressAccidental('F', '#'), '4')).toBe('F#4');
  });
});

describe('chord text', () => {
  it('recognises chord lines', () => {
    expect(looksLikeChordLine('  G   D   Em  C')).toBe(true);
    expect(looksLikeChordLine('fis  h4   As  Dmaj7Bm  D/F#  (Am)')).toBe(true);
    expect(looksLikeChordLine('C9 (simile)')).toBe(true);
    expect(looksLikeChordLine('a  dobre  bude')).toBe(false);
    expect(looksLikeChordLine('Aká je dobrota')).toBe(false);
    expect(looksLikeChordLine('/:Duchu Svätý príď')).toBe(false);
    expect(looksLikeChordLine('')).toBe(false);
  });

  it('round-trips a song', () => {
    expect(textToContent(contentToText(song))).toEqual(song);
  });

  it('parses edited text and keeps untouched chord lines as stored', () => {
    const stored: Line[] = [{ chords: [{ chord: 'C (Am)', pos: 0 }, { chord: 'B ', pos: 10 }], text: 'lyrics here' }];
    const text = contentToText(stored) + '\n   G\nnew line';
    expect(textToContent(text, stored)).toEqual([...stored, { chords: [{ chord: 'G', pos: 3 }], text: 'new line' }]);
  });

  // Every real song must survive the text editor unchanged. Point SONGS_JSON at a download of
  // /api/get (or a backup array of songs); skipped when it isn't available.
  const file = env.SONGS_JSON ?? '../spevnik-api/backups/songs-before-b-fix-2026-12-14.json';
  it.skipIf(!fs.existsSync(file))('round-trips every song in the songbook', () => {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const songs: { name: string; content: Line[] | string }[] = Array.isArray(data) ? data : data.songs;
    const broken = songs.filter((s) => {
      const content = typeof s.content === 'string' ? (JSON.parse(s.content) as Line[]) : s.content;
      return JSON.stringify(textToContent(contentToText(content), content)) !== JSON.stringify(content);
    });
    expect(broken.map((s) => s.name)).toEqual([]);
  });
});
