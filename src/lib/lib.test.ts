import { DateTime } from 'luxon';
import { describe, expect, it } from 'vitest';
import { parseChordastic, parseChordLine, toSlovakChord } from './chordastic';
import { formatPlaylistDate, isPast, isToday, nextSundayMorning, parseWallClock } from './dates';
import { normalizeForSearch } from './search';
import { renderChordLine, wrapLines } from './songFormat';

const span = (c: string) => `<span class='note_chordastic'>${c}</span>`;

describe('chordastic', () => {
  it('places repeated chords at their real columns', () => {
    const line = `  ${span('G')} ${span('D')} ${span('G')}   ${span('G')}`;
    expect(parseChordLine(line)).toEqual([
      { chord: 'G', pos: 2 },
      { chord: 'D', pos: 4 },
      { chord: 'G', pos: 6 },
      { chord: 'G', pos: 10 },
    ]);
  });

  it('translates chord names to Slovak notation', () => {
    expect(toSlovakChord('Bm')).toBe('Hm');
    expect(toSlovakChord('B')).toBe('H');
    expect(toSlovakChord('B♭')).toBe('B ');
    expect(toSlovakChord('Bm/A')).toBe('Hm/A');
    expect(toSlovakChord('B♭/F')).toBe('B/F ');
    expect(toSlovakChord('Am7')).toBe('Am7');
  });

  it('parses a whole export, including quotes, backslashes and consecutive chord lines', () => {
    const html = [
      '<html>',
      "<span class='title_Chordastic'>Ako <b>jeleň</b> &amp; srnka</span>",
      "<span class='info_Chordastic'>info</span>",
      'h1',
      'h2',
      'h3',
      span('C') + '   ' + span('G'),
      'Ako "jeleň" \\ túži\t',
      '',
      span('Am'),
      span('F'),
      'koniec',
      'Created by Chordastic Software',
    ].join('\r\n');
    const song = parseChordastic(html);
    expect(song.name).toBe('Ako jeleň & srnka');
    expect(song.content).toEqual([
      { chords: [{ chord: 'C', pos: 0 }, { chord: 'G', pos: 4 }], text: 'Ako "jeleň" \\ túži\t' },
      { chords: [], text: '' },
      { chords: [{ chord: 'Am', pos: 0 }], text: '' },
      { chords: [{ chord: 'F', pos: 0 }], text: 'koniec' },
    ]);
  });

  it('rejects files that are not Chordastic exports', () => {
    expect(() => parseChordastic('<html>hello</html>')).toThrow(/Chordastic/);
  });
});

describe('songFormat', () => {
  it('renders chords at their columns and never glues them together', () => {
    expect(renderChordLine([{ chord: 'C', pos: 2 }, { chord: 'G', pos: 6 }])).toBe('  C   G');
    expect(renderChordLine([{ chord: 'Am', pos: 0 }, { chord: 'G', pos: 1 }])).toBe('Am G');
  });

  it('wraps long lines, moving chords with their words', () => {
    const text = 'Sláva Bohu na výsostiach a na zemi pokoj ľuďom dobrej vôle';
    const lines = wrapLines([{ text, chords: [{ chord: 'C', pos: 0 }, { chord: 'G', pos: 41 }] }], 36);
    expect(lines.map((l) => l.text)).toEqual(['Sláva Bohu na výsostiach a na zemi', 'pokoj ľuďom dobrej vôle']);
    expect(lines[0].chords).toEqual([{ chord: 'C', pos: 0 }]);
    expect(lines[1].chords).toEqual([{ chord: 'G', pos: 6 }]);
    expect(lines.every((l) => l.text.length <= 36)).toBe(true);
  });

  it('wraps very long lines more than once and leaves unbreakable lines alone', () => {
    const long = Array.from({ length: 20 }, () => 'slovo').join(' ');
    expect(wrapLines([{ text: long, chords: [] }], 36).every((l) => l.text.length <= 36)).toBe(true);
    const unbreakable = { text: 'x'.repeat(50), chords: [] };
    expect(wrapLines([unbreakable], 36)).toEqual([unbreakable]);
  });

  it('does not mutate its input', () => {
    const input = [{ text: 'a '.repeat(30), chords: [{ chord: 'C', pos: 40 }] }];
    const copy = structuredClone(input);
    wrapLines(input, 36);
    expect(input).toEqual(copy);
  });
});

describe('dates', () => {
  const now = DateTime.fromISO('2025-05-07T15:00:00'); // Wednesday

  it('treats stored dates as wall-clock time', () => {
    expect(parseWallClock('2025-05-11T10:00:00').hour).toBe(10);
    expect(parseWallClock('2025-05-11T10:00:00.000Z').hour).toBe(10);
    expect(formatPlaylistDate('2025-05-11T10:00:00')).toBe('11. 5. 2025 – 10:00');
  });

  it('defaults new playlists to next Sunday 10:00', () => {
    expect(nextSundayMorning(now)).toBe('2025-05-11T10:00:00');
    expect(nextSundayMorning(DateTime.fromISO('2025-05-11T08:00:00'))).toBe('2025-05-18T10:00:00');
  });

  it('knows today and the past', () => {
    expect(isToday('2025-05-07T20:00:00', now)).toBe(true);
    expect(isPast('2025-05-06T20:00:00', now)).toBe(true);
    expect(isPast('2025-05-07T08:00:00', now)).toBe(false);
  });
});

describe('search', () => {
  it('ignores case and diacritics', () => {
    expect(normalizeForSearch('Pieseň ČAKANIA')).toBe('piesen cakania');
  });
});

describe('search terms', () => {
  it('matches all words in any order', async () => {
    const { matchesAll, normalizeForSearch, searchTerms } = await import('./search');
    const title = normalizeForSearch('Baránok Boží - Laffov');
    expect(matchesAll(title, searchTerms('bozi baranok'))).toBe(true);
    expect(matchesAll(title, searchTerms('baranok svaty'))).toBe(false);
    expect(searchTerms('   ')).toEqual([]);
  });
});
