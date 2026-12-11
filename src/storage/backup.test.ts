import { describe, expect, it } from 'vitest';
import { backupFilename, createBackup, parseBackup, shouldRemindBackup } from './backup';
import { applyLessonResult, defaultProgress } from './progress';

const fortschritt = applyLessonResult(
  defaultProgress(),
  { lessonKey: 'k/u/l1', kind: 'lektion', score: 1, perfect: true, passThreshold: 0.8, firstTry: { 'k/u/l1#a1': true } },
  '2026-12-11',
).progress;

describe('Sicherung', () => {
  it('lässt sich exportieren und unverändert wieder importieren', () => {
    const text = createBackup(fortschritt, new Date('2026-12-11T10:00:00Z'));
    const r = parseBackup(text);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.progress).toEqual(fortschritt);
      expect(r.exportiert).toBe('2026-12-11T10:00:00.000Z');
    }
  });

  it('erzeugt einen sprechenden Dateinamen', () => {
    expect(backupFilename('2026-12-11')).toBe('kfz-trainer-fortschritt-2026-12-11.json');
  });

  it('lehnt kaputte und fremde Dateien mit verständlicher Meldung ab', () => {
    expect(parseBackup('kein json')).toMatchObject({ ok: false, fehler: expect.stringMatching(/kein lesbares JSON/) });
    expect(parseBackup('{"name":"etwas anderes"}')).toMatchObject({ ok: false, fehler: expect.stringMatching(/nicht vom KFZ Trainer/) });
    expect(parseBackup('{"app":"kfz-trainer","format":99}')).toMatchObject({ ok: false, fehler: expect.stringMatching(/neueren/) });
    expect(parseBackup('{"app":"kfz-trainer","format":1,"fortschritt":{"version":7}}')).toMatchObject({ ok: false });
  });

  it('wandelt Sicherungen mit altem Fortschrittsformat um', () => {
    const alt = JSON.stringify({
      app: 'kfz-trainer',
      format: 1,
      exportiert: '2026-12-01T00:00:00Z',
      fortschritt: { version: 1, xpTotal: 25, tasks: { a: { seen: 1, wrong: 0, lastSeen: '2026-12-01' } } },
    });
    const r = parseBackup(alt);
    expect(r.ok && r.progress.version).toBe(2);
    expect(r.ok && r.progress.tasks.a.box).toBe(2);
  });
});

describe('Erinnerung ans Sichern', () => {
  it('erinnert erst, wenn es etwas zu verlieren gibt', () => {
    expect(shouldRemindBackup(defaultProgress(), '2026-12-11')).toBe(false);
    expect(shouldRemindBackup({ ...defaultProgress(), xpTotal: 50 }, '2026-12-11')).toBe(true);
  });
  it('erinnert wieder nach 14 Tagen', () => {
    const p = { ...defaultProgress(), xpTotal: 50, lastExport: '2026-12-01' };
    expect(shouldRemindBackup(p, '2026-12-10')).toBe(false);
    expect(shouldRemindBackup(p, '2026-12-15')).toBe(true);
  });
});
