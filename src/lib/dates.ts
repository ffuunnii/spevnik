import { DateTime } from 'luxon';

/**
 * Playlist dates are stored as wall-clock time without a timezone ("2025-05-04T10:00:00"):
 * a service at 10:00 is at 10:00 wherever you open the app. Older API versions appended "Z",
 * which is ignored here for the same reason.
 */
export function parseWallClock(value: string): DateTime {
  return DateTime.fromISO(value.replace(/(\.\d+)?Z$/, ''));
}

export function toWallClock(dt: DateTime): string {
  return dt.toFormat("yyyy-MM-dd'T'HH:mm:ss");
}

/** Normalizes a value from IonDatetime (which may carry an offset) to wall-clock format. */
export function datetimeInputToWallClock(value: string): string {
  return toWallClock(DateTime.fromISO(value));
}

export function formatPlaylistDate(value: string): string {
  return parseWallClock(value).toFormat('d. M. yyyy – HH:mm');
}

export function isToday(value: string, now: DateTime<boolean> = DateTime.now()): boolean {
  return parseWallClock(value).hasSame(now, 'day');
}

export function isPast(value: string, now: DateTime<boolean> = DateTime.now()): boolean {
  return parseWallClock(value) < now.startOf('day');
}

/** Default for a new playlist: the next Sunday (a week ahead if today is Sunday) at 09:00, the main choir mass. */
export function nextSundayMorning(now: DateTime<boolean> = DateTime.now()): string {
  const daysAhead = 7 - now.weekday || 7;
  return toWallClock(now.plus({ days: daysAhead }).set({ hour: 9, minute: 0, second: 0, millisecond: 0 }));
}

export function byDateDesc(a: { date: string }, b: { date: string }): number {
  return parseWallClock(b.date).toMillis() - parseWallClock(a.date).toMillis();
}
