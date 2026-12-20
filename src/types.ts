export interface Chord {
  chord: string;
  /** Column (character index) above the lyric line. */
  pos: number;
}

export interface Line {
  chords: Chord[];
  text: string;
}

export interface Category {
  id: number;
  name: string;
  color: string | null;
  has_subcategories: boolean | null;
}

export interface Subcategory {
  id: number;
  name: string;
  category_id: number;
  view_order: number;
  color: string | null;
}

export interface Song {
  id: number;
  name: string;
  category_id: number;
  subcategory_id: number | null;
  content: Line[];
}

/** Part of the mass a playlist song is sung at (see `src/lib/massParts.ts`). */
export type MassPart =
  | 'uvod'
  | 'kyrie'
  | 'gloria'
  | 'zalm'
  | 'aleluja'
  | 'chvala'
  | 'obetovanie'
  | 'svaty'
  | 'otcenas'
  | 'baranok'
  | 'prijimanie'
  | 'zaver';

export interface Playlist {
  id: number;
  name: string;
  /** Wall-clock date and time, e.g. "2025-05-04T10:00:00". */
  date: string;
  song_ids: number[];
  /** Mass part of each song, aligned with `song_ids`; null for playlists made before 2.1. */
  parts?: (MassPart | null)[] | null;
  /** Who created the playlist. */
  user_id: number;
}

/** A person who can edit the songbook, as the API shows them to everyone: names only. */
export interface Person {
  id: number;
  firstname: string | null;
  lastname: string | null;
}

export type SeasonKey = 'advent' | 'christmas' | 'lent' | 'easter' | 'ordinary';
export type LiturgicalColor = 'violet' | 'green' | 'white' | 'red' | 'rose' | 'black';

/** A day of the Slovak liturgical calendar (lc.kbs.sk), from `GET /api/get?type=liturgy`. */
export interface Liturgy {
  date: string;
  dayName: string;
  rank: string | null;
  season: string;
  seasonKey: SeasonKey;
  color: LiturgicalColor;
  colorName: string;
  psalm: { ref: string; number: number | null; refrain: string } | null;
  acclamation: { intro: string; verse: string } | null;
  gospel: string | null;
  url: string;
}

interface AttachmentBase {
  id: number;
  name: string;
  pathtofile: string;
  song_id: number;
  user_id: number;
}

export interface Recording extends AttachmentBase {
  recording_order: number | null;
}

export interface Sheet extends AttachmentBase {
  sheet_order: number | null;
}

export type AttachmentKind = 'recording' | 'sheet';
export type Attachment = Recording | Sheet;

export interface AppData {
  categories: Category[];
  subcategories: Subcategory[];
  songs: Song[];
  playlists: Playlist[];
  recordings: Recording[];
  sheets: Sheet[];
  users: Person[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  picture: string | null;
}
