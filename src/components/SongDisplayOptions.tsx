import { IonButton, IonIcon, IonItem, IonLabel, IonList, IonToggle } from '@ionic/react';
import { addOutline, easelOutline, refreshOutline, removeOutline } from 'ionicons/icons';
import { FONT_SCALE_MAX, FONT_SCALE_MIN, useSettings } from '../context/SettingsContext';
import { formatSemitones } from '../lib/transpose';

interface SongDisplayOptionsProps {
  transpose: number;
  onTranspose: (semitones: number) => void;
  onProjector: () => void;
}

/** Content of the "Zobrazenie" bottom sheet on a song: transposition, font size, chords, projector. */
export function SongDisplayOptions({ transpose, onTranspose, onProjector }: SongDisplayOptionsProps) {
  const { fontScale, changeFontScale, showChords, toggleChords } = useSettings();

  return (
    <IonList lines="full" className="song-options">
      <IonItem>
        <IonLabel className="song-options-label">Transpozícia</IonLabel>
        <div slot="end" className="stepper">
          <IonButton fill="clear" aria-label="O poltón nižšie" onClick={() => onTranspose(transpose - 1)}>
            <IonIcon slot="icon-only" icon={removeOutline} />
          </IonButton>
          <span className="stepper-value">{formatSemitones(transpose) || '0'}</span>
          <IonButton fill="clear" aria-label="O poltón vyššie" onClick={() => onTranspose(transpose + 1)}>
            <IonIcon slot="icon-only" icon={addOutline} />
          </IonButton>
          <IonButton fill="clear" aria-label="Pôvodná tónina" disabled={transpose === 0} onClick={() => onTranspose(0)}>
            <IonIcon slot="icon-only" icon={refreshOutline} />
          </IonButton>
        </div>
      </IonItem>
      <IonItem>
        <IonLabel className="song-options-label">Veľkosť písma</IonLabel>
        <div slot="end" className="stepper">
          <IonButton
            fill="clear"
            aria-label="Menšie písmo"
            disabled={fontScale <= FONT_SCALE_MIN}
            onClick={() => changeFontScale(-0.1)}
          >
            <span className="font-button small">A</span>
          </IonButton>
          <span className="stepper-value">{Math.round(fontScale * 100)} %</span>
          <IonButton
            fill="clear"
            aria-label="Väčšie písmo"
            disabled={fontScale >= FONT_SCALE_MAX}
            onClick={() => changeFontScale(0.1)}
          >
            <span className="font-button large">A</span>
          </IonButton>
          {/* Keeps both steppers the same width so the values line up. */}
          <span className="stepper-spacer" />
        </div>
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
