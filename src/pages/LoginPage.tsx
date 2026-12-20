import { IonAvatar, IonButton, IonContent, IonIcon, IonItem, IonLabel, IonList, IonPage, IonSpinner } from '@ionic/react';
import { GoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import { helpCircleOutline, logOutOutline, personCircleOutline } from 'ionicons/icons';
import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../hooks/useNotify';
import './Login.css';
import { usePageTitle } from '../hooks/usePageTitle';

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function LoginPage() {
  const { user, login, logout } = useAuth();
  usePageTitle(user ? 'Účet' : 'Prihlásiť');
  const notify = useNotify();
  const [busy, setBusy] = useState(false);

  const onCredential = async (credential: string | undefined) => {
    if (!credential) return;
    setBusy(true);
    try {
      await login(credential);
      notify.success('Prihlásenie prebehlo úspešne');
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 403) {
        notify.error(new Error('Tento Google účet nemá oprávnenie upravovať spevník.'));
      } else {
        notify.error(err);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <IonPage>
      <PageHeader title={user ? 'Účet' : 'Prihlásenie'} />
      <IonContent className="ion-padding">
        <div className="login">
          {user ? (
            <>
              <IonList inset>
                <IonItem lines="none">
                  <IonAvatar slot="start">
                    {user.picture ? (
                      <img src={user.picture} alt="" referrerPolicy="no-referrer" />
                    ) : (
                      <IonIcon icon={personCircleOutline} className="avatar-fallback" />
                    )}
                  </IonAvatar>
                  <IonLabel>
                    <h2>{user.name}</h2>
                    <p>{user.email}</p>
                  </IonLabel>
                </IonItem>
              </IonList>
              <p>Prihlásili ste sa ako správca – môžete pridávať a upravovať piesne, nahrávky, noty a playlisty.</p>
              <IonButton expand="block" color="medium" onClick={logout}>
                <IonIcon slot="start" icon={logOutOutline} />
                Odhlásiť sa
              </IonButton>
            </>
          ) : (
            <>
              <IonIcon icon={personCircleOutline} className="login-icon" />
              <p>
                Prihlásenie je potrebné len pre <strong>správcov</strong>, ktorí pridávajú a upravujú piesne.
                Na čítanie piesní a playlistov sa prihlasovať netreba.
              </p>
              {!GOOGLE_CLIENT_ID ? (
                <p className="error-text">Prihlásenie zatiaľ nie je nastavené (chýba VITE_GOOGLE_CLIENT_ID).</p>
              ) : busy ? (
                <IonSpinner />
              ) : (
                <div className="google-button">
                  <GoogleLogin
                    onSuccess={(r) => void onCredential(r.credential)}
                    onError={() => notify.error(new Error('Prihlásenie cez Google sa nepodarilo.'))}
                    text="signin_with"
                    shape="pill"
                  />
                </div>
              )}
            </>
          )}
          <IonButton fill="clear" routerLink="/pomoc">
            <IonIcon slot="start" icon={helpCircleOutline} />
            Pomocník
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
}
