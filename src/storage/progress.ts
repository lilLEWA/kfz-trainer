// ---------------------------------------------------------------------------
// Dein Lernfortschritt: Datenform, Laden/Speichern (localStorage), Umwandlung
// alter Speicherstände und das Verbuchen von Lektionen und Wiederholungen.
// Alles außer loadProgress/saveProgress ist reine Logik (mit Tests).
// ---------------------------------------------------------------------------
import { nextLeitner } from '../engine/leitner';
import { emptyStreak, recordActivity, type StreakState } from '../engine/streak';
import { calculateXp } from '../engine/xp';

export interface Settings {
  /** Tagesziel in XP */
  dailyGoal: number;
  heartsEnabled: boolean;
  /** Prüfmodus: alle Lektionen frei + Autoren-Hinweise sichtbar */
  unlockAll: boolean;
  /** Töne bei richtig/falsch/fertig */
  soundEnabled: boolean;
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
  /** Wie oft beantwortet (jeweils der erste Versuch pro Durchlauf) */
  seen: number;
  /** Wie oft davon falsch */
  wrong: number;
  lastSeen: string;
  /** Leitner-Fach 1–5 (siehe engine/leitner.ts) */
  box: number;
  /** Ab diesem Tag wieder fällig */
  due: string;
}

/** Antworten an einem Tag – für den Verlauf in der Statistik. */
export interface DayAnswers {
  gesamt: number;
  richtig: number;
}

export interface Progress {
  version: 2;
  settings: Settings;
  xpTotal: number;
  /** XP pro Tag, z. B. { "2026-12-09": 25 } */
  xpByDay: Record<string, number>;
  /** Beantwortete Aufgaben pro Tag */
  answersByDay: Record<string, DayAnswers>;
  streak: StreakState;
  /** Schlüssel = Lektionsschlüssel */
  lessons: Record<string, LessonRecord>;
  /** Schlüssel = Aufgabenschlüssel */
  tasks: Record<string, TaskStat>;
  /** Anzahl abgeschlossener Wiederholungsrunden */
  reviewSessions: number;
  /** Tag der letzten Sicherung (Export), oder null */
  lastExport: string | null;
}

export function defaultProgress(): Progress {
  return {
    version: 2,
    settings: { dailyGoal: 20, heartsEnabled: false, unlockAll: false, soundEnabled: true },
    xpTotal: 0,
    xpByDay: {},
    answersByDay: {},
    streak: { ...emptyStreak },
    lessons: {},
    tasks: {},
    reviewSessions: 0,
    lastExport: null,
  };
}

// --- Antworten verbuchen (Statistik + Leitner) --------------------------------

/** Trägt die Ergebnisse (erster Versuch pro Aufgabe) in Aufgabenstatistik und Tagesverlauf ein. */
export function recordAnswers(progress: Progress, firstTry: Record<string, boolean>, today: string): Progress {
  const tasks = { ...progress.tasks };
  let gesamt = 0;
  let richtig = 0;
  for (const [key, correct] of Object.entries(firstTry)) {
    const alt = tasks[key];
    tasks[key] = {
      seen: (alt?.seen ?? 0) + 1,
      wrong: (alt?.wrong ?? 0) + (correct ? 0 : 1),
      lastSeen: today,
      ...nextLeitner(alt, correct, today),
    };
    gesamt++;
    if (correct) richtig++;
  }
  const tag = progress.answersByDay[today] ?? { gesamt: 0, richtig: 0 };
  return {
    ...progress,
    tasks,
    answersByDay: { ...progress.answersByDay, [today]: { gesamt: tag.gesamt + gesamt, richtig: tag.richtig + richtig } },
  };
}

