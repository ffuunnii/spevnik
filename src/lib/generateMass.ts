import type { Liturgy, Playlist, Song } from '../types';
import { parseWallClock } from './dates';
import { inferParts, massSteps, seasonalCategoryId, stepPool, type Lookup } from './massParts';
import type { PlaylistItem } from './playlistItems';
import { toItems } from './playlistItems';

/** Songs sung this recently aren't picked again. */
const RECENT_DAYS = 21;
/** How many communion songs a generated mass gets. */
const COMMUNION_SONGS = 2;

interface GenerateInput extends Lookup {
  songs: Song[];
  playlists: Playlist[];
  /** Wall-clock date of the mass. */
  date: string;
  liturgy: Pick<Liturgy, 'seasonKey' | 'rank'> | null;
  /** Injectable for tests; defaults to Math.random. */
  random?: () => number;
}

/** Count of how often each song was sung at each part, from all playlists (older ones inferred). */
export function partHistory(playlists: Playlist[], songById: Map<number, Song>, lookup: Lookup) {
  const counts = new Map<string, number>();
  for (const p of playlists) {
    const items = toItems(p);
    const parts = items.some((i) => i.part) ? items.map((i) => i.part) : inferParts(items.map((i) => songById.get(i.songId)), lookup);
    items.forEach((item, i) => {
      const part = parts[i];
      if (part) counts.set(`${part}:${item.songId}`, (counts.get(`${part}:${item.songId}`) ?? 0) + 1);
    });
  }
  return counts;
}

/** Song ids sung in the `RECENT_DAYS` before `date` (and up to it). */
export function recentSongIds(playlists: Playlist[], date: string): Set<number> {
  const at = parseWallClock(date);
  const from = at.minus({ days: RECENT_DAYS });
  const ids = new Set<number>();
  for (const p of playlists) {
    const d = parseWallClock(p.date);
    if (d >= from && d < at.startOf('day')) p.song_ids.forEach((id) => ids.add(id));
  }
  return ids;
}

function weightedPick<T>(entries: { item: T; weight: number }[], random: () => number): T | undefined {
  const total = entries.reduce((s, e) => s + e.weight, 0);
  if (total <= 0) return undefined;
  let r = random() * total;
  for (const e of entries) {
    r -= e.weight;
    if (r < 0) return e.item;
  }
  return entries[entries.length - 1]?.item;
}

/**
 * Just for fun: a whole mass picked at random. Every step draws from its usual songs; songs the
 * choir sang at that part before are likelier, the season's own songs much likelier, and songs
 * from the last three weeks are left out (unless nothing else is left).
 */
export function generateMass(input: GenerateInput): PlaylistItem[] {
  const random = input.random ?? Math.random;
  const songById = new Map(input.songs.map((s) => [s.id, s]));
  const history = partHistory(input.playlists, songById, input);
  const recent = recentSongIds(input.playlists, input.date);
  const season = input.liturgy?.seasonKey;
  const seasonal = seasonalCategoryId(season, input);
  const used = new Set<number>();
  const items: PlaylistItem[] = [];

  for (const step of massSteps(input.liturgy)) {
    if (step.usuallySkipped) continue;
    const pool = stepPool(step, input.songs, input, season);
    const count = step.multiple ? COMMUNION_SONGS : 1;
    for (let n = 0; n < count; n++) {
      const fresh = pool.filter((s) => !used.has(s.id) && !recent.has(s.id));
      const candidates = fresh.length ? fresh : pool.filter((s) => !used.has(s.id));
      const pick = weightedPick(
        candidates.map((s) => ({
          item: s,
          weight: (1 + (history.get(`${step.part}:${s.id}`) ?? 0)) * (s.category_id === seasonal ? 4 : 1),
        })),
        random,
      );
      if (!pick) break;
      used.add(pick.id);
      items.push({ songId: pick.id, part: step.part });
    }
  }
  return items;
}

/** When each song was last sung before `date`, from the playlists ("naposledy 13. 12."). */
export function lastSung(playlists: Playlist[], date: string): Map<number, string> {
  const before = parseWallClock(date).startOf('day');
  const last = new Map<number, string>();
  // Playlists come newest first from DataContext, but don't rely on it.
  const sorted = [...playlists].sort((a, b) => parseWallClock(b.date).toMillis() - parseWallClock(a.date).toMillis());
  for (const p of sorted) {
    if (parseWallClock(p.date) >= before) continue;
    for (const id of p.song_ids) if (!last.has(id)) last.set(id, p.date);
  }
  return last;
}
