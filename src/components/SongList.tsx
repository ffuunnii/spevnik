import { IonIcon, IonItem, IonLabel, IonList } from '@ionic/react';
import { documentTextOutline, headsetOutline } from 'ionicons/icons';
import { useMemo, type ReactNode } from 'react';
import { DEFAULT_COLOR, useData } from '../context/DataContext';
import { cssVars } from '../lib/cssVars';
import type { Song } from '../types';

interface AttachmentCounts {
  recordings: number;
  sheets: number;
}

interface SongListItemProps {
  song: Song;
  /** Shows faded icons with the number of recordings and music sheets. */
  counts?: AttachmentCounts;
  /** Small caps label above the name, e.g. the part of the mass ("ÚVOD"). */
  overline?: string;
  /** Extra content at the end of the row, e.g. a reorder handle. */
  children?: ReactNode;
}

/** Slovak plural: 1 nahrávka, 2–4 nahrávky, 5+ nahrávok. */
function plural(n: number, one: string, few: string, many: string): string {
  return `${n} ${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`;
}

function Badge({ icon, count, label }: { icon: string; count: number; label: string }) {
  return (
    <span
      className={`attachment-badge${count === 0 ? ' empty' : ''}`}
      title={label}
      aria-label={label}
      aria-hidden={count === 0}
      role="img"
    >
      <IonIcon icon={icon} aria-hidden="true" />
      <span className="count">{count}</span>
    </span>
  );
}

/** One song row with its category colour on the left edge. */
export function SongListItem({ song, counts, overline, children }: SongListItemProps) {
  const { categoryById } = useData();
  const color = categoryById.get(song.category_id)?.color ?? DEFAULT_COLOR;
  const hasBadges = counts && (counts.recordings > 0 || counts.sheets > 0);
  return (
    <IonItem button routerLink={`/songs/${song.id}`} className="song-item" style={cssVars({ '--song-color': color })}>
      <IonLabel>
        {overline && <span className="song-part">{overline}</span>}
        {song.name}
      </IonLabel>
      {hasBadges && (
        <div slot="end" className="attachment-badges">
          {/* Both slots always take their place, so the icons line up in columns down the list. */}
          <Badge
            icon={headsetOutline}
            count={counts.recordings}
            label={plural(counts.recordings, 'nahrávka', 'nahrávky', 'nahrávok')}
          />
          <Badge icon={documentTextOutline} count={counts.sheets} label={plural(counts.sheets, 'noty', 'noty', 'nôt')} />
        </div>
      )}
      {children}
    </IonItem>
  );
}

interface SongListProps {
  songs: Song[];
  emptyText?: string;
  /** Show how many recordings and music sheets each song has. */
  showAttachments?: boolean;
}

export function SongList({ songs, emptyText = 'Žiadne piesne', showAttachments = false }: SongListProps) {
  const { recordings, sheets } = useData();
  const counts = useMemo(() => {
    if (!showAttachments) return null;
    const map = new Map<number, AttachmentCounts>();
    const get = (id: number) => map.get(id) ?? map.set(id, { recordings: 0, sheets: 0 }).get(id)!;
    for (const r of recordings) get(r.song_id).recordings += 1;
    for (const s of sheets) get(s.song_id).sheets += 1;
    return map;
  }, [showAttachments, recordings, sheets]);

  if (songs.length === 0) return <p className="empty-text">{emptyText}</p>;
  return (
    <IonList>
      {songs.map((song) => (
        <SongListItem key={song.id} song={song} counts={counts?.get(song.id)} />
      ))}
    </IonList>
  );
}
