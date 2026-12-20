import { IonContent, IonHeader, IonPage, IonSearchbar, IonToolbar } from '@ionic/react';
import { useState } from 'react';
import { SongList } from '../components/SongList';
import { useData } from '../context/DataContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { useSongSearch } from '../hooks/useSongSearch';

export default function SearchPage() {
  const { songs } = useData();
  const [query, setQuery] = useState('');
  const results = useSongSearch(songs, query);
  usePageTitle('Hľadať');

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
