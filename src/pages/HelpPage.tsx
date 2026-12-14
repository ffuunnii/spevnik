import { IonAccordion, IonAccordionGroup, IonContent, IonIcon, IonItem, IonLabel, IonPage } from '@ionic/react';
import {
  addOutline,
  createOutline,
  easelOutline,
  optionsOutline,
  helpCircleOutline,
  listOutline,
  logInOutline,
  musicalNote,
  musicalNotesOutline,
  personCircleOutline,
  reorderThreeOutline,
  searchOutline,
  trashOutline,
} from 'ionicons/icons';
import type { ReactNode } from 'react';
import { PageHeader } from '../components/PageHeader';
import './HelpPage.css';

const Icon = ({ icon }: { icon: string }) => <IonIcon icon={icon} className="inline-icon" aria-hidden="true" />;

function Section({ value, title, children }: { value: string; title: string; children: ReactNode }) {
  return (
    <IonAccordion value={value}>
      <IonItem slot="header">
        <IonLabel>{title}</IonLabel>
      </IonItem>
      <div slot="content" className="help-content">
        {children}
      </div>
    </IonAccordion>
  );
}

/** Pomocník – návod na používanie spevníka v slovenčine. */
export default function HelpPage() {
  return (
    <IonPage>
      <PageHeader title="Pomocník" backHref="/songs" />
      <IonContent className="help-page">
        <div className="help-intro">
          <h1>Ako používať Spevník</h1>
          <p>
            Spevník obsahuje piesne s akordmi, nahrávky jednotlivých hlasov, noty a playlisty na konkrétne
            sväté omše alebo stretnutia. Čítať a počúvať môže každý, bez prihlásenia. Upravovať môžu len
            prihlásení správcovia.
          </p>
          <p>Kliknite na tému, ktorá vás zaujíma.</p>
        </div>

        <h2 className="help-group">Pre každého</h2>
        <IonAccordionGroup multiple>
          <Section value="browse" title="Hľadanie piesní podľa kategórií">
            <p>
              Na karte <Icon icon={musicalNotesOutline} /> <strong>Piesne</strong> sú farebné dlaždice s
              kategóriami (napr. Úvodné, Žalmy, Aleluja…). Kliknite na kategóriu a zobrazí sa abecedný zoznam
              jej piesní. Niektoré kategórie majú ešte <strong>podkategórie</strong>, ktoré sa zobrazia ako
              ďalšie dlaždice.
            </p>
            <p>
              Farebný pruh vľavo pri každej piesni ukazuje, do ktorej kategórie patrí. Späť sa vrátite šípkou
              vľavo hore.
            </p>
          </Section>

          <Section value="search" title="Vyhľadávanie">
            <p>
              Na karte <Icon icon={searchOutline} /> <strong>Hľadať</strong> začnite písať. Hľadá sa v
              <strong> názve aj v texte</strong> piesne. Najprv sa zobrazia piesne, ktoré slovo obsahujú v
              názve, potom tie, ktoré ho majú len v texte.
            </p>
            <p>
              Diakritiku a veľké písmená písať nemusíte: „<em>bozi baranok</em>“ nájde aj „Baránok Boží“.
            </p>
          </Section>

          <Section value="song" title="Zobrazenie piesne a akordov">
            <p>
              Text piesne je písaný písmom s rovnakou šírkou znakov, aby akordy sedeli presne nad slabikami.
              Dlhé riadky sa na úzkom displeji automaticky zalomia a akordy sa presunú spolu so slovami.
            </p>
            <p>
              Okrúhlym tlačidlom <Icon icon={musicalNote} /> vpravo dole <strong>skryjete alebo zobrazíte
              akordy</strong> – napríklad pre speváka, ktorý potrebuje len text. Nastavenie si aplikácia
              zapamätá.
            </p>
          </Section>

          <Section value="display" title="Transpozícia a veľkosť písma">
            <p>
              V hornej lište piesne kliknite na <Icon icon={optionsOutline} /> <strong>Zobrazenie</strong>:
            </p>
            <ul>
              <li>
                <strong>Transpozícia</strong> – tlačidlami − a + posuniete všetky akordy o poltón nižšie alebo
                vyššie (napr. keď je pieseň pre spevákov príliš vysoko). Šípkou v kruhu sa vrátite do pôvodnej
                tóniny. Nad textom sa potom zobrazuje „Transpozícia +2“, aby bolo jasné, že akordy nie sú
                pôvodné. Spevník si transpozíciu pamätá pre každú pieseň zvlášť, ale len na vašom zariadení –
                ostatným sa pieseň zobrazuje v pôvodnej tónine.
              </li>
              <li>
                <strong>Veľkosť písma</strong> – malým a veľkým A zmenšíte alebo zväčšíte text piesne. Riadky sa
                automaticky zalomia podľa šírky obrazovky. Nastavenie platí pre všetky piesne.
              </li>
              <li>
                <strong>Zobraziť akordy</strong> – to isté ako okrúhle tlačidlo vpravo dole.
              </li>
            </ul>
          </Section>

          <Section value="projector" title="Projektor – text na plátno alebo televízor">
            <p>
              Projektor zobrazí text piesne veľkým bielym písmom na čiernom pozadí, po slohách a cez celú
              obrazovku. Akordy sa nezobrazujú.
            </p>
            <ul>
              <li>
                <strong>Jedna pieseň:</strong> <Icon icon={optionsOutline} /> Zobrazenie → <em>Projektor</em>.
              </li>
              <li>
                <strong>Celý playlist:</strong> v otvorenom playliste kliknite hore na <Icon icon={easelOutline} />.
                Piesne idú za sebou v poradí playlistu.
              </li>
            </ul>
            <p>Ovládanie:</p>
            <ul>
              <li>
                <strong>Ďalšia sloha:</strong> kliknutie alebo ťuknutie na obrazovku, šípka vpravo, medzerník
                alebo tlačidlo prezentéra (klikera).
              </li>
              <li>
                <strong>Predchádzajúca sloha:</strong> kliknutie do ľavej tretiny obrazovky alebo šípka vľavo.
              </li>
              <li>
                <strong>Čierna obrazovka</strong> (napr. počas kázne): kláves B alebo bodka, alebo tlačidlo s
                mesiačikom. Ďalším stlačením sa text vráti.
              </li>
              <li>
                <strong>Koniec:</strong> kláves Esc alebo tlačidlo ✕.
              </li>
            </ul>
            <p>
              Tip: počítač pripojte k projektoru, nastavte <em>Duplikovať obrazovku</em> a v prehliadači otvorte
              spevník. Písmo sa samo prispôsobí veľkosti plátna.
            </p>
          </Section>

          <Section value="focus" title="Režim na hranie (celá obrazovka)">
            <p>
              Keď <strong>podržíte prst na texte piesne asi 1 sekundu</strong> (bez posúvania), skryje sa horná
              lišta, spodné menu aj tlačidlá a na obrazovke zostane len pieseň. Hodí sa to pri hraní, keď
              potrebujete vidieť čo najviac textu.
            </p>
            <p>Rovnakým podržaním sa režim vypne a všetko sa znova zobrazí.</p>
          </Section>

          <Section value="recordings" title="Nahrávky a noty">
            <p>
              Pod textom niektorých piesní sú <strong>nahrávky</strong> (napr. jednotlivé hlasy na
              precvičovanie). Spustíte ich tlačidlom prehrávania. Nahrávka sa začne sťahovať až po spustení,
              takže zbytočne neminiete mobilné dáta.
            </p>
            <p>
              Ďalej môžu byť pripojené <strong>noty</strong> (PDF, Word alebo obrázok). Kliknutím sa otvoria v
              novom okne, kde si ich môžete stiahnuť alebo vytlačiť.
            </p>
          </Section>

          <Section value="playlists" title="Playlisty">
            <p>
              Na karte <Icon icon={listOutline} /> <strong>Playlisty</strong> sú zoznamy piesní na konkrétny
              deň a čas, napríklad na nedeľnú svätú omšu. Najnovšie sú hore.
            </p>
            <ul>
              <li>Dnešný playlist je zvýraznený tučným písmom a farebným pozadím.</li>
              <li>Playlisty, ktoré už prebehli, sú zosvetlené.</li>
            </ul>
            <p>Po otvorení playlistu sú piesne zoradené v poradí, v akom sa budú spievať.</p>
          </Section>

          <Section value="install" title="Inštalácia do mobilu a použitie bez internetu">
            <p>Spevník si môžete pridať na plochu telefónu ako aplikáciu:</p>
            <ul>
              <li>
                <strong>Android (Chrome):</strong> menu ⋮ → <em>Pridať na plochu</em> alebo
                <em> Inštalovať aplikáciu</em>.
              </li>
              <li>
                <strong>iPhone (Safari):</strong> tlačidlo Zdieľať → <em>Pridať na plochu</em>.
              </li>
            </ul>
            <p>
              Keď spevník aspoň raz otvoríte s internetom, zapamätá si piesne aj playlisty. Potom ich môžete
              čítať aj <strong>bez pripojenia</strong> (napr. v kostole bez signálu). Nahrávky a noty sa však
              offline neprehrajú. Pri ďalšom otvorení s internetom sa všetko aktualizuje samo.
            </p>
          </Section>
        </IonAccordionGroup>

        <h2 className="help-group">Pre správcov</h2>
        <IonAccordionGroup multiple>
          <Section value="login" title="Prihlásenie">
            <p>
              Na karte <Icon icon={logInOutline} /> <strong>Prihlásiť</strong> kliknite na
              <em> Prihlásiť sa cez Google</em> a vyberte svoj Google účet. Prihlásiť sa môžu len účty, ktoré
              správca spevníka povolil. Ak sa zobrazí hláška, že účet nemá oprávnenie, ozvite sa správcovi.
            </p>
            <p>
              Prihlásenie platí 30 dní. Potom sa treba prihlásiť znova. Odhlásite sa na karte
              <Icon icon={personCircleOutline} /> <strong>Účet</strong>.
            </p>
          </Section>

          <Section value="add-song" title="Pridanie novej piesne">
            <ol>
              <li>
                V programe <strong>Chordastic</strong> otvorte pieseň a vyexportujte ju ako <strong>HTML</strong>.
              </li>
              <li>
                V spevníku na karte Piesne kliknite na okrúhle tlačidlo <Icon icon={addOutline} /> vpravo dole.
              </li>
              <li>Vyberte HTML súbor. Názov piesne sa vyplní automaticky, môžete ho upraviť.</li>
              <li>Vyberte kategóriu, prípadne podkategóriu.</li>
              <li>
                Kliknite na <em>Pridať pieseň</em>. Otvorí sa hotová pieseň, kde si ju môžete skontrolovať.
              </li>
            </ol>
            <p>
              Akordy sa automaticky prepíšu do slovenského značenia: anglické B sa zmení na H (B7 → H7, Bm → Hm)
              a anglické B♭ na slovenské B.
            </p>
          </Section>

          <Section value="edit-song" title="Úprava a vymazanie piesne">
            <p>V hornej lište otvorenej piesne sú tri tlačidlá:</p>
            <ul>
              <li>
                <Icon icon={listOutline} /> <strong>Pridať do playlistu</strong> (pozri nižšie),
              </li>
              <li>
                <Icon icon={createOutline} /> <strong>Upraviť</strong> – zmena názvu, kategórie a podkategórie. Ak
                vyberiete nový HTML súbor, nahradí sa aj text a akordy. Inak zostanú pôvodné.
              </li>
              <li>
                <Icon icon={trashOutline} /> <strong>Vymazať</strong> – vymaže pieseň aj s jej nahrávkami a
                notami a odstráni ju zo všetkých playlistov. Pred vymazaním sa aplikácia opýta na potvrdenie.
              </li>
            </ul>
          </Section>

          <Section value="files" title="Nahrávky a noty – pridanie, poradie, vymazanie">
            <p>
              Pod textom piesne kliknite na <em>Pridať nahrávku</em> alebo <em>Pridať noty</em>. Zadajte názov
              (napr. „Alt“, „Husle“) a vyberte súbor, potom kliknite na <em>Nahrať</em>. Pruh hore ukazuje
              priebeh nahrávania.
            </p>
            <ul>
              <li>
                <strong>Nahrávky:</strong> MP3, M4A, MP4, AAC, OGG alebo WAV.
              </li>
              <li>
                <strong>Noty:</strong> PDF, DOC, DOCX, JPG alebo PNG.
              </li>
              <li>
                <strong>Najväčší povolený súbor je 4,5 MB.</strong> Dlhšie nahrávky pred nahraním skomprimujte
                (napr. MP3 s nižšou kvalitou).
              </li>
            </ul>
            <p>
              Ak má pieseň viac nahrávok alebo nôt, poradie zmeníte potiahnutím za úchyt
              <Icon icon={reorderThreeOutline} /> vpravo. Ikonou <Icon icon={trashOutline} /> položku vymažete.
            </p>
          </Section>

          <Section value="manage-playlists" title="Vytvorenie a úprava playlistu">
            <p>
              <strong>Nový playlist:</strong> na karte Playlisty kliknite na <Icon icon={addOutline} />, zadajte
              názov a vyberte dátum a čas. Predvolená je najbližšia nedeľa o 10:00.
            </p>
            <p>
              <strong>Pridanie piesne:</strong> otvorte pieseň, hore kliknite na <Icon icon={listOutline} /> a
              vyberte playlist. Piesne, ktoré už v playliste sú, majú zelenú značku. Prvá karta
              <em> Nový playlist</em> vytvorí nový playlist rovno s touto piesňou.
            </p>
            <p>
              <strong>Poradie piesní:</strong> v otvorenom playliste ťahajte pieseň za úchyt
              <Icon icon={reorderThreeOutline} /> vpravo.
            </p>
            <p>
              <strong>Odstránenie piesne z playlistu:</strong> potiahnite riadok s piesňou doľava a kliknite na
              <em> Odstrániť</em>. Pieseň zostane v spevníku, odstráni sa len z playlistu.
            </p>
            <p>
              <strong>Vymazanie playlistu:</strong> na karte Playlisty kliknite na ikonu
              <Icon icon={trashOutline} /> pri playliste.
            </p>
          </Section>
        </IonAccordionGroup>

        <h2 className="help-group">Časté otázky a problémy</h2>
        <IonAccordionGroup multiple>
          <Section value="faq-old" title="Nevidím najnovšie zmeny">
            <p>
              Spevník sa po otvorení aktualizuje sám. Ak ste ho mali dlho otvorený na pozadí, zatvorte ho a
              otvorte znova, alebo obnovte stránku (potiahnutím dole či klávesom F5).
            </p>
          </Section>
          <Section value="faq-chords" title="Akordy nesedia nad textom">
            <p>
              Skontrolujte, či nemáte v telefóne nastavené veľmi veľké písmo alebo zväčšenie stránky. Ak je
              chyba len v jednej piesni, správca ju môže opraviť: v Chordasticu pieseň upraví, znova
              vyexportuje do HTML a pri úprave piesne vyberie nový súbor.
            </p>
          </Section>
          <Section value="faq-upload" title="Nahrávku sa nedarí nahrať">
            <ul>
              <li>Súbor musí mať najviac 4,5 MB a povolený formát (pozri vyššie).</li>
              <li>Musíte sa prihlásiť ako správca. Ak prihlásenie vypršalo, prihláste sa znova.</li>
              <li>Skontrolujte pripojenie na internet.</li>
            </ul>
          </Section>
          <Section value="faq-focus" title="Zmizlo spodné menu a tlačidlá">
            <p>
              Pravdepodobne sa zapol <strong>režim na hranie</strong>. Otvorte ľubovoľnú pieseň a podržte prst
              na texte asi 1 sekundu.
            </p>
          </Section>
          <Section value="faq-contact" title="Našli ste chybu v piesni alebo v aplikácii?">
            <p>Napíšte správcovi spevníka, ktorá pieseň a čo presne je zle. Pomôže aj snímka obrazovky.</p>
          </Section>
        </IonAccordionGroup>

        <p className="help-footer">
          <Icon icon={helpCircleOutline} /> Tento pomocník nájdete kedykoľvek cez ikonu otáznika na karte Piesne.
        </p>
      </IonContent>
    </IonPage>
  );
}
