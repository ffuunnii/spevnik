import {
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonInput,
  IonLabel,
  IonPage,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
  useIonRouter,
  useIonViewWillEnter,
} from '@ionic/react';
import { arrowUndoOutline, backspaceOutline, checkmarkOutline, chevronBack, chevronForward, closeOutline, trashOutline } from 'ionicons/icons';
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { useParams } from 'react-router-dom';
import { updateSong } from '../api';
import { LoadingOrNotFound } from '../components/NotFound';
import { useData } from '../context/DataContext';
import { useApiAction, useConfirm } from '../hooks/useNotify';
import { layoutChords, moveChord, pressAccidental, pressRoot, pressSuffix, setChordAt, songChords } from '../lib/chordEdit';
import { contentToText, textToContent } from '../lib/chordText';
import type { Line } from '../types';
import './SongChordsEdit.css';
import { usePageTitle } from '../hooks/usePageTitle';

type Mode = 'chords' | 'text';

interface Selection {
  line: number;
  /** Stored column of the chord being edited (or where a new one will go). */
  pos: number;
}

const ROOTS = ['C', 'D', 'E', 'F', 'G', 'A', 'H', 'B'];
/** Minor and the lowering sign next to the accidentals (Dm, A4-3, C7-5). */
const MARKS = ['m', '-'];
/** Every digit, so chords like C5, D11 or A4-3 can be built. */
const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const SUFFIXES = ['maj7', 'sus2', 'sus4', 'add9', 'dim', '/'];
/** Free cells after the end of a line, so a chord can go after the last syllable. */
const LINE_PADDING = 4;

const same = (a: Line[], b: Line[]) => JSON.stringify(a) === JSON.stringify(b);

