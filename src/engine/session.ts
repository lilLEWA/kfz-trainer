// ---------------------------------------------------------------------------
// Ablauf einer Lektion ("Session") – reine Logik ohne Oberfläche.
//
// Ablauf:   answering ──Prüfen──▶ feedback ──Weiter──▶ answering … ──▶ finished
//                                       └─(keine Herzen mehr)──▶ failed
//
// - Falsch beantwortete Aufgaben werden (in Lektionen und Wiederholungen, nicht im Test) hinten
//   wieder angehängt und kommen so lange erneut, bis sie richtig beantwortet sind.
// - Für die Bewertung zählt immer der ERSTE Versuch einer Aufgabe.
// - Alle Funktionen geben einen NEUEN Zustand zurück, statt den alten zu ändern.
//   Das macht die Logik leicht testbar und passt gut zu React.
// ---------------------------------------------------------------------------
import type { Task } from '../content/types';

export type SessionState = 'answering' | 'feedback' | 'finished' | 'failed';

/** lektion = normale Lektion, test = Abschlusstest, wiederholung = Wiederholungsrunde */
export type SessionKind = 'lektion' | 'test' | 'wiederholung';

export interface Session {
  kind: SessionKind;
  /** Reihenfolge der Bildschirme. Wächst, wenn Aufgaben wiederholt werden. */
  items: Task[];
  /** Position des aktuellen Bildschirms in "items". */
  index: number;
  state: SessionState;
  /** Ergebnis des ERSTEN Versuchs pro Aufgabe (Schlüssel = task.key). */
  firstTry: Record<string, boolean>;
  /** Anzahl falscher Antworten insgesamt (inkl. Wiederholungen). */
  mistakes: number;
  /** Verbleibende Herzen, oder null wenn Herzen ausgeschaltet sind. */
  hearts: number | null;
  /** Ergebnis der zuletzt geprüften Antwort (für die Feedback-Anzeige). */
  lastCorrect: boolean | null;
}

export const MAX_HEARTS = 5;

export interface SessionOptions {
  kind: SessionKind;
  heartsEnabled: boolean;
}

export function createSession(tasks: Task[], { kind, heartsEnabled }: SessionOptions): Session {
  return {
    kind,
    items: [...tasks],
    index: 0,
    state: tasks.length > 0 ? 'answering' : 'finished',
    firstTry: {},
    mistakes: 0,
    // Herzen nur in Lektionen: Im Abschlusstest entscheidet die Bestehensgrenze,
    // und Wiederholen soll nie bestrafen.
    hearts: heartsEnabled && kind === 'lektion' ? MAX_HEARTS : null,
    lastCorrect: null,
  };
}

export function currentTask(session: Session): Task | undefined {
  return session.items[session.index];
}

/** Antwort wurde geprüft: Ergebnis eintragen und Feedback anzeigen. */
export function submitAnswer(session: Session, correct: boolean): Session {
  if (session.state !== 'answering') return session;
  const task = session.items[session.index];
  const firstTry = task.key in session.firstTry ? session.firstTry : { ...session.firstTry, [task.key]: correct };

  let items = session.items;
  let hearts = session.hearts;
  let mistakes = session.mistakes;
  if (!correct) {
    mistakes += 1;
    if (hearts !== null) hearts -= 1;
    // In Lektionen und Wiederholungen: falsche Aufgabe am Ende nochmal stellen (nicht im Test).
    if (session.kind !== 'test') items = [...items, task];
  }
  return { ...session, items, hearts, mistakes, firstTry, state: 'feedback', lastCorrect: correct };
}

/** "Weiter" gedrückt: zum nächsten Bildschirm (auch für Info-Karten ohne Prüfen). */
export function advance(session: Session): Session {
  if (session.state === 'finished' || session.state === 'failed') return session;
  if (session.hearts !== null && session.hearts <= 0) {
    return { ...session, state: 'failed' };
  }
  const index = session.index + 1;
  if (index >= session.items.length) return { ...session, index, state: 'finished', lastCorrect: null };
  return { ...session, index, state: 'answering', lastCorrect: null };
}

/** Fortschritt für den Balken oben (0 bis 1). */
export function progress(session: Session): number {
  if (session.items.length === 0) return 1;
  const done = session.index + (session.state === 'feedback' ? 1 : 0);
  return Math.min(1, done / session.items.length);
}

export interface SessionSummary {
  /** Anzahl bewerteter Aufgaben (ohne Wiederholungen). */
  graded: number;
  /** Davon beim ersten Versuch richtig. */
  correctFirstTry: number;
  /** Anteil richtig beim ersten Versuch (0 bis 1). */
  score: number;
  /** Alle beim ersten Versuch richtig? */
  perfect: boolean;
}

export function summarize(session: Session): SessionSummary {
  const results = Object.values(session.firstTry);
  const graded = results.length;
  const correctFirstTry = results.filter(Boolean).length;
  return {
    graded,
    correctFirstTry,
    score: graded === 0 ? 1 : correctFirstTry / graded,
    perfect: correctFirstTry === graded,
  };
}
