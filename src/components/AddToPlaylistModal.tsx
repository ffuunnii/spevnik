import { IonButton, IonButtons, IonCard, IonCardHeader, IonCardTitle, IonContent, IonHeader, IonIcon, IonModal, IonTitle, IonToolbar, useIonRouter } from '@ionic/react';
import { addOutline } from 'ionicons/icons';
import { updatePlaylist } from '../api';
import { useData } from '../context/DataContext';
import { useApiAction, useNotify } from '../hooks/useNotify';
import { appendSongs, fromItems, toItems } from '../lib/playlistItems';
import type { Playlist, Song } from '../types';
import { PlaylistCard } from './PlaylistCard';

interface AddToPlaylistModalProps {
  song: Song;
  isOpen: boolean;
  onClose: () => void;
}

export function AddToPlaylistModal({ song, isOpen, onClose }: AddToPlaylistModalProps) {
  const { playlists, refresh } = useData();
  const notify = useNotify();
  const run = useApiAction();
  const router = useIonRouter();

  const add = async (playlist: Playlist) => {
    if (playlist.song_ids.includes(song.id)) {
      notify.success('Pieseň už v tomto playliste je');
      return;
    }
    const added = await run(
      'Pridávam do playlistu…',
      async () => {
        await updatePlaylist({ id: playlist.id, ...fromItems(appendSongs(toItems(playlist), [song.id])) });
        await refresh();
      },
      `Pridané do playlistu „${playlist.name}“`,
    );
    if (added) {
      onClose();
      router.push(`/playlist/${playlist.id}`);
    }
  };

  const createNew = () => {
    onClose();
    router.push(`/playlistadd?songid=${song.id}`);
  };

  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose}>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Pridať do playlistu</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose}>Zavrieť</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonCard button onClick={createNew} color="light">
          <IonCardHeader>
            <IonCardTitle>
              <IonIcon icon={addOutline} /> Nový playlist
            </IonCardTitle>
          </IonCardHeader>
        </IonCard>
        {playlists.map((playlist) => (
          <PlaylistCard
            key={playlist.id}
            playlist={playlist}
            checked={playlist.song_ids.includes(song.id)}
            onClick={() => void add(playlist)}
          />
        ))}
      </IonContent>
    </IonModal>
  );
}
