// ---------------------------------------------------------------------------
// Lektions-Bildschirm: zeigt eine Aufgabe nach der anderen, prüft die Antwort,
// gibt Feedback mit Erklärung und verbucht am Ende XP und Streak.
// Die eigentliche Ablauf-Logik steckt in src/engine/session.ts.
// ---------------------------------------------------------------------------
import { useCallback, useEffect, useRef, useState } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { findLesson, taskIndex } from '../content';
import type { Lesson, Task } from '../content/types';
import { toDayString } from '../engine/dates';
import { displayedStreak } from '../engine/streak';
import {
  advance,
  createSession,
  currentTask,
  progress as sessionProgress,
  submitAnswer,
  summarize,
  type Session,
} from '../engine/session';
import { navigate } from '../router';
import { playSound } from '../sound';
import { applyLessonResult, applyReviewResult, type ApplyResult } from '../storage/progress';
import { useProgress } from '../storage/ProgressContext';
import { renderBold } from '../tasks/info/View';
import { getTaskType } from '../tasks/registry';

export function LessonScreen({ lessonKey }: { lessonKey: string }) {
  const found = findLesson(lessonKey);
  if (!found) {
    return (
      <div className="screen center">
        <p>Diese Lektion gibt es nicht (mehr).</p>
        <button className="button" onClick={() => navigate({ seite: 'pfad' })}>
          Zum Lernpfad
        </button>
      </div>
    );
  }
  return <LessonRunner lesson={found.lesson} />;
}

interface LessonRunnerProps {
  lesson: Lesson;
  /** Wohin nach dem Ende bzw. beim Abbrechen? Standard: zurück zum Lernpfad. */
  onExit?: () => void;
}

/**
 * Spielt eine Lektion, einen Abschlusstest oder eine Wiederholungsrunde ab.
 * Wiederholungsrunden sind "virtuelle" Lektionen mit kind = "wiederholung",
 * die der Wiederholen-Bildschirm aus fälligen Aufgaben zusammenstellt.
 */
