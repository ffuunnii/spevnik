import { IonItem, IonLabel, IonList } from '@ionic/react';
import type { ReactNode } from 'react';
import { DEFAULT_COLOR, useData } from '../context/DataContext';
import type { Song } from '../types';

interface SongListItemProps {
  song: Song;
  /** Extra content at the end of the row, e.g. a reorder handle. */
  children?: ReactNode;
}

/** One song row with its category colour on the left edge. */
export function SongListItem({ song, children }: SongListItemProps) {
  const { categoryById } = useData();
  const color = categoryById.get(song.category_id)?.color ?? DEFAULT_COLOR;
  return (
    <IonItem button routerLink={`/songs/${song.id}`} className="song-item" style={{ borderLeftColor: color }}>
      <IonLabel>{song.name}</IonLabel>
      {children}
    </IonItem>
  );
}

export function SongList({ songs, emptyText = 'Žiadne piesne' }: { songs: Song[]; emptyText?: string }) {
  if (songs.length === 0) return <p className="empty-text">{emptyText}</p>;
  return (
    <IonList>
      {songs.map((song) => (
        <SongListItem key={song.id} song={song} />
      ))}
    </IonList>
  );
}
