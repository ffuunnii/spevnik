import { IonButton, IonContent, IonInput, IonItem, IonList, IonNote, IonPage, IonSelect, IonSelectOption, useIonRouter, useIonViewWillEnter } from '@ionic/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { addSong, updateSong } from '../api';
import { PageHeader } from '../components/PageHeader';
import { useData } from '../context/DataContext';
import { useApiAction, useNotify } from '../hooks/useNotify';
import { parseChordastic } from '../lib/chordastic';
import type { Line } from '../types';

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
  const run = useApiAction();

  const existing = editId ? songById.get(editId) : undefined;

  // Ionic keeps pages alive – fill the form fresh on every visit.
  useIonViewWillEnter(() => {
    setName(existing?.name ?? '');
    setCategoryId(existing?.category_id ?? categories[0]?.id ?? null);
    setSubcategoryId(existing?.subcategory_id ?? null);
    setContent(null);
    setFileKey((k) => k + 1);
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
    if (!editId && !content) return notify.error(new Error('Vyberte HTML súbor s piesňou z programu Chordastic.'));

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
          : await addSong({ ...fields, content: content! });
        savedId = saved.id;
        await refresh();
      },
      editId ? 'Pieseň bola upravená' : 'Pieseň bola pridaná',
    );
    if (ok && savedId !== null) router.push(`/songs/${savedId}`, 'forward', 'replace');
  };

  const title = editId ? `Upraviť: ${existing?.name ?? ''}` : 'Pridať pieseň';

  return (
    <IonPage>
      <PageHeader title={title} backHref={editId ? `/songs/${editId}` : '/songs'} />
      <IonContent>
        <IonList>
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
