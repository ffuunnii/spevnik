import { IonApp, IonIcon, IonLabel, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { listOutline, logInOutline, musicalNotesOutline, personCircleOutline, searchOutline } from 'ionicons/icons';
import type { ReactNode } from 'react';
import { Navigate, Route } from 'react-router-dom';
import { RequireAdmin } from './components/AdminOnly';
import { ApiProgress } from './components/ApiProgress';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { PrintProvider } from './context/PrintContext';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import CategoryPage from './pages/CategoryPage';
import HelpPage from './pages/HelpPage';
import LoginPage, { GOOGLE_CLIENT_ID } from './pages/LoginPage';
import PlaylistAdd from './pages/PlaylistAdd';
import PlaylistDetail from './pages/PlaylistDetail';
import PlaylistStepper from './pages/PlaylistStepper';
import PlaylistsPage from './pages/PlaylistsPage';
import SearchPage from './pages/SearchPage';
import SongDetail from './pages/SongDetail';
import SongEdit from './pages/SongEdit';
import SongChordsEdit from './pages/SongChordsEdit';
import SongsPage from './pages/SongsPage';
import SubcategoryPage from './pages/SubcategoryPage';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';
import '@ionic/react/css/palettes/dark.system.css';
import './theme/variables.css';
import './globals.css';

setupIonicReact();

function Tabs() {
  const { focusMode } = useSettings();
  const { isAdmin } = useAuth();

  return (
    <IonTabs>
      <IonRouterOutlet>
        <Route path="/songs" element={<SongsPage />} />
        <Route path="/songs/:id" element={<SongDetail />} />
        <Route path="/categories/:id" element={<CategoryPage />} />
        <Route path="/subcategories/:id" element={<SubcategoryPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/playlists" element={<PlaylistsPage />} />
        <Route path="/playlist/:id" element={<PlaylistDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/pomoc" element={<HelpPage />} />
        <Route path="/songadd" element={<RequireAdmin><SongEdit /></RequireAdmin>} />
        <Route path="/songedit/:id" element={<RequireAdmin><SongEdit /></RequireAdmin>} />
        <Route path="/songchords/:id" element={<RequireAdmin><SongChordsEdit /></RequireAdmin>} />
        <Route path="/playlistadd" element={<RequireAdmin><PlaylistAdd /></RequireAdmin>} />
        <Route path="/playlistguide/:id" element={<RequireAdmin><PlaylistStepper /></RequireAdmin>} />
        <Route path="/" element={<Navigate to="/songs" replace />} />
      </IonRouterOutlet>
      <IonTabBar slot="bottom" id="app-tab-bar" className={focusMode ? 'ion-hide' : undefined}>
        <IonTabButton tab="songs" href="/songs">
          <IonIcon icon={musicalNotesOutline} />
          <IonLabel>Piesne</IonLabel>
        </IonTabButton>
        <IonTabButton tab="playlists" href="/playlists">
          <IonIcon icon={listOutline} />
          <IonLabel>Playlisty</IonLabel>
        </IonTabButton>
        <IonTabButton tab="search" href="/search">
          <IonIcon icon={searchOutline} />
          <IonLabel>Hľadať</IonLabel>
        </IonTabButton>
        <IonTabButton tab="login" href="/login">
          <IonIcon icon={isAdmin ? personCircleOutline : logInOutline} />
          <IonLabel>{isAdmin ? 'Účet' : 'Prihlásiť'}</IonLabel>
        </IonTabButton>
      </IonTabBar>
    </IonTabs>
  );
}

function WithGoogle({ children }: { children: ReactNode }) {
  return GOOGLE_CLIENT_ID ? <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>{children}</GoogleOAuthProvider> : <>{children}</>;
}

export default function App() {
  return (
    <IonApp>
      <ApiProgress />
      <WithGoogle>
        <SettingsProvider>
          <AuthProvider>
            <DataProvider>
              <PrintProvider>
                <IonReactRouter>
                  <Tabs />
                </IonReactRouter>
              </PrintProvider>
            </DataProvider>
          </AuthProvider>
        </SettingsProvider>
      </WithGoogle>
    </IonApp>
  );
}
