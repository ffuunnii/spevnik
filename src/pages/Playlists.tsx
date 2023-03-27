import { IonCardSubtitle, IonLoading, IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonCardTitle, IonCard, IonCardHeader, IonFab, IonIcon, IonFabButton } from '@ionic/react';
import './Playlists.css';
import API from '../api';
import { add } from 'ionicons/icons';
import React, { useEffect, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { useLocalStorage } from 'usehooks-ts';

const Playlists: React.FC = () => {
  const [playlists, setPlaylists] = useState<Array<any>>();
  const [loggedIn, setLoggedIn] = useLocalStorage('loggedIn', false);

  useEffect(() => {
    API.get("/playlists")
      .then((res: { status: number; data: { playlists: React.SetStateAction<any[] | undefined>; }; }) => {
          if (res.status === 200) {
            setPlaylists(res.data.playlists);
            console.log(res.data.playlists);
          }
        })
        .catch((error: any)=>{
          
        })
  }, []);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Playlisty</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>

        <IonLoading
          cssClass='my-custom-class'
          isOpen={!playlists}
          message={'Chvíľku strpenia...'}
        />

        {playlists && playlists.map((playlist, i) => {
              return (
                <IonCard key={i} button={true} href={`/playlist/${playlist.id}`}>
                  <IonCardHeader>
                    <IonCardTitle>{playlist.name}</IonCardTitle>
                    <IonCardSubtitle>{format(parseISO(playlist.date), 'd. M. yyyy - HH:mm')}</IonCardSubtitle>
                  </IonCardHeader>
                </IonCard>
              );
        })}
        {loggedIn && <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton href="/playlistadd">
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>}
      </IonContent>
    </IonPage>
  );
};

export default Playlists;
