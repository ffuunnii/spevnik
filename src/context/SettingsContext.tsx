import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

interface SettingsContextValue {
  /** Hides tab bar and buttons while playing (toggled by a long press on a song). */
  focusMode: boolean;
  toggleFocusMode: () => void;
  showChords: boolean;
  toggleChords: () => void;
}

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

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [focusMode, toggleFocusMode] = usePersistentFlag('focusMode', false);
  const [showChords, toggleChords] = usePersistentFlag('showChords', true);
  const value = useMemo(
    () => ({ focusMode, toggleFocusMode, showChords, toggleChords }),
    [focusMode, toggleFocusMode, showChords, toggleChords],
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>');
  return ctx;
}
