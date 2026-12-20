import { useEffect, useState } from 'react';
import { fetchLiturgy } from '../api';
import type { Liturgy } from '../types';

/** Liturgical days already loaded, by date and hour (the API keeps them for a week as well). */
const cache = new Map<string, Promise<Liturgy | null>>();

function load(date: string): Promise<Liturgy | null> {
  const key = date.slice(0, 13);
  let pending = cache.get(key);
  if (!pending) {
    pending = fetchLiturgy(date).catch(() => {
      cache.delete(key); // offline or a hiccup: try again next time
      return null;
    });
    cache.set(key, pending);
  }
  return pending;
}

/**
 * The liturgical day (season, colour, psalm…) for a mass at `date`. `undefined` while loading,
 * `null` when it couldn't be found out – the UI then just leaves that part out.
 */
export function useLiturgy(date: string | undefined): Liturgy | null | undefined {
  const [state, setState] = useState<{ date?: string; value?: Liturgy | null }>({});
  useEffect(() => {
    if (!date) return;
    let alive = true;
    void load(date).then((value) => alive && setState({ date, value }));
    return () => {
      alive = false;
    };
  }, [date]);
  if (!date) return null;
  return state.date === date ? state.value : undefined;
}
