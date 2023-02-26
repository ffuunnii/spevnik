import React, { } from 'react';
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';
/*
const chordMapping = {
    "Bm": "Hm",
    "B": "H",
    "B♭": "B ",
    "B♭m": "Bm "
}

const categories = [
    {
        "id": 1,
        "name": "Adoračné",
        "color": "#F1AB86"
    },
    {
        "id": 2,
        "name": "Adventné",
        "color": "#F7DBA7"
    },
    {
        "id": 3,
        "name": "Cez rok - obetovanie",
        "color": "#78290F"
    },
    {
        "id": 4,
        "name": "Cez rok - úvod",
        "color": "#485696"
    },
    {
        "id": 5,
        "name": "Cez rok - zvyšok",
        "color": "#9CAFB7"
    },
    {
        "id": 6,
        "name": "Ku svätým a príležitostné",
        "color": "#81E4DA"
    },
    {
        "id": 7,
        "name": "Liturgické",
        "color": "#F3E9DC"
    },
    {
        "id": 8,
        "name": "Mariánske",
        "color": "#758BFD"
    },
    {
        "id": 9,
        "name": "Pôstne",
        "color": "#54428E"
    },
    {
        "id": 10,
        "name": "Svadobné",
        "color": "#CDC392"
    },
    {
        "id": 11,
        "name": "Veľkonočné",
        "color": "#BCE784"
    },
    {
        "id": 12,
        "name": "Vianočné",
        "color": "#EEE5E9"
    },
    {
        "id": 13,
        "name": "Žalmy",
        "color": "#297373"
    }
];*/

const Songadd: React.FC = () => {

    const showFile = async (e: any) => {
        e.preventDefault()
        const reader = new FileReader()
        reader.onload = async (e: any) => { 
          const text = (e.target.result)
          console.log(text)
        };
        reader.readAsText(e.target.files[0])
    }
/*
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
        for (let i in chords) {
            let ch = chords[i];
            let prevP = parsedStr.indexOf(chords[i - 1]);
            let p = parsedStr.indexOf(ch, prevP);
            jsonChords += `{"chord": "${replaceChords(ch)}", "pos": ${p}},`;
        }
        jsonChords = jsonChords.replace(/,\s*$/, "");
        return `${jsonChords}]`;
    }

    const getCategoryIdFromName = (name: string) => {
        let categoryName = `${name[0].toUpperCase()}${name.substring(1)}`;
        return categories.find(c => c.name === categoryName).id;
    }

    const escapeText = (text: string) => {
        if (!text.trim()) return ``;
        else return `${text.replace(/\"/g, '\\"')}`;
    }
        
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
                <input type="file" onChange={(e) => showFile(e)} />
            </IonContent>
        </IonPage>
    );
};

export default Songadd;
