import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { MAX_LINE_LENGTH, renderChordLine, wrapLines } from '../lib/songFormat';
import { cssVars } from '../lib/cssVars';
import type { Line } from '../types';

/** Never wrap narrower than this, even with a huge font on a small phone (it scrolls instead). */
const MIN_LINE_LENGTH = 20;
/** Horizontal padding of .song-text plus a little safety margin. */
const TEXT_PADDING_PX = 20;

interface SongTextProps {
  lines: Line[];
  showChords: boolean;
  /** 1 = normal size. */
  fontScale?: number;
}

/**
 * Monospace lyrics with chords above them. Long lines are wrapped to the width that actually
 * fits on the screen at the current font size (wider on tablets, narrower with a bigger font).
 */
export function SongText({ lines, showChords, fontScale = 1 }: SongTextProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const [maxChars, setMaxChars] = useState(MAX_LINE_LENGTH);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const probe = probeRef.current;
    if (!box || !probe) return;
    const measure = () => {
      const charWidth = probe.getBoundingClientRect().width / 10;
      if (!charWidth || !box.clientWidth) return; // page hidden – keep the last value
      setMaxChars(Math.max(MIN_LINE_LENGTH, Math.floor((box.clientWidth - TEXT_PADDING_PX) / charWidth)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [fontScale]);

  const wrapped = useMemo(() => wrapLines(lines, maxChars), [lines, maxChars]);

  return (
    <div ref={boxRef} className="song-text-box" style={cssVars({ '--font-scale': fontScale })}>
      <span ref={probeRef} className="song-text-probe" aria-hidden="true">
        0000000000
      </span>
      <div className={`song-text${showChords ? '' : ' hide-chords'}`}>
        {wrapped.map((line, i) => {
          const hasChords = line.chords.length > 0;
          // The rest of a chord row too wide for the screen: just the chords, right under it.
          if (line.chordsOnly) {
            return (
              <div key={i} className="line">
                <div className="chords">{renderChordLine(line.chords)}</div>
              </div>
            );
          }
          return (
            <div key={i} className="line">
              {hasChords && <div> </div>}
              {(hasChords || line.text.length === 0) && (
                <div className="chords">{renderChordLine(line.chords) || ' '}</div>
              )}
              <div className="text">{line.text || ' '}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
