import React, {useState} from 'react';
import { IonContent, IonPage, IonDatetime, IonInput, IonList, IonItemDivider, IonItem, IonButton, IonLabel } from '@ionic/react';

interface PlaylistaddPropsProps {
    
  }

const Playlistadd: React.FC<PlaylistaddPropsProps> = () => {
    const [name, setName] = useState<string>("");
    const [date, setDate] = useState<any>();

    return (
        <IonPage>
            <IonContent fullscreen>
                <IonList>
                    <IonItemDivider>Názov</IonItemDivider>
                    <IonItem>
                        <IonInput value={name} onIonChange={e => setName(e.detail.value!)}></IonInput>
                    </IonItem>
                    <IonItemDivider>Dátum</IonItemDivider>
                    <IonItem>
                        <IonDatetime locale="sk-SK" value={date} onIonChange={e => setDate(e.detail.value!)}></IonDatetime>
                    </IonItem>
                    <IonButton expand="full" onClick={() => {console.log({name, date})}}>Vytvoriť</IonButton>
                </IonList>
            </IonContent>
        </IonPage>
    );
};

export default Playlistadd;