/** XP gutschreiben und Streak aktualisieren. */
function addXpAndStreak(progress: Progress, xp: number, today: string): { progress: Progress; streakExtended: boolean } {
  const streak = recordActivity(progress.streak, today);
  return {
    streakExtended: streak.lastActiveDate === today && progress.streak.lastActiveDate !== today,
    progress: {
      ...progress,
      xpTotal: progress.xpTotal + xp,
      xpByDay: { ...progress.xpByDay, [today]: (progress.xpByDay[today] ?? 0) + xp },
      streak,
    },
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

  const mitAntworten = recordAnswers(progress, outcome.firstTry, today);
  const { progress: neu, streakExtended } = addXpAndStreak(mitAntworten, xpGained, today);

  return {
    xpGained,
    passed,
    streakExtended,
    progress: { ...neu, lessons: { ...neu.lessons, [outcome.lessonKey]: record } },
  };
}

// --- Verbuchen einer Wiederholungsrunde --------------------------------------

export interface ReviewOutcome {
  perfect: boolean;
  firstTry: Record<string, boolean>;
}

export function applyReviewResult(progress: Progress, outcome: ReviewOutcome, today: string): ApplyResult {
  const xpGained = calculateXp({ kind: 'wiederholung', vorherAbgeschlossen: false, fehlerfrei: outcome.perfect, bestanden: true });
  const mitAntworten = recordAnswers(progress, outcome.firstTry, today);
  const { progress: neu, streakExtended } = addXpAndStreak(mitAntworten, xpGained, today);
  return {
    xpGained,
    passed: true,
    streakExtended,
    progress: { ...neu, reviewSessions: neu.reviewSessions + 1 },
  };
}

// --- Alte Speicherstände umwandeln --------------------------------------------

/**
 * Wandelt gespeicherte Daten (auch aus älteren App-Versionen oder einer Sicherungsdatei)
 * in die aktuelle Form um. Gibt null zurück, wenn es keine gültigen Fortschrittsdaten sind.
 */
export function migrateProgress(data: unknown): Progress | null {
  if (typeof data !== 'object' || data === null) return null;
  const roh = data as Record<string, unknown>;
  if (roh.version !== 1 && roh.version !== 2) return null;
  const fresh = defaultProgress();
  const alt = roh as Partial<Progress> & { tasks?: Record<string, Partial<TaskStat>> };

  // Version 1 kannte noch keine Leitner-Fächer: aus der Fehlerquote einen Startwert ableiten.
  // Die Aufgaben werden ab dem letzten Bearbeitungstag fällig.
  const tasks: Record<string, TaskStat> = {};
  for (const [key, t] of Object.entries(alt.tasks ?? {})) {
    if (typeof t !== 'object' || t === null) continue;
    const seen = Number(t.seen) || 0;
    const wrong = Number(t.wrong) || 0;
    const lastSeen = typeof t.lastSeen === 'string' ? t.lastSeen : '2000-01-01';
    tasks[key] = {
      seen,
      wrong,
      lastSeen,
      box: typeof t.box === 'number' ? t.box : seen > 0 && wrong / seen >= 0.5 ? 1 : 2,
      due: typeof t.due === 'string' ? t.due : lastSeen,
    };
  }

  return {
    ...fresh,
    ...alt,
    version: 2,
    settings: { ...fresh.settings, ...alt.settings },
    streak: { ...fresh.streak, ...alt.streak },
    xpByDay: { ...alt.xpByDay },
    answersByDay: { ...alt.answersByDay },
    lessons: { ...alt.lessons },
    tasks,
    reviewSessions: typeof alt.reviewSessions === 'number' ? alt.reviewSessions : 0,
    lastExport: typeof alt.lastExport === 'string' ? alt.lastExport : null,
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
 * Lädt den Fortschritt. Alte Versionen werden umgewandelt, fehlende Felder ergänzt.
 * Kaputte Daten werden vorher unter einem Sicherungsschlüssel aufgehoben, damit nichts
 * endgültig verloren geht, und die App startet frisch statt abzustürzen.
 */
export function loadProgress(store: KeyValueStore): Progress {
  const text = store.getItem(STORAGE_KEY);
  if (!text) return defaultProgress();
  let migriert: Progress | null = null;
  try {
    migriert = migrateProgress(JSON.parse(text));
  } catch {
    migriert = null;
  }
  if (migriert) return migriert;
  try {
    store.setItem(`${STORAGE_KEY}:unlesbar`, text);
  } catch {
    // Speicher voll – dann geht es nicht anders
  }
  return defaultProgress();
}

export function saveProgress(store: KeyValueStore, progress: Progress): void {
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Speicher voll oder privater Modus – dann geht der Fortschritt beim Schließen verloren.
    console.warn('Fortschritt konnte nicht gespeichert werden.');
  }
}
