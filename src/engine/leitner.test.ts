import { describe, expect, it } from 'vitest';
import { boxCounts, dueCount, isDue, nextDueDate, nextLeitner, selectReview, selectWeakest, type TaskStand } from './leitner';

const heute = '2026-12-11';

describe('Leitner: Fachwechsel', () => {
  it('legt neue Aufgaben je nach Ergebnis in Fach 1 oder 2', () => {
    expect(nextLeitner(undefined, true, heute)).toEqual({ box: 2, due: '2026-12-13' });
    expect(nextLeitner(undefined, false, heute)).toEqual({ box: 1, due: '2026-12-12' });
  });
  it('schiebt bei richtiger Antwort ein Fach weiter, mit längerem Abstand', () => {
    expect(nextLeitner({ box: 2 }, true, heute)).toEqual({ box: 3, due: '2026-12-15' });
    expect(nextLeitner({ box: 4 }, true, heute)).toEqual({ box: 5, due: '2026-12-27' });
  });
  it('bleibt im höchsten Fach', () => {
    expect(nextLeitner({ box: 5 }, true, heute).box).toBe(5);
  });
  it('wirft bei falscher Antwort zurück in Fach 1', () => {
    expect(nextLeitner({ box: 5 }, false, heute)).toEqual({ box: 1, due: '2026-12-12' });
  });
  it('erkennt fällige Aufgaben', () => {
    expect(isDue({ box: 1, due: heute }, heute)).toBe(true);
    expect(isDue({ box: 1, due: '2026-12-01' }, heute)).toBe(true);
    expect(isDue({ box: 1, due: '2026-12-12' }, heute)).toBe(false);
  });
});

describe('Leitner: Auswahl', () => {
  const s = (box: number, due: string, seen = 2, wrong = 0): TaskStand => ({ box, due, seen, wrong });
  const stats: Record<string, TaskStand> = {
    a: s(3, '2026-12-10'),
    b: s(1, '2026-12-11', 2, 2),
    c: s(1, '2026-12-05', 4, 1),
    d: s(2, '2026-12-20'), // nicht fällig
    e: s(1, '2026-12-01'), // fällig, aber nicht mehr im Content
  };
  const alle = new Set(['a', 'b', 'c', 'd']);

  it('wählt fällige Aufgaben: niedriges Fach zuerst, dann am längsten überfällig', () => {
    expect(selectReview(stats, alle, heute)).toEqual(['c', 'b', 'a']);
  });
  it('beachtet das Limit', () => {
    expect(selectReview(stats, alle, heute, 2)).toEqual(['c', 'b']);
  });
  it('ignoriert Aufgaben, die es im Content nicht mehr gibt', () => {
    expect(selectReview(stats, alle, heute)).not.toContain('e');
    expect(dueCount(stats, alle, heute)).toBe(3);
  });
  it('findet die schwächsten Aufgaben unabhängig von der Fälligkeit', () => {
    expect(selectWeakest(stats, alle)).toEqual(['b', 'c']);
  });
  it('zählt Aufgaben pro Fach und findet den nächsten Termin', () => {
    expect(boxCounts(stats, alle)).toEqual([2, 1, 1, 0, 0]);
    expect(nextDueDate(stats, alle)).toBe('2026-12-05');
  });
});
