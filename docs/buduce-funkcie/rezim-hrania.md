# Režim hrania

> **Stav:** návrh možnej budúcej funkcie, zatiaľ neimplementované.

Režim hrania nadväzuje na existujúci režim sústredenia (`SettingsContext.focusMode`, dlhé podržanie cez [src/hooks/useLongPress.ts](../../src/hooks/useLongPress.ts)). Skladá sa zo štyroch častí, ktoré fungujú spolu.

## a) Otáčanie stránok pedálom alebo klávesnicou (najspoľahlivejšie)

Bluetooth pedále na otáčanie stránok (AirTurn, PageFlip, lacné z Amazonu) sa správajú ako klávesnica a posielajú `PageDown`/`PageUp`, šípky alebo medzerník.

- Nový hook `src/hooks/usePageTurnKeys.ts`.
  - Aktívny je len vtedy, keď je stránka piesne viditeľná (`useIonViewDidEnter` / `useIonViewDidLeave`).
  - Ignoruje klávesy počas písania do vstupného poľa, keď je otvorené modálne okno alebo popover, a keď je otvorený projektor (ten si klávesy obsluhuje sám).
- **Dopredu:** `PageDown`, `ArrowDown`, `ArrowRight`, `Space`, `Enter`. Plynulo posunú obsah nadol o približne 85 % viditeľnej výšky, aby posledné riadky zostali na obrazovke pre orientáciu.
- **Späť:** `PageUp`, `ArrowUp`, `ArrowLeft`. Posunú nahor o rovnakú vzdialenosť.
- Výpočet posunu bude čistá funkcia v `src/lib/scroll.ts`:
  `nextScrollTarget(top, viewportHeight, scrollHeight, direction)` vráti cieľovú pozíciu alebo `'end'` / `'start'`. Funkcia dostane unit testy.

## b) Automatické posúvanie

- Nový hook `src/hooks/useAutoScroll.ts`. Posúva `IonContent.getScrollElement()` pomocou `requestAnimationFrame`.
- Rýchlosť sa zadáva v **riadkoch za minútu**, takže sedí pri akejkoľvek veľkosti písma; hook ju prepočíta na pixely podľa výšky riadku.
- Na konci piesne sa samo zastaví. Keď sa používateľ dotkne obrazovky alebo posunie ručne, pozastaví sa; ťuknutie ho znova spustí.
- Rýchlosť sa pamätá **pre každú pieseň zvlášť**, lebo piesne majú rôzne tempo. Na to sa [src/hooks/useTranspose.ts](../../src/hooks/useTranspose.ts) zovšeobecní na `usePerSongValue(key, songId, default)` a použije sa pre transpozíciu aj rýchlosť.
- Nový komponent `src/components/PlayBar.tsx`: malý plávajúci panel dole, viditeľný v režime hrania, s tlačidlami ▶/⏸, pomalšie −, aktuálna rýchlosť a rýchlejšie +. Panel sa stmieva rovnako ako ovládanie projektora (znovu použiť vzor stmievania z [src/components/Projector.tsx](../../src/components/Projector.tsx)).

## c) Obrazovka nezhasne

- Nový hook `src/hooks/useWakeLock.ts`. Kým je aktívny režim hrania alebo automatické posúvanie, volá `navigator.wakeLock.request('screen')` a po návrate na stránku (keď je opäť viditeľná) zámok znova získa.
- Podporované v Chrome/Androide a Safari na iOS 16.4+; inde nerobí nič.

## d) Celý playlist bez rúk

- Odkazy z `PlaylistDetail` pridajú k URL piesne `?playlist=<id>` (cez `SongListItem` v [src/components/SongList.tsx](../../src/components/SongList.tsx), pomocou nepovinnej vlastnosti `search`).
- Na konci piesne otvorí kláves dopredu na pedáli (alebo koniec automatického posúvania, po 3-sekundovom odpočte v paneli) ďalšiu pieseň z playlistu. Kláves späť úplne hore otvorí predchádzajúcu pieseň.
- Ak bola pieseň otvorená z playlistu, v hlavičke vedľa názvu sa zobrazí poradie, napr. „2/11“.

## Ako sa do režimu dostať a ako z neho odísť

- **Zapnutie:** popover „Zobrazenie“ ([src/components/SongDisplayOptions.tsx](../../src/components/SongDisplayOptions.tsx)) dostane novú položku **Režim hrania**, ktorá zapne režim sústredenia a zobrazí `PlayBar`. Doterajšie dlhé podržanie funguje ďalej.
- **Vypnutie:** dlhým podržaním ako doteraz, alebo tlačidlom ✕ na `PlayBar`.
