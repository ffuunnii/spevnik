import { useIonAlert, IonButton, IonIcon, IonItem, IonList, IonReorder, IonReorderGroup, type ReorderEndCustomEvent } from '@ionic/react';
import { addOutline, createOutline, documentTextOutline, trashOutline } from 'ionicons/icons';
import { useState } from 'react';
import { deleteAttachment, renameAttachment, reorderAttachments } from '../api';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useApiAction, useConfirm } from '../hooks/useNotify';
import type { Attachment, AttachmentKind } from '../types';
import { ATTACHMENT_TEXT, FileUploadModal } from './FileUploadModal';

interface AttachmentListProps {
  kind: AttachmentKind;
  songId: number;
  /** Already filtered to this song and sorted. */
  items: Attachment[];
}

/** Recordings (with audio players) or music sheets (as links) of a song; admins can add, delete and reorder. */
export function AttachmentList({ kind, songId, items }: AttachmentListProps) {
  const { isAdmin } = useAuth();
  const { refresh } = useData();
  const run = useApiAction();
  const confirm = useConfirm();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [presentAlert] = useIonAlert();
  const text = ATTACHMENT_TEXT[kind];

  if (items.length === 0 && !isAdmin) return null;

  const remove = async (item: Attachment) => {
    if (!(await confirm(`Naozaj chcete vymazať ${text.noun} „${item.name}“?`))) return;
    await run(
      'Mažem…',
      async () => {
        await deleteAttachment(kind, item.id);
        await refresh();
      },
      text.deleted,
    );
  };

  const rename = (item: Attachment) =>
    void presentAlert({
      header: text.renameTitle,
      inputs: [{ name: 'name', type: 'text', value: item.name, placeholder: text.namePlaceholder }],
      buttons: [
        { text: 'Zrušiť', role: 'cancel' },
        {
          text: 'Uložiť',
          handler: (values: { name?: string }) => {
            const name = (values.name ?? '').trim();
            if (!name || name === item.name) return;
            void run(
              'Ukladám…',
              async () => {
                await renameAttachment(kind, item.id, name);
                await refresh();
              },
              text.renamed,
            );
          },
        },
      ],
      // Select the current name so it can be retyped straight away.
      onDidPresent: (e) => (e.target as HTMLElement).querySelector('input')?.select(),
    });

  const reorder = async (event: ReorderEndCustomEvent) => {
    const ids = items.map((i) => i.id);
    const [moved] = ids.splice(event.detail.from, 1);
    ids.splice(event.detail.to, 0, moved);
    event.detail.complete();
    await run(
      'Ukladám poradie…',
      async () => {
        try {
          await reorderAttachments(kind, songId, ids);
        } finally {
          // Also after a failure, so a rejected reorder snaps back.
          await refresh();
        }
      },
      text.reordered,
    );
  };

  return (
    <section className={`attachments attachments-${kind}`}>
      <IonList>
        {items.length > 0 && <h2 className="attachments-title">{kind === 'recording' ? 'Nahrávky' : 'Noty'}</h2>}
        <IonReorderGroup disabled={!isAdmin || items.length < 2} onIonReorderEnd={(e) => void reorder(e)}>
          {items.map((item) => (
            <IonItem key={item.id} lines="none" className={`attachment attachment-${kind}`}>
              <div className="attachment-body">
                {kind === 'recording' && <span className="attachment-name">{item.name}</span>}
                {/* Player (or sheet link) with the admin icons right next to it, never wrapped below. */}
                <div className="attachment-row">
                  {kind === 'recording' ? (
                    <audio controls preload="none" src={item.pathtofile} />
                  ) : (
                    <a className="attachment-name" href={item.pathtofile} target="_blank" rel="noreferrer">
                      <IonIcon icon={documentTextOutline} aria-hidden="true" />
                      {item.name}
                    </a>
                  )}
                  {isAdmin && (
                    <>
                      <IonButton fill="clear" size="small" color="medium" aria-label="Premenovať" onClick={() => rename(item)}>
                        <IonIcon slot="icon-only" icon={createOutline} />
                      </IonButton>
                      <IonButton fill="clear" size="small" color="medium" aria-label="Vymazať" onClick={() => void remove(item)}>
                        <IonIcon slot="icon-only" icon={trashOutline} />
                      </IonButton>
                      {items.length > 1 && <IonReorder />}
                    </>
                  )}
                </div>
              </div>
            </IonItem>
          ))}
        </IonReorderGroup>
      </IonList>
      {isAdmin && (
        <>
          <IonButton fill="outline" size="small" onClick={() => setUploadOpen(true)}>
            <IonIcon slot="start" icon={addOutline} />
            {text.title}
          </IonButton>
          <FileUploadModal
            kind={kind}
            songId={songId}
            isOpen={uploadOpen}
            onClose={() => setUploadOpen(false)}
            onUploaded={refresh}
          />
        </>
      )}
    </section>
  );
}
