import React, { useState } from 'react';
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonItem, IonList, IonSelect, IonSelectOption, IonButton } from '@ionic/react';
import { RouteComponentProps, withRouter } from 'react-router';

const chordMapping: { [key: string]: string; } = {
    "Bm": "Hm",
    "B": "H",
    "B♭": "B ",
    "B♭m": "Bm "
}

interface SongaddProps extends RouteComponentProps {
    categories?: any;
}

const Songadd: React.FC<SongaddProps> = ({match, categories}) => {

    const [category, setCategory] = useState<any>(null);
    const [jsonSong, setJsonSong] = useState<string>("");
    

    const showFile = async (e: any) => {
        e.preventDefault();
        const reader = new FileReader();
        reader.readAsText(e.target.files[0]);
        reader.onload = async (e: any) => { 
            const text = (e.target.result);
            const lines = text.split('\n');
            const songTitle = getElemValue(lines.find((l: string | string[]) => l.includes(`<span class='title_Chordastic'>`))).replace(/(\r\n|\n|\r)/gm, "");
            let jsonString = `{ "name": "${songTitle}", "content": [`;
            const firstLineIndex = lines.indexOf(lines.find((l: string | string[]) => l.includes(`<span class='note_chordastic'>`)));
            const lastLineIndex = lines.indexOf(lines.find((l: string | string[]) => l.includes(`Created by Chordastic Software`)));
            let chordLine = false;
            for (const i in lines) {
                if (i >= firstLineIndex && i < lastLineIndex) {
                    let line = lines[i].replace(/(\r\n|\n|\r)/gm, "");

                    let newPart = '';
                    if (line.includes(`<span class='note_chordastic'>`)) {
                        newPart = `{ "chords": ${parseChords(line)}, `;
                        chordLine = true;
                    } else {
                        if (chordLine) {
                            newPart = ` "text": "${escapeText(line)}"},`;
                        } else {
                            newPart = `{ "chords": [], "text": "${escapeText(line)}"},`;
                        }
                        chordLine = false;
                    }
                    jsonString += newPart;
                }
            }
            jsonString = jsonString.replace(/,\s*$/, "");
            jsonString += `]}`;
            setJsonSong(jsonString);
        };
    }

    const getElemValue = (elStr: string) => {
        let startIdx = elStr.indexOf('<');
        let endIdx = elStr.indexOf('>');
        let parsedStr = elStr;
        let htmlToReplace = elStr.substring(startIdx, endIdx + 1);
        do {
            parsedStr = parsedStr.replace(htmlToReplace, '');
            startIdx = parsedStr.indexOf('<');
            endIdx = parsedStr.indexOf('>');
            htmlToReplace = parsedStr.substring(startIdx, endIdx + 1);
        } while (startIdx !== -1 && endIdx !== -1 && htmlToReplace);
        return `${parsedStr.trim()}`;
    }

    const replaceChords = (chord: string) : any  => {
        if (!chord) return ``;
        const isComposedChord = chord.indexOf('/') !== -1;
        if (isComposedChord) { // composed chord includes slash eg. Bm/A and two chords - root and bass
            let composedChordStr : string = `${replaceChords(chord.split('/')[0])}/${replaceChords(chord.split('/')[1])}`;
            const spaceCount = (composedChordStr.match(/ /g) || []).length;
            if (spaceCount > 0) { // move the space to the end of the composed chord
                composedChordStr = composedChordStr.replace(/ /g, '');
                composedChordStr = composedChordStr + new Array(spaceCount).fill(' ').join('');
                return composedChordStr;
            } else return `${replaceChords(chord.split('/')[0])}/${replaceChords(chord.split('/')[1])}`;
        }
        if (Object.keys(chordMapping).indexOf(chord) !== -1) {
            return `${chordMapping[chord]}`;
        }
        return `${chord}`;
    }

    const parseChords = (chordStr: string) => {
        let parsedStr = chordStr;
        let indexOfChordStart = parsedStr.indexOf(`<span class='note_chordastic'>`);
        let indexOfChordEnd = parsedStr.indexOf(`</span>`);
        let htmlToReplace = parsedStr.substring(indexOfChordStart, indexOfChordEnd + 7);

        do {
            parsedStr = parsedStr.replace(htmlToReplace, getElemValue(htmlToReplace));
            indexOfChordStart = parsedStr.indexOf(`<span class='note_chordastic'>`);
            indexOfChordEnd = parsedStr.indexOf(`</span>`);
            htmlToReplace = parsedStr.substring(indexOfChordStart, indexOfChordEnd + 7);
        } while (indexOfChordStart !== -1 && indexOfChordEnd !== -1 && htmlToReplace);

        const chords = parsedStr.split(/(\s+)/).filter( e => e.trim().length > 0);
        let jsonChords = `[`;
        chords.forEach((ch, i) => {
            let prevP = parsedStr.indexOf(chords[i - 1]);
            let p = parsedStr.indexOf(ch, prevP);
            jsonChords += `{"chord": "${replaceChords(ch)}", "pos": ${p}},`;
        });
        jsonChords = jsonChords.replace(/,\s*$/, "");
        return `${jsonChords}]`;
    }

    const escapeText = (text: string) => {
        if (!text.trim()) return ``;
        else return `${text.replace(/\"/g, '\\"')}`;
    }
/*        
    let jsonString = `[`;
    let id = 1;
    for (const d of dirs) {
        if (fs.lstatSync(d).isDirectory()) {
            const files = fs.readdirSync(d);
            for (const f of files) {
                const filenameReading = `${d}/${f}`;
                const extension = path.extname(filenameReading);
                if (extension === '.html') {
                    console.log(`${id}:${filenameReading}`);
                    const data = fs.readFileSync(filenameReading, 'utf8');
                    const lines = data.split('\n');
                    const songTitle = getElemValue(lines.find(l => l.includes(`<span class='title_Chordastic'>`))).replace(/(\r\n|\n|\r)/gm, "");
                    const songCategory = d.replace(/(\r\n|\n|\r)/gm, "");
                    jsonString += `{ "id": ${id}, "category_id": ${getCategoryIdFromName(songCategory)}, "name": "${songTitle}", "content": [`;
                    const firstLineIndex = lines.indexOf(lines.find(l => l.includes(`<span class='note_chordastic'>`)));
                    const lastLineIndex = lines.indexOf(lines.find(l => l.includes(`Created by Chordastic Software`)));
                    let chordLine = false;
                    for (const i in lines) {
                        if (i >= firstLineIndex && i < lastLineIndex) {
                            let line = lines[i].replace(/(\r\n|\n|\r)/gm, "");

                            let newPart = '';
                            if (line.includes(`<span class='note_chordastic'>`)) {
                                newPart = `{ "chords": ${parseChords(line)}, `;
                                chordLine = true;
                            } else {
                                if (chordLine) {
                                    newPart = ` "text": "${escapeText(line)}"},`;
                                } else {
                                    newPart = `{ "chords": [], "text": "${escapeText(line)}"},`;
                                }
                                chordLine = false;
                            }
                            jsonString += newPart;
                        }
                    }
                    jsonString = jsonString.replace(/,\s*$/, "");
                    jsonString += `]}, `;
                    id++;
                }
            }
        }
    }
    jsonString = jsonString.replace(/,\s*$/, "");
    jsonString += `]`;
*/
    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonTitle>Pridať pieseň</IonTitle>
                </IonToolbar>
            </IonHeader>
            <IonContent fullscreen>
                <IonList>
                    <IonItem>
                        <IonSelect placeholder="Vyberte kategóriu"
                            onIonChange={(e) => setCategory(e.detail.value)} 
                            onIonCancel={() => console.log('ionCancel fired')}>
                        {categories && categories.map((category: { color: any; id: any; name: any; }, i: React.Key | null | undefined) => {
                            return (
                                <IonSelectOption value={category.id} key={category.id}>{category.name}</IonSelectOption>
                            );
                        })}
                        </IonSelect>
                    </IonItem>
                </IonList>
                <input type="file" onChange={(e) => showFile(e)} />
                <IonButton onClick={() => { let objSong = JSON.parse(jsonSong); objSong.category_id = category; console.log(objSong); }}>Pridať pieseň</IonButton>
            </IonContent>
            
        </IonPage>
    );
};

export default withRouter(Songadd);