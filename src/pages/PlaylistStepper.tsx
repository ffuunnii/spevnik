import {
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  useIonRouter,
  useIonViewWillEnter,
} from '@ionic/react';
import { closeOutline, diceOutline } from 'ionicons/icons';
import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { updatePlaylist } from '../api';
import { LoadingOrNotFound } from '../components/NotFound';
import { SongPicker } from '../components/SongPicker';
import { useData } from '../context/DataContext';
import { useLiturgy } from '../hooks/useLiturgy';
import { useApiAction } from '../hooks/useNotify';
import { usePageTitle } from '../hooks/usePageTitle';
import { parseWallClock } from '../lib/dates';
import { generateMass, lastSung } from '../lib/generateMass';
import { inferParts, massSteps, psalmNumber, stepPool, type MassStep } from '../lib/massParts';
import { fromItems, toItems, type PlaylistItem } from '../lib/playlistItems';
import type { Liturgy, MassPart, Playlist, Song } from '../types';
import '../components/Playlist.css';

type Selections = Partial<Record<MassPart, number[]>>;

/** What the playlist already holds, sorted into steps; songs that fit no step stay as `rest`. */
function initialSelections(playlist: Playlist, steps: MassStep[], songById: Map<number, Song>, lookup: Parameters<typeof inferParts>[1]) {
  const items = toItems(playlist);
  const parts = items.some((i) => i.part) ? items.map((i) => i.part) : inferParts(items.map((i) => songById.get(i.songId)), lookup);
  const known = new Set(steps.map((s) => s.part));
  const selections: Selections = {};
  const rest: PlaylistItem[] = [];
  items.forEach((item, i) => {
    const part = parts[i];
    if (part && known.has(part)) (selections[part] ??= []).push(item.songId);
    else rest.push({ songId: item.songId, part: part ?? null });
  });
  return { selections, rest };
}

/** Guided playlist making: one part of the mass after another, then a summary to check and save. */
export default function PlaylistStepper() {
  const id = Number(useParams().id);
  const data = useData();
  const { playlistById, songById, songs, playlists, categories, subcategories, refresh } = data;
  const router = useIonRouter();
  const run = useApiAction();
  const playlist = playlistById.get(id);
  const liturgy = useLiturgy(playlist?.date);
  usePageTitle(playlist ? `Sprievodca – ${playlist.name}` : undefined);

  const steps = useMemo(() => massSteps(liturgy ?? null), [liturgy]);
  const [state, setState] = useState<{ selections: Selections; rest: PlaylistItem[]; step: number } | null>(null);

  // Ionic keeps pages alive: start over with the playlist's current songs on every visit.
  useIonViewWillEnter(() => setState(null));

  if (!playlist) return <LoadingOrNotFound notFoundText="Playlist sa nenašiel." backHref="/playlists" />;

  if (liturgy === undefined) {
    return (
      <IonPage>
        <IonContent className="ion-padding ion-text-center">
          <IonSpinner />
        </IonContent>
      </IonPage>
    );
  }

  const lookup = { categories, subcategories };
  const current = state ?? { ...initialSelections(playlist, steps, songById, lookup), step: 0 };
  const { selections, step } = current;
  const reviewing = step >= steps.length;
  const set = (patch: Partial<typeof current>) => setState({ ...current, ...patch });
  const close = () => router.push(`/playlist/${playlist.id}`, 'back', 'pop');

  const generate = () => {
    const items = generateMass({ ...lookup, songs, playlists: playlists.filter((p) => p.id !== playlist.id), date: playlist.date, liturgy });
    const next: Selections = {};
    for (const item of items) if (item.part) (next[item.part] ??= []).push(item.songId);
    set({ selections: next, rest: [], step: steps.length });
  };

  const save = async () => {
    const items: PlaylistItem[] = [
      ...steps.flatMap((s) => (selections[s.part] ?? []).map((songId) => ({ songId, part: s.part }))),
      ...current.rest,
    ];
    const ok = await run(
      'Ukladám playlist…',
      async () => {
        await updatePlaylist({ id: playlist.id, ...fromItems(items) });
        await refresh();
      },
      'Playlist bol uložený',
    );
    if (ok) router.push(`/playlist/${playlist.id}`, 'back', 'pop');
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonButton onClick={close} aria-label="Zavrieť sprievodcu">
              <IonIcon slot="icon-only" icon={closeOutline} />
            </IonButton>
          </IonButtons>
          <IonTitle>{playlist.name}</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={generate} aria-label="Vygenerovať omšu">
              <IonIcon slot="start" icon={diceOutline} />
              Vygenerovať
            </IonButton>
          </IonButtons>
        </IonToolbar>
        <div className="stepper-progress" aria-hidden="true">
          {steps.map((s, i) => (
            <span key={s.part} className={i < step ? 'done' : i === step ? 'current' : undefined} />
          ))}
        </div>
      </IonHeader>
      <IonContent>
        <DayLine liturgy={liturgy} />
        {reviewing ? (
          <Review steps={steps} selections={selections} rest={current.rest} songById={songById} onOpen={(i) => set({ step: i })} />
        ) : (
          <Step
            key={steps[step].part}
            step={steps[step]}
            index={step}
            count={steps.length}
            liturgy={liturgy}
            selected={selections[steps[step].part] ?? []}
            onChange={(ids) => set({ selections: { ...selections, [steps[step].part]: ids } })}
            pool={stepPool(steps[step], songs, lookup, liturgy?.seasonKey)}
            otherIds={new Set(steps.filter((_, i) => i !== step).flatMap((s) => selections[s.part] ?? []))}
            playlists={playlists.filter((p) => p.id !== playlist.id)}
            date={playlist.date}
          />
        )}
      </IonContent>
      <IonFooter className="stepper-footer">
        <IonToolbar>
          <div className="stepper-buttons">
            {reviewing ? (
              <>
                <IonButton fill="outline" onClick={() => set({ step: steps.length - 1 })}>
                  Späť
                </IonButton>
                <IonButton onClick={() => void save()}>Uložiť playlist</IonButton>
              </>
            ) : (
              <>
                <IonButton fill="outline" disabled={step === 0} onClick={() => set({ step: step - 1 })}>
                  Späť
                </IonButton>
                <IonButton
                  fill={steps[step].usuallySkipped ? 'solid' : 'outline'}
                  color="medium"
                  onClick={() => set({ step: step + 1, selections: { ...selections, [steps[step].part]: [] } })}
                >
                  Preskočiť
                </IonButton>
                <IonButton onClick={() => set({ step: step + 1 })}>{step === steps.length - 1 ? 'Prehľad' : 'Ďalej'}</IonButton>
              </>
            )}
          </div>
        </IonToolbar>
      </IonFooter>
    </IonPage>
  );
}

