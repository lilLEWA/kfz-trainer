import { describe, expect, it } from 'vitest';
import { XP } from '../engine/xp';
import { applyLessonResult, defaultProgress, loadProgress, saveProgress, STORAGE_KEY, type LessonOutcome } from './progress';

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

  it('zählt Antworten pro Aufgabe für die spätere Statistik', () => {
    const r = applyLessonResult(defaultProgress(), outcome(), '2026-12-09');
    expect(r.progress.tasks['k/u/l1#a2']).toEqual({ seen: 1, wrong: 1, lastSeen: '2026-12-09' });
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

describe('Laden und Speichern', () => {
  it('speichert und lädt den Fortschritt', () => {
    const store = fakeStore();
    const p = applyLessonResult(defaultProgress(), outcome(), '2026-12-09').progress;
    saveProgress(store, p);
    expect(loadProgress(store)).toEqual(p);
  });

  it('startet frisch bei kaputten Daten', () => {
    expect(loadProgress(fakeStore({ [STORAGE_KEY]: '{kaputt' }))).toEqual(defaultProgress());
  });

  it('ergänzt fehlende Einstellungen mit Standardwerten', () => {
    const store = fakeStore({ [STORAGE_KEY]: JSON.stringify({ version: 1, settings: { dailyGoal: 50 } }) });
    const p = loadProgress(store);
    expect(p.settings).toEqual({ dailyGoal: 50, heartsEnabled: false, unlockAll: false });
    expect(p.lessons).toEqual({});
  });
});
