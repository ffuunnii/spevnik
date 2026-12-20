import type { AppData, AttachmentKind, Liturgy, Playlist, Song, User } from '../types';
import { api } from './client';

export { errorMessage } from './client';

export const fetchAll = () => api.get<AppData>('/get').then((r) => r.data);

export const signIn = (credential: string) =>
  api.post<{ token: string; user: User }>('/signin', { credential }).then((r) => r.data);

// Songs
export type NewSong = Omit<Song, 'id'>;
export const addSong = (song: NewSong) => api.post<Song>('/add?type=song', song).then((r) => r.data);
export const updateSong = (song: Partial<Song> & { id: number }) =>
  api.post<Song>('/update?type=song', song).then((r) => r.data);
export const deleteSong = (id: number) => api.post('/delete?type=song', { id });

// Playlists
export const addPlaylist = (playlist: Pick<Playlist, 'name' | 'date' | 'song_ids' | 'parts'>) =>
  api.post<Playlist>('/add?type=playlist', playlist).then((r) => r.data);
export const updatePlaylist = (playlist: Partial<Playlist> & { id: number }) =>
  api.post<Playlist>('/update?type=playlist', playlist).then((r) => r.data);
export const deletePlaylist = (id: number) => api.post('/delete?type=playlist', { id });
/** Brings back a deleted playlist (deleting only marks it on the server). */
export const restorePlaylist = (id: number) =>
  api.post<Playlist>('/update?type=playlist', { id, restore: true }).then((r) => r.data);

/** The liturgical day for a mass at `date` (wall clock); null when lc.kbs.sk can't be read. */
export const fetchLiturgy = (date: string) =>
  api.get<Liturgy | null>('/get', { params: { type: 'liturgy', date: date.slice(0, 16) } }).then((r) => r.data);

// Recordings and music sheets
export function uploadAttachment(
  kind: AttachmentKind,
  upload: { name: string; songId: number; file: File },
  onProgress: (fraction: number) => void,
) {
  const form = new FormData();
  form.append('name', upload.name);
  form.append('song_id', String(upload.songId));
  form.append('file', upload.file);
  return api.post(`/add?type=${kind}`, form, {
    onUploadProgress: (e) => onProgress(e.total ? e.loaded / e.total : 0),
  });
}
export const renameAttachment = (kind: AttachmentKind, id: number, name: string) =>
  api.post(`/update?type=${kind}`, { id, name });
export const deleteAttachment = (kind: AttachmentKind, id: number) => api.post(`/delete?type=${kind}`, { id });
export const reorderAttachments = (kind: AttachmentKind, songId: number, ids: number[]) =>
  api.post('/update?type=order', { kind, song_id: songId, ids });
