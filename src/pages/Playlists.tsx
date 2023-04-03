import { IonCardSubtitle, IonLoading, IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonCardTitle, IonCard, IonCardHeader, IonFab, IonIcon, IonFabButton } from '@ionic/react';
import './Playlists.css';
import API from '../api';
import { add } from 'ionicons/icons';
import React, { useEffect, useState } from 'react';
import { useLocalStorage } from 'usehooks-ts';
import { DateTime } from 'luxon';

const Playlists: React.FC = () => {
  const [playlists, setPlaylists] = useState<Array<any>>();
  const [loggedIn, setLoggedIn] = useLocalStorage('loggedIn', false);

  useEffect(() => {
    API.get("/playlists")
      .then((res: { status: number; data: Array<any>; }) => {
          if (res.status === 200) {
            setPlaylists(res.data);
            console.log(res.data);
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
                    <IonCardSubtitle>{DateTime.fromISO(playlist.date, {zone: 'utc'}).toFormat('d. M. yyyy - HH:mm')}</IonCardSubtitle>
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
