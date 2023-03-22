import { IonContent, IonPage, IonFab, IonFabButton, IonIcon,  IonButtons,
    IonButton,
    IonModal,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonCardTitle, IonCard, IonCardHeader,IonCardSubtitle
} from '@ionic/react';
import { OverlayEventDetail } from '@ionic/core/components';
import { addOutline, musicalNote } from 'ionicons/icons';
import React, { useEffect, useState, useRef } from 'react';
import { RouteComponentProps, withRouter } from 'react-router';
import './SongDetail.css';
import songs from '../songs.json';
import API from '../api';
import { format, parseISO } from 'date-fns';

interface SongDetailProps extends RouteComponentProps {
    categories?: any;
}

const SongDetail: React.FC<SongDetailProps> = ({match, categories}) => {
    const [song, setSong] = useState<any>(null);
    const [chordView, setChordView] = useState('block');
    const [playlists, setPlaylists] = useState<any>(null);
    const modal = useRef<HTMLIonModalElement>(null);
    const maxLineLength = 36;

    const mode = (arr: any) => {
        return arr.sort((a: any,b: any) =>
              arr.filter((v: any) => v===a).length
            - arr.filter((v: any) => v===b).length
        ).pop();
    }

    useEffect(() => {
        let params : any = match.params;
        if (params.id && song === null) {
            let newSong = songs.find(s => s.id === Number(params.id));
            let newTruncatedContent : any[] = [];
            if (newSong) {
                let finalIndent : number = 0;
                let indents : number[] = [];
                let indentStr : string = ``;
                for (let line of newSong.content) {
                    let indent = line.text.search(/\S/);
                    if (indent >= 0) indents.push(indent);
                }
                finalIndent = mode(indents);
                indentStr = new Array(finalIndent).fill(' ').join('');

                for (let line of newSong.content) {
                    if (line.text.length > maxLineLength) {
                        const splitPoint = line.text.substring(0, maxLineLength).lastIndexOf(" ");
                        const splitPointEnd = line.text.substring(splitPoint).search(/\S/);
                        const firstHalfText = line.text.substring(0, splitPoint);
                        const secondHalfText = line.text.substring(splitPoint + splitPointEnd);
                        let firstHalfChords: { chord: string, pos: number }[] = [];
                        let secondHalfChords: { chord: string, pos: number }[] = [];
                        if (line.chords.length) {
                            for (let chord of line.chords) {
                                if (chord.pos < splitPoint) firstHalfChords.push(chord);
                                else {
                                    let newChord = {chord: chord.chord, pos: Math.max(chord.pos - splitPoint - splitPointEnd + indentStr.length, 0)};
                                    secondHalfChords.push(newChord);
                                }
                            }
                        }
                        newTruncatedContent.push({text: firstHalfText, chords: firstHalfChords});
                        newTruncatedContent.push({text: indentStr + secondHalfText, chords: secondHalfChords});
                    } else {
                        newTruncatedContent.push(line);
                    }
                }
                newSong.content = newTruncatedContent;
                console.log(newSong);
                setSong(newSong);
            }
        }
    }, [song, match]);

    const displayChords = (chords: { chord: string, pos: number }[]) : string => {
        if (chords.length === 0) return ` `;
        let chordStr : string = ``;
        for (let chord of chords) {
            let numSpaces = Math.max(chord.pos - chordStr.length, 0);
            chordStr += new Array(numSpaces).fill(' ').join('');
            chordStr += chord.chord;
        }
        return chordStr;
    }

    const getCategoryColor = (categoryId: any) => {
        return categories && categories.find((c: { id: any; }) => c.id === categoryId).color;
    }

    const openPlaylistModal = () => {
        API.get("/playlists")
            .then((res: { status: number; data: { playlists: React.SetStateAction<any[] | undefined>; }; }) => {
                if (res.status === 200) {
                    setPlaylists(res.data.playlists);
                }
                })
                .catch((error: any)=>{
                
                })
    }

    const addSongToPlaylist = (playlistID: number) => {
        let songs_id = playlists.find((p: { id: number; }) => p.id === playlistID).songs_id;
        if (songs_id.indexOf(song.id) === -1) {
            songs_id.push(song.id);
            console.log("Added song ID: " + song.id + " to array: " + JSON.stringify(songs_id));
            modal.current?.dismiss('confirm');
        } else {
            console.log("Song is already in playlist");
        }        
    }

    function confirm() {
        modal.current?.dismiss('confirm');
    }

    function onWillDismiss(ev: CustomEvent<OverlayEventDetail>) {
        if (ev.detail.role === 'confirm') {
            return;
        }
    }

    return (
        <IonPage>
            <IonContent fullscreen>
                <div className="xc" style={{borderLeft: song && `5px solid ${getCategoryColor(song.category_id)}`}}>
                    <div className="sb-song">
                        {song && song.content.map((line: { chords: { chord: string, pos: number }[]; text: string }, i: React.Key) => {
                            return (
                                <div key={i} className="line">
                                    {line.chords.length !== 0 && <div>{` `}</div>}
                                    {(line.chords.length !== 0 || line.text.length === 0) && <div className="chords" style={{display: chordView}}>{displayChords(line.chords)}</div>}
                                    <div className="text">{line.text || ` `}</div>
                                </div>
                            );
                        })}
                    </div>
                </div>
                <IonModal ref={modal} trigger="open-modal" onWillDismiss={(ev) => onWillDismiss(ev)}>
                    <IonHeader>
                        <IonToolbar>
                        <IonButtons slot="start">
                            <IonButton onClick={() => modal.current?.dismiss()}>Zrušiť</IonButton>
                        </IonButtons>
                        <IonTitle>Pridať do playlistu</IonTitle>
                        <IonButtons slot="end">
                            <IonButton strong={true} onClick={() => confirm()}>
                            Hotovo
                            </IonButton>
                        </IonButtons>
                        </IonToolbar>
                    </IonHeader>
                    <IonContent className="ion-padding">
                    {playlists && playlists.map((playlist: { id: any; name: boolean | React.ReactChild | React.ReactFragment | React.ReactPortal | null | undefined; date: any; }, i: React.Key | null | undefined) => {
                        return (
                            <IonCard key={i} button={true} onClick={() => {addSongToPlaylist(playlist.id);}}>
                            <IonCardHeader>
                                <IonCardTitle>{playlist.name}</IonCardTitle>
                                <IonCardSubtitle>{format(parseISO(playlist.date), 'd. M. yyyy - HH:mm')}</IonCardSubtitle>
                            </IonCardHeader>
                            </IonCard>
                        );
                    })}
                    <IonCard button={true} href="/playlistadd" onClick={() => {}}>
                        <IonCardHeader>
                            <IonCardTitle>Nový playlist</IonCardTitle>
                        </IonCardHeader>
                        </IonCard>
                    </IonContent>
                </IonModal>
                <IonFab slot="fixed" vertical="bottom" horizontal="end">
                    <IonFabButton onClick={() => {chordView === 'block' ? setChordView('none') : setChordView('block')}}>
                        <IonIcon icon={musicalNote} />
                    </IonFabButton>
                </IonFab>
                {localStorage.loggedIn && <IonFab slot="fixed" vertical="top" horizontal="end">
                    <IonFabButton id="open-modal" onClick={openPlaylistModal} color="success">
                        <IonIcon icon={addOutline} />
                    </IonFabButton>
                </IonFab>}
            </IonContent>
        </IonPage>
    );
};

export default withRouter(SongDetail);
