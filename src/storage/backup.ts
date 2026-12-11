// ---------------------------------------------------------------------------
// Sicherung des Fortschritts als Datei (Export) und Wiederherstellen (Import).
// Wichtig fürs iPhone: Safari kann gespeicherte Daten von Web-Apps löschen,
// wenn man sie länger nicht benutzt. Eine Sicherungsdatei schützt davor.
// ---------------------------------------------------------------------------
import { daysBetween } from '../engine/dates';
import { migrateProgress, type Progress } from './progress';

/** Aufbau der Sicherungsdatei. "app" erkennt fremde Dateien. */
export interface BackupFile {
  app: 'kfz-trainer';
  format: 1;
  /** Zeitpunkt des Exports (ISO-Format) */
  exportiert: string;
  fortschritt: Progress;
}

export function createBackup(progress: Progress, jetzt: Date): string {
  const datei: BackupFile = { app: 'kfz-trainer', format: 1, exportiert: jetzt.toISOString(), fortschritt: progress };
  // Eingerückt, damit man die Datei zur Not auch selbst lesen kann
  return JSON.stringify(datei, null, 2);
}

export function backupFilename(heute: string): string {
  return `kfz-trainer-fortschritt-${heute}.json`;
}

export type ImportResult = { ok: true; progress: Progress; exportiert: string | null } | { ok: false; fehler: string };

/** Liest eine Sicherungsdatei und prüft sie. Ältere Formate werden umgewandelt. */
export function parseBackup(text: string): ImportResult {
  let daten: unknown;
  try {
    daten = JSON.parse(text);
  } catch {
    return { ok: false, fehler: 'Die Datei ist keine gültige Sicherungsdatei (kein lesbares JSON).' };
  }
  if (typeof daten !== 'object' || daten === null || (daten as { app?: unknown }).app !== 'kfz-trainer') {
    return { ok: false, fehler: 'Diese Datei stammt nicht vom KFZ Trainer.' };
  }
  const datei = daten as Partial<BackupFile>;
  if (datei.format !== 1) {
    return { ok: false, fehler: 'Diese Sicherung stammt aus einer neueren App-Version und kann nicht gelesen werden.' };
  }
  const progress = migrateProgress(datei.fortschritt);
  if (!progress) return { ok: false, fehler: 'Die Datei enthält keinen gültigen Fortschritt.' };
  return { ok: true, progress, exportiert: typeof datei.exportiert === 'string' ? datei.exportiert : null };
}

/** Ab wie vielen Tagen ohne Sicherung erinnert die App daran. */
export const SICHERUNG_ERINNERN_NACH = 14;

/**
 * Sollte die App ans Sichern erinnern? Erst, wenn es etwas zu verlieren gibt
 * (mindestens 30 XP) und noch nie bzw. vor längerer Zeit gesichert wurde.
 */
export function shouldRemindBackup(progress: Progress, heute: string): boolean {
  if (progress.xpTotal < 30) return false;
  if (!progress.lastExport) return true;
  return daysBetween(progress.lastExport, heute) >= SICHERUNG_ERINNERN_NACH;
}
