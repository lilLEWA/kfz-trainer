// Einstellungen: Tagesziel, Herzen, Prüfmodus, Fortschritt zurücksetzen.
import { allLessons, probleme } from '../content';
import { DAILY_GOALS } from '../engine/xp';
import { navigate } from '../router';
import { defaultProgress, type Settings } from '../storage/progress';
import { useProgress } from '../storage/ProgressContext';

export function SettingsScreen() {
  const { progress, update } = useProgress();
  const { settings } = progress;

  function set<K extends keyof Settings>(feld: K, wert: Settings[K]) {
    update((p) => ({ ...p, settings: { ...p.settings, [feld]: wert } }));
  }

  function zuruecksetzen() {
    if (!window.confirm('Wirklich den gesamten Fortschritt löschen (XP, Streak, abgeschlossene Lektionen)?')) return;
    if (!window.confirm('Sicher? Das kann nicht rückgängig gemacht werden.')) return;
    update((p) => ({ ...defaultProgress(), settings: p.settings }));
  }

  const ungeprueft = allLessons.filter((l) => l.status === 'ungeprüft').length;
  const fehler = probleme.filter((p) => p.stufe === 'fehler').length;

  return (
    <div className="screen">
      <header className="page-top">
        <button className="icon-button" onClick={() => navigate({ seite: 'pfad' })} aria-label="Zurück">
          ←
        </button>
        <h1>Einstellungen</h1>
      </header>

      <main className="settings">
        <section className="setting">
          <h2>Tagesziel</h2>
          <p className="muted small">Wie viele XP möchtest du pro Tag sammeln? Eine Lektion bringt etwa 10–15 XP.</p>
          <div className="segmented">
            {DAILY_GOALS.map((ziel) => (
              <button
                key={ziel}
                className={settings.dailyGoal === ziel ? 'is-selected' : ''}
                onClick={() => set('dailyGoal', ziel)}
              >
                {ziel} XP
              </button>
            ))}
          </div>
        </section>

        <section className="setting">
          <label className="toggle">
            <span>
              <strong>Herzen</strong>
              <br />
              <span className="muted small">5 Herzen pro Lektion, jeder Fehler kostet eins. Bei 0 startet die Lektion neu.</span>
            </span>
            <input
              type="checkbox"
              checked={settings.heartsEnabled}
              onChange={(e) => set('heartsEnabled', e.target.checked)}
            />
          </label>
        </section>

        <section className="setting">
          <label className="toggle">
            <span>
              <strong>Prüfmodus</strong>
              <br />
              <span className="muted small">
                Schaltet alle Lektionen frei und zeigt Autoren-Hinweise im Feedback – zum Gegenprüfen der Inhalte.
              </span>
            </span>
            <input type="checkbox" checked={settings.unlockAll} onChange={(e) => set('unlockAll', e.target.checked)} />
          </label>
        </section>

        <section className="setting">
          <h2>Inhalte</h2>
          <p className="muted small">
            {allLessons.length} Lektionen und Tests, davon {ungeprueft} noch ungeprüft.
            {fehler > 0 && ` ${fehler} Fehler im Content (siehe Lernpfad).`}
          </p>
        </section>

        <section className="setting">
          <h2>Fortschritt</h2>
          <p className="muted small">
            Gesamt: {progress.xpTotal} XP · Längste Serie: {progress.streak.longest} {progress.streak.longest === 1 ? 'Tag' : 'Tage'}. Gespeichert nur auf diesem
            Gerät.
          </p>
          <button className="button button-danger" onClick={zuruecksetzen}>
            Fortschritt zurücksetzen
          </button>
        </section>
      </main>
    </div>
  );
}
