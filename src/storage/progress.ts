// ---------------------------------------------------------------------------
// Dein Lernfortschritt: Datenform, Laden/Speichern (localStorage) und das
// Verbuchen einer abgeschlossenen Lektion. Alles außer load/save ist reine Logik.
// ---------------------------------------------------------------------------
import { emptyStreak, recordActivity, type StreakState } from '../engine/streak';
import { calculateXp } from '../engine/xp';

export interface Settings {
  /** Tagesziel in XP */
  dailyGoal: number;
  heartsEnabled: boolean;
  /** Prüfmodus: alle Lektionen frei + Autoren-Hinweise sichtbar */
  unlockAll: boolean;
}

export interface LessonRecord {
  /** Wie oft abgeschlossen (bei Tests: Versuche bis zum Ende) */
  completions: number;
  /** Lektion abgeschlossen bzw. Test bestanden? */
  passed: boolean;
  /** Bestes Ergebnis (Anteil richtig beim ersten Versuch, 0 bis 1) */
  bestScore: number;
  lastPlayed: string;
}

export interface TaskStat {
  /** Wie oft beantwortet (erster Versuch je Lektionsdurchlauf) */
  seen: number;
  /** Wie oft davon falsch */
  wrong: number;
  lastSeen: string;
}

export interface Progress {
  version: 1;
  settings: Settings;
  xpTotal: number;
  /** XP pro Tag, z. B. { "2026-12-09": 25 } */
  xpByDay: Record<string, number>;
  streak: StreakState;
  /** Schlüssel = Lektionsschlüssel */
  lessons: Record<string, LessonRecord>;
  /** Schlüssel = Aufgabenschlüssel. Grundlage für Statistik & Wiederholung (Phase 3). */
  tasks: Record<string, TaskStat>;
}

export function defaultProgress(): Progress {
  return {
    version: 1,
    settings: { dailyGoal: 20, heartsEnabled: false, unlockAll: false },
    xpTotal: 0,
    xpByDay: {},
    streak: { ...emptyStreak },
    lessons: {},
    tasks: {},
  };
}

// --- Verbuchen einer Lektion ------------------------------------------------

export interface LessonOutcome {
  lessonKey: string;
  kind: 'lektion' | 'test';
  /** Anteil richtig beim ersten Versuch */
  score: number;
  perfect: boolean;
  /** Bestehensgrenze (nur Tests relevant) */
  passThreshold: number;
  /** Ergebnis des ersten Versuchs pro Aufgabe */
  firstTry: Record<string, boolean>;
}

export interface ApplyResult {
  progress: Progress;
  xpGained: number;
  passed: boolean;
  /** Ist die Serie dadurch heute erst gestartet/verlängert worden? */
  streakExtended: boolean;
}

export function applyLessonResult(progress: Progress, outcome: LessonOutcome, today: string): ApplyResult {
  const before = progress.lessons[outcome.lessonKey];
  const passed = outcome.kind === 'lektion' ? true : outcome.score >= outcome.passThreshold;

  const xpGained = calculateXp({
    kind: outcome.kind,
    vorherAbgeschlossen: before?.passed ?? false,
    fehlerfrei: outcome.perfect,
    bestanden: passed,
  });

  const record: LessonRecord = {
    completions: (before?.completions ?? 0) + 1,
    passed: (before?.passed ?? false) || passed,
    bestScore: Math.max(before?.bestScore ?? 0, outcome.score),
    lastPlayed: today,
  };

  const tasks = { ...progress.tasks };
  for (const [key, correct] of Object.entries(outcome.firstTry)) {
    const stat = tasks[key] ?? { seen: 0, wrong: 0, lastSeen: today };
    tasks[key] = { seen: stat.seen + 1, wrong: stat.wrong + (correct ? 0 : 1), lastSeen: today };
  }

  const streak = recordActivity(progress.streak, today);

  return {
    xpGained,
    passed,
    streakExtended: streak.lastActiveDate === today && progress.streak.lastActiveDate !== today,
    progress: {
      ...progress,
      xpTotal: progress.xpTotal + xpGained,
      xpByDay: { ...progress.xpByDay, [today]: (progress.xpByDay[today] ?? 0) + xpGained },
      streak,
      lessons: { ...progress.lessons, [outcome.lessonKey]: record },
      tasks,
    },
  };
}

// --- Laden und Speichern ----------------------------------------------------

export const STORAGE_KEY = 'kfz-trainer:fortschritt';

/** Minimale Schnittstelle von localStorage – in Tests durch ein Fake ersetzbar. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/**
 * Lädt den Fortschritt. Fehlende Felder (z. B. nach einem App-Update) werden mit
 * Standardwerten ergänzt; kaputte Daten führen zu einem frischen Start statt zum Absturz.
 */
export function loadProgress(store: KeyValueStore): Progress {
  const fresh = defaultProgress();
  try {
    const text = store.getItem(STORAGE_KEY);
    if (!text) return fresh;
    const data = JSON.parse(text) as Partial<Progress>;
    if (data.version !== 1) return fresh;
    return {
      ...fresh,
      ...data,
      settings: { ...fresh.settings, ...data.settings },
      streak: { ...fresh.streak, ...data.streak },
    };
  } catch {
    return fresh;
  }
}

export function saveProgress(store: KeyValueStore, progress: Progress): void {
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Speicher voll oder privater Modus – dann geht der Fortschritt beim Schließen verloren.
    console.warn('Fortschritt konnte nicht gespeichert werden.');
  }
}
