// ---------------------------------------------------------------------------
// Statistik: Überblick, XP-Verlauf der letzten 14 Tage, Fortschritt pro Kapitel
// und die Aufgaben, die dir am schwersten fallen.
// ---------------------------------------------------------------------------
import { useMemo, useState } from 'react';
import { BottomNav } from '../components/BottomNav';
import { course, taskIndex, taskLabel, verfuegbareAufgaben } from '../content';
import { addDays, formatDay, toDayString } from '../engine/dates';
import { fehlerquote, selectWeakest } from '../engine/leitner';
import { displayedStreak } from '../engine/streak';
import { navigate } from '../router';
import type { Progress } from '../storage/progress';
import { useProgress } from '../storage/ProgressContext';

const TAGE = 14;

export function StatsScreen() {
  const { progress } = useProgress();
  const today = toDayString();

  // Gesamtzahlen über alle Aufgaben
  const gesamt = useMemo(() => {
    let seen = 0;
    let wrong = 0;
    for (const [key, s] of Object.entries(progress.tasks)) {
      if (!verfuegbareAufgaben.has(key)) continue;
      seen += s.seen;
      wrong += s.wrong;
    }
    const lektionen = course.kapitel.flatMap((k) => k.units.flatMap((u) => [...u.lektionen, u.test]));
    const erledigt = lektionen.filter((l) => progress.lessons[l.key]?.passed).length;
    return { seen, quote: seen ? (seen - wrong) / seen : null, erledigt, lektionen: lektionen.length };
  }, [progress]);

  return (
    <div className="screen with-nav">
      <header className="page-top">
        <h1>Statistik</h1>
      </header>

      <main className="page">
        <section className="stat-tiles" aria-label="Überblick">
          <StatTile label="XP gesamt" value={progress.xpTotal.toLocaleString('de-DE')} />
          <StatTile
            label="Serie"
            value={`🔥 ${displayedStreak(progress.streak, today)}`}
            detail={`längste: ${progress.streak.longest}`}
          />
          <StatTile
            label="Auf Anhieb richtig"
            value={gesamt.quote === null ? '–' : `${Math.round(gesamt.quote * 100)} %`}
            detail={`${gesamt.seen} Antworten`}
          />
          <StatTile label="Lektionen & Tests" value={`${gesamt.erledigt}/${gesamt.lektionen}`} detail="abgeschlossen" />
        </section>

        <XpChart progress={progress} today={today} />
        <ChapterProgress progress={progress} />
        <WeakSpots progress={progress} />
      </main>
      <BottomNav aktiv="statistik" />
    </div>
  );
}

function StatTile({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="stat-tile">
      <span className="stat-tile-label">{label}</span>
      <span className="stat-tile-value">{value}</span>
      {detail && <span className="stat-tile-detail">{detail}</span>}
    </div>
  );
}

