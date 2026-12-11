import { describe, expect, it } from 'vitest';
import { calculateXp, XP } from './xp';

describe('XP', () => {
  it('gibt für eine neue Lektion Grund-XP', () => {
    expect(calculateXp({ kind: 'lektion', vorherAbgeschlossen: false, fehlerfrei: false, bestanden: true })).toBe(
      XP.lektionNeu,
    );
  });
  it('gibt einen Bonus für eine fehlerfreie neue Lektion', () => {
    expect(calculateXp({ kind: 'lektion', vorherAbgeschlossen: false, fehlerfrei: true, bestanden: true })).toBe(
      XP.lektionNeu + XP.fehlerfreiBonus,
    );
  });
  it('gibt für Wiederholungen weniger XP, auch wenn fehlerfrei', () => {
    expect(calculateXp({ kind: 'lektion', vorherAbgeschlossen: true, fehlerfrei: true, bestanden: true })).toBe(
      XP.wiederholung,
    );
  });
  it('gibt für den ersten bestandenen Test die volle Punktzahl', () => {
    expect(calculateXp({ kind: 'test', vorherAbgeschlossen: false, fehlerfrei: false, bestanden: true })).toBe(
      XP.testBestanden,
    );
  });
  it('gibt für einen nicht bestandenen Test trotzdem etwas (Anstrengung zählt)', () => {
    expect(calculateXp({ kind: 'test', vorherAbgeschlossen: false, fehlerfrei: false, bestanden: false })).toBe(
      XP.wiederholung,
    );
  });
  it('gibt für jede Wiederholungsrunde XP, mit Bonus wenn fehlerfrei', () => {
    expect(calculateXp({ kind: 'wiederholung', vorherAbgeschlossen: true, fehlerfrei: false, bestanden: true })).toBe(
      XP.wiederholungsrunde,
    );
    expect(calculateXp({ kind: 'wiederholung', vorherAbgeschlossen: true, fehlerfrei: true, bestanden: true })).toBe(
      XP.wiederholungsrunde + XP.fehlerfreiBonus,
    );
  });

  it('gibt für einen erneut bestandenen Test nur Wiederholungs-XP', () => {
    expect(calculateXp({ kind: 'test', vorherAbgeschlossen: true, fehlerfrei: true, bestanden: true })).toBe(
      XP.wiederholung,
    );
  });
});
