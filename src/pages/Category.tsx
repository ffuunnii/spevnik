import { IonContent, IonHeader, IonIcon, IonPage, IonTitle, IonToolbar, IonItem, IonLabel, IonItemSliding, IonItemOption, IonItemOptions } from '@ionic/react';
import { add  } from 'ionicons/icons';
import React, { useEffect, useState } from 'react';
import { RouteComponentProps, withRouter } from 'react-router';
import './Category.css';
import importedSongs from '../songs.json';
import { useLocalStorage } from 'usehooks-ts';

interface CategoryProps extends RouteComponentProps {
    categories?: any;
}

const Category: React.FC<CategoryProps> = ({match, categories}) => {
    const [songs, setSongs] = useState<any>(null);
    const [category, setCategory] = useState<any>(null);
    const [loggedIn, setLoggedIn] = useLocalStorage('loggedIn', false);

    useEffect(() => {
        let params : any = match.params;
        if (params.id && songs === null) {
            const newSongs = importedSongs.filter((s: { category_id: number; }) => s.category_id === Number(params.id));
            console.log(newSongs);
            setSongs(newSongs);
        }
        if (params.id && category === null && categories) {
            setCategory(categories.find((c: { id: number; }) => c.id === Number(params.id)));
        }
    }, [songs, category, categories, match]);

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    {category && <IonTitle>{category.name}</IonTitle>}
                </IonToolbar>
            </IonHeader>
            <IonContent fullscreen>
                {songs && songs.map((song: { id: any; category_id: any; name: boolean | null | undefined; }, i: React.Key) => {
                    return (
                        <IonItemSliding key={i}>
                            <IonItem button={true} href={`/songs/${song.id}`} style={{borderLeft: category && `10px solid ${category.color}`}}>
                            <IonLabel>{song.name}</IonLabel>
                            </IonItem>
                            {loggedIn && <IonItemOptions side="end">
                            <IonItemOption color="primary" onClick={() => {}}>
                                <IonIcon slot="start" icon={add} />
                                Pridať do playlistu
                            </IonItemOption>
                            </IonItemOptions>}
                        </IonItemSliding>
                    );
                })}
            </IonContent>
        </IonPage>
    );
};

export default withRouter(Category);
