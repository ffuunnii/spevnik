import { IonButton, IonContent, IonFab, IonFabButton, IonIcon, IonPage, IonSpinner } from '@ionic/react';
import { add, helpCircleOutline } from 'ionicons/icons';
import { AdminOnly } from '../components/AdminOnly';
import { CategoryCard } from '../components/CategoryCard';
import { RetryButton } from '../components/NotFound';
import { PageHeader } from '../components/PageHeader';
import { useData } from '../context/DataContext';
import { usePageTitle } from '../hooks/usePageTitle';

export default function SongsPage() {
  const { categories, loaded, error } = useData();
  usePageTitle(undefined);

  return (
    <IonPage>
      <PageHeader
        title="Spevník"
        end={
          <IonButton routerLink="/pomoc" aria-label="Pomocník">
            <IonIcon slot="icon-only" icon={helpCircleOutline} />
          </IonButton>
        }
      />
      <IonContent>
        {error && (
          <div className="ion-padding ion-text-center">
            <p>{error}</p>
            <RetryButton />
          </div>
        )}
        {!loaded && !error && (
          <div className="page-spinner">
            <IonSpinner name="dots" />
          </div>
        )}
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            name={category.name}
            color={category.color}
            routerLink={`/categories/${category.id}`}
          />
        ))}
        <AdminOnly>
          <IonFab slot="fixed" vertical="bottom" horizontal="end">
            <IonFabButton routerLink="/songadd" aria-label="Pridať pieseň">
              <IonIcon icon={add} />
            </IonFabButton>
          </IonFab>
        </AdminOnly>
      </IonContent>
    </IonPage>
  );
}
