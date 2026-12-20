import { IonButton, IonButtons, IonContent, IonDatetime, IonHeader, IonInput, IonItem, IonList, IonListHeader, IonModal, IonTitle, IonToolbar } from '@ionic/react';
import { useRef, useState } from 'react';
import { useNotify } from '../hooks/useNotify';
import { datetimeInputToWallClock } from '../lib/dates';

interface PlaylistFormModalProps {
  isOpen: boolean;
  title: string;
  confirmText: string;
  /** Values the form starts with every time it opens. */
  initialName: string;
  initialDate: string;
  /** Resolves to true when saved, which closes the modal. */
  onSubmit: (name: string, date: string) => Promise<boolean>;
  onClose: () => void;
}

/** Name and date of a playlist: renaming one, or naming a copy. */
export function PlaylistFormModal({ isOpen, title, confirmText, initialName, initialDate, onSubmit, onClose }: PlaylistFormModalProps) {
  const notify = useNotify();
  const input = useRef<HTMLIonInputElement>(null);
  const [name, setName] = useState(initialName);
  const [date, setDate] = useState(initialDate);

  const submit = async () => {
    if (!name.trim()) {
      notify.error(new Error('Zadajte názov playlistu.'));
      return;
    }
    if (await onSubmit(name.trim(), date)) onClose();
  };

  return (
    <IonModal
      isOpen={isOpen}
      onWillPresent={() => {
        setName(initialName);
        setDate(initialDate);
      }}
      onDidPresent={() => void input.current?.setFocus()}
      onDidDismiss={onClose}
    >
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonButton onClick={onClose}>Zrušiť</IonButton>
          </IonButtons>
          <IonTitle>{title}</IonTitle>
          <IonButtons slot="end">
            <IonButton strong onClick={() => void submit()}>
              {confirmText}
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonList>
          <IonItem>
            <IonInput
              ref={input}
              label="Názov"
              labelPlacement="stacked"
              value={name}
              onIonInput={(e) => setName(e.detail.value ?? '')}
              onKeyDown={(e) => e.key === 'Enter' && void submit()}
            />
          </IonItem>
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
      </IonContent>
    </IonModal>
  );
}