function DayLine({ liturgy }: { liturgy: Liturgy | null }) {
  if (!liturgy) return null;
  return (
    <div className={`stepper-day liturgy-${liturgy.color}`}>
      <span className="liturgy-dot" aria-hidden="true" />
      <span>
        {liturgy.dayName} · {liturgy.season}
      </span>
    </div>
  );
}

interface StepProps {
  step: MassStep;
  index: number;
  count: number;
  liturgy: Liturgy | null;
  selected: number[];
  onChange: (ids: number[]) => void;
  pool: Song[];
  /** Songs already chosen for other parts. */
  otherIds: Set<number>;
  playlists: Playlist[];
  date: string;
}

function Step({ step, index, count, liturgy, selected, onChange, pool, otherIds, playlists, date }: StepProps) {
  const last = useMemo(() => lastSung(playlists, date), [playlists, date]);
  const psalm = step.part === 'zalm' ? liturgy?.psalm?.number : null;
  const isPsalmOfDay = (s: Song) => !!psalm && psalmNumber(s.name) === psalm;

  const note = (s: Song) => {
    if (isPsalmOfDay(s)) return { text: 'žalm dňa', highlight: true };
    const when = last.get(s.id);
    return when ? { text: `naposledy ${parseWallClock(when).toFormat('d. M.')}` } : null;
  };

  return (
    <>
      <div className="stepper-head">
        <IonNote>
          Krok {index + 1} z {count}
        </IonNote>
        <h2>{step.label}</h2>
        {step.hint && <p>{step.hint}</p>}
        {step.part === 'zalm' && liturgy?.psalm && (
          <p>
            Dnes: {liturgy.psalm.ref} – {liturgy.psalm.refrain}
          </p>
        )}
        {(step.part === 'aleluja' || step.part === 'chvala') && liturgy?.acclamation && <p>„{liturgy.acclamation.verse}“</p>}
      </div>
      <SongPicker
        selected={selected}
        onChange={onChange}
        single={!step.multiple}
        suggested={pool}
        disabledIds={otherIds}
        note={note}
        pinned={psalm ? isPsalmOfDay : undefined}
      />
    </>
  );
}

interface ReviewProps {
  steps: MassStep[];
  selections: Selections;
  rest: PlaylistItem[];
  songById: Map<number, Song>;
  onOpen: (step: number) => void;
}

function Review({ steps, selections, rest, songById, onOpen }: ReviewProps) {
  const name = (id: number) => songById.get(id)?.name ?? '?';
  return (
    <>
      <div className="stepper-head">
        <h2>Prehľad</h2>
        <p>Ťuknutím na časť ju zmeníte. Playlist sa uloží v tomto poradí.</p>
      </div>
      <IonList>
        {steps.map((s, i) => {
          const ids = selections[s.part] ?? [];
          return (
            <IonItem key={s.part} button detail onClick={() => onOpen(i)}>
              <IonLabel>
                <span className="song-part">{s.label}</span>
                {ids.length ? ids.map(name).join(', ') : <span className="stepper-review-empty">vynechané</span>}
              </IonLabel>
            </IonItem>
          );
        })}
        {rest.length > 0 && (
          <IonItem>
            <IonLabel>
              <span className="song-part">Ďalšie piesne z playlistu</span>
              {rest.map((r) => name(r.songId)).join(', ')}
            </IonLabel>
          </IonItem>
        )}
      </IonList>
    </>
  );
}