export function LessonRunner({ lesson, onExit = () => navigate({ seite: 'pfad' }) }: LessonRunnerProps) {
  const { progress, update } = useProgress();
  const istWiederholung = lesson.kind === 'wiederholung';
  const heartsEnabled = progress.settings.heartsEnabled;

  const neueSession = useCallback(
    () => createSession(lesson.aufgaben, { kind: lesson.kind, heartsEnabled }),
    [lesson, heartsEnabled],
  );
  const [session, setSession] = useState<Session>(neueSession);
  const [answer, setAnswer] = useState<unknown>(null);
  const [ergebnis, setErgebnis] = useState<ApplyResult | null>(null);
  // Merkt sich, ob das Ergebnis schon verbucht wurde (damit es nicht doppelt zählt).
  const verbucht = useRef(false);

  const task = currentTask(session);
  const typ = task ? getTaskType(task.typ) : undefined;

  const soundEnabled = progress.settings.soundEnabled;
  const pruefen = useCallback(() => {
    if (!task || !typ) return;
    const richtig = typ.check(task, answer);
    playSound(richtig ? 'richtig' : 'falsch', soundEnabled);
    setSession((s) => submitAnswer(s, richtig));
  }, [task, typ, answer, soundEnabled]);

  function weiter() {
    setAnswer(null);
    setSession((s) => advance(s));
  }

  function neuStarten() {
    verbucht.current = false;
    setErgebnis(null);
    setAnswer(null);
    setSession(neueSession());
  }

  // Aufgabentypen mit autoCheck (z. B. Zuordnen) prüfen sich selbst, sobald alles erledigt ist.
  useEffect(() => {
    if (session.state === 'answering' && task && typ?.autoCheck && typ.isComplete(task, answer)) {
      const timer = window.setTimeout(pruefen, 350); // kurze Pause, damit man das letzte Paar noch sieht
      return () => window.clearTimeout(timer);
    }
  }, [session.state, task, typ, answer, pruefen]);

  // Lektion fertig: Ergebnis einmalig verbuchen.
  useEffect(() => {
    if (session.state !== 'finished' || verbucht.current) return;
    verbucht.current = true;
    const summary = summarize(session);
    const res =
      lesson.kind === 'wiederholung'
        ? applyReviewResult(progress, { perfect: summary.perfect, firstTry: session.firstTry }, toDayString())
        : applyLessonResult(
            progress,
            {
              lessonKey: lesson.key,
              kind: lesson.kind,
              score: summary.score,
              perfect: summary.perfect,
              passThreshold: lesson.bestehensgrenze,
              firstTry: session.firstTry,
            },
            toDayString(),
          );
    update(() => res.progress);
    setErgebnis(res);
    // Nicht bestandener Test: kein Jubel-Ton
    if (res.passed) playSound('fertig', progress.settings.soundEnabled);
  }, [session, progress, lesson, update]);

  function abbrechen() {
    const begonnen = session.index > 0 || session.state === 'feedback';
    const frage = istWiederholung
      ? 'Wiederholung abbrechen? Die bisherigen Antworten dieser Runde werden nicht gespeichert.'
      : 'Lektion abbrechen? Der Fortschritt dieser Lektion geht verloren.';
    if (!begonnen || window.confirm(frage)) onExit();
  }

  // --- Ende: Ergebnis oder "keine Herzen mehr" ------------------------------
  if (session.state === 'finished') {
    return ergebnis ? (
      <ResultView lesson={lesson} session={session} ergebnis={ergebnis} onRetry={neuStarten} onExit={onExit} />
    ) : null;
  }
  if (session.state === 'failed') {
    return (
      <div className="screen center result">
        <div className="result-icon" aria-hidden="true">💔</div>
        <h1>Keine Herzen mehr</h1>
        <p>Kein Problem – die Erklärungen hast du gesehen. Beim zweiten Durchgang sitzt es meist besser.</p>
        <p className="small muted">Herzen kannst du in den Einstellungen auch ganz ausschalten.</p>
        <div className="button-stack">
          <button className="button button-primary" onClick={neuStarten}>
            Neu starten
          </button>
          <button className="button" onClick={onExit}>
            Zum Lernpfad
          </button>
        </div>
      </div>
    );
  }
  if (!task || !typ) return null;

  // Kopfzeile: Lektionsname, im Test "Abschlusstest", beim Wiederholen die Herkunft der Aufgabe
  let meta = <>{lesson.titel} <StatusBadge status={lesson.status} /></>;
  if (lesson.kind === 'test') meta = <>Abschlusstest <StatusBadge status={lesson.status} /></>;
  if (istWiederholung) {
    const herkunft = taskIndex.get(task.key)?.lesson;
    meta = (
      <>
        Wiederholung{herkunft ? ` · aus „${herkunft.titel}“` : ''} {herkunft && <StatusBadge status={herkunft.status} />}
      </>
    );
  }

  // --- Aufgabe -----------------------------------------------------------------
  const View = typ.View;
  const imFeedback = session.state === 'feedback';
  const correct = session.lastCorrect;

  return (
    <div className="screen lesson">
      <header className="lesson-top">
        <button className="icon-button" onClick={abbrechen} aria-label="Lektion abbrechen">
          ✕
        </button>
        <div className="progress" role="progressbar" aria-valuenow={Math.round(sessionProgress(session) * 100)}>
          <div className="progress-fill" style={{ width: `${sessionProgress(session) * 100}%` }} />
        </div>
        {session.hearts !== null && (
          <span className="hearts" aria-label={`${session.hearts} Herzen`}>
            ❤️ {session.hearts}
          </span>
        )}
      </header>
      <div className="lesson-meta">{meta}</div>

      <main className="lesson-body">
        {/* key: bei jedem neuen Bildschirm neu aufbauen (z. B. neu mischen bei Wiederholung) */}
        <View key={session.index} task={task} answer={answer} setAnswer={setAnswer} locked={imFeedback} result={correct} />
      </main>

      {imFeedback && correct !== null ? (
        <FeedbackPanel task={task} answer={answer} correct={correct} onNext={weiter} />
      ) : (
        <footer className="lesson-footer">
          {typ.autoCheck ? (
            // Typen mit Auto-Prüfung (Zuordnen) brauchen keinen Prüfen-Button
            <button className="button button-primary" disabled>
              Finde alle Paare
            </button>
          ) : typ.bewertet ? (
            <button className="button button-primary" disabled={!typ.isComplete(task, answer)} onClick={pruefen}>
              Prüfen
            </button>
          ) : (
            <button className="button button-primary" onClick={weiter}>
              Verstanden
            </button>
          )}
        </footer>
      )}
    </div>
  );
}

