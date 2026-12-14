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

export interface Playlist {
  id: number;
  name: string;
  /** Wall-clock date and time, e.g. "2025-05-04T10:00:00". */
  date: string;
  song_ids: number[];
  user_id: number;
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
}

export interface User {
  id: number;
  name: string;
  email: string;
  picture: string | null;
}
