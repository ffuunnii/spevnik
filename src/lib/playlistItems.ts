import type { MassPart, Playlist } from '../types';

/** One position in a playlist: the song and the part of the mass it is sung at. */
export interface PlaylistItem {
  songId: number;
  part: MassPart | null;
}

/** The playlist as items; `parts` that are missing or the wrong length count as "no labels". */
export function toItems(playlist: Pick<Playlist, 'song_ids' | 'parts'>): PlaylistItem[] {
  const parts = playlist.parts && playlist.parts.length === playlist.song_ids.length ? playlist.parts : null;
  return playlist.song_ids.map((songId, i) => ({ songId, part: parts?.[i] ?? null }));
}

/** Back to what the API stores. A playlist without any label stores `parts: null`. */
export function fromItems(items: PlaylistItem[]): Pick<Playlist, 'song_ids' | 'parts'> {
  return {
    song_ids: items.map((i) => i.songId),
    parts: items.some((i) => i.part) ? items.map((i) => i.part) : null,
  };
}

export function moveItem(items: PlaylistItem[], from: number, to: number): PlaylistItem[] {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function removeItemAt(items: PlaylistItem[], index: number): PlaylistItem[] {
  return items.filter((_, i) => i !== index);
}

/** Appends songs that aren't in the playlist yet. */
export function appendSongs(items: PlaylistItem[], songIds: number[], part: MassPart | null = null): PlaylistItem[] {
  const present = new Set(items.map((i) => i.songId));
  const added = [...new Set(songIds)].filter((id) => !present.has(id)).map((songId) => ({ songId, part }));
  return [...items, ...added];
}
