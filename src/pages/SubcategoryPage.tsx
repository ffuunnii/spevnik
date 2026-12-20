import { IonContent, IonPage } from '@ionic/react';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { LoadingOrNotFound } from '../components/NotFound';
import { PageHeader } from '../components/PageHeader';
import { SongList } from '../components/SongList';
import { useData } from '../context/DataContext';
import { usePageTitle } from '../hooks/usePageTitle';

export default function SubcategoryPage() {
  const id = Number(useParams().id);
  const { subcategories, songs } = useData();
  const subcategory = subcategories.find((s) => s.id === id);
  usePageTitle(subcategory?.name);
  const subcategorySongs = useMemo(() => songs.filter((s) => s.subcategory_id === id), [songs, id]);

  if (!subcategory) return <LoadingOrNotFound notFoundText="Podkategória sa nenašla." backHref="/songs" />;

  return (
    <IonPage>
      <PageHeader title={subcategory.name} backHref={`/categories/${subcategory.category_id}`} />
      <IonContent>
        <SongList showAttachments songs={subcategorySongs} emptyText="V tejto podkategórii zatiaľ nie sú žiadne piesne." />
      </IonContent>
    </IonPage>
  );
}
