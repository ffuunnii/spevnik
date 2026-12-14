import { IonCard, IonCardHeader, IonCardTitle } from '@ionic/react';
import { DEFAULT_COLOR } from '../context/DataContext';

interface CategoryCardProps {
  name: string;
  color: string | null;
  routerLink: string;
}

/** Big coloured tile used for categories and subcategories. */
export function CategoryCard({ name, color, routerLink }: CategoryCardProps) {
  return (
    <IonCard button routerLink={routerLink} className="category-card" style={{ backgroundColor: color ?? DEFAULT_COLOR }}>
      <IonCardHeader>
        <IonCardTitle>{name}</IonCardTitle>
      </IonCardHeader>
    </IonCard>
  );
}
