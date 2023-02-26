import React from 'react';
import { IonContent, IonIcon, IonPage, IonLoading, IonCard, IonCardHeader, IonCardTitle, IonFab, IonFabButton } from '@ionic/react';
import { add } from 'ionicons/icons';

import './Songs.css';
// import songs from '../songs.json';
interface SongsProps {
  categories?: Array<any>;
}

const Songs: React.FC<SongsProps> = ({categories}) => {
  //const [searchText, setSearchText] = useState('');

  /*const getCategoryColor = (categoryId: any) => {
    return categories && categories.find(c => c.id === categoryId).color;
  }*/

  return (
    <IonPage>
      {/*<IonHeader>
        <IonToolbar>
          <IonSearchbar style={{width: 'calc(100% - 65px)'}} value={searchText} onIonChange={e => setSearchText(e.detail.value!)} debounce={1000} animated></IonSearchbar>  
        </IonToolbar>
      </IonHeader>*/}
      {/*<IonFab vertical='top' horizontal='end'>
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
    </IonFab>*/}
      <IonContent fullscreen>
      

        <IonLoading
          cssClass='my-custom-class'
          isOpen={!categories}
          message={'Chvíľku strpenia...'}
        />

        {categories && categories.map((category, i) => {
              return (
                <IonCard key={i} button={true} style={{backgroundColor: category.color}} href={`/categories/${category.id}`}>
                  <IonCardHeader>
                    <IonCardTitle className="sb-category-name">{category.name}</IonCardTitle>
                  </IonCardHeader>
                </IonCard>
              );
        })}
        {/*<IonList>
          {songs.filter(s => ((s.name.toLocaleLowerCase().indexOf(searchText) > -1) || (s && s.content && s.content.find(t => t.text.toLocaleLowerCase().indexOf(searchText) > -1)) )).map((song, i) => {
                return (
                  <IonItemSliding key={i}>
                    <IonItem button={true} href={`/songs/${song.id}`} style={{borderLeft: `10px solid ${getCategoryColor(song.category_id)}`}}>
                      <IonLabel>{song.name}</IonLabel>
                    </IonItem>
                    {localStorage.loggedIn && <IonItemOptions side="end">
                      <IonItemOption color="primary" onClick={() => {}}>
                        <IonIcon slot="start" icon={add} />
                        Pridať do playlistu
                      </IonItemOption>
                    </IonItemOptions>}
                  
                  </IonItemSliding>
                );
          })}
        </IonList>*/}
        {localStorage.loggedIn && <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton href="/songadd">
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>}
      </IonContent>
    </IonPage>
  );
};

export default Songs;
