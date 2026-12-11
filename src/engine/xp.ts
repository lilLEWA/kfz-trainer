// ---------------------------------------------------------------------------
// XP-Regeln (Erfahrungspunkte). Hier zentral, damit man sie leicht ändern kann.
// ---------------------------------------------------------------------------

export const XP = {
  /** Lektion zum ersten Mal abgeschlossen */
  lektionNeu: 10,
  /** Bonus, wenn dabei keine einzige Aufgabe falsch war */
  fehlerfreiBonus: 5,
  /** Lektion wiederholt, oder Test nicht bestanden / erneut bestanden */
  wiederholung: 5,
  /** Abschlusstest zum ersten Mal bestanden */
  testBestanden: 20,
  /** Wiederholungsrunde abgeschlossen (+ fehlerfreiBonus, wenn alles auf Anhieb richtig) */
  wiederholungsrunde: 10,
} as const;

export interface XpInput {
  kind: 'lektion' | 'test' | 'wiederholung';
  /** Wurde diese Lektion (bzw. dieser Test) vorher schon einmal abgeschlossen/bestanden? */
  vorherAbgeschlossen: boolean;
  /** Alle Aufgaben beim ersten Versuch richtig? */
  fehlerfrei: boolean;
  /** Nur für Tests: diesmal bestanden? */
  bestanden: boolean;
}

export function calculateXp({ kind, vorherAbgeschlossen, fehlerfrei, bestanden }: XpInput): number {
  if (kind === 'wiederholung') {
    // Wiederholen lohnt sich immer gleich – egal wie oft
    return XP.wiederholungsrunde + (fehlerfrei ? XP.fehlerfreiBonus : 0);
  }
  if (kind === 'test') {
    return bestanden && !vorherAbgeschlossen ? XP.testBestanden : XP.wiederholung;
  }
  if (vorherAbgeschlossen) return XP.wiederholung;
  return XP.lektionNeu + (fehlerfrei ? XP.fehlerfreiBonus : 0);
}

/** Wählbare Tagesziele in XP. */
export const DAILY_GOALS = [10, 20, 30, 50] as const;
