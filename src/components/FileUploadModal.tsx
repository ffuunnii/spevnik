import { IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonList, IonModal, IonNote, IonProgressBar, IonTitle, IonToolbar } from '@ionic/react';
import { useRef, useState } from 'react';
import { uploadAttachment } from '../api';
import { useNotify } from '../hooks/useNotify';
import type { AttachmentKind } from '../types';

/** Vercel rejects request bodies above 4.5 MB. */
export const MAX_UPLOAD_BYTES = 4.5 * 1024 * 1024;

export const ATTACHMENT_TEXT: Record<
  AttachmentKind,
  {
    title: string;
    namePlaceholder: string;
    accept: string;
    added: string;
    deleted: string;
    reordered: string;
    renameTitle: string;
    renamed: string;
    noun: string;
  }
> = {
  recording: {
    title: 'Pridať nahrávku',
    namePlaceholder: 'napr. Hlas 1, Alt, Celá pieseň',
    accept: '.mp3,.m4a,.mp4,.aac,.ogg,.wav,audio/*',
    added: 'Nahrávka bola pridaná',
    deleted: 'Nahrávka bola vymazaná',
    reordered: 'Poradie nahrávok bolo uložené',
    renameTitle: 'Premenovať nahrávku',
    renamed: 'Nahrávka bola premenovaná',
    noun: 'nahrávku',
  },
  sheet: {
    title: 'Pridať noty',
    namePlaceholder: 'napr. Husle, Klavír, Zbor',
    accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png',
    added: 'Noty boli pridané',
    deleted: 'Noty boli vymazané',
    reordered: 'Poradie nôt bolo uložené',
    renameTitle: 'Premenovať noty',
    renamed: 'Noty boli premenované',
    noun: 'noty',
  },
};

interface FileUploadModalProps {
  kind: AttachmentKind;
  songId: number;
  isOpen: boolean;
  onClose: () => void;
  onUploaded: () => Promise<void> | void;
}

/** One modal for uploading recordings and music sheets: name, file, progress. */
export function FileUploadModal({ kind, songId, isOpen, onClose, onUploaded }: FileUploadModalProps) {
  const text = ATTACHMENT_TEXT[kind];
  const notify = useNotify();
  const [name, setName] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const busy = useRef(false);

  const reset = () => {
    setName('');
    setFile(null);
    setProgress(null);
  };

  const pickFile = (input: HTMLInputElement) => {
    const picked = input.files?.[0] ?? null;
    if (picked && picked.size > MAX_UPLOAD_BYTES) {
      input.value = '';
      setFile(null);
      notify.error(new Error('Súbor je príliš veľký. Maximum je 4,5 MB.'));
      return;
    }
    setFile(picked);
    // Suggest a name from the file name if none was typed yet.
    if (picked && !name.trim()) setName(picked.name.replace(/\.[^.]+$/, ''));
  };

  const upload = async () => {
    if (busy.current) return;
    if (!file || !name.trim()) {
      notify.error(new Error('Zadajte názov a vyberte súbor.'));
      return;
    }
    busy.current = true;
    setProgress(0);
    try {
      await uploadAttachment(kind, { name: name.trim(), songId, file }, setProgress);
      setProgress(1);
      await onUploaded();
      notify.success(text.added);
      onClose();
    } catch (err) {
      notify.error(err);
      setProgress(null);
    } finally {
      busy.current = false;
    }
  };

  const uploading = progress !== null;
  /** All bytes sent: the server is storing the file and the data reloads. */
  const processing = progress !== null && progress >= 1;

  return (
    <IonModal isOpen={isOpen} onDidDismiss={() => { reset(); onClose(); }}>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonButton onClick={onClose} disabled={uploading}>Zrušiť</IonButton>
          </IonButtons>
          <IonTitle>{text.title}</IonTitle>
          <IonButtons slot="end">
            <IonButton strong onClick={() => void upload()} disabled={uploading || !file || !name.trim()}>
              Nahrať
            </IonButton>
          </IonButtons>
        </IonToolbar>
        {uploading && (processing ? <IonProgressBar type="indeterminate" /> : <IonProgressBar value={progress} />)}
      </IonHeader>
      <IonContent className="ion-padding">
        <IonList>
          <IonItem>
            <IonInput
              label="Názov"
              labelPlacement="stacked"
              value={name}
              placeholder={text.namePlaceholder}
              onIonInput={(e) => setName(e.detail.value ?? '')}
              disabled={uploading}
            />
          </IonItem>
          <IonItem lines="none">
            <input type="file" accept={text.accept} onChange={(e) => pickFile(e.currentTarget)} disabled={uploading} />
          </IonItem>
        </IonList>
        <IonNote className="ion-padding-start">
          {processing
            ? 'Spracúvam…'
            : uploading
              ? `Nahrávam… ${Math.round((progress ?? 0) * 100)} %`
              : 'Maximálna veľkosť súboru je 4,5 MB.'}
        </IonNote>
      </IonContent>
    </IonModal>
  );
}
