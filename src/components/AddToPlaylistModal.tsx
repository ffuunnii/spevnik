import { IonButton, IonButtons, IonCard, IonCardHeader, IonCardTitle, IonContent, IonHeader, IonIcon, IonModal, IonTitle, IonToolbar, useIonRouter } from '@ionic/react';
import { addOutline } from 'ionicons/icons';
import { updatePlaylist } from '../api';
import { useData } from '../context/DataContext';
import { useNotify } from '../hooks/useNotify';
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
  const router = useIonRouter();

  const add = async (playlist: Playlist) => {
    if (playlist.song_ids.includes(song.id)) {
      notify.success('Pieseň už v tomto playliste je');
      return;
    }
    try {
      await updatePlaylist({ id: playlist.id, song_ids: [...playlist.song_ids, song.id] });
      await refresh();
      notify.success(`Pridané do playlistu „${playlist.name}“`);
      onClose();
      router.push(`/playlist/${playlist.id}`);
    } catch (err) {
      notify.error(err);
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
