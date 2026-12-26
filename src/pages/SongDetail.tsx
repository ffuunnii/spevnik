import { IonButton, IonContent, IonFab, IonFabButton, IonIcon, IonItem, IonLabel, IonList, IonModal, IonPage, IonPopover, useIonActionSheet, useIonRouter } from '@ionic/react';
import { createOutline, documentTextOutline, ellipsisVertical, listOutline, musicalNote, musicalNoteOutline, musicalNotesOutline, optionsOutline, printOutline, trashOutline } from 'ionicons/icons';
import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { deleteSong } from '../api';
import { AddToPlaylistModal } from '../components/AddToPlaylistModal';
import { AdminOnly } from '../components/AdminOnly';
import { AttachmentList } from '../components/AttachmentList';
import { LoadingOrNotFound } from '../components/NotFound';
import { PageHeader } from '../components/PageHeader';
import { Projector } from '../components/Projector';
import { SongDisplayOptions } from '../components/SongDisplayOptions';
import { SongText } from '../components/SongText';
import type { PrintJob } from '../components/PrintSheet';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_COLOR, useData } from '../context/DataContext';
import { usePrint, usePrintDefault } from '../context/PrintContext';
import { useSettings } from '../context/SettingsContext';
import { useIsPhone } from '../hooks/useIsPhone';
import { useLongPress } from '../hooks/useLongPress';
import { useApiAction, useConfirm } from '../hooks/useNotify';
import { usePageTitle } from '../hooks/usePageTitle';
import { useTranspose } from '../hooks/useTranspose';
import { cssVars } from '../lib/cssVars';
import { formatSemitones, transposeLines } from '../lib/transpose';
import './SongDetail.css';

