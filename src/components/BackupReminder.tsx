// Erinnert ans Sichern des Fortschritts – auf dem iPhone kann Safari die Daten
// einer Web-App löschen, wenn sie länger nicht benutzt wird.
import { toDayString } from '../engine/dates';
import { navigate } from '../router';
import { shouldRemindBackup } from '../storage/backup';
import { useProgress } from '../storage/ProgressContext';

export function BackupReminder() {
  const { progress } = useProgress();
  if (!shouldRemindBackup(progress, toDayString())) return null;
  return (
    <div className="backup-reminder" role="note">
      <span>
        💾 <strong>Fortschritt sichern?</strong>{' '}
        {progress.lastExport ? 'Die letzte Sicherung ist schon eine Weile her.' : 'Du hast noch keine Sicherung.'}
      </span>
      <button className="button button-small" onClick={() => navigate({ seite: 'einstellungen' })}>
        Zur Sicherung
      </button>
    </div>
  );
}
