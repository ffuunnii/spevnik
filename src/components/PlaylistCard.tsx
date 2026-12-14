import { IonButton, IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle, IonIcon } from '@ionic/react';
import { checkmarkCircle, trashOutline } from 'ionicons/icons';
import { formatPlaylistDate, isPast, isToday } from '../lib/dates';
import type { Playlist } from '../types';

interface PlaylistCardProps {
  playlist: Playlist;
  routerLink?: string;
  onClick?: () => void;
  /** Shows a delete button. */
  onDelete?: () => void;
  /** Shows a check mark (e.g. "the song is already in this playlist"). */
  checked?: boolean;
}

/** A playlist with its date; today's is highlighted and past ones are dimmed. */
export function PlaylistCard({ playlist, routerLink, onClick, onDelete, checked }: PlaylistCardProps) {
  const classes = ['playlist-card', isPast(playlist.date) && 'past', isToday(playlist.date) && 'today']
    .filter(Boolean)
    .join(' ');
  return (
    <IonCard button className={classes} routerLink={routerLink} onClick={onClick}>
      <IonCardHeader>
        <IonCardTitle>{playlist.name}</IonCardTitle>
        <IonCardSubtitle>
          {formatPlaylistDate(playlist.date)} · {playlist.song_ids.length} {songsWord(playlist.song_ids.length)}
        </IonCardSubtitle>
      </IonCardHeader>
      {checked && <IonIcon className="playlist-card-action" icon={checkmarkCircle} color="success" />}
      {onDelete && (
        <IonButton
          className="playlist-card-action"
          fill="clear"
          color="medium"
          aria-label="Vymazať playlist"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDelete();
          }}
        >
          <IonIcon slot="icon-only" icon={trashOutline} />
        </IonButton>
      )}
    </IonCard>
  );
}

function songsWord(n: number) {
  if (n === 1) return 'pieseň';
  if (n >= 2 && n <= 4) return 'piesne';
  return 'piesní';
}
