// ---------------------------------------------------------------------------
// Wiederholen nach dem Leitner-System (Karteikasten mit 5 Fächern).
//
// Jede Aufgabe liegt in einem Fach. Richtig beantwortet → ein Fach weiter,
// falsch → zurück in Fach 1. Je höher das Fach, desto länger dauert es bis
// zur nächsten Wiederholung. So kommen schwierige Aufgaben oft dran, Gekonntes selten.
//
//   Fach:            1    2    3    4    5
//   Wieder fällig:   1    2    4    8   16  Tage später
// ---------------------------------------------------------------------------
import { addDays, daysBetween } from './dates';

export const INTERVALLE = [1, 2, 4, 8, 16] as const;
export const MAX_FACH = INTERVALLE.length;

/** Die Leitner-Felder einer Aufgabe. */
export interface LeitnerStand {
  /** Fach 1 bis 5 */
  box: number;
  /** Ab diesem Tag ("JJJJ-MM-TT") wieder fällig */
  due: string;
}

/** Statistikdaten, die für die Auswahl gebraucht werden. */
export interface TaskStand extends LeitnerStand {
  seen: number;
  wrong: number;
}

/**
 * Neuer Stand nach einer Antwort.
 * Beim allerersten Mal: richtig → Fach 2, falsch → Fach 1.
 */
export function nextLeitner(prev: { box: number } | undefined, correct: boolean, today: string): LeitnerStand {
  let box: number;
  if (!prev) box = correct ? 2 : 1;
  else box = correct ? Math.min(prev.box + 1, MAX_FACH) : 1;
  return { box, due: addDays(today, INTERVALLE[box - 1]) };
}

export function isDue(stand: LeitnerStand, today: string): boolean {
  return daysBetween(stand.due, today) >= 0;
}

/** Fehlerquote 0 bis 1 (0, wenn noch nie beantwortet). */
export function fehlerquote(stand: { seen: number; wrong: number }): number {
  return stand.seen === 0 ? 0 : stand.wrong / stand.seen;
}

/**
 * Wählt fällige Aufgaben für eine Wiederholung aus.
 * Reihenfolge: niedrigstes Fach zuerst, dann am längsten überfällig, dann höchste Fehlerquote.
 * @param verfuegbar nur Aufgaben, die es im Content (noch) gibt
 */
export function selectReview(
  stats: Record<string, TaskStand>,
  verfuegbar: Set<string>,
  today: string,
  limit = 10,
): string[] {
  return Object.entries(stats)
    .filter(([key, s]) => verfuegbar.has(key) && isDue(s, today))
    .sort(
      ([, a], [, b]) =>
        a.box - b.box || a.due.localeCompare(b.due) || fehlerquote(b) - fehlerquote(a),
    )
    .slice(0, limit)
    .map(([key]) => key);
}

/** Die schwächsten Aufgaben (mindestens einmal falsch), unabhängig davon, ob sie fällig sind. */
export function selectWeakest(stats: Record<string, TaskStand>, verfuegbar: Set<string>, limit = 10): string[] {
  return Object.entries(stats)
    .filter(([key, s]) => verfuegbar.has(key) && s.wrong > 0)
    .sort(([, a], [, b]) => fehlerquote(b) - fehlerquote(a) || a.box - b.box || b.wrong - a.wrong)
    .slice(0, limit)
    .map(([key]) => key);
}

/** Anzahl Aufgaben pro Fach (Index 0 = Fach 1). */
export function boxCounts(stats: Record<string, TaskStand>, verfuegbar: Set<string>): number[] {
  const counts: number[] = Array(MAX_FACH).fill(0);
  for (const [key, s] of Object.entries(stats)) {
    if (verfuegbar.has(key)) counts[Math.min(Math.max(s.box, 1), MAX_FACH) - 1]++;
  }
  return counts;
}

/** Wie viele Aufgaben sind heute fällig? */
export function dueCount(stats: Record<string, TaskStand>, verfuegbar: Set<string>, today: string): number {
  return Object.entries(stats).filter(([key, s]) => verfuegbar.has(key) && isDue(s, today)).length;
}

/** Nächster Tag, an dem etwas fällig wird (oder null, wenn nichts gespeichert ist). */
export function nextDueDate(stats: Record<string, TaskStand>, verfuegbar: Set<string>): string | null {
  const daten = Object.entries(stats)
    .filter(([key]) => verfuegbar.has(key))
    .map(([, s]) => s.due)
    .sort();
  return daten[0] ?? null;
}
