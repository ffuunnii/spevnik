import { IonButton, IonContent, IonPage, IonSpinner } from '@ionic/react';
import { useData } from '../context/DataContext';
import { PageHeader } from './PageHeader';

/** Shown while data loads, or when an id from the URL does not exist (anymore). */
export function LoadingOrNotFound({ notFoundText, backHref }: { notFoundText: string; backHref: string }) {
  const { loaded, error, refresh } = useData();
  return (
    <IonPage>
      <PageHeader backHref={backHref} />
      <IonContent className="ion-padding ion-text-center">
        {error ? (
          <>
            <p>{error}</p>
            <IonButton onClick={() => void refresh()}>Skúsiť znova</IonButton>
          </>
        ) : loaded ? (
          <>
            <p>{notFoundText}</p>
            <IonButton routerLink={backHref} routerDirection="back">
              Späť
            </IonButton>
          </>
        ) : (
          <div className="page-spinner">
            <IonSpinner name="dots" />
          </div>
        )}
      </IonContent>
    </IonPage>
  );
}
