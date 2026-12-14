import { IonBackButton, IonButtons, IonHeader, IonTitle, IonToolbar } from '@ionic/react';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  title?: ReactNode;
  /** Where the back button goes when there is no history (e.g. a shared link). Omit for no back button. */
  backHref?: string;
  /** Buttons on the right side of the toolbar. */
  end?: ReactNode;
}

export function PageHeader({ title, backHref, end }: PageHeaderProps) {
  return (
    <IonHeader>
      <IonToolbar>
        {backHref && (
          <IonButtons slot="start">
            <IonBackButton defaultHref={backHref} text="" />
          </IonButtons>
        )}
        <IonTitle>{title}</IonTitle>
        {end && <IonButtons slot="end">{end}</IonButtons>}
      </IonToolbar>
    </IonHeader>
  );
}
