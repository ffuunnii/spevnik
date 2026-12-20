import { describe, expect, it } from 'vitest';
import type { Category, Playlist, Song, Subcategory } from '../types';
import { generateMass, recentSongIds } from './generateMass';
import { inferParts, massSteps, psalmNumber, stepPool } from './massParts';
import { appendSongs, fromItems, moveItem, removeItemAt, toItems } from './playlistItems';

const categories: Category[] = [
  { id: 1, name: 'Adoračné', color: null, has_subcategories: false },
  { id: 2, name: 'Adventné', color: null, has_subcategories: false },
  { id: 3, name: 'Cez rok - obetovanie', color: null, has_subcategories: false },
  { id: 4, name: 'Cez rok - úvod', color: null, has_subcategories: false },
  { id: 5, name: 'Cez rok - zvyšok', color: null, has_subcategories: false },
  { id: 7, name: 'Liturgické', color: null, has_subcategories: true },
  { id: 8, name: 'Mariánske', color: null, has_subcategories: false },
  { id: 13, name: 'Žalmy', color: null, has_subcategories: false },
];
const subcategories: Subcategory[] = [
  ['Pane, zmiluj sa', 1],
  ['Gloria', 2],
  ['Aleluja', 3],
  ['Chvála Ti Kriste', 4],
  ['Svätý', 5],
  ['Otče náš', 6],
  ['Baránok Boží', 7],
].map(([name, id]) => ({ id: id as number, name: name as string, category_id: 7, view_order: id as number, color: null }));
const lookup = { categories, subcategories };

let nextId = 1;
const song = (name: string, category_id: number, subcategory_id: number | null = null): Song => ({
  id: nextId++,
  name,
  category_id,
  subcategory_id,
  content: [],
});
const songs = [
  song('Úvodná', 4),
  song('Adventná', 2),
  song('Kyrie', 7, 1),
  song('Glória', 7, 2),
  song('Aleluja', 7, 3),
  song('Chvála', 7, 4),
  song('Obeta', 3),
  song('Svätý', 7, 5),
  song('Otče náš', 7, 6),
  song('Baránok', 7, 7),
  song('Adorácia 1', 1),
  song('Adorácia 2', 1),
  song('Zvyšok', 5),
  song('Mariánska', 8),
  song('Žalm 89', 13),
];
const byName = (n: string) => songs.find((s) => s.name === n)!;

describe('mass steps', () => {
  it('drops the Gloria in Advent and swaps the Alleluia in Lent', () => {
    const advent = massSteps({ seasonKey: 'advent', rank: null });
    expect(advent.find((s) => s.part === 'gloria')?.usuallySkipped).toBe(true);
    expect(massSteps({ seasonKey: 'advent', rank: 'slávnosť' }).find((s) => s.part === 'gloria')?.usuallySkipped).toBeUndefined();
    const lent = massSteps({ seasonKey: 'lent', rank: null }).map((s) => s.part);
    expect(lent).toContain('chvala');
    expect(lent).not.toContain('aleluja');
    expect(massSteps(null).map((s) => s.part)).toEqual(['uvod', 'kyrie', 'gloria', 'zalm', 'aleluja', 'obetovanie', 'svaty', 'otcenas', 'baranok', 'prijimanie', 'zaver']);
  });

  it('suggests seasonal songs where they fit', () => {
    const uvod = massSteps({ seasonKey: 'advent', rank: null })[0];
    expect(stepPool(uvod, songs, lookup, 'advent').map((s) => s.name)).toEqual(['Úvodná', 'Adventná']);
    expect(stepPool(uvod, songs, lookup, 'ordinary').map((s) => s.name)).toEqual(['Úvodná']);
    const kyrie = massSteps(null)[1];
    expect(stepPool(kyrie, songs, lookup).map((s) => s.name)).toEqual(['Kyrie']);
  });

  it('reads psalm numbers from song names', () => {
    expect(psalmNumber('Žalm 89')).toBe(89);
    expect(psalmNumber('Žalm 23 (Pán je môj pastier)')).toBe(23);
    expect(psalmNumber('Nebesia ti rozpovedia - Ž19')).toBe(19);
    expect(psalmNumber('Žalm (Spievajme)')).toBeNull();
    expect(psalmNumber('Ako jeleň')).toBeNull();
  });

  it('infers the parts of an older playlist', () => {
    const list = ['Úvodná', 'Kyrie', 'Aleluja', 'Obeta', 'Svätý', 'Baránok', 'Adorácia 1', 'Adorácia 2', 'Mariánska'].map(byName);
    expect(inferParts(list, lookup)).toEqual(['uvod', 'kyrie', 'aleluja', 'obetovanie', 'svaty', 'baranok', 'prijimanie', 'prijimanie', 'zaver']);
  });
});

describe('playlist items', () => {
  const playlist = { song_ids: [1, 2, 3], parts: ['uvod', null, 'zaver'] as Playlist['parts'] };

  it('keeps parts aligned through every change', () => {
    const items = toItems(playlist);
    expect(fromItems(moveItem(items, 0, 2))).toEqual({ song_ids: [2, 3, 1], parts: [null, 'zaver', 'uvod'] });
    expect(fromItems(removeItemAt(items, 0))).toEqual({ song_ids: [2, 3], parts: [null, 'zaver'] });
    expect(fromItems(appendSongs(items, [3, 4, 4], 'prijimanie'))).toEqual({ song_ids: [1, 2, 3, 4], parts: ['uvod', null, 'zaver', 'prijimanie'] });
  });

  it('treats missing or broken parts as no labels', () => {
    expect(fromItems(toItems({ song_ids: [1, 2], parts: null }))).toEqual({ song_ids: [1, 2], parts: null });
    expect(toItems({ song_ids: [1, 2], parts: ['uvod'] })[0].part).toBeNull();
  });
});

describe('generate mass', () => {
  const sunday = '2026-12-20T09:00:00';
  const lastWeek: Playlist = { id: 1, name: 'x', date: '2026-12-13T09:00:00', song_ids: [byName('Adorácia 1').id], user_id: 1 };

  it('leaves out songs from the last three weeks', () => {
    expect(recentSongIds([lastWeek], sunday)).toEqual(new Set([byName('Adorácia 1').id]));
    expect(recentSongIds([{ ...lastWeek, date: '2026-11-01T09:00:00' }], sunday).size).toBe(0);
  });

  it('builds a mass for the season', () => {
    const items = generateMass({ ...lookup, songs, playlists: [lastWeek], date: sunday, liturgy: { seasonKey: 'advent', rank: null }, random: () => 0 });
    const parts = items.map((i) => i.part);
    expect(parts).toEqual(['uvod', 'kyrie', 'aleluja', 'obetovanie', 'svaty', 'otcenas', 'baranok', 'prijimanie', 'prijimanie', 'zaver']);
    expect(new Set(items.map((i) => i.songId)).size).toBe(items.length);
    // Adorácia 1 was sung last week.
    const communion = items.filter((i) => i.part === 'prijimanie').map((i) => i.songId);
    expect(communion).not.toContain(byName('Adorácia 1').id);
  });
});
