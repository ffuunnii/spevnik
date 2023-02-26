import { IonContent, IonPage, IonItemSliding, IonItem, IonItemOption, IonLabel, IonIcon, IonItemOptions, IonHeader, IonToolbar, IonText } from '@ionic/react';
import { add  } from 'ionicons/icons';
import React, { useEffect, useState } from 'react';
import { RouteComponentProps, withRouter } from 'react-router';
import './PlaylistDetail.css';
import importedSongs from '../songs.json';
import { format, parseISO } from 'date-fns';
import API from '../api';

interface PlaylistDetailProps extends RouteComponentProps {
    categories?: any;
}

const PlaylistDetail: React.FC<PlaylistDetailProps> = ({match, categories}) => {
    const [songs, setSongs] = useState<any>(null);
    const [playlist, setPlaylist] = useState<any>(null);

    const getCategoryColor = (categoryId: any) => {
        return categories && categories.find((c: { id: any; }) => c.id === categoryId).color;
    }

    useEffect(() => {
        let params : any = match.params;
        if (params.id && playlist === null) {
            API.get("/playlists")
            .then((res: { status: number; data: { playlists: any }; }) => {
                if (res.status === 200) {
                    if (res.data.playlists.length !== 0) {
                        const newPlaylist = res.data.playlists.find((p: { id: number; }) => p.id === Number(params.id));
                        setSongs(importedSongs.filter((s: { id: number; }) => newPlaylist.songs_id.indexOf(s.id) !== -1));
                        console.log(newPlaylist);
                        setPlaylist(newPlaylist);
                    }
                }
            })
            .catch((error: any)=>{
              
            })
        }
    }, [match.params, playlist]);

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    {playlist && <IonText style={{paddingLeft: '25px'}}>{playlist.name} - {format(parseISO(playlist.date), 'd. M. yyyy - HH:mm')}</IonText>}
                </IonToolbar>
            </IonHeader>
            <IonContent fullscreen>
                {songs && songs.map((song: { id: any; category_id: any; name: boolean | null | undefined; }, i: React.Key) => {
                    return (
                        <IonItemSliding key={i}>
                            <IonItem button={true} href={`/songs/${song.id}`} style={{borderLeft: `10px solid ${getCategoryColor(song.category_id)}`}}>
                            <IonLabel>{song.name}</IonLabel>
                            </IonItem>
                            {localStorage.loggedIn && <IonItemOptions side="end">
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

export default withRouter(PlaylistDetail);
