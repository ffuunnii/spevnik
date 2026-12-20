import { IonContent, IonPage } from '@ionic/react';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { CategoryCard } from '../components/CategoryCard';
import { LoadingOrNotFound } from '../components/NotFound';
import { PageHeader } from '../components/PageHeader';
import { SongList } from '../components/SongList';
import { useData } from '../context/DataContext';
import { usePageTitle } from '../hooks/usePageTitle';

export default function CategoryPage() {
  const id = Number(useParams().id);
  const { categoryById, songs, subcategories } = useData();
  const category = categoryById.get(id);
  usePageTitle(category?.name);

  const categorySongs = useMemo(() => songs.filter((s) => s.category_id === id), [songs, id]);
  const categorySubcategories = useMemo(() => subcategories.filter((s) => s.category_id === id), [subcategories, id]);
  // Show subcategory tiles only when every song of the category belongs to one.
  const useSubcategories =
    categorySubcategories.length > 0 && categorySongs.every((s) => s.subcategory_id !== null);

  if (!category) return <LoadingOrNotFound notFoundText="Kategória sa nenašla." backHref="/songs" />;

  return (
    <IonPage>
      <PageHeader title={category.name} backHref="/songs" />
      <IonContent>
        {useSubcategories ? (
          categorySubcategories.map((sub) => (
            <CategoryCard key={sub.id} name={sub.name} color={sub.color} routerLink={`/subcategories/${sub.id}`} />
          ))
        ) : (
          <SongList showAttachments songs={categorySongs} emptyText="V tejto kategórii zatiaľ nie sú žiadne piesne." />
        )}
      </IonContent>
    </IonPage>
  );
}
