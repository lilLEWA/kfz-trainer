// ---------------------------------------------------------------------------
// Wiederholen: stellt aus fälligen Aufgaben (Leitner-System) eine Runde zusammen.
// Zeigt außerdem den "Karteikasten" mit allen Fächern und bietet an,
// gezielt die schwächsten Aufgaben zu üben.
// ---------------------------------------------------------------------------
import { useMemo, useState } from 'react';
import { BottomNav } from '../components/BottomNav';
import { taskIndex, verfuegbareAufgaben } from '../content';
import type { Lesson } from '../content/types';
import { formatDay, toDayString } from '../engine/dates';
import { boxCounts, dueCount, INTERVALLE, nextDueDate, selectReview, selectWeakest } from '../engine/leitner';
import { shuffle } from '../engine/shuffle';
import { useProgress } from '../storage/ProgressContext';
import { LessonRunner } from './LessonScreen';

/** Aufgaben pro Wiederholungsrunde (ca. 3–5 Minuten). */
const RUNDE = 10;

const FACH_NAMEN = ['neu / schwach', 'gelernt', 'gefestigt', 'sicher', 'sitzt'];

export function ReviewScreen() {
  const { progress } = useProgress();
  const today = toDayString();
  // Die laufende Runde (null = Übersicht). "nr" sorgt dafür, dass jede Runde frisch startet.
  const [runde, setRunde] = useState<{ lesson: Lesson; nr: number } | null>(null);

  const info = useMemo(() => {
    const t = progress.tasks;
    return {
      faellig: dueCount(t, verfuegbareAufgaben, today),
      auswahl: selectReview(t, verfuegbareAufgaben, today, RUNDE),
      schwach: selectWeakest(t, verfuegbareAufgaben, RUNDE),
      faecher: boxCounts(t, verfuegbareAufgaben),
      naechste: nextDueDate(t, verfuegbareAufgaben),
    };
  }, [progress.tasks, today]);

  const gesehen = info.faecher.reduce((a, b) => a + b, 0);

  function starten(keys: string[], titel: string) {
    const aufgaben = keys.map((k) => taskIndex.get(k)!.task);
    const lesson: Lesson = {
      key: 'wiederholung',
      id: 'wiederholung',
      kind: 'wiederholung',
      titel,
      status: 'ungeprüft',
      bestehensgrenze: 0,
      aufgaben: shuffle(aufgaben),
    };
    setRunde((r) => ({ lesson, nr: (r?.nr ?? 0) + 1 }));
  }

  if (runde) return <LessonRunner key={runde.nr} lesson={runde.lesson} onExit={() => setRunde(null)} />;

  return (
    <div className="screen with-nav">
      <header className="page-top">
        <h1>Wiederholen</h1>
      </header>

      <main className="page">
        <section className="card review-hero">
          {gesehen === 0 ? (
            <>
              <div className="review-icon" aria-hidden="true">📭</div>
              <h2>Noch nichts zu wiederholen</h2>
              <p className="muted">
                Sobald du Lektionen gemacht hast, landen die Aufgaben hier im Karteikasten und kommen in sinnvollen
                Abständen wieder.
              </p>
            </>
          ) : info.faellig > 0 ? (
            <>
              <div className="review-icon" aria-hidden="true">🔁</div>
              <h2>
                {info.faellig} {info.faellig === 1 ? 'Aufgabe' : 'Aufgaben'} fällig
              </h2>
              <p className="muted">
                Eine Runde hat bis zu {RUNDE} Aufgaben. Schwierige zuerst.
              </p>
              <button className="button button-primary" onClick={() => starten(info.auswahl, 'Wiederholung')}>
                Wiederholung starten
              </button>
            </>
          ) : (
            <>
              <div className="review-icon" aria-hidden="true">🎉</div>
              <h2>Alles wiederholt!</h2>
              <p className="muted">
                {info.naechste ? `Nächste fällige Aufgaben: ${formatDay(info.naechste, today)}.` : ''} Du kannst trotzdem
                deine Schwachstellen üben.
              </p>
            </>
          )}
          {info.schwach.length > 0 && (
            <button className="button" onClick={() => starten(info.schwach, 'Schwachstellen')}>
              Schwachstellen üben ({info.schwach.length})
            </button>
          )}
        </section>

        {gesehen > 0 && (
          <section className="card">
            <h2 className="card-title">Dein Karteikasten</h2>
            <div className="leitner" role="list">
              {info.faecher.map((anzahl, i) => (
                <div key={i} className="leitner-fach" role="listitem" aria-label={`Fach ${i + 1} (${FACH_NAMEN[i]}): ${anzahl} Aufgaben`}>
                  <div className="leitner-plot" aria-hidden="true">
                    <span className="leitner-anzahl">{anzahl}</span>
                    {/* Höhe relativ zum vollsten Fach; ein leeres Fach zeigt keine Säule */}
                    {anzahl > 0 && (
                      <span className="leitner-bar" style={{ height: `${(anzahl / Math.max(...info.faecher)) * 100}%` }} />
                    )}
                  </div>
                  <span className="leitner-name" aria-hidden="true">Fach {i + 1}</span>
                  <span className="leitner-info" aria-hidden="true">{FACH_NAMEN[i]}</span>
                </div>
              ))}
            </div>
            <p className="small muted">
              Richtig beantwortet wandert eine Aufgabe ein Fach weiter, falsch zurück in Fach 1. Fällig wird sie nach{' '}
              {INTERVALLE.join(', ')} Tagen (je nach Fach).
            </p>
          </section>
        )}
      </main>
      <BottomNav aktiv="wiederholen" />
    </div>
  );
}
