import { IonButton, IonContent, IonDatetime, IonInput, IonItem, IonList, IonListHeader, IonPage, useIonRouter, useIonViewDidEnter, useIonViewWillEnter } from '@ionic/react';
import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { addPlaylist } from '../api';
import { PageHeader } from '../components/PageHeader';
import { useData } from '../context/DataContext';
import { useApiAction, useNotify } from '../hooks/useNotify';
import { usePageTitle } from '../hooks/usePageTitle';
import { datetimeInputToWallClock, nextSundayMorning } from '../lib/dates';

export default function PlaylistAdd() {
  const [params] = useSearchParams();
  const songId = Number(params.get('songid')) || null;
  const { refresh, songById } = useData();
  const router = useIonRouter();
  const notify = useNotify();
  const nameInput = useRef<HTMLIonInputElement>(null);
  const [name, setName] = useState('');
  const [date, setDate] = useState(nextSundayMorning);
  const run = useApiAction();
  usePageTitle('Nový playlist');

  // Ionic keeps pages alive – start with a clean form on every visit.
  useIonViewWillEnter(() => {
    setName('');
    setDate(nextSundayMorning());
  });

  useIonViewDidEnter(() => {
    void nameInput.current?.setFocus();
  });

  const create = async () => {
    if (!name.trim()) {
      notify.error(new Error('Zadajte názov playlistu.'));
      return;
    }
    let createdId: number | null = null;
    const created = await run(
      'Vytváram playlist…',
      async () => {
        createdId = (await addPlaylist({ name: name.trim(), date, song_ids: songId ? [songId] : [] })).id;
        await refresh();
      },
      'Playlist bol vytvorený',
    );
    if (!created || createdId === null) return;
    // A new empty playlist goes straight to the guide; one started from a song page opens as is.
    router.push(songId ? `/playlist/${createdId}` : `/playlistguide/${createdId}`, 'forward', 'replace');
  };

  const song = songId ? songById.get(songId) : undefined;

  return (
    <IonPage>
      <PageHeader title="Nový playlist" backHref="/playlists" />
      <IonContent>
        <IonList>
          <IonItem>
            <IonInput
              ref={nameInput}
              label="Názov"
              labelPlacement="stacked"
              placeholder="napr. Nedeľná omša"
              value={name}
              onIonInput={(e) => setName(e.detail.value ?? '')}
              onKeyDown={(e) => e.key === 'Enter' && void create()}
            />
          </IonItem>
          {song && (
            <IonItem>
              Pridá sa pieseň: <strong className="ion-padding-start">{song.name}</strong>
            </IonItem>
          )}
          <IonListHeader>Dátum a čas</IonListHeader>
          <IonItem lines="none">
            <IonDatetime
              locale="sk-SK"
              firstDayOfWeek={1}
              hourCycle="h23"
              value={date}
              onIonChange={(e) => typeof e.detail.value === 'string' && setDate(datetimeInputToWallClock(e.detail.value))}
            />
          </IonItem>
        </IonList>
        <IonButton className="ion-margin" expand="block" onClick={() => void create()}>
          Vytvoriť playlist
        </IonButton>
      </IonContent>
    </IonPage>
  );
}
