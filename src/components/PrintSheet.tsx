import { formatSemitones } from '../lib/transpose';
import { joinLinePairs, renderChordLine, wrapLines, type WrappedLine } from '../lib/songFormat';
import type { Line } from '../types';
import './Print.css';

/** About this many monospace characters fit across an A4 page at the print font size. */
const PRINT_LINE_LENGTH = 80;

export interface PrintSong {
  title: string;
  /** Part of the mass, e.g. "Úvod" (playlists only). */
  part?: string | null;
  /** Lines with chords already in the key to print. */
  lines: Line[];
  /** For the "Transpozícia +2" note. */
  transpose: number;
}

export interface PrintJob {
  songs: PrintSong[];
  chords: boolean;
}

/** Plain black-and-white songs for paper: no colours, icons or app chrome. */
export function PrintSheet({ job }: { job: PrintJob }) {
  return (
    <div className="print-sheet">
      {job.songs.map((song, i) => (
        <section key={i} className="print-song">
          {song.part && <div className="print-part">{song.part}</div>}
          <h2>
            {song.title}
            {job.chords && song.transpose !== 0 && <small> · Transpozícia {formatSemitones(song.transpose)}</small>}
          </h2>
          <div className="print-lines">{job.chords ? <WithChords lines={song.lines} /> : <TextOnly lines={song.lines} />}</div>
        </section>
      ))}
    </div>
  );
}

/** Each chord row right above its text, compact: no spacer rows as on screen. */
function WithChords({ lines }: { lines: Line[] }) {
  const rows = joinLinePairs(compact(wrapLines(lines, PRINT_LINE_LENGTH)), PRINT_LINE_LENGTH);
  return (
    <>
      {rows.map((line, i) =>
        line ? (
          <div key={i}>
            {line.chords.length > 0 && <div className="print-chords">{renderChordLine(line.chords)}</div>}
            {!line.chordsOnly && <div>{line.text}</div>}
          </div>
        ) : (
          <div key={i}> </div>
        ),
      )}
    </>
  );
}

/** Lyrics only. */
function TextOnly({ lines }: { lines: Line[] }) {
  // A row of chords without words (intro, interlude) still marks where a verse ends, so it
  // stays as a boundary for joining and is dropped only afterwards.
  const text = wrapLines(lines, PRINT_LINE_LENGTH).map((l) =>
    l.chordsOnly || (!l.text.trim() && l.chords.length > 0) ? { text: '', chords: [], chordsOnly: true } : { ...l, chords: [] },
  );
  const rows = joinLinePairs(compact(text), PRINT_LINE_LENGTH).filter((l) => !l?.chordsOnly);
  return (
    <>
      {rows.map((line, i) => (
        <div key={i}>{line ? line.text : ' '}</div>
      ))}
    </>
  );
}

/**
 * Paper layout of the empty lines. A single empty line only holds the place of a missing
 * chord row on screen, so it goes; two or more separate stanzas and become one blank row (null).
 */
function compact(lines: WrappedLine[]): (WrappedLine | null)[] {
  const rows: (WrappedLine | null)[] = [];
  let empty = 0;
  for (const line of lines) {
    if (!line.chordsOnly && !line.text.trim() && line.chords.length === 0) {
      empty++;
      continue;
    }
    if (empty >= 2 && rows.length > 0) rows.push(null);
    empty = 0;
    rows.push(line);
  }
  return rows;
}
