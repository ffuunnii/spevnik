import { IonContent, IonFab, IonFabButton, IonIcon, IonPage, IonSpinner } from '@ionic/react';
import { add } from 'ionicons/icons';
import { deletePlaylist } from '../api';
import { AdminOnly } from '../components/AdminOnly';
import { PageHeader } from '../components/PageHeader';
import { PlaylistCard } from '../components/PlaylistCard';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useConfirm, useNotify } from '../hooks/useNotify';
import type { Playlist } from '../types';

export default function PlaylistsPage() {
  const { playlists, loaded, refresh } = useData();
  const { isAdmin } = useAuth();
  const confirm = useConfirm();
  const notify = useNotify();

  const remove = async (playlist: Playlist) => {
    if (!(await confirm(`Naozaj chcete vymazať playlist „${playlist.name}“?`))) return;
    try {
      await deletePlaylist(playlist.id);
      await refresh();
      notify.success('Playlist bol vymazaný');
    } catch (err) {
      notify.error(err);
    }
  };

  return (
    <IonPage>
      <PageHeader title="Playlisty" />
      <IonContent>
        {!loaded && (
          <div className="page-spinner">
            <IonSpinner name="dots" />
          </div>
        )}
        {playlists.map((playlist) => (
          <PlaylistCard
            key={playlist.id}
            playlist={playlist}
            routerLink={`/playlist/${playlist.id}`}
            onDelete={isAdmin ? () => void remove(playlist) : undefined}
          />
        ))}
        <AdminOnly>
          <IonFab slot="fixed" vertical="bottom" horizontal="end">
            <IonFabButton routerLink="/playlistadd" aria-label="Nový playlist">
              <IonIcon icon={add} />
            </IonFabButton>
          </IonFab>
        </AdminOnly>
      </IonContent>
    </IonPage>
  );
}
