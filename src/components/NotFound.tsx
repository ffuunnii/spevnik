import { IonButton, IonContent, IonPage, IonSpinner } from '@ionic/react';
import { useData } from '../context/DataContext';
import { PageHeader } from './PageHeader';

/** "Try again" after a failed load; spins while the reload runs. */
export function RetryButton() {
  const { refreshing, refresh } = useData();
  return (
    <IonButton onClick={() => void refresh()} disabled={refreshing}>
      {refreshing ? <IonSpinner name="crescent" /> : 'Skúsiť znova'}
    </IonButton>
  );
}

/** Shown while data loads, or when an id from the URL does not exist (anymore). */
export function LoadingOrNotFound({ notFoundText, backHref }: { notFoundText: string; backHref: string }) {
  const { loaded, error } = useData();
  return (
    <IonPage>
      <PageHeader backHref={backHref} />
      <IonContent className="ion-padding ion-text-center">
        {error ? (
          <>
            <p>{error}</p>
            <RetryButton />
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
