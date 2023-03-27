import { IonContent, IonPage, IonFab, IonFabButton,  IonToast, IonIcon, IonLabel, IonButtons, IonInput, IonButton, IonModal, IonHeader, IonToolbar, IonTitle, IonCardTitle, IonCard, IonCardHeader,IonCardSubtitle, IonProgressBar } from '@ionic/react';
import { OverlayEventDetail } from '@ionic/core/components';
import { addOutline, musicalNote } from 'ionicons/icons';
import React, { useEffect, useState, useRef } from 'react';
import { RouteComponentProps, withRouter } from 'react-router';
import './SongDetail.css';
import songs from '../songs.json';
import API from '../api';
import { format, parseISO } from 'date-fns';
import { useLocalStorage } from 'usehooks-ts';

interface SongDetailProps extends RouteComponentProps {
    categories?: any;
}

const SongDetail: React.FC<SongDetailProps> = ({match, categories}) => {
    const [song, setSong] = useState<any>(null);
    const [action, setAction] = useState<string>("");
    const [chordView, setChordView] = useState('block');
    const [playlists, setPlaylists] = useState<any>(null);
    const [progress, setProgress] = useState(0);
    const [uploading, setUploading] = useState(false);
    const modal = useRef<HTMLIonModalElement>(null);
    const modalRecording = useRef<HTMLIonModalElement>(null);
    const [recordingName, setRecordingName] = useState<string>("");
    const [recordingFile, setRecordingFile] = useState<any>(null);
    const [showToastErrorRecording, setShowToastErrorRecording] = useState(false);
    const [showToastPlaylist, setShowToastPlaylist] = useState(false);
    const [loggedIn, setLoggedIn] = useLocalStorage('loggedIn', false);
    const [focusMode, setFocusMode] = useLocalStorage('focusMode', false);
    const maxLineLength = 36;
    const timerRef : any = useRef();
    const isLongPress : any = useRef();

    const mode = (arr: any) => {
        return arr.sort((a: any,b: any) =>
              arr.filter((v: any) => v===a).length
            - arr.filter((v: any) => v===b).length
        ).pop();
    }

    useEffect(() => {
        const interval = setInterval(() => {
          setProgress((prevProgress) => prevProgress + 0.01);
        }, 50);
    
        return () => clearInterval(interval);
      }, [uploading]);

      if (progress > 1) {
        setTimeout(() => {
          setProgress(0);
        }, 1000);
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
                document.title = newSong.name;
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
            setShowToastPlaylist(true);
        } else {
            console.log("Song is already in playlist");
        }        
    }

    function onWillDismiss(ev: CustomEvent<OverlayEventDetail>) {
        if (ev.detail.role === 'confirm') {
            return;
        }
    }

    function confirmRecording() {
        if (recordingFile && recordingName) {
            let recordingObj = {name: recordingName, file: recordingFile, song_ID: song.id /* user ID*/};
            console.log(recordingObj);
            setUploading(true);
            modalRecording.current?.dismiss('confirm');
            setRecordingFile(null);
            setRecordingName("");
        } else {
            setShowToastErrorRecording(true);
        }
    }

    function onWillDismissRecording(ev: CustomEvent<OverlayEventDetail>) {
        if (ev.detail.role === 'confirm') {
            return;
        }
    }

    
    function handleOnClick() {
      console.log('handleOnClick');
        if ( isLongPress.current ) {
            console.log('Is long press - not continuing.');
            return;
        }
        setAction('click')
    }

    function handleOnMouseDown() {
        console.log('handleOnMouseDown');
        startPressTimer();
      }
      
      function handleOnTouchStart() {
        console.log('handleOnTouchStart');
        startPressTimer();
      }
    
    function handleOnMouseUp() {
      console.log('handleOnMouseUp');
      clearTimeout(timerRef.current);
    }
    
    
    function handleOnTouchEnd() {
      console.log('handleOnTouchEnd');
      clearTimeout(timerRef.current);
    }

    function startPressTimer() {
        isLongPress.current = false;
        timerRef.current = setTimeout(() => {
            isLongPress.current = true;
            setAction('longpress');
            setFocusMode((prevValue: boolean) => !prevValue);
            console.log("longpress");
        }, 500)
    }

    return (
        <IonPage>
            <IonContent fullscreen onClick={handleOnClick}
  onMouseDown={handleOnMouseDown}
  onMouseUp={handleOnMouseUp}
  onTouchStart={handleOnTouchStart}
  onTouchEnd={handleOnTouchEnd}>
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
                    <pre>Nahrávka 1</pre>
                    <audio controls>
                        <source src="https://spevnik.sbb.sk/assets/media/1.mp3" type="audio/mpeg"></source>
                    </audio>
                    <IonButton style={{margin: `20px`}} id="open-modal-recording" onClick={() => {}}>Pridať nahrávku</IonButton>
                    <IonToast isOpen={showToastErrorRecording} onDidDismiss={() => setShowToastErrorRecording(false)} message="Zadajte názov a vyberte súbor" duration={1500} />
                    <IonModal ref={modalRecording} trigger="open-modal-recording" onWillDismiss={(ev) => onWillDismissRecording(ev)}>
                        <IonHeader>
                            <IonToolbar>
                                <IonButtons slot="start">
                                    <IonButton onClick={() => modalRecording.current?.dismiss()}>Zrušiť</IonButton>
                                </IonButtons>
                                <IonTitle>Pridať nahrávku</IonTitle>
                                <IonButtons slot="end">
                                    <IonButton strong={true} onClick={() => confirmRecording()}>Hotovo</IonButton>
                                </IonButtons>
                            </IonToolbar>
                        </IonHeader>
                        <IonContent className="ion-padding">
                            <IonLabel position="floating">Názov nahrávky</IonLabel>
                            <IonInput value={recordingName} placeholder="Názov, napríklad hlas 1" onIonChange={e => setRecordingName(e.detail.value!)}></IonInput>
                            <div><label>Vybrať súbor:</label></div>
                            <input type="file" onChange={(event: React.ChangeEvent<HTMLInputElement>) => setRecordingFile(event.target.files ? event.target.files[0] : null)} />
                            {/* https://dev.to/jbrocher/react-tips-tricks-uploading-a-file-with-a-progress-bar-3m5p */}
                            {uploading && <IonProgressBar value={progress}></IonProgressBar>}
                        </IonContent>
                    </IonModal>
                </div>
                
                <IonModal ref={modal} trigger="open-modal" onWillDismiss={(ev) => onWillDismiss(ev)}>
                    <IonHeader>
                        <IonToolbar>
                            <IonTitle>Pridať do playlistu</IonTitle>                            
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
                <IonToast isOpen={showToastPlaylist} onDidDismiss={() => setShowToastPlaylist(false)} message="Pesnička bola pridaná do playlistu" duration={1500} />
                {!focusMode && <IonFab slot="fixed" vertical="bottom" horizontal="end">
                    <IonFabButton onClick={() => {chordView === 'block' ? setChordView('none') : setChordView('block')}}>
                        <IonIcon icon={musicalNote} />
                    </IonFabButton>
                </IonFab>}
                {/*<IonFab slot="fixed" vertical="top" horizontal="start">
                    <IonFabButton id="open-modal-recording">
                        <IonIcon icon={micOutline} />
                    </IonFabButton>
                </IonFab>*/}
                {!focusMode && loggedIn && <IonFab slot="fixed" vertical="top" horizontal="end">
                    <IonFabButton id="open-modal" onClick={openPlaylistModal} color="success">
                        <IonIcon icon={addOutline} />
                    </IonFabButton>
                </IonFab>}
            </IonContent>
        </IonPage>
    );
};

export default withRouter(SongDetail);