/** Säulendiagramm: XP pro Tag der letzten 14 Tage, mit Tagesziel als Linie. */
function XpChart({ progress, today }: { progress: Progress; today: string }) {
  const [auswahl, setAuswahl] = useState<number | null>(null);
  const tage = Array.from({ length: TAGE }, (_, i) => addDays(today, i - (TAGE - 1)));
  const werte = tage.map((d) => progress.xpByDay[d] ?? 0);
  const ziel = progress.settings.dailyGoal;
  // Skala: mindestens bis zum Tagesziel, auf eine runde Zahl aufgerundet
  const max = Math.max(ziel, ...werte);
  const skala = Math.ceil(max / 10) * 10 || 10;
  const maxIndex = werte.indexOf(Math.max(...werte));
  const summe = werte.reduce((a, b) => a + b, 0);

  function beschreibung(i: number) {
    const a = progress.answersByDay[tage[i]];
    const antworten = a ? ` · ${a.gesamt} Antworten, ${a.richtig} richtig` : '';
    return `${formatDay(tage[i], today)}: ${werte[i]} XP${antworten}`;
  }

  return (
    <section className="card">
      <h2 className="card-title">XP pro Tag, letzte {TAGE} Tage</h2>
      <p className="small muted">
        {summe} XP insgesamt · Linie = Tagesziel ({ziel} XP)
      </p>

      <div className="chart" onMouseLeave={() => setAuswahl(null)}>
        {/* Tooltip über dem Diagramm: Tippen oder Zeigen auf eine Säule */}
        <div className="chart-tooltip" aria-live="polite">
          {auswahl !== null ? beschreibung(auswahl) : 'Tippe auf eine Säule für Details.'}
        </div>
        <div className="chart-plot">
          <div className="chart-goal" style={{ bottom: `${(ziel / skala) * 100}%` }}>
            <span>Ziel</span>
          </div>
          {werte.map((wert, i) => {
            // Nur heute und den höchsten Wert beschriften – der Rest steht im Tooltip und in der Tabelle
            const beschriften = wert > 0 && (i === TAGE - 1 || i === maxIndex);
            return (
              <button
                key={tage[i]}
                className={`chart-col ${auswahl === i ? 'is-selected' : ''}`}
                onMouseEnter={() => setAuswahl(i)}
                onFocus={() => setAuswahl(i)}
                onClick={() => setAuswahl(i)}
                aria-label={beschreibung(i)}
              >
                <span className="chart-bar" style={{ height: `${(wert / skala) * 100}%` }}>
                  {beschriften && <span className="chart-value">{wert}</span>}
                </span>
              </button>
            );
          })}
        </div>
        <div className="chart-axis" aria-hidden="true">
          <span>{formatDay(tage[0], today)}</span>
          <span>{formatDay(tage[TAGE - 8], today)}</span>
          <span>heute</span>
        </div>
      </div>

      <details className="table-view">
        <summary>Als Tabelle anzeigen</summary>
        <table>
          <thead>
            <tr>
              <th>Tag</th>
              <th>XP</th>
              <th>Antworten</th>
              <th>richtig</th>
            </tr>
          </thead>
          <tbody>
            {tage.map((d, i) => (
              <tr key={d}>
                <td>{formatDay(d, today)}</td>
                <td>{werte[i]}</td>
                <td>{progress.answersByDay[d]?.gesamt ?? 0}</td>
                <td>{progress.answersByDay[d]?.richtig ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}

/** Pro Kapitel: wie viele Lektionen/Tests erledigt und wie gut die Antworten sind. */
function ChapterProgress({ progress }: { progress: Progress }) {
  return (
    <section className="card">
      <h2 className="card-title">Fortschritt pro Kapitel</h2>
      <ul className="chapter-list">
        {course.kapitel.map((kapitel, i) => {
          const lektionen = kapitel.units.flatMap((u) => [...u.lektionen, u.test]);
          const erledigt = lektionen.filter((l) => progress.lessons[l.key]?.passed).length;
          let seen = 0;
          let wrong = 0;
          for (const [key, s] of Object.entries(progress.tasks)) {
            if (taskIndex.get(key)?.chapter.key === kapitel.key) {
              seen += s.seen;
              wrong += s.wrong;
            }
          }
          const anteil = lektionen.length ? erledigt / lektionen.length : 0;
          return (
            <li key={kapitel.key}>
              <div className="chapter-row">
                <span>
                  <strong>Kapitel {i + 1}</strong> · {kapitel.titel}
                </span>
                <span className="muted small">
                  {erledigt}/{lektionen.length}
                </span>
              </div>
              <div
                className="meter"
                role="progressbar"
                aria-valuenow={Math.round(anteil * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Kapitel ${i + 1}: ${erledigt} von ${lektionen.length} erledigt`}
              >
                <div className="meter-fill" style={{ width: `${anteil * 100}%` }} />
              </div>
              <p className="small muted">
                {seen ? `${Math.round(((seen - wrong) / seen) * 100)} % der Antworten auf Anhieb richtig` : 'Noch keine Antworten'}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Die Aufgaben mit der höchsten Fehlerquote. */
function WeakSpots({ progress }: { progress: Progress }) {
  const keys = selectWeakest(progress.tasks, verfuegbareAufgaben, 5);
  return (
    <section className="card">
      <h2 className="card-title">Schwachstellen</h2>
      {keys.length === 0 ? (
        <p className="muted small">Noch keine – alles, was du beantwortet hast, war bisher richtig. 👍</p>
      ) : (
        <>
          <ol className="weak-list">
            {keys.map((key) => {
              const info = taskIndex.get(key)!;
              const s = progress.tasks[key];
              return (
                <li key={key}>
                  <span className="weak-text">{taskLabel(info.task)}</span>
                  <span className="small muted">
                    {info.lesson.kind === 'test' ? 'Abschlusstest' : info.lesson.titel} · {s.wrong}× falsch von {s.seen}{' '}
                    ({Math.round(fehlerquote(s) * 100)}&nbsp;%)
                  </span>
                </li>
              );
            })}
          </ol>
          <button className="button" onClick={() => navigate({ seite: 'wiederholen' })}>
            Zum Wiederholen
          </button>
        </>
      )}
    </section>
  );
}
