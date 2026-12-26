import { IonAccordion, IonAccordionGroup, IonContent, IonIcon, IonItem, IonLabel, IonPage } from '@ionic/react';
import {
  addOutline,
  arrowUndoOutline,
  checkmarkOutline,
  chevronBack,
  chevronForward,
  closeOutline,
  createOutline,
  diceOutline,
  documentTextOutline,
  ellipsisVertical,
  easelOutline,
  optionsOutline,
  helpCircleOutline,
  listOutline,
  logInOutline,
  musicalNote,
  musicalNotesOutline,
  personCircleOutline,
  printOutline,
  reorderThreeOutline,
  searchOutline,
  sparklesOutline,
  trashOutline,
} from 'ionicons/icons';
import type { ReactNode } from 'react';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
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
  usePageTitle('Pomocník');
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
              V hornej lište piesne kliknite na <Icon icon={optionsOutline} /> <strong>Zobrazenie</strong>. Zdola sa
              vysunie panel s nastaveniami (zavriete ho potiahnutím nadol alebo ťuknutím mimo neho):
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
            <p>
              Hore v playliste je <strong>prehľad omše</strong>: kto playlist pripravil a aký je liturgický deň
              podľa kalendára KBS (lc.kbs.sk):
            </p>
            <ul>
              <li>
                <strong>Farebný pruh</strong> na okraji ukazuje liturgickú farbu – fialová v advente a pôste,
                zelená cez rok, biela (zlatá) na Vianoce a Veľkú noc, červená na sviatky mučeníkov a Ducha Svätého,
                ružová na nedeľu Gaudete a Laetare.
              </li>
              <li>Názov dňa a liturgické obdobie, napr. „4. adventná nedeľa · Adventné obdobie“.</li>
              <li>
                <strong>Myšlienka omše</strong> – verš pred evanjeliom (pri Aleluja), napr. „Hľa, služobnica
                Pána, nech sa mi stane podľa tvojho slova.“
              </li>
              <li>
                <strong>Žalm dňa</strong> s refrénom a odkaz na všetky čítania. Pri omši v sobotu večer sa
                ukazujú čítania nedele.
              </li>
            </ul>
            <p>
              Ak niektoré piesne majú určenú časť omše (Úvod, Pane zmiluj sa, Prijímanie…), vidíte ju malým
              písmom nad piesňou aj v projektore.
            </p>
            <p>
              <strong>Zdieľanie:</strong> odkaz na pieseň alebo playlist poslaný cez WhatsApp, Messenger či
              Telegram ukáže náhľad s názvom piesne (alebo playlistu, dátumu a liturgického dňa).
            </p>
          </Section>

          <Section value="print" title="Tlač piesne alebo playlistu">
            <p>
              V piesni alebo v playliste kliknite vpravo hore na <Icon icon={ellipsisVertical} /> a zvoľte{' '}
              <Icon icon={printOutline} /> <strong>Tlačiť s akordmi</strong> alebo <Icon icon={documentTextOutline} />{' '}
              <strong>Tlačiť len text</strong> (pre spevákov). Vytlačí sa čistý čiernobiely text bez farieb a tlačidiel.
            </p>
            <p>
              Pieseň sa vytlačí tak, ako ju vidíte – v nastavenej transpozícii. Playlist vytlačí všetky piesne za sebou
              s časťami omše (Úvod, Glória…) a liturgickým dňom; každú pieseň v tónine, v ktorej ste ju naposledy
              mali na tomto zariadení. Pieseň sa podľa možnosti nerozdelí na dve strany.
            </p>
            <p>
              Na počítači funguje aj <strong>Ctrl+P</strong> v otvorenej piesni. V dialógu tlače si môžete vybrať aj{' '}
              <em>Uložiť ako PDF</em>.
            </p>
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

          <Section value="add-song" title="Pridanie novej piesne – podrobný návod (Chordastic)">
            <p>
              Pieseň pridáte na karte Piesne tlačidlom <Icon icon={addOutline} />. Sú dve možnosti:
            </p>
            <ul>
              <li>
                <strong>Text</strong> (najrýchlejšie, aj v mobile): vložte alebo napíšte text piesne, prázdny
                riadok oddeľuje slohy. Po uložení sa otvorí editor akordov – ťuknete nad slabiku a vyberiete akord
                (pozri <em>Úprava akordov a textu</em>). Ak vložíte text, ktorý už má akordy na riadkoch nad
                textom, rozpoznajú sa samé.
              </li>
              <li>
                <strong>Súbor z Chordasticu</strong>: pieseň pripravíte v programe <strong>Chordastic</strong> na
                počítači, uložíte ako HTML súbor a ten nahráte do spevníka. Postup je nižšie.
              </li>
            </ul>

            <h3 className="help-step">1. Stiahnite a nainštalujte Chordastic</h3>
            <ol>
              <li>
                Otvorte stránku{' '}
                <a href="https://www.chordastic.com" target="_blank" rel="noopener noreferrer">
                  www.chordastic.com
                </a>{' '}
                a kliknite na <em>Download</em>. Program je pre <strong>Windows</strong>.
              </li>
              <li>Spustite stiahnutý inštalátor a postupujte podľa pokynov (stačí stále klikať na Ďalej).</li>
              <li>Program spustíte z ponuky Štart, ikona sa volá Chordastic.</li>
            </ol>
            <p className="help-note">
              Bezplatná verzia programu dovolí mať v jeho databáze najviac 25 piesní. To nevadí: pieseň, ktorú už
              máte vyexportovanú a nahratú v spevníku, môžete z Chordasticu vymazať a urobiť miesto pre ďalšie.
            </p>

            <h3 className="help-step">2. Napíšte pieseň</h3>
            <ol>
              <li>
                V programe zvoľte <em>New Song…</em> (Nová pieseň). Vyplňte <strong>Title</strong> (názov) – bez
                neho sa pieseň nedá uložiť. Polia Artist, Composer a Writer môžete nechať prázdne.
              </li>
              <li>
                Napíšte alebo vložte text piesne. Ak text už máte inde (web, Word), skopírujte ho a použite{' '}
                <em>Paste From ClipBoard</em>.
              </li>
              <li>
                Čísla slôh píšte priamo do textu, napr. <code>1.</code>, <code>2.</code>, a refrén označte{' '}
                <code>R:</code> alebo <code>Ref.:</code> na začiatku riadku.
              </li>
              <li>
                <strong>Medzi slohami nechajte prázdny riadok.</strong> Medzi väčšími časťami (napr. slohou a
                refrénom) môžete nechať dva prázdne riadky – projektor ich potom zobrazí na samostatných
                snímkach.
              </li>
              <li>
                Akordy pridávajte nad konkrétnu slabiku, ku ktorej patria. Akord píšte v{' '}
                <strong>anglickom značení</strong>, ako ho ponúka Chordastic (B, Bm, B7…). Pri nahratí do spevníka
                sa automaticky prepíše na slovenské: B → H, Bm → Hm, B♭ → B.
              </li>
              <li>
                Ak sa refrén opakuje, zapnite v nastaveniach{' '}
                <em>Automatic add chords when lyrics lines are the same</em> – rovnaké riadky dostanú akordy
                automaticky.
              </li>
              <li>
                Pieseň nastavte v tónine, v ktorej ju bežne spievate. Netreba robiť viac verzií – každý si ju v
                spevníku vie transponovať sám.
              </li>
            </ol>

            <h3 className="help-step">3. Uložte pieseň ako HTML</h3>
            <ol>
              <li>
                Zvoľte <em>Export Song</em> → <em>Export as…</em> → <strong>Save song as HTML</strong>. Program
                pred exportom pieseň sám uloží.
              </li>
              <li>
                Súbor pomenujte podľa názvu piesne, napr. <code>Ako jeleň.html</code>.
              </li>
              <li>
                Ukladajte ho do priečinka s piesňami <strong>podľa kategórie</strong> (napr.{' '}
                <code>adventné</code>, <code>vianočné</code>, <code>žalmy</code>…). Tieto súbory si nechajte – budete ich potrebovať, ak
                bude treba pieseň neskôr opraviť.
              </li>
            </ol>
            <p className="help-note">
              Nevyberajte <em>Save song as Text</em> ani <em>chordPro</em> – spevník vie načítať iba HTML z
              Chordasticu. HTML súbor ani neotvárajte a neukladajte vo Worde či Google Dokumentoch, zmenil by sa
              jeho formát.
            </p>

            <h3 className="help-step">4. Nahrajte pieseň do spevníka</h3>
            <ol>
              <li>
                Prihláste sa (karta <Icon icon={logInOutline} /> <strong>Prihlásiť</strong>).
              </li>
              <li>
                Na karte <Icon icon={musicalNotesOutline} /> <strong>Piesne</strong> kliknite na okrúhle tlačidlo{' '}
                <Icon icon={addOutline} /> vpravo dole.
              </li>
              <li>
                Kliknite na výber súboru a nájdite uložený HTML súbor. Názov piesne sa vyplní automaticky – môžete
                ho upraviť (napr. doplniť začiatok textu do zátvorky, ak existuje viac piesní s rovnakým názvom).
              </li>
              <li>Vyberte kategóriu a ak ich má, aj podkategóriu.</li>
              <li>
                Kliknite na <em>Pridať pieseň</em>. Spevník otvorí hotovú pieseň.
              </li>
            </ol>
            <p>Nahrávať môžete aj z mobilu, ak máte HTML súbor uložený v telefóne (napr. poslaný e-mailom).</p>

            <h3 className="help-step">5. Skontrolujte výsledok</h3>
            <ul>
              <li>Sedia akordy nad správnymi slabikami? Prečítajte aspoň prvú slohu a refrén.</li>
              <li>
                Vyskúšajte <Icon icon={optionsOutline} /> <strong>Zobrazenie</strong> → transpozíciu a{' '}
                <Icon icon={easelOutline} /> projektor, či sa slohy delia rozumne.
              </li>
              <li>
                <strong>Treba niečo opraviť?</strong> Drobnosti (akord, preklep v texte) opravíte priamo v spevníku –
                pozri <em>Úprava akordov a textu</em> nižšie. Väčšie zmeny môžete urobiť v Chordasticu, znova
                pieseň vyexportovať do HTML, v spevníku otvoriť <Icon icon={ellipsisVertical} /> → <strong>Upraviť
                pieseň</strong> a vybrať nový súbor. Nahrávky, noty a zaradenie v playlistoch zostanú zachované.
                Pieseň nemažte a nepridávajte nanovo – stratili by ste ich.
              </li>
            </ul>

            <h3 className="help-step">6. Doplňte nahrávky a noty (nepovinné)</h3>
            <p>
              Pod textom piesne môžete pridať nahrávky jednotlivých hlasov alebo noty – pozri časť{' '}
              <em>Nahrávky a noty</em> nižšie.
            </p>

            <h3 className="help-step">7. Keď niečo nejde</h3>
            <ul>
              <li>
                <strong>„Súbor nevyzerá ako HTML export z programu Chordastic.“</strong> Súbor bol uložený ako text
                alebo chordPro, alebo bol otvorený a znova uložený v inom programe (Word, Google Dokumenty). Otvorte
                pieseň v Chordasticu a vyexportujte ju znova cez <em>Save song as HTML</em>.
              </li>
              <li>
                <strong>Akordy sú posunuté.</strong> V texte boli tabulátory alebo viacnásobné medzery skopírované z
                webu. V Chordasticu ich nahraďte obyčajnými medzerami a akordy umiestnite znova.
              </li>
              <li>
                <strong>Súbory .docx</strong> (Word) sa ako pieseň nahrať nedajú. Môžete ich však pridať k piesni
                ako <em>noty</em>.
              </li>
              <li>
                <strong>Chordastic nedovolí pridať ďalšiu pieseň</strong> – narazili ste na limit 25 piesní (pozri
                bod 1).
              </li>
            </ul>
          </Section>

          <Section value="edit-song" title="Úprava a vymazanie piesne">
            <p>
              V hornej lište otvorenej piesne kliknite na <Icon icon={ellipsisVertical} /> <strong>Viac</strong>.
              Ponúkne sa:
            </p>
            <ul>
              <li>
                <strong>Pridať do playlistu</strong> (pozri nižšie),
              </li>
              <li>
                <strong>Upraviť akordy a text</strong> – oprava akordov a textu priamo v spevníku (pozri nižšie),
              </li>
              <li>
                <strong>Upraviť pieseň</strong> – zmena názvu, kategórie a podkategórie. Ak vyberiete nový HTML
                súbor z Chordasticu, nahradí sa aj text a akordy. Inak zostanú pôvodné.
              </li>
              <li>
                <strong>Vymazať pieseň</strong> – vymaže pieseň aj s jej nahrávkami a notami a odstráni ju zo
                všetkých playlistov. Pred vymazaním sa aplikácia opýta na potvrdenie.
              </li>
            </ul>
          </Section>

          <Section value="edit-chords" title="Úprava akordov a textu (aj v mobile)">
            <p>
              Otvorte pieseň a kliknite na <Icon icon={ellipsisVertical} /> → <strong>Upraviť akordy a text</strong>.
              Hore si vyberiete jeden z dvoch spôsobov:
            </p>
            <h3 className="help-step">Akordy – ťukaním (najpohodlnejšie v mobile)</h3>
            <ul>
              <li>
                <strong>Ťuknite na slabiku</strong>, nad ktorú chcete dať akord, alebo priamo na akord, ktorý chcete
                zmeniť. Vybrané miesto sa zvýrazní a dole sa objaví klávesnica akordov.
              </li>
              <li>
                Najrýchlejšie je ťuknúť na niektorý z <strong>akordov, ktoré už pieseň používa</strong> (prvý riadok
                klávesnice, najčastejšie sú prvé).
              </li>
              <li>
                Nový akord poskladáte z tónu (C D E F G A H B), prípony (m, číslice 0–9, maj7, sus4, dim…) a
                znamienka, napr. C4, Hm7 alebo A4-3. Znamienko <strong>#</strong> alebo <strong>♭</strong> môžete
                stlačiť kedykoľvek – vždy sa pridá k tónu (Dm a # dá D#m); druhé stlačenie ho zruší. Znamienko{' '}
                <strong>-</strong> znižuje tón v akorde, napr. C7-5. Po stlačení <strong>/</strong> ďalší tón pridá
                basový tón, napr. D/F#. Tlačidlom ⌨ akord napíšete obyčajnou klávesnicou.
              </li>
              <li>
                Šípkami <Icon icon={chevronBack} /> <Icon icon={chevronForward} /> akord posuniete o jeden znak,{' '}
                <Icon icon={trashOutline} /> ho vymaže, <Icon icon={checkmarkOutline} /> výber zavrie.
              </li>
              <li>
                Dlhé riadky sa tu nezalamujú – posuňte ich prstom do strany. Zalomenie na stránke piesne sa
                prispôsobí samo.
              </li>
            </ul>
            <h3 className="help-step">Text – ako v poznámkovom bloku</h3>
            <p>
              Celá pieseň ako obyčajný text: akordy na samostatnom riadku nad slabikami, zarovnané medzerami. Tu
              opravíte aj <strong>preklepy v texte</strong>, pridáte alebo zmažete riadky. Riadok s akordmi smie
              obsahovať len akordy, inak sa považuje za text.
            </p>
            <p>
              Tlačidlom <Icon icon={arrowUndoOutline} /> vrátite poslednú zmenu. Nič sa neuloží, kým nekliknete na{' '}
              <strong>Uložiť</strong>. Krížikom <Icon icon={closeOutline} /> úpravy zahodíte. Transpozícia sa v
              editore neprejaví – vždy upravujete pôvodnú tóninu.
            </p>
          </Section>

          <Section value="files" title="Nahrávky a noty – pridanie, premenovanie, poradie, vymazanie">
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
              <Icon icon={reorderThreeOutline} /> vedľa položky. Ceruzkou <Icon icon={createOutline} /> položku premenujete
              (napr. oprava preklepu – súbor zostane ten istý), ikonou <Icon icon={trashOutline} /> ju vymažete.
            </p>
          </Section>

          <Section value="manage-playlists" title="Vytvorenie a úprava playlistu">
            <p>
              <strong>Nový playlist:</strong> na karte Playlisty kliknite na <Icon icon={addOutline} />, zadajte
              názov a vyberte dátum a čas. Predvolená je najbližšia nedeľa o 9:00. Potom sa otvorí{' '}
              <strong>sprievodca omšou</strong> (nižšie) – krížikom ho môžete zavrieť a piesne pridať inak.
            </p>
            <p>
              <strong>Sprievodca omšou:</strong> prejde časti omše jednu po druhej – Úvod, Pane zmiluj sa, Glória,
              Žalm, Aleluja, Obetovanie, Svätý, Otče náš, Baránok Boží, Prijímanie a Záver. Pri každej ponúkne
              piesne, ktoré sa k nej hodia (aj piesne aktuálneho obdobia, napr. adventné), a pri každej ukáže,
              kedy sa naposledy spievala. Podľa liturgického dňa vie, že v advente a pôste sa Glória nespieva a v
              pôste sa namiesto Aleluja spieva Chvála Ti, Kriste. Na Prijímanie môžete vybrať viac piesní. Časť,
              ktorú nechcete, preskočíte. Na konci skontrolujete prehľad a playlist uložíte. Sprievodcu spustíte aj
              v hotovom playliste tlačidlom <Icon icon={sparklesOutline} /> <strong>Sprievodca omšou</strong>.
            </p>
            <p>
              <strong>Vygenerovať omšu</strong> <Icon icon={diceOutline} /> (pre zábavu): sprievodca vyberie celú
              omšu náhodne – uprednostní piesne, ktoré sa v danej časti spievajú často, a vynechá piesne z
              posledných troch týždňov. Výsledok môžete pred uložením ľubovoľne zmeniť.
            </p>
            <p>
              <strong>Pridanie viacerých piesní naraz:</strong> v playliste kliknite na{' '}
              <Icon icon={addOutline} /> <strong>Pridať piesne</strong>, vyhľadajte a zaškrtnite piesne a kliknite
              na <em>Pridať</em>.
            </p>
            <p>
              <strong>Pridanie piesne zo stránky piesne:</strong> otvorte pieseň, hore kliknite na{' '}
              <Icon icon={ellipsisVertical} /> → <strong>Pridať do playlistu</strong> a vyberte playlist. Piesne,
              ktoré už v playliste sú, majú zelenú značku. Prvá karta <em> Nový playlist</em> vytvorí nový playlist
              rovno s touto piesňou.
            </p>
            <p>
              <strong>Premenovanie a zmena dátumu:</strong> v playliste kliknite na ceruzku{' '}
              <Icon icon={createOutline} /> v prehľade (alebo <Icon icon={ellipsisVertical} /> →{' '}
              <em>Upraviť názov a dátum</em>).
            </p>
            <p>
              <strong>Duplikovanie:</strong> <Icon icon={ellipsisVertical} /> → <em>Duplikovať playlist</em>{' '}
              vytvorí kópiu so všetkými piesňami, predvolene na najbližšiu nedeľu. Hodí sa, keď sa omša
              opakuje.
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
              <Icon icon={trashOutline} /> pri playliste, alebo v detaile playlistu v ponuke
              <Icon icon={ellipsisVertical} /> zvoľte <em>Vymazať playlist</em>. Ak ste ho vymazali omylom, ťuknite
              hneď na <em>Späť</em> v správe dole. Neskôr ho vie obnoviť správca spevníka – vymazané playlisty
              sa nestrácajú.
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