/** Grüner oder roter Bereich unten mit Erklärung – der wichtigste Lernmoment. */
function FeedbackPanel({
  task,
  answer,
  correct,
  onNext,
}: {
  task: Task;
  answer: unknown;
  correct: boolean;
  onNext: () => void;
}) {
  const { progress } = useProgress();
  const typ = getTaskType(task.typ);
  const fb = typ.feedback(task, answer, correct);
  const erklaerung = typeof task.erklaerung === 'string' ? task.erklaerung : '';
  const autorHinweis = typeof task.hinweis_autor === 'string' ? task.hinweis_autor : '';
  const weiterRef = useRef<HTMLButtonElement>(null);

  // Fokus auf "Weiter", damit man auch per Tastatur (Enter) weitermachen kann
  useEffect(() => weiterRef.current?.focus(), []);

  return (
    <footer className={`feedback ${correct ? 'feedback-correct' : 'feedback-wrong'}`} role="status">
      <h2 className="feedback-title">{correct ? '✓ Richtig!' : '✗ Nicht ganz'}</h2>
      {fb.loesung && (
        <div className="feedback-solution">
          <strong>Richtig wäre:</strong>
          {Array.isArray(fb.loesung) ? (
            <ul>
              {fb.loesung.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          ) : (
            <p>{fb.loesung}</p>
          )}
        </div>
      )}
      {fb.zusatz && <p className="feedback-extra">{fb.zusatz}</p>}
      {erklaerung && <p className="feedback-explanation">{renderBold(erklaerung)}</p>}
      {task.sicherheitshinweis && (
        <div className="safety" role="note">
          <strong>⚠️ Sicherheit:</strong> {task.sicherheitshinweis}
        </div>
      )}
      {progress.settings.unlockAll && autorHinweis && (
        <p className="author-note">
          <strong>Hinweis für die Prüfung:</strong> {autorHinweis}
        </p>
      )}
      <button ref={weiterRef} className="button button-primary" onClick={onNext}>
        Weiter
      </button>
    </footer>
  );
}

/** Zählt eine Zahl in ca. 0,7 Sekunden von 0 hoch (bei "weniger Bewegung" sofort). */
function useCountUp(ziel: number): number {
  const [wert, setWert] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setWert(ziel);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const schritt = (jetzt: number) => {
      const anteil = Math.min(1, (jetzt - start) / 700);
      setWert(Math.round(ziel * (1 - (1 - anteil) ** 3))); // abbremsend
      if (anteil < 1) frame = requestAnimationFrame(schritt);
    };
    frame = requestAnimationFrame(schritt);
    return () => cancelAnimationFrame(frame);
  }, [ziel]);
  return wert;
}

function ResultView({
  lesson,
  session,
  ergebnis,
  onRetry,
  onExit,
}: {
  lesson: Lesson;
  session: Session;
  ergebnis: ApplyResult;
  onRetry: () => void;
  onExit: () => void;
}) {
  const s = summarize(session);
  const prozent = Math.round(s.score * 100);
  const today = toDayString();
  const streak = displayedStreak(ergebnis.progress.streak, today);
  const heute = ergebnis.progress.xpByDay[today] ?? 0;
  const ziel = ergebnis.progress.settings.dailyGoal;
  const testNichtBestanden = lesson.kind === 'test' && !ergebnis.passed;
  const xpAnzeige = useCountUp(ergebnis.xpGained);

  let titel = s.perfect ? 'Fehlerfrei!' : 'Lektion geschafft!';
  let icon = s.perfect ? '🌟' : '🎉';
  if (lesson.kind === 'test') {
    titel = ergebnis.passed ? 'Test bestanden!' : 'Noch nicht bestanden';
    icon = ergebnis.passed ? '🏆' : '📚';
  }
  if (lesson.kind === 'wiederholung') {
    titel = s.perfect ? 'Alles gewusst!' : 'Wiederholung geschafft!';
    icon = s.perfect ? '🌟' : '🔁';
  }

  return (
    <div className="screen center result">
      <div className="result-icon" aria-hidden="true">{icon}</div>
      <h1>{titel}</h1>
      {testNichtBestanden && (
        <p>
          {prozent} % richtig – zum Bestehen brauchst du {Math.round(lesson.bestehensgrenze * 100)} %. Schau dir die
          Erklärungen an und versuch es nochmal, so oft du willst.
        </p>
      )}

      <div className="result-stats">
        <div className="result-stat">
          <span className="result-value">+{xpAnzeige}</span>
          <span className="result-label">XP</span>
        </div>
        <div className="result-stat">
          <span className="result-value">
            {s.correctFirstTry}/{s.graded}
          </span>
          <span className="result-label">auf Anhieb richtig</span>
        </div>
        <div className={`result-stat ${ergebnis.streakExtended ? 'is-streak-up' : ''}`}>
          <span className="result-value">
            <span className="flame">🔥</span> {streak}
          </span>
          <span className="result-label">{ergebnis.streakExtended ? 'Serie verlängert!' : 'Tage in Folge'}</span>
        </div>
      </div>

      <p className="muted">
        Tagesziel: {Math.min(heute, ziel)}/{ziel} XP {heute >= ziel ? '– erreicht! ✓' : ''}
      </p>
      {lesson.kind === 'wiederholung' && s.correctFirstTry < s.graded && (
        <p className="small muted">Falsch beantwortete Aufgaben kommen ab morgen wieder dran.</p>
      )}

      <div className="button-stack">
        {testNichtBestanden ? (
          <>
            <button className="button button-primary" onClick={onRetry}>
              Nochmal versuchen
            </button>
            <button className="button" onClick={onExit}>
              Zum Lernpfad
            </button>
          </>
        ) : (
          <button className="button button-primary" onClick={onExit}>
            Weiter
          </button>
        )}
      </div>
    </div>
  );
}
