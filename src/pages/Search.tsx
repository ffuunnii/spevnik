import React, { useState, useEffect } from 'react';
import { IonContent, IonIcon, IonPage, IonList, IonItem, IonLabel, IonItemOptions, IonItemOption, IonItemSliding, IonFab, IonFabList, IonFabButton, IonHeader, IonToolbar, IonSearchbar, InputCustomEvent, SearchbarChangeEventDetail } from '@ionic/react';
import { add, eyeOutline, logoGithub, logoJavascript, logoAngular } from 'ionicons/icons';
import importedSongs from '../songs.json';
import { RouteComponentProps, withRouter } from 'react-router';
import { useLocalStorage } from 'usehooks-ts';

import './Songs.css';
// import songs from '../songs.json';
interface SongsProps extends RouteComponentProps {
  categories?: Array<any>;
}

const Search: React.FC<SongsProps> = ({match, categories}) => {
  const [searchText, setSearchText] = useState('');
  const [songs, setSongs] = useState<any>(null);
  const [loggedIn, setLoggedIn] = useLocalStorage('loggedIn', false);

  useEffect(() => {
    setSongs(importedSongs);
  }, []);

  const getCategoryColor = (categoryId: any) => {
    return categories && categories.find(c => c.id === categoryId).color;
  }

  const searchAction = (event: CustomEvent<SearchbarChangeEventDetail>) => {
    setSearchText(event.detail.value!);
  }

  return (
    <IonPage>
      {<IonHeader>
        <IonToolbar>
          <IonSearchbar style={{width: 'calc(100% - 65px)'}} value={searchText} onIonChange={(e) => {searchAction(e)}} debounce={1000} animated></IonSearchbar>  
        </IonToolbar>
      </IonHeader>}
      {<IonFab vertical='top' horizontal='end'>
        <IonFabButton color="tertiary" style={{marginTop: '0', marginRight: '10px'}} size='small'>
          <IonIcon icon={eyeOutline} />
        </IonFabButton>
        <IonFabList side="bottom">
          <IonFabButton>
            <IonIcon icon={logoGithub} />
          </IonFabButton>
          <IonFabButton>
            <IonIcon icon={logoJavascript} />
          </IonFabButton>
          <IonFabButton>
            <IonIcon icon={logoAngular} />
          </IonFabButton>
        </IonFabList>
    </IonFab>}
      <IonContent fullscreen>
        {<IonList>
          {songs && songs.filter((s: { name: string; content: any[]; }) => ((s.name.toLocaleLowerCase().indexOf(searchText.toLocaleLowerCase()) > -1) || (s && s.content && s.content.find(t => t.text.toLocaleLowerCase().indexOf(searchText.toLocaleLowerCase()) > -1)) )).map((song: { id: any; category_id: any; name: boolean | React.ReactChild | React.ReactFragment | React.ReactPortal | null | undefined; }, i: React.Key | null | undefined) => {
                return (
                  <IonItemSliding key={i}>
                    <IonItem button={true} href={`/songs/${song.id}`} style={{borderLeft: `10px solid ${getCategoryColor(song.category_id)}`}}>
                      <IonLabel>{song.name}</IonLabel>
                    </IonItem>
                    {loggedIn && <IonItemOptions side="end">
                      <IonItemOption color="primary" onClick={() => {}}>
                        <IonIcon slot="start" icon={add} />
                        Pridať do playlistu
                      </IonItemOption>
                    </IonItemOptions>}
                  
                  </IonItemSliding>
                );
          })}
        </IonList>}
        {loggedIn && <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton href="/songadd">
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>}
      </IonContent>
    </IonPage>
  );
};

export default withRouter(Search);