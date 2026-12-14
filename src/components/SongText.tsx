import { useMemo } from 'react';
import { renderChordLine, wrapLines } from '../lib/songFormat';
import type { Line } from '../types';

/** Monospace lyrics with chords above them; long lines are wrapped to fit a phone. */
export function SongText({ lines, showChords }: { lines: Line[]; showChords: boolean }) {
  const wrapped = useMemo(() => wrapLines(lines), [lines]);
  return (
    <div className={`song-text${showChords ? '' : ' hide-chords'}`}>
      {wrapped.map((line, i) => {
        const hasChords = line.chords.length > 0;
        return (
          <div key={i} className="line">
            {hasChords && <div> </div>}
            {(hasChords || line.text.length === 0) && <div className="chords">{renderChordLine(line.chords) || ' '}</div>}
            <div className="text">{line.text || ' '}</div>
          </div>
        );
      })}
    </div>
  );
}
