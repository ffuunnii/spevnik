import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonItem, IonLabel } from '@ionic/react';
import React, { useEffect, useState } from 'react';
import { RouteComponentProps, withRouter } from 'react-router';
import './Category.css';

interface CategoryProps extends RouteComponentProps {
    categories?: any;
    songs?: any;
}

const Category: React.FC<CategoryProps> = ({match, songs, categories}) => {
    const [category, setCategory] = useState<any>(null);

    useEffect(() => {
        let params : any = match.params;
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
                {category && songs && songs.sort((a: { name: number; },b: { name: number; }) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0)).filter((s: any) => (s.category_id === category.id)).map((song: { id: any; category_id: any; name: boolean | null | undefined; }, i: React.Key) => {
                    return (
                        <IonItem key={i} button={true} href={`/songs/${song.id}`} style={{borderLeft: category && `10px solid ${category.color}`}}>
                            <IonLabel>{song.name}</IonLabel>
                        </IonItem>
                    );
                })}
            </IonContent>
        </IonPage>
    );
};

export default withRouter(Category);
