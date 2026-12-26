import {
  IonButton,
  IonContent,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonPage,
  IonPopover,
  IonReorder,
  IonReorderGroup,
  useIonActionSheet,
  useIonRouter,
  type ReorderEndCustomEvent,
} from '@ionic/react';
import { addOutline, copyOutline, createOutline, easelOutline, ellipsisVertical, documentTextOutline, printOutline, removeCircleOutline, sparklesOutline, trashOutline } from 'ionicons/icons';
import { useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { addPlaylist, updatePlaylist } from '../api';
import { LoadingOrNotFound } from '../components/NotFound';
import { PageHeader } from '../components/PageHeader';
import { PlaylistFormModal } from '../components/PlaylistFormModal';
import { PlaylistSummary } from '../components/PlaylistSummary';
import { Projector } from '../components/Projector';
import { SongListItem } from '../components/SongList';
import { SongPickerModal } from '../components/SongPicker';
import type { PrintJob } from '../components/PrintSheet';
import { useAuth } from '../context/AuthContext';
import { usePrint } from '../context/PrintContext';
import { readTranspose } from '../hooks/useTranspose';
import { transposeLines } from '../lib/transpose';
import { useData } from '../context/DataContext';
import { useIsPhone } from '../hooks/useIsPhone';
import { useLiturgy } from '../hooks/useLiturgy';
import { useDeletePlaylist } from '../hooks/useDeletePlaylist';
import { useApiAction, useConfirm } from '../hooks/useNotify';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatPlaylistDate, nextSundayMorning } from '../lib/dates';
import { PART_LABELS } from '../lib/massParts';
import { appendSongs, fromItems, moveItem, removeItemAt, toItems, type PlaylistItem } from '../lib/playlistItems';
import type { Playlist, Song } from '../types';

interface Row extends PlaylistItem {
  song: Song;
}

