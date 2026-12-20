import { IonButton, IonContent, IonInput, IonItem, IonLabel, IonList, IonNote, IonPage, IonSegment, IonSegmentButton, IonSelect, IonSelectOption, IonTextarea, useIonRouter, useIonViewWillEnter } from '@ionic/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { addSong, updateSong } from '../api';
import { PageHeader } from '../components/PageHeader';
import { useData } from '../context/DataContext';
import { useApiAction, useNotify } from '../hooks/useNotify';
import { usePageTitle } from '../hooks/usePageTitle';
import { parseChordastic } from '../lib/chordastic';
import { textToContent } from '../lib/chordText';
import type { Line } from '../types';

/** Where a new song comes from: a Chordastic HTML export, or plain text (pasted or typed). */
type Source = 'file' | 'text';

/** Lyrics as song lines; empty lines at the start and end are dropped. */
function lyricsToContent(text: string): Line[] {
  const lines = textToContent(text.replace(/\t/g, '    '));
  while (lines.length && !lines[0].text.trim() && lines[0].chords.length === 0) lines.shift();
  while (lines.length && !lines[lines.length - 1].text.trim() && lines[lines.length - 1].chords.length === 0) lines.pop();
  return lines;
}

/** Add a new song (`/songadd`) or edit an existing one (`/songedit/:id`). */
export default function SongEdit() {
  const params = useParams();
  const editId = params.id ? Number(params.id) : null;
  const { categories, subcategories, songById, refresh } = useData();
  const router = useIonRouter();
  const notify = useNotify();

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [subcategoryId, setSubcategoryId] = useState<number | null>(null);
  const [content, setContent] = useState<Line[] | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [source, setSource] = useState<Source>('file');
  const [lyrics, setLyrics] = useState('');
  const run = useApiAction();

  const existing = editId ? songById.get(editId) : undefined;

  // Ionic keeps pages alive – fill the form fresh on every visit.
  useIonViewWillEnter(() => {
    setName(existing?.name ?? '');
    setCategoryId(existing?.category_id ?? categories[0]?.id ?? null);
    setSubcategoryId(existing?.subcategory_id ?? null);
    setContent(null);
    setFileKey((k) => k + 1);
    setLyrics('');
  }, [existing, categories]);

  // Opened via a direct link before the data arrived: fill the form once the song is known.
  useEffect(() => {
    if (existing) {
      setName((current) => current || existing.name);
      setSubcategoryId((current) => current ?? existing.subcategory_id);
    }
  }, [existing]);

  // Data may arrive after the page opened (direct link): fall back to it.
  const effectiveCategoryId = categoryId ?? existing?.category_id ?? categories[0]?.id ?? null;
  const categorySubcategories = subcategories.filter((s) => s.category_id === effectiveCategoryId);

  const readFile = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const parsed = parseChordastic(await file.text());
      setContent(parsed.content);
      if (!name.trim() || !editId) setName(parsed.name);
    } catch (err) {
      input.value = '';
      setContent(null);
      notify.error(err);
    }
  };

  const save = async () => {
    if (!effectiveCategoryId) return notify.error(new Error('Vyberte kategóriu.'));
    if (!name.trim()) return notify.error(new Error('Zadajte názov piesne.'));
    const fromText = !editId && source === 'text';
    const newContent = fromText ? lyricsToContent(lyrics) : content;
    if (fromText && !newContent?.length) return notify.error(new Error('Vložte text piesne.'));
    if (!editId && !newContent) return notify.error(new Error('Vyberte HTML súbor s piesňou z programu Chordastic.'));

    const fields = {
      name: name.trim(),
      category_id: effectiveCategoryId,
      subcategory_id: categorySubcategories.some((s) => s.id === subcategoryId) ? subcategoryId : null,
    };
    let savedId: number | null = null;
    const ok = await run(
      editId ? 'Ukladám pieseň…' : 'Pridávam pieseň…',
      async () => {
        const saved = editId
          ? await updateSong({ id: editId, ...fields, ...(content ? { content } : {}) })
          : await addSong({ ...fields, content: newContent! });
        savedId = saved.id;
        await refresh();
      },
      editId ? 'Pieseň bola upravená' : 'Pieseň bola pridaná',
    );
    if (!ok || savedId === null) return;
    // A song from plain text goes on to the chord editor: tap above a syllable to add a chord.
    router.push(fromText ? `/songchords/${savedId}` : `/songs/${savedId}`, 'forward', 'replace');
  };

  const title = editId ? `Upraviť: ${existing?.name ?? ''}` : 'Pridať pieseň';
  usePageTitle(title);

  return (
    <IonPage>
      <PageHeader title={title} backHref={editId ? `/songs/${editId}` : '/songs'} />
      <IonContent>
        {!editId && (
          <IonSegment className="ion-padding" value={source} onIonChange={(e) => setSource(e.detail.value as Source)}>
            <IonSegmentButton value="file">
              <IonLabel>Súbor z Chordasticu</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="text">
              <IonLabel>Text</IonLabel>
            </IonSegmentButton>
          </IonSegment>
        )}
        <IonList>
          {source === 'text' && !editId ? (
            <>
              <IonItem>
                <IonTextarea
                  className="lyrics-input"
                  label="Text piesne"
                  labelPlacement="stacked"
                  placeholder={'Vložte alebo napíšte text, sloha po slohe.\nPrázdny riadok oddeľuje slohy.'}
                  autoGrow
                  rows={10}
                  spellcheck={false}
                  value={lyrics}
                  onIonInput={(e) => setLyrics(e.detail.value ?? '')}
                />
              </IonItem>
              <IonNote className="ion-padding-horizontal form-hint">
                Akordy pridáte hneď po uložení: v editore akordov ťuknete nad slabiku a vyberiete akord. Ak vložíte text
                aj s akordmi nad riadkami, rozpoznajú sa samé.
              </IonNote>
            </>
          ) : (
            <>
              <IonItem>
                <input
                  key={fileKey}
                  type="file"
                  accept=".html,.htm,text/html"
                  onChange={(e) => void readFile(e.currentTarget)}
                  aria-label="HTML súbor z Chordasticu"
                />
              </IonItem>
              <IonNote className="ion-padding-horizontal form-hint">
                {editId
                  ? 'Text a akordy zostanú pôvodné. Opraviť ich môžete v editore akordov (tlačidlo nižšie), alebo ich nahradiť novým HTML exportom z Chordasticu.'
                  : 'Vyberte pieseň vyexportovanú z programu Chordastic ako HTML. Názov sa vyplní automaticky.'}
                {content && ` Načítaných riadkov: ${content.length}.`}
              </IonNote>
            </>
          )}
          <IonItem>
            <IonInput
              label="Názov piesne"
              labelPlacement="stacked"
              value={name}
              onIonInput={(e) => setName(e.detail.value ?? '')}
            />
          </IonItem>
          <IonItem>
            <IonSelect
              label="Kategória"
              labelPlacement="stacked"
              value={effectiveCategoryId}
              onIonChange={(e) => {
                setCategoryId(e.detail.value);
                setSubcategoryId(null);
              }}
            >
              {categories.map((c) => (
                <IonSelectOption key={c.id} value={c.id}>
                  {c.name}
                </IonSelectOption>
              ))}
            </IonSelect>
          </IonItem>
          {categorySubcategories.length > 0 && (
            <IonItem>
              <IonSelect
                label="Podkategória"
                labelPlacement="stacked"
                value={subcategoryId}
                onIonChange={(e) => setSubcategoryId(e.detail.value)}
              >
                <IonSelectOption value={null}>— bez podkategórie —</IonSelectOption>
                {categorySubcategories.map((s) => (
                  <IonSelectOption key={s.id} value={s.id}>
                    {s.name}
                  </IonSelectOption>
                ))}
              </IonSelect>
            </IonItem>
          )}
        </IonList>
        <IonButton className="ion-margin" expand="block" onClick={() => void save()}>
          {editId ? 'Uložiť zmeny' : 'Pridať pieseň'}
        </IonButton>
        {editId && (
          <IonButton className="ion-margin-horizontal" expand="block" fill="outline" routerLink={`/songchords/${editId}`}>
            Upraviť akordy a text
          </IonButton>
        )}
      </IonContent>
    </IonPage>
  );
}
