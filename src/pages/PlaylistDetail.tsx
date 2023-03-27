import { IonContent, IonPage, IonItemSliding, IonItem, IonItemOption, IonLabel, IonIcon, IonItemOptions, IonHeader, IonToolbar, IonText } from '@ionic/react';
import { remove  } from 'ionicons/icons';
import React, { useEffect, useState } from 'react';
import { RouteComponentProps, withRouter } from 'react-router';
import './PlaylistDetail.css';
import importedSongs from '../songs.json';
import { format, parseISO } from 'date-fns';
import API from '../api';
import { useLocalStorage } from 'usehooks-ts';

interface PlaylistDetailProps extends RouteComponentProps {
    categories?: any;
}

const PlaylistDetail: React.FC<PlaylistDetailProps> = ({match, categories}) => {
    const [songs, setSongs] = useState<any>(null);
    const [playlist, setPlaylist] = useState<any>(null);
    const [loggedIn, setLoggedIn] = useLocalStorage('loggedIn', false);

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

    const removeSongFromPlaylist = (song: any) => {
        const index = playlist.songs_id.indexOf(song.id);
        if (index > -1) { // only splice array when item is found
            playlist.songs_id.splice(index, 1); // 2nd parameter means remove one item only
        }
        console.log("Updated playlist: ", playlist);

        let filteredSongs = songs.filter((s: any) => s !== song);
        setSongs(filteredSongs);

        
    };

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
                            <IonLabel>{`${song.name}`/*`(${playlist && playlist.songs_id && playlist.songs_id.indexOf(song.id)})`*/}</IonLabel>
                            </IonItem>
                            {loggedIn && <IonItemOptions side="end">
                            <IonItemOption color="danger" onClick={() => {removeSongFromPlaylist(song);}}>
                                <IonIcon slot="start" icon={remove} />
                                Odstrániť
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
