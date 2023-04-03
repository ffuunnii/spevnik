import { IonContent, IonPage, IonFab, IonFabButton,  IonToast, IonIcon, IonLabel, IonButtons, IonInput, IonButton, IonModal, IonHeader, IonToolbar, IonTitle, IonCardTitle, IonCard, IonCardHeader,IonCardSubtitle, IonProgressBar, InputChangeEventDetail } from '@ionic/react';
import { OverlayEventDetail } from '@ionic/core/components';
import { addOutline, musicalNote } from 'ionicons/icons';
import React, { useEffect, useState, useRef } from 'react';
import { RouteComponentProps, withRouter } from 'react-router';
import './SongDetail.css';
import songs from '../songs.json';
import API from '../api';
import { format, parseISO } from 'date-fns';
import { useLocalStorage } from 'usehooks-ts';
import axios from 'axios';
import { useUploadForm } from '../components/hook';

interface SongDetailProps extends RouteComponentProps {
    categories?: any;
}

interface RecordingData {
    name: string;
    recordingMedia: File | null;
    song_ID?: number;
}

const SongDetail: React.FC<SongDetailProps> = ({match, history, categories}) => {
    const [song, setSong] = useState<any>(null);
    const [recordings, setRecordings] = useState<Array<any>>([]);
    const [action, setAction] = useState<string>("");
    const [toastRecordingMessage, setToastRecordingMessage] = useState<string>("");
    const [chordView, setChordView] = useState('block');
    const [playlists, setPlaylists] = useState<any>(null);
    const [uploading, setUploading] = useState(false);
    const modal = useRef<HTMLIonModalElement>(null);
    const modalRecording = useRef<HTMLIonModalElement>(null);
    const [recordingName, setRecordingName] = useState<string>("");
    const [recordingFile, setRecordingFile] = useState<any>(null);
    const [showToastRecording, setShowToastRecording] = useState(false);
    const [showToastPlaylist, setShowToastPlaylist] = useState(false);
    const [loggedIn, setLoggedIn] = useLocalStorage('loggedIn', false);
    const [focusMode, setFocusMode] = useLocalStorage('focusMode', false);
    const [formValues, setFormValues] = useState<RecordingData>({name: "", recordingMedia: null});

    const { isSuccess, uploadForm, progress } = useUploadForm(process.env.REACT_APP_SONGBOOK_API + "/add/recording");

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
        if (isSuccess) {
            API.get("/recordings")
            .then((res: { status: number; data: Array<any> }) => {
                if (res.status === 200) {
                    setRecordings(res.data.filter(r => r.song_id === song.id));
                    setToastRecordingMessage("Nahrávka bola úspešne pridaná k pesničke");
                    setShowToastRecording(true);
                }
              })
              .catch((error: any)=>{
                
              })
        }
    }, [isSuccess]);

    useEffect(() => {
        API.get("/recordings")
          .then((res: { status: number; data: Array<any> }) => {
              if (res.status === 200) {
                setRecordings(res.data.filter(r => r.song_id === song.id));
              }
            })
            .catch((error: any)=>{
              
            })
    });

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
            .then((res: { status: number; data: Array<any>; }) => {
                if (res.status === 200) {
                    setPlaylists(res.data);
                }
                })
                .catch((error: any)=>{
                
                })
    }

    const addSongToPlaylist = (playlist: { id: number; name: string; date: string; song_ids: Array<any>; user_id: number}) => {
        let song_ids = playlist.song_ids;
        if (song_ids.indexOf(song.id) === -1) {
            song_ids.push(song.id);

            API.post("/update/playlist", {
                id: playlist.id,
                name: playlist.name,
                date: playlist.date,
                user_id: 1, 
                songs_id: song_ids
              })
            .then((res: any) => {
               if (res.status === 200) history.push(`/playlist/${playlist.id}`);
            })
            .catch((error: any)=>{
              
            })
            modal.current?.dismiss('confirm');
            setShowToastPlaylist(true);
        } else {
            console.log("Song is already in playlist");
        }        
    }

    const handleRecordingNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setRecordingName(event.target.value);
        setFormValues((prevFormValues) => ({
          ...prevFormValues,
          name: event.target.value,
        }));
    };

    const handleRecordingFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {

        if (event.target.files && event.target.files[0]) {
            const maxAllowedSize = 4.5 * 1024 * 1024;
            if (event.target.files[0].size > maxAllowedSize) {
                // Here you can ask your users to load correct file
                event.target.value = '';
                setToastRecordingMessage("Vybraný súbor je príliš veľký. Maximálna veľkosť je 4.5MB");
                setShowToastRecording(true);
                return;
            }
        }


        setRecordingFile(event.target.files ? event.target.files[0] : null);
        setFormValues((prevFormValues) => ({
            ...prevFormValues,
            recordingMedia: event.target.files ? event.target.files[0] : null,
        }));
    }

    function onWillDismiss(ev: CustomEvent<OverlayEventDetail>) {
        if (ev.detail.role === 'confirm') {
            return;
        }
    }

    const confirmRecording = async () => {
        if (recordingFile && recordingName) {
            setUploading(true);
            setRecordingFile(null);
            setRecordingName("");
            const formData = new FormData();
            formData.append("name", formValues.name);
            formData.append("song_id", song.id);
            formData.append("user_id", "1");
            formValues.recordingMedia && formData.append("file", formValues.recordingMedia);            
            await uploadForm(formData);
            modalRecording.current?.dismiss('confirm');
            return setUploading(false);;
        } else {
            setToastRecordingMessage("Zadajte názov nahrávky a vyberte súbor");
            setShowToastRecording(true);
        }
    }

    function onWillDismissRecording(ev: CustomEvent<OverlayEventDetail>) {
        if (ev.detail.role === 'confirm') {
            return;
        }
    }

    
    function handleOnClick() {
        if ( isLongPress.current ) {
            return;
        }
        setAction('click')
    }

    function handleOnMouseDown() {
        startPressTimer();
      }
      
      function handleOnTouchStart() {
        startPressTimer();
      }
    
    function handleOnMouseUp() {
      clearTimeout(timerRef.current);
    }
    
    
    function handleOnTouchEnd() {
      clearTimeout(timerRef.current);
    }

    function startPressTimer() {
        isLongPress.current = false;
        timerRef.current = setTimeout(() => {
            isLongPress.current = true;
            setAction('longpress');
            setFocusMode((prevValue: boolean) => !prevValue);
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
                    {recordings.length !== 0 && recordings.map((r: any) => {
                        return (
                            <div key={r.id}>
                                <pre>{r.name}</pre>
                                <audio controls>
                                    <source src={r.pathtofile} type="audio/mpeg"></source>
                                </audio>
                            </div>
                        );
                    })}
                    <IonButton style={{margin: `20px`}} id="open-modal-recording" onClick={() => {}}>Pridať nahrávku</IonButton>
                    <IonToast isOpen={showToastRecording} onDidDismiss={() => setShowToastRecording(false)} message={toastRecordingMessage} duration={1500} />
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
                            <IonInput value={recordingName} placeholder="Názov, napríklad hlas 1" onIonChange={(event: any) => {handleRecordingNameChange(event)}}></IonInput>
                            <div><label>Vybrať súbor:</label></div>
                            <input type="file" onChange={(event: React.ChangeEvent<HTMLInputElement>) => handleRecordingFileChange(event)} accept=".m4a,.mp3" />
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
                    {playlists && playlists.map((playlist: { id: number; name: string; date: string; song_ids: Array<any>; user_id: number}, i: React.Key | null | undefined) => {
                        return (
                            <IonCard key={i} button={true} onClick={() => {addSongToPlaylist(playlist);}}>
                            <IonCardHeader>
                                <IonCardTitle>{playlist.name}</IonCardTitle>
                                <IonCardSubtitle>{format(parseISO(playlist.date), 'd. M. yyyy - HH:mm')}</IonCardSubtitle>
                            </IonCardHeader>
                            </IonCard>
                        );
                    })}
                    <IonCard button={true} href={`/playlistadd?songid=${song?.id}`}>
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
