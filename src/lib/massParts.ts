import type { Category, Liturgy, MassPart, SeasonKey, Song, Subcategory } from '../types';
import { normalizeForSearch } from './search';

export const PART_LABELS: Record<MassPart, string> = {
  uvod: 'Úvod',
  kyrie: 'Pane, zmiluj sa',
  gloria: 'Glória',
  zalm: 'Žalm',
  aleluja: 'Aleluja',
  chvala: 'Chvála Ti, Kriste',
  obetovanie: 'Obetovanie',
  svaty: 'Svätý',
  otcenas: 'Otče náš',
  baranok: 'Baránok Boží',
  prijimanie: 'Prijímanie',
  zaver: 'Záver',
};

/** The season's own song category ("Adventné"…), matched by name. */
const SEASON_CATEGORY: Record<SeasonKey, string | null> = {
  advent: 'advent',
  christmas: 'vianoc',
  lent: 'postn',
  easter: 'velkonoc',
  ordinary: null,
};

/** Where a step's suggestions come from: song categories and Liturgické subcategories, by (normalized) name. */
interface Pool {
  categories?: string[];
  subcategories?: string[];
  /** Also suggest songs from the season's own category. */
  seasonal?: boolean;
}

export interface MassStep {
  part: MassPart;
  label: string;
  pool: Pool;
  /** Several songs (communion). */
  multiple?: boolean;
  /** Shown under the step title, e.g. why it is usually left out today. */
  hint?: string;
  /** Usually not sung today: the stepper offers it, but the generator leaves it out. */
  usuallySkipped?: boolean;
}

/** Categories are matched by the start of their normalized name, so renaming "Cez rok - úvod" slightly doesn't break it. */
const POOLS: Record<MassPart, Pool> = {
  uvod: { categories: ['cez rok - uvod'], seasonal: true },
  kyrie: { subcategories: ['pane, zmiluj sa'] },
  gloria: { subcategories: ['gloria'] },
  zalm: { categories: ['zalmy'] },
  aleluja: { subcategories: ['aleluja'] },
  chvala: { subcategories: ['chvala'] },
  obetovanie: { categories: ['cez rok - obetovanie'], seasonal: true },
  svaty: { subcategories: ['svaty'] },
  otcenas: { subcategories: ['otce nas'] },
  baranok: { subcategories: ['baranok'] },
  prijimanie: { categories: ['adoracne', 'cez rok - zvysok'], seasonal: true },
  zaver: { categories: ['marianske', 'cez rok - zvysok'], seasonal: true },
};

const ORDER: MassPart[] = ['uvod', 'kyrie', 'gloria', 'zalm', 'aleluja', 'obetovanie', 'svaty', 'otcenas', 'baranok', 'prijimanie', 'zaver'];

const isFeast = (liturgy: Pick<Liturgy, 'rank'> | null) => !!liturgy?.rank && /slávnosť|sviatok/i.test(liturgy.rank);

/**
 * The parts of a mass, in order, for the liturgical day. The Gloria is left out in Advent and
 * Lent (except on feasts and solemnities); in Lent the Alleluia becomes "Chvála Ti, Kriste".
 */
export function massSteps(liturgy: Pick<Liturgy, 'seasonKey' | 'rank'> | null): MassStep[] {
  const season = liturgy?.seasonKey ?? 'ordinary';
  const penitential = season === 'advent' || season === 'lent';
  return ORDER.map((p): MassStep => {
    const part: MassPart = p === 'aleluja' && season === 'lent' ? 'chvala' : p;
    const step: MassStep = { part, label: PART_LABELS[part], pool: POOLS[part] };
    if (part === 'gloria' && penitential && !isFeast(liturgy)) {
      step.usuallySkipped = true;
      step.hint = season === 'advent' ? 'V advente sa Glória nespieva (okrem sviatkov).' : 'V pôste sa Glória nespieva (okrem sviatkov).';
    }
    if (part === 'chvala') step.hint = 'V pôste sa namiesto Aleluja spieva Chvála Ti, Kriste.';
    if (part === 'zalm') {
      step.usuallySkipped = true;
      step.hint = 'Len ak žalm spieva zbor.';
    }
    if (part === 'prijimanie') {
      step.multiple = true;
      step.hint = 'Zvyčajne 2–3 piesne.';
    }
    return step;
  });
}

