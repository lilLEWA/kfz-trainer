import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, formatDay } from './dates';
import { displayedStreak, emptyStreak, recordActivity, type StreakState } from './streak';

/** Hilfsfunktion: an mehreren Tagen hintereinander Aktivität verbuchen. */
function play(days: string[], start: StreakState = emptyStreak): StreakState {
  return days.reduce((s, d) => recordActivity(s, d), start);
}

describe('Datumshilfen', () => {
  it('zählt Tage auch über Monats- und Jahresgrenzen', () => {
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
    expect(daysBetween('2026-02-28', '2026-03-01')).toBe(1);
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
  it('formatiert Tage lesbar – auch vergangene', () => {
    expect(formatDay('2026-12-11', '2026-12-11')).toBe('heute');
    expect(formatDay('2026-12-10', '2026-12-11')).toBe('gestern');
    expect(formatDay('2026-12-12', '2026-12-11')).toBe('morgen');
    expect(formatDay('2026-12-01', '2026-12-11')).toMatch(/1\.12\./);
    expect(formatDay('2026-12-14', '2026-12-11')).toMatch(/14\.12\./);
  });
  it('wird von der Zeitumstellung nicht gestört', () => {
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2); // Umstellung am 29.03.
  });
});

describe('Streak', () => {
  it('startet bei 1 mit der ersten Lektion', () => {
    const s = play(['2026-12-01']);
    expect(s.current).toBe(1);
    expect(s.longest).toBe(1);
  });

  it('zählt mehrere Lektionen am selben Tag nur einmal', () => {
    expect(play(['2026-12-01', '2026-12-01', '2026-12-01']).current).toBe(1);
  });

  it('wächst an aufeinanderfolgenden Tagen', () => {
    expect(play(['2026-12-01', '2026-12-02', '2026-12-03']).current).toBe(3);
  });

  it('verzeiht genau einen verpassten Tag (Streak-Schutz)', () => {
    const s = play(['2026-12-01', '2026-12-02', '2026-12-04']);
    expect(s.current).toBe(3);
    expect(s.lastFreezeDate).toBe('2026-12-03');
  });

  it('verzeiht nur einmal innerhalb von 7 Tagen', () => {
    // 03. verpasst (Schutz), 05. verpasst → Serie reißt
    const s = play(['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-06']);
    expect(s.current).toBe(1);
    expect(s.longest).toBe(3);
  });

  it('erlaubt den Schutz wieder nach 7 Tagen', () => {
    const tage = ['2026-12-01', '2026-12-02', '2026-12-04']; // Schutz am 03.
    for (let d = 5; d <= 10; d++) tage.push(`2026-12-${String(d).padStart(2, '0')}`);
    tage.push('2026-12-12'); // 11. verpasst, 8 Tage nach dem 03. → Schutz greift
    expect(play(tage).current).toBe(tage.length);
  });

  it('reißt bei zwei verpassten Tagen', () => {
    expect(play(['2026-12-01', '2026-12-02', '2026-12-05']).current).toBe(1);
  });

  it('ignoriert zurückgestellte Uhren', () => {
    const s = play(['2026-12-05', '2026-12-03']);
    expect(s.current).toBe(1);
    expect(s.lastActiveDate).toBe('2026-12-05');
  });

  it('zeigt 0 an, wenn die Serie inzwischen gerissen ist', () => {
    const s = play(['2026-12-01', '2026-12-02']);
    expect(displayedStreak(s, '2026-12-02')).toBe(2); // heute aktiv
    expect(displayedStreak(s, '2026-12-03')).toBe(2); // heute noch Zeit
    expect(displayedStreak(s, '2026-12-04')).toBe(2); // Schutz würde greifen
    expect(displayedStreak(s, '2026-12-05')).toBe(0); // vorbei
  });
});
