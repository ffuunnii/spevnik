import { IonButton, IonIcon, IonItem, IonList, IonReorder, IonReorderGroup, type ReorderEndCustomEvent } from '@ionic/react';
import { addOutline, documentTextOutline, trashOutline } from 'ionicons/icons';
import { useState } from 'react';
import { deleteAttachment, reorderAttachments } from '../api';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useConfirm, useNotify } from '../hooks/useNotify';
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
  const notify = useNotify();
  const confirm = useConfirm();
  const [uploadOpen, setUploadOpen] = useState(false);
  const text = ATTACHMENT_TEXT[kind];

  if (items.length === 0 && !isAdmin) return null;

  const remove = async (item: Attachment) => {
    if (!(await confirm(`Naozaj chcete vymazať ${text.noun} „${item.name}“?`))) return;
    try {
      await deleteAttachment(kind, item.id);
      await refresh();
      notify.success(text.deleted);
    } catch (err) {
      notify.error(err);
    }
  };

  const reorder = async (event: ReorderEndCustomEvent) => {
    const ids = items.map((i) => i.id);
    const [moved] = ids.splice(event.detail.from, 1);
    ids.splice(event.detail.to, 0, moved);
    event.detail.complete();
    try {
      await reorderAttachments(kind, songId, ids);
      await refresh();
      notify.success(text.reordered);
    } catch (err) {
      notify.error(err);
      await refresh();
    }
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
