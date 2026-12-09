// ---------------------------------------------------------------------------
// Was ein Aufgabentyp können muss.
//
// Jeder Aufgabentyp (Multiple Choice, Richtig/Falsch, …) liegt in einem eigenen
// Ordner unter src/tasks/ und besteht aus:
//   - logic.ts : reine Logik (Content prüfen, Antwort prüfen) – hat Tests
//   - View.tsx : die Darstellung auf dem Bildschirm
//   - index.ts : fügt beides zu einer "TaskTypeDef" zusammen
// Ein neuer Typ wird dann nur noch in src/tasks/registry.ts eingetragen.
// ---------------------------------------------------------------------------
import type { ComponentType } from 'react';
import type { Task } from '../content/types';

/** Props, die jede Aufgaben-Ansicht von der Lektion bekommt. */
export interface TaskViewProps<T extends Task = Task, A = unknown> {
  task: T;
  /** Die aktuelle (noch ungeprüfte) Antwort, oder null wenn noch nichts gewählt. */
  answer: A | null;
  setAnswer: (answer: A | null) => void;
  /** true, sobald geprüft wurde – dann darf nichts mehr geändert werden. */
  locked: boolean;
  /** Nach dem Prüfen: war die Antwort richtig? (null = noch nicht geprüft) */
  result: boolean | null;
}

/** Zusatzwissen beim Prüfen des Contents. */
export interface ValidationContext {
  /** Bauteile der Zeichnung aus Feld "bild" (ID → Name), falls die Aufgabe eine gültige Zeichnung nennt. */
  teile?: Record<string, string>;
}

/** Was nach dem Prüfen im Feedback-Bereich zusätzlich angezeigt wird. */
export interface TaskFeedback {
  /** Die richtige Lösung (wird bei falscher Antwort gezeigt). */
  loesung?: string | string[];
  /** Erklärung speziell zur gewählten falschen Antwort. */
  zusatz?: string;
}

export interface TaskTypeDef<T extends Task = Task, A = unknown> {
  /** Wert des Feldes "typ" in der JSON-Datei, z. B. "auswahl". */
  typ: string;
  /** Lesbarer Name für Fehlermeldungen und Statistik. */
  name: string;
  /** false = Info-Karte: wird nicht bewertet, nur gelesen. */
  bewertet: boolean;
  /** Prüft die Rohdaten aus der JSON-Datei. Gibt Fehlermeldungen zurück (leer = alles ok). */
  validate: (raw: Record<string, unknown>, ctx: ValidationContext) => string[];
  /** Darf "Prüfen" gedrückt werden? */
  isComplete: (task: T, answer: A | null) => boolean;
  /** Ist die Antwort richtig? */
  check: (task: T, answer: A) => boolean;
  /** Zusätzliche Infos fürs Feedback. */
  feedback: (task: T, answer: A, correct: boolean) => TaskFeedback;
  /** true = sobald vollständig, wird automatisch geprüft (z. B. beim Zuordnen). */
  autoCheck?: boolean;
  View: ComponentType<TaskViewProps<T, A>>;
}
