import { DateTime } from 'luxon';
import { describe, expect, it } from 'vitest';
import { parseChordastic, parseChordLine, toSlovakChord } from './chordastic';
import { formatPlaylistDate, isPast, isToday, nextSundayMorning, parseWallClock } from './dates';
import { normalizeForSearch } from './search';
import { joinLinePairs, renderChordLine, wrapLines } from './songFormat';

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
    expect(toSlovakChord('B♭')).toBe('B');
    expect(toSlovakChord('B7')).toBe('H7');
    expect(toSlovakChord('Bsus2')).toBe('Hsus2');
    expect(toSlovakChord('B♭sus4')).toBe('Bsus4');
    expect(toSlovakChord('Bm/A')).toBe('Hm/A');
    expect(toSlovakChord('B♭/F')).toBe('B/F');
    expect(toSlovakChord('D/B')).toBe('D/H');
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

  it('removes invisible zero-width characters from title and lyrics', () => {
    const html = [
      "<span class='title_Chordastic'>Cesta​ domov</span>",
      "<span class='info_Chordastic'>info</span>",
      'h1',
      'h2',
      'h3',
      '   ' + span('E'),
      '1. K‍‍aždý pútnik﻿',
      'Created by Chordastic Software',
    ].join('\n');
    const song = parseChordastic(html);
    expect(song.name).toBe('Cesta domov');
    expect(song.content).toEqual([{ chords: [{ chord: 'E', pos: 3 }], text: '1. Každý pútnik' }]);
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

  it('continues a chord row wider than the screen on chords-only rows (song 251, Medzihra)', () => {
    const chords = 'E C#m F#m H E H E C#m F#m H E C#'.split(' ').map((chord, i) => ({ chord, pos: 8 + i * 4 }));
    const rows = wrapLines([{ text: 'Medzihra ', chords }], 36);
    expect(rows.length).toBeGreaterThan(1);
    expect(rows.every((r) => renderChordLine(r.chords).length <= 36)).toBe(true);
    expect(rows[0].text).toBe('Medzihra ');
    expect(rows.slice(1).every((r) => r.chordsOnly && r.text === '')).toBe(true);
    // Every chord is kept, in order.
    expect(rows.flatMap((r) => r.chords.map((c) => c.chord))).toEqual(chords.map((c) => c.chord));
  });

  it('moves chords hanging past a short line down, keeping their spacing', () => {
    const rows = wrapLines([{ text: 'ako nás Boh ľúbi', chords: [{ chord: 'A', pos: 0 }, { chord: 'E', pos: 36 }, { chord: 'H', pos: 39 }] }], 36);
    expect(rows[0].chords).toEqual([{ chord: 'A', pos: 0 }]);
    expect(rows[1]).toEqual({ text: '', chordsOnly: true, chords: [{ chord: 'E', pos: 0 }, { chord: 'H', pos: 3 }] });
  });

  it('keeps one space between chords pushed together and leaves a single too-wide chord alone', () => {
    const rows = wrapLines([{ text: 'x', chords: [{ chord: 'Am', pos: 30 }, { chord: 'G', pos: 31 }, { chord: 'D', pos: 33 }] }], 34);
    expect(rows.map((r) => renderChordLine(r.chords).trim())).toEqual(['Am G', 'D']);
    expect(rows.every((r) => renderChordLine(r.chords).length <= 34)).toBe(true);
    expect(rows.flatMap((r) => r.chords.map((c) => c.chord))).toEqual(['Am', 'G', 'D']);
    const wide = { text: '', chords: [{ chord: 'Cmaj7/G#add9sus4', pos: 0 }] };
    expect(wrapLines([wide], 10)).toEqual([wide]);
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

  it('defaults new playlists to next Sunday 09:00', () => {
    expect(nextSundayMorning(now)).toBe('2025-05-11T09:00:00');
    expect(nextSundayMorning(DateTime.fromISO('2025-05-11T08:00:00'))).toBe('2025-05-18T09:00:00');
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

describe('transpose', async () => {
  const { transposeChord, formatSemitones } = await import('./transpose');
  it.each([
    ['D/F#', 2, 'E/G#'],
    ['Hm', 1, 'Cm'],
    ['H', 1, 'C'],
    ['B ', 2, 'C '],
    ['A', 1, 'B'],
    ['A', -1, 'G#'],
    ['Es', 2, 'F'],
    ['Es', 1, 'E'],
    ['As', 1, 'A'],
    ['Fis', 1, 'G'],
    ['Fis', 2, 'As'],
    ['fis', 1, 'g'],
    ['h4', 1, 'c4'],
    ['e', -1, 'd#'],
    ['Asus4', 2, 'Hsus4'],
    ['Esus4/G#', 1, 'Fsus4/A'],
    ['E♭dim', 1, 'Edim'],
    ['E♭m/D♭', 2, 'Fm/E♭'],
    ['B♭sus2', 2, 'Csus2'],
    ['Cadd4C', 2, 'Dadd4D'],
    ['DmC', 2, 'EmD'],
    ['C9 (simile)', -1, 'H9 (simile)'],
    ['F#m7b5', 1, 'Gm7b5'],
    ['Bm_maj7', 1, 'Hm_maj7'],
    ['G', 12, 'G'],
    ['G', 0, 'G'],
  ])('%s %i → %s', (chord, semitones, expected) => {
    expect(transposeChord(chord, semitones)).toBe(expected);
  });

  it('formats the offset', () => {
    expect(formatSemitones(2)).toBe('+2');
    expect(formatSemitones(-3)).toBe('−3');
    expect(formatSemitones(0)).toBe('');
  });
});

describe('projector slides', async () => {
  const { buildSlides } = await import('./projector');
  const song = (id: number, texts: string[]) => ({
    id, name: 'P' + id, category_id: 1, subcategory_id: null,
    content: texts.map((text) => ({ text, chords: [] })),
  });

  it('splits songs into stanzas at empty lines and trims indentation', () => {
    const slides = buildSlides([song(1, ['  a', 'b', '', '', 'c', '  ']), song(2, ['x'])]);
    expect(slides.map((s) => [s.songId, s.part, s.parts, s.lines])).toEqual([
      [1, 1, 2, ['a', 'b']],
      [1, 2, 2, ['c']],
      [2, 1, 1, ['x']],
    ]);
  });

  it('uses only double gaps as stanza breaks when lines are single-spaced', () => {
    const slides = buildSlides([song(1, ['a', '', 'b', '', '', 'c', '', 'd', '', 'e'])]);
    expect(slides.map((s) => s.lines)).toEqual([['a', 'b'], ['c', 'd', 'e']]);
  });

  it('shows double-spaced songs without stanzas as running text, 4 lines per slide', () => {
    const slides = buildSlides([song(1, ['a', '', 'b', '', 'c', '', 'd', '', 'e', '', 'f', '', 'g', '', 'h'])]);
    expect(slides.map((s) => s.lines)).toEqual([['a', 'b', 'c', 'd'], ['e', 'f', 'g', 'h']]);
  });

  it('splits very long stanzas into readable chunks', () => {
    const slides = buildSlides([song(1, Array.from({ length: 12 }, (_, i) => 'l' + i))]);
    expect(slides.map((s) => s.lines.length)).toEqual([6, 6]);
  });
});

describe('joinLinePairs', () => {
  const l = (text: string, chords: [string, number][] = []) => ({ text, chords: chords.map(([chord, pos]) => ({ chord, pos })) });

  it('puts two short lines on one row, the second right after the first, chords shifted with it', () => {
    const out = joinLinePairs([l('Toto su dni', [['A', 0]]), l('  preniká svet', [['E', 2]])], 80);
    expect(out).toEqual([{ text: 'Toto su dni  preniká svet', chords: [{ chord: 'A', pos: 0 }, { chord: 'E', pos: 13 }] }]);
  });

  it('keeps a chord hanging past the first line clear of the second', () => {
    const [row] = joinLinePairs([l('abcd', [['Dsus9', 1]]), l('cdef')], 80);
    expect(row!.text).toBe('abcd'.padEnd(8) + 'cdef');
  });

  it('counts a hanging chord in the half-page limit', () => {
    expect(joinLinePairs([l('abcd', [['Dsus9', 36]]), l('cdef')], 80)).toHaveLength(2);
    expect(joinLinePairs([l('abcd', [['Dsus9', 35]]), l('cdef')], 80)).toHaveLength(1);
  });

  it('never joins the start of a verse or refrain onto the line before', () => {
    for (const start of ['2. Len sa ma nebojte', '↑2. Do kráľovstva', 'R. Ježiš Kristus', 'R: Živý chlieb', 'REF: Tak vchádza', '↑R. Ježiš'])
      expect(joinLinePairs([l('takej žiary.'), l(start)], 80)).toHaveLength(2);
    expect(joinLinePairs([l('1. Vstávajte pastieri,'), l('aká to novina,')], 80)).toHaveLength(1);
  });

  it('leaves a lone marker such as R on its own row', () => {
    expect(joinLinePairs([l('oslávená Mária'), l('R')], 80)).toHaveLength(2);
  });

  it('joins pairs only, never across a stanza break, chords-only row or a row too wide', () => {
    const rows = [l('aaaa'), l('bbbb'), l('cccc'), null, l('dddd'), { ...l('', [['G', 0]]), chordsOnly: true }, l('eeee'), l('x'.repeat(78)), l('y'.repeat(20))];
    expect(joinLinePairs(rows, 80).map((r) => r?.text ?? null)).toEqual(['aaaa  bbbb', 'cccc', null, 'dddd', '', 'eeee', 'x'.repeat(78), 'y'.repeat(20)]);
  });
});
