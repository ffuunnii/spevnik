/** Lowercase and strip diacritics so "piesen" matches "Pieseň". */
export function normalizeForSearch(s: string): string {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

/** Slovak alphabetical order (ch after h, č after c, …). */
export const slovakCollator = new Intl.Collator('sk');

/** Splits a query into normalized words. */
export function searchTerms(query: string): string[] {
  return normalizeForSearch(query).split(/\s+/).filter(Boolean);
}

/** True when every term occurs in the (normalized) haystack, in any order. */
export function matchesAll(haystack: string, terms: string[]): boolean {
  return terms.every((t) => haystack.includes(t));
}
