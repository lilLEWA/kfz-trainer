// ---------------------------------------------------------------------------
// Streak = Anzahl Tage in Folge, an denen mindestens eine Lektion abgeschlossen wurde.
//
// Streak-Schutz: Einmal innerhalb von 7 Tagen darf ein einzelner Tag fehlen,
// ohne dass die Serie reißt. Der verpasste Tag zählt dabei nicht mit.
// ---------------------------------------------------------------------------
import { addDays, daysBetween } from './dates';

export interface StreakState {
  current: number;
  longest: number;
  /** Letzter Tag mit Aktivität ("JJJJ-MM-TT"), oder null wenn noch nie. */
  lastActiveDate: string | null;
  /** Der zuletzt "verziehene" Tag, oder null. */
  lastFreezeDate: string | null;
}

export const emptyStreak: StreakState = { current: 0, longest: 0, lastActiveDate: null, lastFreezeDate: null };

/** Abstand zwischen zwei Schutz-Einsätzen in Tagen. */
export const FREEZE_INTERVAL = 7;

/** Darf der Tag "missedDay" verziehen werden? */
export function freezeAvailable(state: StreakState, missedDay: string): boolean {
  return state.lastFreezeDate === null || daysBetween(state.lastFreezeDate, missedDay) >= FREEZE_INTERVAL;
}

/** Wird aufgerufen, wenn heute eine Lektion abgeschlossen wurde. */
export function recordActivity(state: StreakState, today: string): StreakState {
  if (state.lastActiveDate === null) {
    return { ...state, current: 1, longest: Math.max(state.longest, 1), lastActiveDate: today };
  }
  const gap = daysBetween(state.lastActiveDate, today);
  // Heute schon gezählt – oder die Uhr wurde zurückgestellt: nichts ändern.
  if (gap <= 0) return state;

  let current: number;
  let lastFreezeDate = state.lastFreezeDate;
  if (gap === 1) {
    current = state.current + 1; // gestern aktiv → Serie geht weiter
  } else if (gap === 2 && freezeAvailable(state, addDays(today, -1))) {
    current = state.current + 1; // genau ein Tag verpasst, Schutz greift
    lastFreezeDate = addDays(today, -1);
  } else {
    current = 1; // Serie gerissen, heute beginnt eine neue
  }
  return { current, longest: Math.max(state.longest, current), lastActiveDate: today, lastFreezeDate };
}

/**
 * Welche Zahl soll angezeigt werden? Die gespeicherte Serie kann veraltet sein
 * (z. B. drei Tage nicht geöffnet) – dann ist sie in Wahrheit schon 0.
 */
export function displayedStreak(state: StreakState, today: string): number {
  if (state.lastActiveDate === null) return 0;
  const gap = daysBetween(state.lastActiveDate, today);
  if (gap <= 1) return state.current;
  if (gap === 2 && freezeAvailable(state, addDays(today, -1))) return state.current;
  return 0;
}

/** Wurde heute schon etwas für die Serie getan? */
export function activeToday(state: StreakState, today: string): boolean {
  return state.lastActiveDate === today;
}
