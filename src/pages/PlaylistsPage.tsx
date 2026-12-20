import { IonContent, IonFab, IonFabButton, IonIcon, IonPage, IonSpinner } from '@ionic/react';
import { add } from 'ionicons/icons';
import { AdminOnly } from '../components/AdminOnly';
import { PageHeader } from '../components/PageHeader';
import { PlaylistCard } from '../components/PlaylistCard';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useDeletePlaylist } from '../hooks/useDeletePlaylist';
import { usePageTitle } from '../hooks/usePageTitle';

export default function PlaylistsPage() {
  const { playlists, loaded } = useData();
  usePageTitle('Playlisty');
  const { isAdmin } = useAuth();
  const remove = useDeletePlaylist();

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
