// Einstellungen: Tagesziel, Herzen, Prüfmodus, Sicherung (Export/Import), Zurücksetzen.
import { useRef, useState } from 'react';
import { BottomNav } from '../components/BottomNav';
import { allLessons, probleme } from '../content';
import { daysBetween, toDayString } from '../engine/dates';
import { DAILY_GOALS } from '../engine/xp';
import { isInstalledApp, isIOS } from '../pwa';
import { playSound } from '../sound';
import { backupFilename, createBackup, parseBackup } from '../storage/backup';
import { defaultProgress, type Settings } from '../storage/progress';
import { useProgress } from '../storage/ProgressContext';

export function SettingsScreen() {
  const { progress, update } = useProgress();
  const { settings } = progress;
  const dateiInput = useRef<HTMLInputElement>(null);
  const [meldung, setMeldung] = useState<{ art: 'ok' | 'fehler'; text: string } | null>(null);
  const today = toDayString();

  function set<K extends keyof Settings>(feld: K, wert: Settings[K]) {
    update((p) => ({ ...p, settings: { ...p.settings, [feld]: wert } }));
  }

  function zuruecksetzen() {
    if (!window.confirm('Wirklich den gesamten Fortschritt löschen (XP, Streak, abgeschlossene Lektionen, Karteikasten)?')) return;
    if (!window.confirm('Sicher? Das kann nicht rückgängig gemacht werden – außer mit einer Sicherungsdatei.')) return;
    update((p) => ({ ...defaultProgress(), settings: p.settings }));
  }

  /**
   * Sicherungsdatei erzeugen. Auf dem Handy über das Teilen-Menü (iPhone: „In Dateien sichern“),
   * am Computer als normaler Download.
   */
  async function exportieren() {
    const datum = toDayString();
    const stand = { ...progress, lastExport: datum };
    const datei = new File([createBackup(stand, new Date())], backupFilename(datum), { type: 'application/json' });
    const handy = window.matchMedia('(pointer: coarse)').matches;

    if (handy && navigator.canShare?.({ files: [datei] })) {
      try {
        await navigator.share({ files: [datei], title: 'KFZ Trainer – Sicherung' });
      } catch (e) {
        // Abgebrochen: nichts speichern, nichts melden
        if ((e as Error).name === 'AbortError') return;
        herunterladen(datei);
      }
    } else {
      herunterladen(datei);
    }
    update((p) => ({ ...p, lastExport: datum }));
    setMeldung({ art: 'ok', text: 'Sicherung erstellt. Bewahre die Datei gut auf (z. B. in iCloud Drive).' });
  }

  function herunterladen(datei: File) {
    const url = URL.createObjectURL(datei);
    const a = document.createElement('a');
    a.href = url;
    a.download = datei.name;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function importieren(datei: File | undefined) {
    if (!datei) return;
    const ergebnis = parseBackup(await datei.text());
    if (dateiInput.current) dateiInput.current.value = ''; // gleiche Datei erneut wählbar machen
    if (!ergebnis.ok) {
      setMeldung({ art: 'fehler', text: ergebnis.fehler });
      return;
    }
    const von = ergebnis.exportiert ? ` vom ${new Date(ergebnis.exportiert).toLocaleDateString('de-DE')}` : '';
    const frage =
      `Sicherung${von} laden (${ergebnis.progress.xpTotal} XP)? ` +
      `Dein aktueller Fortschritt auf diesem Gerät (${progress.xpTotal} XP) wird dabei ersetzt.`;
    if (!window.confirm(frage)) return;
    update(() => ergebnis.progress);
    setMeldung({ art: 'ok', text: `Sicherung${von} geladen.` });
  }

  const ungeprueft = allLessons.filter((l) => l.status === 'ungeprüft').length;
  const fehler = probleme.filter((p) => p.stufe === 'fehler').length;
  let letzteSicherung = 'Noch keine Sicherung erstellt.';
  if (progress.lastExport) {
    const tage = daysBetween(progress.lastExport, today);
    const wann = tage <= 0 ? 'heute' : tage === 1 ? 'gestern' : `vor ${tage} Tagen`;
    letzteSicherung = `Letzte Sicherung: ${wann}.`;
  }

  return (
    <div className="screen with-nav">
      <header className="page-top">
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
              <strong>Töne</strong>
              <br />
              <span className="muted small">Kurze Töne bei richtigen und falschen Antworten.</span>
            </span>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => {
                set('soundEnabled', e.target.checked);
                playSound('richtig', e.target.checked); // Probeton beim Einschalten
              }}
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
          <h2>Als App installieren</h2>
          {isInstalledApp() ? (
            <p className="small">✓ Der KFZ Trainer läuft als installierte App und funktioniert auch offline.</p>
          ) : isIOS() ? (
            <ol className="small install-steps">
              <li>
                Diese Seite in <strong>Safari</strong> öffnen.
              </li>
              <li>
                Unten auf <strong>Teilen</strong> tippen (Quadrat mit Pfeil nach oben).
              </li>
              <li>
                <strong>„Zum Home-Bildschirm“</strong> wählen und bestätigen.
              </li>
              <li>Ab jetzt die App über das Symbol auf dem Home-Bildschirm starten – sie läuft dann auch offline.</li>
            </ol>
          ) : (
            <p className="muted small">
              Auf dem iPhone: in Safari auf <strong>Teilen → „Zum Home-Bildschirm“</strong>. Auf Android oder am Computer
              (Chrome/Edge): im Browser-Menü <strong>„App installieren“</strong>. Danach funktioniert die App auch offline.
            </p>
          )}
        </section>

        <section className="setting">
          <h2>Sicherung</h2>
          <p className="muted small">
            Dein Fortschritt liegt nur auf diesem Gerät. Auf dem iPhone kann Safari die Daten löschen, wenn du die App
            länger nicht nutzt – sichere ihn deshalb ab und zu als Datei. Damit kannst du ihn auch auf ein anderes Gerät
            übertragen.
          </p>
          <p className="small">{letzteSicherung}</p>
          <div className="button-row">
            <button className="button button-primary" onClick={exportieren}>
              Sichern
            </button>
            <button className="button" onClick={() => dateiInput.current?.click()}>
              Laden
            </button>
          </div>
          <input
            ref={dateiInput}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => importieren(e.target.files?.[0])}
          />
          {meldung && (
            <p className={`notice ${meldung.art === 'fehler' ? 'notice-error' : 'notice-ok'}`} role="status">
              {meldung.text}
            </p>
          )}
        </section>

        <section className="setting">
          <h2>Inhalte</h2>
          <p className="muted small">
            {allLessons.length} Lektionen und Tests, davon {ungeprueft} noch ungeprüft.
            {fehler > 0 && ` ${fehler} Fehler im Content (siehe Lernpfad).`}
          </p>
        </section>

        <section className="setting">
          <h2>Fortschritt zurücksetzen</h2>
          <p className="muted small">Löscht XP, Serie, abgeschlossene Lektionen und den Karteikasten. Einstellungen bleiben.</p>
          <button className="button button-danger" onClick={zuruecksetzen}>
            Fortschritt zurücksetzen
          </button>
        </section>
      </main>
      <BottomNav aktiv="einstellungen" />
    </div>
  );
}