/** Editing chords (tap on a syllable) and lyrics (plain text) of one song: `/songchords/:id`. */
export default function SongChordsEdit() {
  const id = Number(useParams().id);
  const { songById, refresh } = useData();
  const router = useIonRouter();
  const run = useApiAction();
  const confirm = useConfirm();
  const song = songById.get(id);
  usePageTitle(song ? `Akordy – ${song.name}` : undefined);

  const [initFor, setInitFor] = useState<number | null>(null);
  const [original, setOriginal] = useState<Line[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [history, setHistory] = useState<Line[][]>([]);
  const [mode, setMode] = useState<Mode>('chords');
  const [text, setText] = useState('');
  const [selection, setSelection] = useState<Selection | null>(null);
  const [typing, setTyping] = useState(false);
  /** Edits within one selection make a single undo step. */
  const session = useRef(0);
  const lastSession = useRef<number | null>(null);
  const inputRef = useRef<HTMLIonInputElement>(null);

  useEffect(() => {
    if (typing) setTimeout(() => void inputRef.current?.setFocus(), 50);
  }, [typing]);

  // Ionic keeps pages alive: start fresh on every visit and once the song has loaded.
  useIonViewWillEnter(() => setInitFor(null));
  if (song && initFor !== id) {
    setInitFor(id);
    setOriginal(song.content);
    setLines(song.content);
    setHistory([]);
    setMode('chords');
    setSelection(null);
    setTyping(false);
  }

  const current = mode === 'text' ? textToContent(text, lines) : lines;
  const dirty = !same(current, original);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const frequentChords = useMemo(() => songChords(lines).slice(0, 16), [lines]);

  if (!song) return <LoadingOrNotFound notFoundText="Pieseň sa nenašla." backHref="/songs" />;

  const apply = (next: Line[] | null, mergeWithSelection = false) => {
    if (!next || next === lines) return;
    if (!mergeWithSelection || lastSession.current !== session.current) setHistory((h) => [...h, lines]);
    lastSession.current = mergeWithSelection ? session.current : null;
    setLines(next);
  };

  const undo = () => {
    if (mode === 'text') {
      setText(contentToText(lines));
      return;
    }
    const previous = history.at(-1);
    if (!previous) return;
    setHistory((h) => h.slice(0, -1));
    lastSession.current = null;
    setLines(previous);
  };

  const select = (next: Selection | null) => {
    // Typed chords may end with a space while typing ("C (Am)"); drop it when done.
    if (typing && selection) {
      const chord = lines[selection.line]?.chords.find((c) => c.pos === selection.pos)?.chord;
      if (chord && chord !== chord.trimEnd()) apply(setChordAt(lines, selection.line, selection.pos, chord.trimEnd()), true);
    }
    session.current += 1;
    setTyping(false);
    setSelection(next);
  };

  const switchMode = (next: Mode) => {
    if (next === mode) return;
    if (next === 'text') {
      select(null);
      setText(contentToText(lines));
    } else {
      apply(textToContent(text, lines));
    }
    setMode(next);
  };

  const leave = async () => {
    if (dirty && !(await confirm('Zahodiť neuložené zmeny?', 'Zahodiť'))) return;
    setInitFor(null);
    router.push(`/songs/${id}`, 'back', 'pop');
  };

  const save = async () => {
    if (!dirty) {
      router.push(`/songs/${id}`, 'back', 'pop');
      return;
    }
    const saved = await run(
      'Ukladám pieseň…',
      async () => {
        await updateSong({ id, content: current });
        await refresh();
      },
      'Pieseň bola uložená',
    );
    if (saved) {
      setInitFor(null);
      router.push(`/songs/${id}`, 'back', 'pop');
    }
  };

  // --- chord mode --------------------------------------------------------------------------

  const selectedChord = selection ? lines[selection.line]?.chords.find((c) => c.pos === selection.pos) : undefined;
  const value = selectedChord?.chord ?? '';
  const setValue = (chord: string) => {
    if (!selection) return;
    apply(setChordAt(lines, selection.line, selection.pos, chord), true);
  };
  const move = (delta: number) => {
    if (!selection) return;
    const next = moveChord(lines, selection.line, selection.pos, delta);
    if (!next) return;
    apply(next, true);
    setSelection({ ...selection, pos: selection.pos + delta });
  };

  const onLineClick = (lineIndex: number, e: MouseEvent<HTMLDivElement>) => {
    const cell = (e.target as HTMLElement).closest<HTMLElement>('[data-col]');
    if (!cell) return;
    if (cell.dataset.pos !== undefined) return select({ line: lineIndex, pos: Number(cell.dataset.pos) });
    const col = Number(cell.dataset.col);
    // A tap on a syllable that already has a chord drawn above it edits that chord.
    const above = layoutChords(lines[lineIndex].chords).find((c) => c.start === col);
    select({ line: lineIndex, pos: above ? above.pos : col });
  };

  const renderLine = (line: Line, lineIndex: number) => {
    const placed = layoutChords(line.chords);
    const width = Math.max(line.text.length, placed.at(-1)?.end ?? 0) + LINE_PADDING;
    const isSelected = selection?.line === lineIndex;
    const selectedPlaced = isSelected ? placed.find((c) => c.pos === selection.pos) : undefined;
    const selCol = isSelected ? (selectedPlaced?.start ?? selection.pos) : -1;

    const chordCells = [];
    for (let col = 0; col < width; ) {
      const chord = placed.find((c) => c.start === col);
      if (chord) {
        chordCells.push(
          <span key={col} data-col={col} data-pos={chord.pos} className={`cell chord${chord === selectedPlaced ? ' sel' : ''}`}>
            {chord.chord}
          </span>,
        );
        col = chord.end;
      } else {
        chordCells.push(
          <span key={col} data-col={col} className={`cell${col === selCol ? ' sel' : ''}`}>
            {' '}
          </span>,
        );
        col += 1;
      }
    }
    const textCells = [];
    for (let col = 0; col < width; col += 1) {
      textCells.push(
        <span key={col} data-col={col} className={`cell${col === selCol ? ' sel-text' : ''}`}>
          {line.text[col] ?? ' '}
        </span>,
      );
    }
    return (
      <div key={lineIndex} className={`edit-line${isSelected ? ' selected' : ''}`} onClick={(e) => onLineClick(lineIndex, e)}>
        <div className="edit-chords">{chordCells}</div>
        <div className="edit-text">{textCells}</div>
      </div>
    );
  };

  const panel = selection ? (
    <div className="chord-panel">
      <div className="chord-panel-top">
        <span className={`chord-value${value ? '' : ' empty'}`}>{value || 'nový akord'}</span>
        <IonButton fill="clear" aria-label="Posunúť doľava" disabled={!value} onClick={() => move(-1)}>
          <IonIcon slot="icon-only" icon={chevronBack} />
        </IonButton>
        <IonButton fill="clear" aria-label="Posunúť doprava" disabled={!value} onClick={() => move(1)}>
          <IonIcon slot="icon-only" icon={chevronForward} />
        </IonButton>
        <IonButton fill="clear" color="danger" aria-label="Vymazať akord" disabled={!value} onClick={() => setValue('')}>
          <IonIcon slot="icon-only" icon={trashOutline} />
        </IonButton>
        <IonButton fill="clear" aria-label="Hotovo" onClick={() => select(null)}>
          <IonIcon slot="icon-only" icon={checkmarkOutline} />
        </IonButton>
      </div>
      {typing ? (
        <IonInput
          className="chord-input"
          value={value}
          placeholder="napr. F#m7/C#"
          autocapitalize="off"
          spellcheck={false}
          clearInput
          onIonInput={(e) => setValue((e.detail.value ?? '').trimStart())}
          onKeyDown={(e) => e.key === 'Enter' && select(null)}
          ref={inputRef}
        />
      ) : (
        <>
          {frequentChords.length > 0 && (
            <div className="chord-chips">
              {frequentChords.map((c) => (
                <button key={c} type="button" className={`chip${c === value ? ' active' : ''}`} onClick={() => setValue(c)}>
                  {c}
                </button>
              ))}
            </div>
          )}
          <div className="chord-keys">
            {ROOTS.map((r) => (
              <button key={r} type="button" className="key root" onClick={() => setValue(pressRoot(value, r))}>
                {r}
              </button>
            ))}
          </div>
          <div className="chord-keys">
            <button type="button" className="key" onClick={() => setValue(pressAccidental(value, '#'))}>#</button>
            <button type="button" className="key" onClick={() => setValue(pressAccidental(value, '♭'))}>♭</button>
            {MARKS.map((s) => (
              <button key={s} type="button" className="key" onClick={() => setValue(pressSuffix(value, s))}>
                {s}
              </button>
            ))}
          </div>
          <div className="chord-keys digits">
            {DIGITS.map((s) => (
              <button key={s} type="button" className="key" onClick={() => setValue(pressSuffix(value, s))}>
                {s}
              </button>
            ))}
          </div>
          <div className="chord-keys">
            {SUFFIXES.map((s) => (
              <button key={s} type="button" className="key" onClick={() => setValue(pressSuffix(value, s))}>
                {s}
              </button>
            ))}
            <button type="button" className="key" aria-label="Zmazať znak" onClick={() => setValue(value.slice(0, -1))}>
              <IonIcon icon={backspaceOutline} />
            </button>
            <button type="button" className="key" onClick={() => setTyping(true)}>
              ⌨
            </button>
          </div>
        </>
      )}
    </div>
  ) : (
    <div className="chord-panel hint">Ťuknite na slabiku, nad ktorú chcete dať akord, alebo na akord, ktorý chcete zmeniť.</div>
  );

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonButton onClick={() => void leave()} aria-label="Zrušiť">
              <IonIcon slot="icon-only" icon={closeOutline} />
            </IonButton>
          </IonButtons>
          <IonTitle>{song.name}</IonTitle>
          <IonButtons slot="end">
            <IonButton
              onClick={undo}
              aria-label="Späť"
              disabled={mode === 'text' ? text === contentToText(lines) : history.length === 0}
            >
              <IonIcon slot="icon-only" icon={arrowUndoOutline} />
            </IonButton>
            <IonButton strong onClick={() => void save()}>
              Uložiť
            </IonButton>
          </IonButtons>
        </IonToolbar>
        <IonToolbar>
          <IonSegment value={mode} onIonChange={(e) => switchMode(e.detail.value as Mode)}>
            <IonSegmentButton value="chords">
              <IonLabel>Akordy</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="text">
              <IonLabel>Text</IonLabel>
            </IonSegmentButton>
          </IonSegment>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {mode === 'chords' ? (
          <div className="chord-editor">{lines.map(renderLine)}</div>
        ) : (
          <div className="text-editor">
            <p className="text-editor-hint">
              Akordy píšte na samostatný riadok nad slabiky textu, oddelené medzerami. Riadok s akordmi smie
              obsahovať len akordy.
            </p>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              wrap="off"
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              aria-label="Text piesne s akordmi"
            />
          </div>
        )}
      </IonContent>
      {mode === 'chords' && <IonFooter>{panel}</IonFooter>}
    </IonPage>
  );
}
