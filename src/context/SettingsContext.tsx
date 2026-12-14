import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

interface SettingsContextValue {
  /** Hides tab bar and buttons while playing (toggled by a long press on a song). */
  focusMode: boolean;
  toggleFocusMode: () => void;
  showChords: boolean;
  toggleChords: () => void;
  /** Song text size relative to normal (1 = 100 %). */
  fontScale: number;
  changeFontScale: (delta: number) => void;
}

export const FONT_SCALE_MIN = 0.7;
export const FONT_SCALE_MAX = 2.5;

function usePersistentFlag(key: string, initial: boolean): [boolean, () => void] {
  const [value, setValue] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored === null ? initial : JSON.parse(stored) === true;
    } catch {
      return initial;
    }
  });
  const toggle = useCallback(() => {
    setValue((v) => {
      localStorage.setItem(key, JSON.stringify(!v));
      return !v;
    });
  }, [key]);
  return [value, toggle];
}

function usePersistentFontScale(): [number, (delta: number) => void] {
  const [value, setValue] = useState<number>(() => {
    const stored = Number(localStorage.getItem('fontScale'));
    return stored >= FONT_SCALE_MIN && stored <= FONT_SCALE_MAX ? stored : 1;
  });
  const change = useCallback((delta: number) => {
    setValue((v) => {
      const next = Math.round(Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, v + delta)) * 10) / 10;
      localStorage.setItem('fontScale', String(next));
      return next;
    });
  }, []);
  return [value, change];
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [focusMode, toggleFocusMode] = usePersistentFlag('focusMode', false);
  const [showChords, toggleChords] = usePersistentFlag('showChords', true);
  const [fontScale, changeFontScale] = usePersistentFontScale();
  const value = useMemo(
    () => ({ focusMode, toggleFocusMode, showChords, toggleChords, fontScale, changeFontScale }),
    [focusMode, toggleFocusMode, showChords, toggleChords, fontScale, changeFontScale],
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>');
  return ctx;
}
