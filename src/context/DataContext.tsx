import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { errorMessage, fetchAll } from '../api';
import { byDateDesc } from '../lib/dates';
import { slovakCollator } from '../lib/search';
import type { AppData, Category, Person, Playlist, Song } from '../types';

interface DataContextValue extends AppData {
  loaded: boolean;
  error: string | null;
  /** True while a reload from the API is running. */
  refreshing: boolean;
  /** Reloads everything from the API, e.g. after a change. */
  refresh: () => Promise<void>;
  categoryById: Map<number, Category>;
  songById: Map<number, Song>;
  playlistById: Map<number, Playlist>;
  /** "Meno Priezvisko" of a user, for "Pripravil(a)" on playlists. */
  personName: (id: number) => string | null;
}

const EMPTY: AppData = { categories: [], subcategories: [], songs: [], playlists: [], recordings: [], sheets: [], users: [] };

const DataContext = createContext<DataContextValue | null>(null);

/** Sorted once here, so pages never sort (or mutate) shared arrays themselves. */
function normalize(data: AppData): AppData {
  return {
    categories: [...data.categories].sort((a, b) => a.id - b.id),
    subcategories: [...data.subcategories].sort((a, b) => a.view_order - b.view_order),
    songs: [...data.songs].sort((a, b) => slovakCollator.compare(a.name, b.name)),
    playlists: [...data.playlists].sort(byDateDesc),
    recordings: [...data.recordings].sort((a, b) => (a.recording_order ?? 0) - (b.recording_order ?? 0)),
    sheets: [...data.sheets].sort((a, b) => (a.sheet_order ?? 0) - (b.sheet_order ?? 0)),
    users: data.users ?? [],
  };
}

const byId = <T extends { id: number }>(items: T[]) => new Map(items.map((i) => [i.id, i]));

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      setData(normalize(await fetchAll()));
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo<DataContextValue>(() => {
    const d = data ?? EMPTY;
    const people = byId<Person>(d.users);
    return {
      ...d,
      loaded: data !== null,
      error,
      refreshing,
      refresh,
      categoryById: byId(d.categories),
      songById: byId(d.songs),
      playlistById: byId(d.playlists),
      personName: (id) => {
        const p = people.get(id);
        return p ? [p.firstname, p.lastname].filter(Boolean).join(' ') || null : null;
      },
    };
  }, [data, error, refreshing, refresh]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside <DataProvider>');
  return ctx;
}

/** Fallback border colour for songs whose category has none. */
export const DEFAULT_COLOR = 'var(--ion-color-medium)';