export default function SongDetail() {
  const id = Number(useParams().id);
  const { songById, categoryById, recordings, sheets, refresh } = useData();
  const { focusMode, toggleFocusMode, showChords, toggleChords, fontScale } = useSettings();
  const router = useIonRouter();
  const confirm = useConfirm();
  const run = useApiAction();
  const longPress = useLongPress(toggleFocusMode);
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);
  const isPhone = useIsPhone();
  /** Opened from this click; on wider screens the popover is anchored to the clicked button. */
  const [optionsEvent, setOptionsEvent] = useState<Event | null>(null);
  const [actionsEvent, setActionsEvent] = useState<Event | null>(null);
  const [presentActions] = useIonActionSheet();
  const [projectorOpen, setProjectorOpen] = useState(false);
  const [transpose, setTranspose] = useTranspose(id);

  const song = songById.get(id);
  const songRecordings = useMemo(() => recordings.filter((r) => r.song_id === id), [recordings, id]);
  const songSheets = useMemo(() => sheets.filter((s) => s.song_id === id), [sheets, id]);
  const lines = useMemo(() => transposeLines(song?.content ?? [], transpose), [song, transpose]);
  const projectorSongs = useMemo(() => (song ? [song] : []), [song]);
  const { isAdmin } = useAuth();
  const { print } = usePrint();
  // Printed as shown: in the current key, with or without chords.
  const printJob = (chords: boolean): PrintJob | null =>
    song ? { songs: [{ title: song.name, lines, transpose }], chords } : null;
  usePrintDefault(useMemo(() => printJob(showChords), [song, lines, transpose, showChords])); // eslint-disable-line react-hooks/exhaustive-deps

  usePageTitle(song?.name);

  if (!song) return <LoadingOrNotFound notFoundText="Pieseň sa nenašla." backHref="/songs" />;

  const color = categoryById.get(song.category_id)?.color ?? DEFAULT_COLOR;
  const backHref = song.subcategory_id ? `/subcategories/${song.subcategory_id}` : `/categories/${song.category_id}`;

  const remove = async () => {
    if (!(await confirm(`Naozaj chcete vymazať pieseň „${song.name}“? Vymažú sa aj jej nahrávky a noty.`))) return;
    await run(
      'Mažem pieseň…',
      async () => {
        await deleteSong(song.id);
        router.push(backHref, 'back', 'replace');
        await refresh();
      },
      'Pieseň bola vymazaná',
    );
  };

  const printItems = [
    { text: 'Tlačiť s akordmi', icon: printOutline, handler: () => print(printJob(true)!) },
    { text: 'Tlačiť len text', icon: documentTextOutline, handler: () => print(printJob(false)!) },
  ];
  const actions: { text: string; icon: string; danger?: boolean; handler: () => void }[] = isAdmin
    ? [
        { text: 'Pridať do playlistu', icon: listOutline, handler: () => setPlaylistModalOpen(true) },
        { text: 'Upraviť akordy a text', icon: musicalNotesOutline, handler: () => router.push(`/songchords/${song.id}`) },
        { text: 'Upraviť pieseň', icon: createOutline, handler: () => router.push(`/songedit/${song.id}`) },
        ...printItems,
        { text: 'Vymazať pieseň', icon: trashOutline, danger: true, handler: () => void remove() },
      ]
    : printItems;

  // Phones: a sheet from the bottom, within reach of the thumb. Wider screens: a menu under the button.
  const showActions = (e: Event) => {
    if (!isPhone) return setActionsEvent(e);
    void presentActions({
      header: song.name,
      buttons: [
        ...actions.map((a) => ({ text: a.text, role: a.danger ? 'destructive' : undefined, handler: a.handler })),
        { text: 'Zrušiť', role: 'cancel' },
      ],
    });
  };

  const displayOptions = (
    <SongDisplayOptions
      transpose={transpose}
      onTranspose={setTranspose}
      onProjector={() => {
        setOptionsEvent(null);
        setProjectorOpen(true);
      }}
    />
  );

  return (
    <IonPage>
      {!focusMode && (
        <PageHeader
          title={song.name}
          backHref={backHref}
          end={
            <>
              <IonButton onClick={(e) => setOptionsEvent(e.nativeEvent)} aria-label="Zobrazenie">
                <IonIcon slot="icon-only" icon={optionsOutline} />
              </IonButton>
              <IonButton onClick={(e) => showActions(e.nativeEvent)} aria-label="Viac">
                <IonIcon slot="icon-only" icon={ellipsisVertical} />
              </IonButton>
            </>
          }
        />
      )}
      {isPhone ? (
        <IonModal
          className="auto-sheet"
          isOpen={optionsEvent !== null}
          breakpoints={[0, 1]}
          initialBreakpoint={1}
          onDidDismiss={() => setOptionsEvent(null)}
        >
          <div className="inner-content">{displayOptions}</div>
        </IonModal>
      ) : (
        <IonPopover
          className="song-options-popover"
          isOpen={optionsEvent !== null}
          event={optionsEvent}
          onDidDismiss={() => setOptionsEvent(null)}
        >
          {displayOptions}
        </IonPopover>
      )}
      <IonPopover
        className="song-actions-popover"
        isOpen={actionsEvent !== null}
        event={actionsEvent}
        dismissOnSelect
        onDidDismiss={() => setActionsEvent(null)}
      >
        <IonList lines="none">
          {actions.map((a) => (
            <IonItem key={a.text} button detail={false} onClick={a.handler}>
              <IonIcon slot="start" icon={a.icon} color={a.danger ? 'danger' : 'medium'} />
              <IonLabel color={a.danger ? 'danger' : undefined}>{a.text}</IonLabel>
            </IonItem>
          ))}
        </IonList>
      </IonPopover>
      {projectorOpen && <Projector songs={projectorSongs} onClose={() => setProjectorOpen(false)} />}
      <IonContent {...longPress}>
        <div className="song-page" style={cssVars({ '--song-color': color })}>
          {transpose !== 0 && (
            <div className="transpose-note">
              Transpozícia {formatSemitones(transpose)} ·{' '}
              <a href="#" onClick={(e) => { e.preventDefault(); setTranspose(0); }}>
                pôvodná tónina
              </a>
            </div>
          )}
          <SongText lines={lines} showChords={showChords} fontScale={fontScale} />
          <AttachmentList kind="recording" songId={song.id} items={songRecordings} />
          <AttachmentList kind="sheet" songId={song.id} items={songSheets} />
        </div>
        {!focusMode && (
          <IonFab slot="fixed" vertical="bottom" horizontal="end">
            <IonFabButton onClick={toggleChords} aria-label={showChords ? 'Skryť akordy' : 'Zobraziť akordy'}>
              <IonIcon icon={showChords ? musicalNote : musicalNoteOutline} />
            </IonFabButton>
          </IonFab>
        )}
      </IonContent>
      <AdminOnly>
        <AddToPlaylistModal song={song} isOpen={playlistModalOpen} onClose={() => setPlaylistModalOpen(false)} />
      </AdminOnly>
    </IonPage>
  );
}
