import { IonButton, IonIcon, IonItem, IonLabel, IonList, IonNote, IonToggle } from '@ionic/react';
import { addOutline, easelOutline, refreshOutline, removeOutline } from 'ionicons/icons';
import { FONT_SCALE_MAX, FONT_SCALE_MIN, useSettings } from '../context/SettingsContext';
import { formatSemitones } from '../lib/transpose';

interface SongDisplayOptionsProps {
  transpose: number;
  onTranspose: (semitones: number) => void;
  onProjector: () => void;
}

/** Content of the "Zobrazenie" popover on a song: transposition, font size, chords, projector. */
export function SongDisplayOptions({ transpose, onTranspose, onProjector }: SongDisplayOptionsProps) {
  const { fontScale, changeFontScale, showChords, toggleChords } = useSettings();

  return (
    <IonList lines="full" className="song-options">
      <IonItem>
        <IonLabel>
          Transpozícia
          <IonNote className="song-options-value">{formatSemitones(transpose) || 'pôvodná'}</IonNote>
        </IonLabel>
        <IonButton fill="clear" slot="end" aria-label="O poltón nižšie" onClick={() => onTranspose(transpose - 1)}>
          <IonIcon slot="icon-only" icon={removeOutline} />
        </IonButton>
        <IonButton fill="clear" slot="end" aria-label="O poltón vyššie" onClick={() => onTranspose(transpose + 1)}>
          <IonIcon slot="icon-only" icon={addOutline} />
        </IonButton>
        <IonButton
          fill="clear"
          slot="end"
          aria-label="Pôvodná tónina"
          disabled={transpose === 0}
          onClick={() => onTranspose(0)}
        >
          <IonIcon slot="icon-only" icon={refreshOutline} />
        </IonButton>
      </IonItem>
      <IonItem>
        <IonLabel>
          Veľkosť písma
          <IonNote className="song-options-value">{Math.round(fontScale * 100)} %</IonNote>
        </IonLabel>
        <IonButton
          fill="clear"
          slot="end"
          aria-label="Menšie písmo"
          disabled={fontScale <= FONT_SCALE_MIN}
          onClick={() => changeFontScale(-0.1)}
        >
          <span className="font-button small">A</span>
        </IonButton>
        <IonButton
          fill="clear"
          slot="end"
          aria-label="Väčšie písmo"
          disabled={fontScale >= FONT_SCALE_MAX}
          onClick={() => changeFontScale(0.1)}
        >
          <span className="font-button large">A</span>
        </IonButton>
      </IonItem>
      <IonItem>
        <IonToggle checked={showChords} onIonChange={toggleChords}>
          Zobraziť akordy
        </IonToggle>
      </IonItem>
      <IonItem button detail={false} onClick={onProjector} lines="none">
        <IonIcon slot="start" icon={easelOutline} />
        <IonLabel>Projektor (celá obrazovka)</IonLabel>
      </IonItem>
    </IonList>
  );
}
