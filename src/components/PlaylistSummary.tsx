import { IonButton, IonIcon, IonSkeletonText } from '@ionic/react';
import { createOutline, openOutline, personOutline } from 'ionicons/icons';
import { useData } from '../context/DataContext';
import { formatPlaylistDate } from '../lib/dates';
import type { Liturgy, Playlist } from '../types';
import './Playlist.css';

interface PlaylistSummaryProps {
  playlist: Playlist;
  songCount: number;
  /** undefined = still loading, null = unknown (offline, or lc.kbs.sk couldn't be read). */
  liturgy: Liturgy | null | undefined;
  /** Shows a pencil for renaming and changing the date. */
  onEdit?: () => void;
}

function songsWord(n: number) {
  if (n === 1) return 'pieseň';
  if (n >= 2 && n <= 4) return 'piesne';
  return 'piesní';
}

/**
 * The card at the top of a playlist: name, date, who made it and the liturgical day – season
 * colour on the edge, the day, the psalm and the verse before the gospel as the "theme" of the mass.
 */
export function PlaylistSummary({ playlist, songCount, liturgy, onEdit }: PlaylistSummaryProps) {
  const { personName } = useData();
  const author = personName(playlist.user_id);
  const color = liturgy?.color ?? 'none';

  return (
    <section className={`playlist-summary liturgy-${color}`} aria-label="Prehľad playlistu">
      <div className="playlist-summary-body">
        <div className="playlist-summary-head">
          <h1 className="playlist-summary-name">{playlist.name}</h1>
          {onEdit && (
            <IonButton fill="clear" size="small" color="medium" onClick={onEdit} aria-label="Upraviť názov a dátum">
              <IonIcon slot="icon-only" icon={createOutline} />
            </IonButton>
          )}
        </div>
        <div className="playlist-summary-meta">
          <span>{formatPlaylistDate(playlist.date)}</span>
          <span>
            {songCount} {songsWord(songCount)}
          </span>
          {author && (
            <span title="Kto playlist pripravil">
              <IonIcon icon={personOutline} aria-label="Pripravuje" /> {author}
            </span>
          )}
        </div>

        {liturgy === undefined && (
          <div className="playlist-summary-liturgy" aria-busy="true">
            <IonSkeletonText animated className="skeleton-short" />
            <IonSkeletonText animated className="skeleton-long" />
          </div>
        )}

        {liturgy && (
          <div className="playlist-summary-liturgy">
            <div className="playlist-summary-day">
              <span className="liturgy-dot" aria-hidden="true" />
              <strong>{liturgy.dayName}</strong>
              <span className="playlist-summary-season">
                {liturgy.season} · {liturgy.colorName.toLowerCase()} farba
              </span>
            </div>
            {liturgy.acclamation?.verse && <blockquote className="playlist-summary-theme">„{liturgy.acclamation.verse}“</blockquote>}
            {liturgy.psalm && (
              <div className="playlist-summary-row">
                <span className="playlist-summary-label">Žalm</span>
                <span>
                  {liturgy.psalm.number ? `Žalm ${liturgy.psalm.number}` : liturgy.psalm.ref}
                  {liturgy.psalm.refrain && `: ${liturgy.psalm.refrain}`}
                </span>
              </div>
            )}
            <div className="playlist-summary-row">
              <span className="playlist-summary-label">Čítania</span>
              <a href={liturgy.url} target="_blank" rel="noreferrer">
                {liturgy.gospel ? `Evanjelium ${liturgy.gospel}` : 'lc.kbs.sk'} <IonIcon icon={openOutline} aria-label="otvorí sa v novom okne" />
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