export default function PlaylistDetail() {
  const id = Number(useParams().id);
  const { playlistById, songById, refresh } = useData();
  const { isAdmin } = useAuth();
  const run = useApiAction();
  const confirm = useConfirm();
  const router = useIonRouter();
  const isPhone = useIsPhone();
  const [presentActions] = useIonActionSheet();
  const listRef = useRef<HTMLIonListElement>(null);
  const [projectorOpen, setProjectorOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [form, setForm] = useState<'edit' | 'duplicate' | null>(null);
  const [menuEvent, setMenuEvent] = useState<Event | null>(null);
  const deletePlaylist = useDeletePlaylist();
  const { print } = usePrint();
  // Releasing the mouse after dragging a song also "clicks" the row, which would open the song.
  const dragging = useRef(false);
  const playlist = playlistById.get(id);
  const liturgy = useLiturgy(playlist?.date);
  usePageTitle(playlist?.name);

  // In playlist order, with each song's mass part. Songs that no longer exist are left out
  // (and dropped from the playlist with the next change).
  const rows = useMemo<Row[]>(
    () =>
      playlist
        ? toItems(playlist).flatMap((item) => {
            const song = songById.get(item.songId);
            return song ? [{ ...item, song }] : [];
          })
        : [],
    [playlist, songById],
  );
  const songs = useMemo(() => rows.map((r) => r.song), [rows]);
  const inPlaylist = useMemo(() => new Set(rows.map((r) => r.songId)), [rows]);

  if (!playlist) return <LoadingOrNotFound notFoundText="Playlist sa nenašiel." backHref="/playlists" />;

  const items = (): PlaylistItem[] => rows.map(({ songId, part }) => ({ songId, part }));

  const save = (next: PlaylistItem[], message: string) =>
    run(
      'Ukladám playlist…',
      async () => {
        try {
          await updatePlaylist({ id: playlist.id, ...fromItems(next) });
        } finally {
          // Also after a failure, so a rejected reorder snaps back.
          await refresh();
        }
      },
      message,
    );

  const reorder = (event: ReorderEndCustomEvent) => {
    // The click from this release comes right after; ignore it, then accept clicks again.
    setTimeout(() => (dragging.current = false), 300);
    const next = moveItem(items(), event.detail.from, event.detail.to);
    event.detail.complete();
    void save(next, 'Poradie playlistu bolo uložené');
  };

  const remove = async (index: number) => {
    await listRef.current?.closeSlidingItems();
    if (!(await confirm(`Odstrániť pieseň „${rows[index].song.name}“ z tohto playlistu?`, 'Odstrániť'))) return;
    void save(removeItemAt(items(), index), 'Pieseň bola odstránená z playlistu');
  };

  const addSongs = (songIds: number[]) =>
    save(appendSongs(items(), songIds), songIds.length === 1 ? 'Pieseň bola pridaná' : `Pridané piesne: ${songIds.length}`);

  const edit = (name: string, date: string) =>
    run(
      'Ukladám playlist…',
      async () => {
        await updatePlaylist({ id: playlist.id, name, date });
        await refresh();
      },
      'Playlist bol uložený',
    );

  const duplicate = async (name: string, date: string) => {
    let copy: Playlist | null = null;
    const ok = await run(
      'Kopírujem playlist…',
      async () => {
        copy = await addPlaylist({ name, date, ...fromItems(items()) });
        await refresh();
      },
      'Kópia playlistu bola vytvorená',
    );
    if (ok && copy) {
      setForm(null);
      router.push(`/playlist/${(copy as Playlist).id}`);
    }
    return ok;
  };

  // Each song in the key it was last shown in on this device, with its part of the mass.
  const printPlaylist = (chords: boolean) => {
    const job: PrintJob = {
      title: playlist.name.trim(),
      subtitle: [
        formatPlaylistDate(playlist.date),
        liturgy ? [liturgy.dayName, liturgy.season].filter(Boolean).join(' · ') : '',
        liturgy?.psalm ? `Žalm: ${liturgy.psalm.ref}${liturgy.psalm.refrain ? ` – ${liturgy.psalm.refrain}` : ''}` : '',
      ],
      songs: rows.map((r, i) => {
        const transpose = readTranspose(r.songId);
        return { title: r.song.name, part: overline(i), lines: transposeLines(r.song.content, transpose), transpose };
      }),
      chords,
    };
    print(job);
  };

  const printActions = [
    { text: 'Tlačiť s akordmi', icon: printOutline, handler: () => printPlaylist(true) },
    { text: 'Tlačiť len text', icon: documentTextOutline, handler: () => printPlaylist(false) },
  ];

  const adminActions = [
    { text: 'Pridať piesne', icon: addOutline, handler: () => setPickerOpen(true) },
    { text: 'Sprievodca omšou', icon: sparklesOutline, handler: () => router.push(`/playlistguide/${playlist.id}`) },
    { text: 'Upraviť názov a dátum', icon: createOutline, handler: () => setForm('edit') },
    { text: 'Duplikovať playlist', icon: copyOutline, handler: () => setForm('duplicate') },
    {
      text: 'Vymazať playlist',
      icon: trashOutline,
      danger: true,
      handler: async () => {
        if (await deletePlaylist(playlist)) router.push('/playlists', 'back');
      },
    },
  ];
  // Everyone can print; the rest is for admins. Delete stays last.
  const actions: { text: string; icon: string; danger?: boolean; handler: () => void | Promise<void> }[] = isAdmin
    ? [...adminActions.slice(0, -1), ...printActions, ...adminActions.slice(-1)]
    : printActions;

  // Phones: a sheet from the bottom. Wider screens: a menu under the button (like the song page).
  const showActions = (e: Event) => {
    if (!isPhone) return setMenuEvent(e);
    void presentActions({
      header: playlist.name,
      buttons: [
        ...actions.map((a) => ({ text: a.text, role: a.danger ? 'destructive' : undefined, handler: () => void a.handler() })),
        { text: 'Zrušiť', role: 'cancel' },
      ],
    });
  };

  // A part's label goes over its first song only (three communion songs share one "PRIJÍMANIE").
  const overline = (index: number) => {
    const part = rows[index].part;
    return part && part !== rows[index - 1]?.part ? PART_LABELS[part] : undefined;
  };

  return (
    <IonPage>
      <PageHeader
        backHref="/playlists"
        title={playlist.name}
        end={
          <>
            {songs.length > 0 && (
              <IonButton onClick={() => setProjectorOpen(true)} aria-label="Projektor">
                <IonIcon slot="icon-only" icon={easelOutline} />
              </IonButton>
            )}
            <IonButton onClick={(e) => showActions(e.nativeEvent)} aria-label="Viac">
              <IonIcon slot="icon-only" icon={ellipsisVertical} />
            </IonButton>
          </>
        }
      />
      <IonPopover
        className="playlist-actions-popover"
        isOpen={menuEvent !== null}
        event={menuEvent}
        dismissOnSelect
        onDidDismiss={() => setMenuEvent(null)}
      >
        <IonList lines="none">
          {actions.map((a) => (
            <IonItem key={a.text} button detail={false} onClick={() => void a.handler()}>
              <IonIcon slot="start" icon={a.icon} color={a.danger ? 'danger' : 'medium'} />
              <IonLabel color={a.danger ? 'danger' : undefined}>{a.text}</IonLabel>
            </IonItem>
          ))}
        </IonList>
      </IonPopover>
      {projectorOpen && (
        <Projector
          songs={songs}
          captions={rows.map((r) => (r.part ? PART_LABELS[r.part] : null))}
          onClose={() => setProjectorOpen(false)}
        />
      )}
      {isAdmin && (
        <>
          <SongPickerModal isOpen={pickerOpen} disabledIds={inPlaylist} onAdd={addSongs} onClose={() => setPickerOpen(false)} />
          <PlaylistFormModal
            isOpen={form === 'edit'}
            title="Upraviť playlist"
            confirmText="Uložiť"
            initialName={playlist.name}
            initialDate={playlist.date}
            onSubmit={edit}
            onClose={() => setForm(null)}
          />
          <PlaylistFormModal
            isOpen={form === 'duplicate'}
            title="Duplikovať playlist"
            confirmText="Vytvoriť"
            initialName={`${playlist.name} (kópia)`}
            initialDate={nextSundayMorning()}
            onSubmit={duplicate}
            onClose={() => setForm(null)}
          />
        </>
      )}
      <IonContent>
        <PlaylistSummary
          playlist={playlist}
          songCount={songs.length}
          liturgy={liturgy}
          onEdit={isAdmin ? () => setForm('edit') : undefined}
        />
        {isAdmin && (
          <div className="playlist-actions">
            <IonButton size="small" onClick={() => setPickerOpen(true)}>
              <IonIcon slot="start" icon={addOutline} />
              Pridať piesne
            </IonButton>
            <IonButton size="small" fill="outline" routerLink={`/playlistguide/${playlist.id}`}>
              <IonIcon slot="start" icon={sparklesOutline} />
              Sprievodca omšou
            </IonButton>
          </div>
        )}
        {songs.length === 0 && <p className="empty-text">Playlist je prázdny.</p>}
        <IonList
          ref={listRef}
          onClickCapture={(e) => {
            if (!dragging.current) return;
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <IonReorderGroup
            disabled={!isAdmin || songs.length < 2}
            onIonReorderStart={() => (dragging.current = true)}
            onIonReorderEnd={reorder}
          >
            {rows.map((row, index) => (
              <IonItemSliding key={`${index}-${row.songId}`} disabled={!isAdmin}>
                <SongListItem song={row.song} overline={overline(index)}>
                  {isAdmin && songs.length > 1 && <IonReorder slot="end" />}
                </SongListItem>
                <IonItemOptions side="end">
                  <IonItemOption color="danger" onClick={() => void remove(index)}>
                    <IonIcon slot="start" icon={removeCircleOutline} />
                    Odstrániť
                  </IonItemOption>
                </IonItemOptions>
              </IonItemSliding>
            ))}
          </IonReorderGroup>
        </IonList>
      </IonContent>
    </IonPage>
  );
}
