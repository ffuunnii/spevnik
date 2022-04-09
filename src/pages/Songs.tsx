import { IonContent, IonHeader, IonIcon, IonPage, IonTitle, IonToolbar } from '@ionic/react';
import { IonList, IonItem, IonLabel, IonItemSliding, IonItemOption, IonItemOptions } from '@ionic/react';
import { add, heart } from 'ionicons/icons';

import './Songs.css';
import songs from '../songs.json';

interface SongsProps {
  categories?: Array<any>;
}

const Songs: React.FC<SongsProps> = ({categories}) => {

  const getCategoryColor = (categoryId: any) => {
    return categories && categories.find(c => c.id === categoryId).color;
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Piesne</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Piesne</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonList>
          {songs.map((song, i) => {
                return (
                  <IonItemSliding key={i}>
                    <IonItem style={{borderLeft: `10px solid ${getCategoryColor(song.category_id)}`}}>
                      <IonLabel>{song.name}</IonLabel>
                    </IonItem>
                    <IonItemOptions side="end">
                      <IonItemOption color="primary" onClick={() => {}}>
                        <IonIcon slot="start" icon={add} />
                        Pridať do playlistu
                      </IonItemOption>
                      <IonItemOption color="danger">
                        <IonIcon slot="icon-only" icon={heart} />
                      </IonItemOption>
                    </IonItemOptions>
                  
                  </IonItemSliding>
                );
          })}
        </IonList>
      </IonContent>
    </IonPage>
  );
};

export default Songs;
