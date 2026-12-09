// Aufgabentyp "zuordnen": Begriffe links den passenden Begriffen rechts zuordnen
// (z. B. Bauteil ↔ Funktion). Jedes Paar wird sofort geprüft, wie bei Duolingo.
import type { Task } from '../../content/types';
import { rejectUnknownFields, requireText, requireUnique } from '../validation';

export interface Paar {
  links: string;
  rechts: string;
}

export interface ZuordnenTask extends Task {
  typ: 'zuordnen';
  frage: string;
  paare: Paar[];
  erklaerung: string;
}

/** Bisher richtig zugeordnete linke Begriffe + Anzahl der Fehlversuche. */
export interface ZuordnenAnswer {
  matched: string[];
  fehlversuche: number;
}

export function validateZuordnen(raw: Record<string, unknown>): string[] {
  const errors: string[] = [];
  rejectUnknownFields(raw, ['frage', 'paare', 'erklaerung'], errors);
  requireText(raw, 'frage', errors);
  requireText(raw, 'erklaerung', errors);
  const paare = raw.paare;
  if (!Array.isArray(paare)) {
    errors.push('Feld "paare" fehlt. Form: [{ "links": "…", "rechts": "…" }, …]');
    return errors;
  }
  if (paare.length < 3 || paare.length > 5) {
    errors.push(`"paare" braucht 3 bis 5 Paare (hat ${paare.length}) – mehr passt nicht gut auf ein Handy.`);
  }
  const ok = paare.every(
    (p) => typeof p === 'object' && p !== null && typeof p.links === 'string' && typeof p.rechts === 'string',
  );
  if (!ok) {
    errors.push('Jedes Paar braucht die Felder "links" und "rechts" (beides Texte).');
    return errors;
  }
  requireUnique(paare.map((p: Paar) => p.links), 'paare → links', errors);
  requireUnique(paare.map((p: Paar) => p.rechts), 'paare → rechts', errors);
  return errors;
}

/** Gehören diese beiden Begriffe zusammen? */
export function isPair(task: ZuordnenTask, links: string, rechts: string): boolean {
  return task.paare.some((p) => p.links === links && p.rechts === rechts);
}

export function isZuordnenComplete(task: ZuordnenTask, answer: ZuordnenAnswer | null): boolean {
  return answer !== null && answer.matched.length === task.paare.length;
}

/** Als "richtig" zählt die Aufgabe nur, wenn alle Paare ohne Fehlversuch gefunden wurden. */
export function checkZuordnen(task: ZuordnenTask, answer: ZuordnenAnswer): boolean {
  return isZuordnenComplete(task, answer) && answer.fehlversuche === 0;
}
