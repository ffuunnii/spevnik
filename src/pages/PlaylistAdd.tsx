import { IonButton, IonContent, IonDatetime, IonInput, IonItem, IonList, IonListHeader, IonPage, useIonRouter, useIonViewDidEnter, useIonViewWillEnter } from '@ionic/react';
import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { addPlaylist } from '../api';
import { PageHeader } from '../components/PageHeader';
import { useData } from '../context/DataContext';
import { useNotify } from '../hooks/useNotify';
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
  const [saving, setSaving] = useState(false);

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
    setSaving(true);
    try {
      const playlist = await addPlaylist({ name: name.trim(), date, song_ids: songId ? [songId] : [] });
      await refresh();
      notify.success('Playlist bol vytvorený');
      router.push(`/playlist/${playlist.id}`, 'forward', 'replace');
    } catch (err) {
      notify.error(err);
    } finally {
      setSaving(false);
    }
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
        <IonButton className="ion-margin" expand="block" onClick={() => void create()} disabled={saving}>
          Vytvoriť playlist
        </IonButton>
      </IonContent>
    </IonPage>
  );
}
