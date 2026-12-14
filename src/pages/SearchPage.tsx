import { IonContent, IonHeader, IonPage, IonSearchbar, IonToolbar } from '@ionic/react';
import { useMemo, useState } from 'react';
import { SongList } from '../components/SongList';
import { useData } from '../context/DataContext';
import { matchesAll, normalizeForSearch, searchTerms } from '../lib/search';

export default function SearchPage() {
  const { songs } = useData();
  const [query, setQuery] = useState('');

  // Normalized title + lyrics of every song, computed once per data load.
  const index = useMemo(
    () =>
      songs.map((song) => ({
        song,
        title: normalizeForSearch(song.name),
        lyrics: normalizeForSearch(song.content.map((l) => l.text ?? '').join('\n')),
      })),
    [songs],
  );

  const results = useMemo(() => {
    const terms = searchTerms(query);
    if (terms.length === 0) return songs;
    // All words must match, in any order. Title matches first, then songs that match in the lyrics.
    const inTitle = index.filter((e) => matchesAll(e.title, terms));
    const inLyrics = index.filter((e) => !matchesAll(e.title, terms) && matchesAll(`${e.title}\n${e.lyrics}`, terms));
    return [...inTitle, ...inLyrics].map((e) => e.song);
  }, [index, query, songs]);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonSearchbar
            value={query}
            placeholder="Hľadať názov alebo text piesne"
            debounce={200}
            onIonInput={(e) => setQuery(e.detail.value ?? '')}
          />
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <SongList songs={results} emptyText="Nenašli sa žiadne piesne." />
      </IonContent>
    </IonPage>
  );
}
