import { IonButton, IonContent, IonIcon, IonItemOption, IonItemOptions, IonItemSliding, IonList, IonPage, IonReorder, IonReorderGroup, type ReorderEndCustomEvent } from '@ionic/react';
import { easelOutline, ellipsisVertical, removeCircleOutline } from 'ionicons/icons';
import { useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { updatePlaylist } from '../api';
import { LoadingOrNotFound } from '../components/NotFound';
import { PageHeader } from '../components/PageHeader';
import { Projector } from '../components/Projector';
import { SongListItem } from '../components/SongList';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useApiAction, useConfirm } from '../hooks/useNotify';
import { formatPlaylistDate } from '../lib/dates';
import type { Song } from '../types';

export default function PlaylistDetail() {
  const id = Number(useParams().id);
  const { playlistById, songById, refresh } = useData();
  const { isAdmin } = useAuth();
  const run = useApiAction();
  const confirm = useConfirm();
  const listRef = useRef<HTMLIonListElement>(null);
  const [projectorOpen, setProjectorOpen] = useState(false);
  const playlist = playlistById.get(id);

  // In playlist order; ids of songs that no longer exist are skipped.
  const songs = useMemo(
    () => (playlist?.song_ids ?? []).map((sid) => songById.get(sid)).filter((s): s is Song => s !== undefined),
    [playlist, songById],
  );

  if (!playlist) return <LoadingOrNotFound notFoundText="Playlist sa nenašiel." backHref="/playlists" />;

  const save = (songIds: number[], message: string) =>
    run(
      'Ukladám playlist…',
      async () => {
        try {
          await updatePlaylist({ id: playlist.id, song_ids: songIds });
        } finally {
          // Also after a failure, so a rejected reorder snaps back.
          await refresh();
        }
      },
      message,
    );

  const reorder = (event: ReorderEndCustomEvent) => {
    const ids = songs.map((s) => s.id);
    const [moved] = ids.splice(event.detail.from, 1);
    ids.splice(event.detail.to, 0, moved);
    event.detail.complete();
    void save(ids, 'Poradie playlistu bolo uložené');
  };

  const remove = async (song: Song) => {
    await listRef.current?.closeSlidingItems();
    if (!(await confirm(`Odstrániť pieseň „${song.name}“ z tohto playlistu?`, 'Odstrániť'))) return;
    void save(
      songs.filter((s) => s.id !== song.id).map((s) => s.id),
      'Pieseň bola odstránená z playlistu',
    );
  };

  return (
    <IonPage>
      <PageHeader
        backHref="/playlists"
        end={
          songs.length > 0 && (
            <IonButton onClick={() => setProjectorOpen(true)} aria-label="Projektor">
              <IonIcon slot="icon-only" icon={easelOutline} />
            </IonButton>
          )
        }
        title={
          <div className="two-line-title">
            <span>{playlist.name}</span>
            <small>{formatPlaylistDate(playlist.date)}</small>
          </div>
        }
      />
      {projectorOpen && <Projector songs={songs} onClose={() => setProjectorOpen(false)} />}
      <IonContent>
        {songs.length === 0 && (
          <p className="empty-text">
            Playlist je prázdny.{' '}
            {isAdmin && (
              <>
                Piesne pridáte na stránke piesne cez <IonIcon icon={ellipsisVertical} aria-label="Viac" /> →{' '}
                <strong>Pridať do playlistu</strong>.
              </>
            )}
          </p>
        )}
        <IonList ref={listRef}>
          <IonReorderGroup disabled={!isAdmin || songs.length < 2} onIonReorderEnd={reorder}>
            {songs.map((song) => (
              <IonItemSliding key={song.id} disabled={!isAdmin}>
                <SongListItem song={song}>{isAdmin && songs.length > 1 && <IonReorder slot="end" />}</SongListItem>
                <IonItemOptions side="end">
                  <IonItemOption color="danger" onClick={() => void remove(song)}>
                    <IonIcon slot="start" icon={removeCircleOutline} />
                    Odstrániť
                  </IonItemOption>
                </IonItemOptions>
              </IonItemSliding>
            ))}
          </IonReorderGroup>
        </IonList>
      </IonContent>
    </IonPage>
  );
}
