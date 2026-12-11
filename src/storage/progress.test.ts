import { describe, expect, it } from 'vitest';
import { XP } from '../engine/xp';
import { applyLessonResult, applyReviewResult, defaultProgress, loadProgress, saveProgress, STORAGE_KEY, type LessonOutcome } from './progress';

const outcome = (o: Partial<LessonOutcome> = {}): LessonOutcome => ({
  lessonKey: 'k/u/l1',
  kind: 'lektion',
  score: 1,
  perfect: true,
  passThreshold: 0.8,
  firstTry: { 'k/u/l1#a1': true, 'k/u/l1#a2': false },
  ...o,
});

/** Ein Ersatz für localStorage, der nur im Speicher lebt. */
function fakeStore(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return { getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => (data[k] = v), data };
}

describe('Lektion verbuchen', () => {
  it('vergibt XP, zählt den Tag und startet die Serie', () => {
    const r = applyLessonResult(defaultProgress(), outcome(), '2026-12-09');
    expect(r.xpGained).toBe(XP.lektionNeu + XP.fehlerfreiBonus);
    expect(r.progress.xpByDay['2026-12-09']).toBe(r.xpGained);
    expect(r.progress.streak.current).toBe(1);
    expect(r.streakExtended).toBe(true);
    expect(r.progress.lessons['k/u/l1'].passed).toBe(true);
  });

  it('verlängert die Serie am selben Tag nicht erneut', () => {
    const first = applyLessonResult(defaultProgress(), outcome(), '2026-12-09');
    const second = applyLessonResult(first.progress, outcome({ lessonKey: 'k/u/l2' }), '2026-12-09');
    expect(second.streakExtended).toBe(false);
    expect(second.progress.streak.current).toBe(1);
  });

  it('zählt Antworten pro Aufgabe und legt sie ins passende Leitner-Fach', () => {
    const r = applyLessonResult(defaultProgress(), outcome(), '2026-12-09');
    expect(r.progress.tasks['k/u/l1#a2']).toEqual({ seen: 1, wrong: 1, lastSeen: '2026-12-09', box: 1, due: '2026-12-10' });
    expect(r.progress.tasks['k/u/l1#a1']).toMatchObject({ box: 2, due: '2026-12-11' });
    expect(r.progress.answersByDay['2026-12-09']).toEqual({ gesamt: 2, richtig: 1 });
  });

  it('bewertet Tests mit der Bestehensgrenze', () => {
    const failed = applyLessonResult(defaultProgress(), outcome({ kind: 'test', score: 0.7 }), '2026-12-09');
    expect(failed.passed).toBe(false);
    expect(failed.progress.lessons['k/u/l1'].passed).toBe(false);
    const ok = applyLessonResult(failed.progress, outcome({ kind: 'test', score: 0.8 }), '2026-12-09');
    expect(ok.passed).toBe(true);
    expect(ok.xpGained).toBe(XP.testBestanden);
  });

  it('verliert "bestanden" nicht durch einen schlechteren späteren Versuch', () => {
    const ok = applyLessonResult(defaultProgress(), outcome({ kind: 'test', score: 0.9 }), '2026-12-09');
    const worse = applyLessonResult(ok.progress, outcome({ kind: 'test', score: 0.5 }), '2026-12-10');
    expect(worse.progress.lessons['k/u/l1'].passed).toBe(true);
    expect(worse.progress.lessons['k/u/l1'].bestScore).toBe(0.9);
  });
});

describe('Wiederholungsrunde verbuchen', () => {
  it('vergibt XP, verlängert die Serie und zählt die Runde', () => {
    const r = applyReviewResult(defaultProgress(), { perfect: true, firstTry: { 'k/u/l1#a1': true } }, '2026-12-11');
    expect(r.xpGained).toBe(XP.wiederholungsrunde + XP.fehlerfreiBonus);
    expect(r.progress.reviewSessions).toBe(1);
    expect(r.progress.streak.current).toBe(1);
  });

  it('schiebt Aufgaben im Leitner-System weiter bzw. zurück', () => {
    let p = applyLessonResult(defaultProgress(), outcome(), '2026-12-09').progress; // a1 → Fach 2, a2 → Fach 1
    p = applyReviewResult(p, { perfect: false, firstTry: { 'k/u/l1#a1': true, 'k/u/l1#a2': false } }, '2026-12-11').progress;
    expect(p.tasks['k/u/l1#a1']).toMatchObject({ box: 3, seen: 2, wrong: 0, due: '2026-12-15' });
    expect(p.tasks['k/u/l1#a2']).toMatchObject({ box: 1, seen: 2, wrong: 2, due: '2026-12-12' });
  });
});

describe('Laden und Speichern', () => {
  it('speichert und lädt den Fortschritt', () => {
    const store = fakeStore();
    const p = applyLessonResult(defaultProgress(), outcome(), '2026-12-09').progress;
    saveProgress(store, p);
    expect(loadProgress(store)).toEqual(p);
  });

  it('startet frisch bei kaputten Daten und hebt sie vorher auf', () => {
    const store = fakeStore({ [STORAGE_KEY]: '{kaputt' });
    expect(loadProgress(store)).toEqual(defaultProgress());
    expect(store.data[`${STORAGE_KEY}:unlesbar`]).toBe('{kaputt');
  });

  it('wandelt einen Speicherstand der Version 1 um', () => {
    const v1 = {
      version: 1,
      settings: { dailyGoal: 30, heartsEnabled: true, unlockAll: false },
      xpTotal: 40,
      xpByDay: { '2026-12-09': 40 },
      streak: { current: 2, longest: 2, lastActiveDate: '2026-12-09', lastFreezeDate: null },
      lessons: { 'k/u/l1': { completions: 1, passed: true, bestScore: 1, lastPlayed: '2026-12-09' } },
      tasks: {
        gut: { seen: 2, wrong: 0, lastSeen: '2026-12-08' },
        schlecht: { seen: 2, wrong: 2, lastSeen: '2026-12-09' },
      },
    };
    const p = loadProgress(fakeStore({ [STORAGE_KEY]: JSON.stringify(v1) }));
    expect(p.version).toBe(2);
    expect(p.xpTotal).toBe(40);
    expect(p.settings.dailyGoal).toBe(30);
    expect(p.tasks.gut).toEqual({ seen: 2, wrong: 0, lastSeen: '2026-12-08', box: 2, due: '2026-12-08' });
    expect(p.tasks.schlecht.box).toBe(1);
    expect(p.answersByDay).toEqual({});
    expect(p.lastExport).toBeNull();
  });

  it('ergänzt fehlende Einstellungen mit Standardwerten', () => {
    const store = fakeStore({ [STORAGE_KEY]: JSON.stringify({ version: 1, settings: { dailyGoal: 50 } }) });
    const p = loadProgress(store);
    expect(p.settings).toEqual({ dailyGoal: 50, heartsEnabled: false, unlockAll: false, soundEnabled: true });
    expect(p.lessons).toEqual({});
  });
});
