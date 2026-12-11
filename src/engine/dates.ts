// Datumshilfen. Tage werden als Text "JJJJ-MM-TT" in ORTSZEIT gespeichert,
// damit "heute" so gilt, wie du es auf deiner Uhr siehst.

/** Heutiges Datum (bzw. das von "date") als "JJJJ-MM-TT" in Ortszeit. */
export function toDayString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Anzahl Tage von a bis b (b später = positiv).
 * Rechnet über UTC, damit Sommer-/Winterzeit-Umstellungen nicht stören.
 */
export function daysBetween(a: string, b: string): number {
  const toUtc = (s: string) => {
    const [y, m, d] = s.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((toUtc(b) - toUtc(a)) / 86_400_000);
}

/** Lesbares Datum, z. B. "heute", "gestern", "morgen" oder "Mo., 14.12." */
export function formatDay(day: string, today: string): string {
  const diff = daysBetween(today, day);
  if (diff === 0) return 'heute';
  if (diff === 1) return 'morgen';
  if (diff === -1) return 'gestern';
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('de-DE', {
    weekday: 'short',
    day: 'numeric',
    month: 'numeric',
    timeZone: 'UTC',
  });
}

/** Datum "tage" Tage nach (oder bei negativer Zahl vor) "day". */
export function addDays(day: string, tage: number): string {
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + tage));
  return date.toISOString().slice(0, 10);
}
