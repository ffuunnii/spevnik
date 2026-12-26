import { useCallback, useState } from 'react';

const STORAGE_KEY = 'transpose';

function readAll(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
}

/** The transposition remembered for a song on this device (0 = original key). */
export function readTranspose(songId: number): number {
  return readAll()[songId] ?? 0;
}

/** Transposition of one song in semitones (−11…+11), remembered per song on this device. */
export function useTranspose(songId: number): [number, (semitones: number) => void] {
  const [value, setValue] = useState(() => readAll()[songId] ?? 0);
  const [forSong, setForSong] = useState(songId);

  // Another song opened in the same (kept-alive) page.
  if (forSong !== songId) {
    setForSong(songId);
    setValue(readAll()[songId] ?? 0);
  }

  const set = useCallback(
    (semitones: number) => {
      // Keep it in −11…+11 so +12 becomes 0 again.
      const normalized = ((semitones % 12) + 12) % 12;
      const next = normalized > 6 ? normalized - 12 : normalized;
      const all = readAll();
      if (next === 0) delete all[songId];
      else all[songId] = next;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
      setValue(next);
    },
    [songId],
  );

  return [value, set];
}
