import { IonButton, IonButtons, IonCheckbox, IonChip, IonContent, IonFooter, IonHeader, IonItem, IonLabel, IonList, IonModal, IonSearchbar, IonSegment, IonSegmentButton, IonTitle, IonToolbar } from '@ionic/react';
import { useMemo, useState } from 'react';
import { DEFAULT_COLOR, useData } from '../context/DataContext';
import { useSongSearch } from '../hooks/useSongSearch';
import { cssVars } from '../lib/cssVars';
import type { Song } from '../types';
import './Playlist.css';

interface SongPickerProps {
  /** Song ids picked so far, in the order they were picked. */
  selected: number[];
  onChange: (selected: number[]) => void;
  /** Only one song at a time: picking another replaces it. */
  single?: boolean;
  /** Songs that are already in the playlist: shown, but can't be picked again. */
  disabledIds?: Set<number>;
  /** The usual songs for this step; shown first, with a switch to all songs. */
  suggested?: Song[];
  /** A short note at the end of a row, e.g. "naposledy 13. 12."; `highlight` makes it stand out. */
  note?: (song: Song) => { text: string; highlight?: boolean } | null;
  /** Songs to put on top (e.g. the psalm of the day). */
  pinned?: (song: Song) => boolean;
}

/**
 * A searchable list of songs with check boxes, for adding many songs at once. The search ignores
 * diacritics and word order, like the search page; chips filter by category.
 */
export function SongPicker({ selected, onChange, single, disabledIds, suggested, note, pinned }: SongPickerProps) {
  const { songs, categories, categoryById } = useData();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'suggested' | 'all'>(suggested?.length ? 'suggested' : 'all');
  const [category, setCategory] = useState<number | null>(null);

  const base = useMemo(() => {
    const list = scope === 'suggested' && suggested?.length ? suggested : songs;
    const filtered = category === null || scope === 'suggested' ? list : list.filter((s) => s.category_id === category);
    return pinned ? [...filtered.filter(pinned), ...filtered.filter((s) => !pinned(s))] : filtered;
  }, [scope, suggested, songs, category, pinned]);
  // Searching always looks through every song: the song you type is the one you want.
  const searched = useSongSearch(songs, query);
  const results = query.trim() ? searched : base;
  const chosen = new Set(selected);

  const toggle = (song: Song) => {
    if (disabledIds?.has(song.id)) return;
    if (chosen.has(song.id)) onChange(selected.filter((id) => id !== song.id));
    else onChange(single ? [song.id] : [...selected, song.id]);
  };

  return (
    <>
      <IonSearchbar
        value={query}
        placeholder="Hľadať pieseň"
        debounce={200}
        onIonInput={(e) => setQuery(e.detail.value ?? '')}
      />
      {!query.trim() && (
        <>
          {!!suggested?.length && (
            <IonSegment className="ion-padding-horizontal" value={scope} onIonChange={(e) => setScope(e.detail.value as 'suggested' | 'all')}>
              <IonSegmentButton value="suggested">
                <IonLabel>Odporúčané</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="all">
                <IonLabel>Všetky piesne</IonLabel>
              </IonSegmentButton>
            </IonSegment>
          )}
          {scope === 'all' && (
            <div className="song-picker-filters" role="group" aria-label="Kategória">
              <IonChip outline={category !== null} color={category === null ? 'primary' : undefined} onClick={() => setCategory(null)}>
                Všetky
              </IonChip>
              {categories.map((c) => (
                <IonChip
                  key={c.id}
                  outline={category !== c.id}
                  color={category === c.id ? 'primary' : undefined}
                  onClick={() => setCategory(category === c.id ? null : c.id)}
                >
                  {c.name}
                </IonChip>
              ))}
            </div>
          )}
        </>
      )}
      {results.length === 0 ? (
        <p className="empty-text">Nenašli sa žiadne piesne.</p>
      ) : (
        <IonList>
          {results.map((song) => {
            const inPlaylist = disabledIds?.has(song.id) ?? false;
            const n = inPlaylist ? { text: 'už v playliste' } : note?.(song);
            return (
              <IonItem
                key={song.id}
                button={!inPlaylist}
                detail={false}
                className={`song-item song-picker-item${inPlaylist ? ' in-playlist' : ''}`}
                style={cssVars({ '--song-color': categoryById.get(song.category_id)?.color ?? DEFAULT_COLOR })}
                onClick={() => toggle(song)}
              >
                <IonCheckbox
                  slot="start"
                  aria-label={song.name}
                  checked={chosen.has(song.id) || inPlaylist}
                  disabled={inPlaylist}
                  // The row handles the click; the box only shows the state.
                  className="pointer-events-none"
                />
                <IonLabel>{song.name}</IonLabel>
                {n && (
                  <span slot="end" className={`song-picker-note${n.highlight ? ' highlight' : ''}`}>
                    {n.text}
                  </span>
                )}
              </IonItem>
            );
          })}
        </IonList>
      )}
    </>
  );
}

interface SongPickerModalProps {
  isOpen: boolean;
  title?: string;
  disabledIds?: Set<number>;
  /** Called with the picked songs, in the order they were picked; resolve true to close. */
  onAdd: (songIds: number[]) => Promise<boolean>;
  onClose: () => void;
}

/** "Burst mode": search, tick several songs, add them all with one tap. */
export function SongPickerModal({ isOpen, title = 'Pridať piesne', disabledIds, onAdd, onClose }: SongPickerModalProps) {
  const [selected, setSelected] = useState<number[]>([]);
  return (
    <IonModal isOpen={isOpen} onWillPresent={() => setSelected([])} onDidDismiss={onClose}>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonButton onClick={onClose}>Zrušiť</IonButton>
          </IonButtons>
          <IonTitle>{title}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <SongPicker selected={selected} onChange={setSelected} disabledIds={disabledIds} />
      </IonContent>
      <IonFooter>
        <IonToolbar>
          <IonButton
            className="ion-margin-horizontal"
            expand="block"
            disabled={selected.length === 0}
            onClick={async () => {
              if (await onAdd(selected)) onClose();
            }}
          >
            {selected.length ? `Pridať (${selected.length})` : 'Vyberte piesne'}
          </IonButton>
        </IonToolbar>
      </IonFooter>
    </IonModal>
  );
}