export interface Lookup {
  categories: Category[];
  subcategories: Subcategory[];
}

const nameMatches = (name: string, keys: string[]) => {
  const n = normalizeForSearch(name);
  return keys.some((k) => n.startsWith(k));
};

/** Category id of the season's own songs ("Adventné"…), if the songbook has one. */
export function seasonalCategoryId(season: SeasonKey | undefined, lookup: Lookup): number | null {
  const key = season && SEASON_CATEGORY[season];
  if (!key) return null;
  return lookup.categories.find((c) => nameMatches(c.name, [key]))?.id ?? null;
}

/** Songs suggested for a step: its categories/subcategories, plus the season's category. */
export function stepPool(step: Pick<MassStep, 'pool'>, songs: Song[], lookup: Lookup, season?: SeasonKey): Song[] {
  const { pool } = step;
  const cats = new Set(lookup.categories.filter((c) => nameMatches(c.name, pool.categories ?? [])).map((c) => c.id));
  const subs = new Set(lookup.subcategories.filter((s) => nameMatches(s.name, pool.subcategories ?? [])).map((s) => s.id));
  const seasonal = pool.seasonal ? seasonalCategoryId(season, lookup) : null;
  if (seasonal !== null) cats.add(seasonal);
  return songs.filter((s) => cats.has(s.category_id) || (s.subcategory_id !== null && subs.has(s.subcategory_id)));
}

/** "Žalm 89", "Ž 89", "Nebesia ti rozpovedia - Ž19" → 89 / 19. */
export function psalmNumber(songName: string): number | null {
  const m = /(?:^|[\s(-])(?:Žalm|Ž)\s*(\d{1,3})\b/i.exec(songName);
  return m ? Number(m[1]) : null;
}

/** The part a song of an older playlist (without stored parts) was most likely sung at. */
export function inferParts(songs: (Song | undefined)[], lookup: Lookup): (MassPart | null)[] {
  const bySub = new Map<number, MassPart>();
  for (const sub of lookup.subcategories) {
    const part = (Object.keys(POOLS) as MassPart[]).find((p) => nameMatches(sub.name, POOLS[p].subcategories ?? []));
    if (part) bySub.set(sub.id, part);
  }
  const psalms = new Set(lookup.categories.filter((c) => nameMatches(c.name, ['zalmy'])).map((c) => c.id));
  const fixed = songs.map((s): MassPart | null => {
    if (!s) return null;
    if (s.subcategory_id !== null && bySub.has(s.subcategory_id)) return bySub.get(s.subcategory_id)!;
    return psalms.has(s.category_id) ? 'zalm' : null;
  });
  // Free songs take their meaning from where they sit between the fixed parts.
  const first = fixed.findIndex((p) => p === 'kyrie' || p === 'gloria');
  const lastLiturgical = fixed.reduce((acc, p, i) => (p === 'baranok' || p === 'svaty' || p === 'otcenas' ? i : acc), -1);
  const lastIndex = songs.length - 1;
  return fixed.map((p, i) => {
    if (p || !songs[i]) return p;
    if (first !== -1 && i < first) return 'uvod';
    if (i === 0) return 'uvod';
    if (lastLiturgical !== -1 && i > lastLiturgical) return i === lastIndex ? 'zaver' : 'prijimanie';
    const before = fixed.slice(0, i).filter(Boolean).pop();
    if (before === 'aleluja' || before === 'chvala' || before === 'gloria' || before === 'zalm') return 'obetovanie';
    return null;
  });
}
