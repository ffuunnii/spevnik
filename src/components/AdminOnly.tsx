import { IonButton, IonContent, IonPage } from '@ionic/react';
import type { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from './PageHeader';

/** Renders children only for signed-in admins. */
export function AdminOnly({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth();
  return isAdmin ? <>{children}</> : null;
}

/** Route guard for admin pages: shows a sign-in prompt instead of the page. */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth();
  if (isAdmin) return <>{children}</>;
  return (
    <IonPage>
      <PageHeader title="Len pre správcov" backHref="/songs" />
      <IonContent className="ion-padding ion-text-center">
        <p>Na túto stránku sa musíte prihlásiť ako správca spevníka.</p>
        <IonButton routerLink="/login">Prihlásiť sa</IonButton>
      </IonContent>
    </IonPage>
  );
}
