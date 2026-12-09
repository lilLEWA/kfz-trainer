// Aufgabentyp "reihenfolge": Schritte in die richtige Reihenfolge bringen
// (z. B. Arbeitsschritte beim Radwechsel, Takte im Viertaktmotor).
import type { Task } from '../../content/types';
import { rejectUnknownFields, requireText, requireTextList, requireUnique } from '../validation';

export interface ReihenfolgeTask extends Task {
  typ: 'reihenfolge';
  frage: string;
  /** Die Schritte in der RICHTIGEN Reihenfolge. Die App mischt sie selbst. */
  schritte: string[];
  erklaerung: string;
}

/** Die Schritte in der Reihenfolge, in der man sie angetippt hat. */
export type ReihenfolgeAnswer = string[];

export function validateReihenfolge(raw: Record<string, unknown>): string[] {
  const errors: string[] = [];
  rejectUnknownFields(raw, ['frage', 'schritte', 'erklaerung'], errors);
  requireText(raw, 'frage', errors);
  requireText(raw, 'erklaerung', errors);
  const schritte = requireTextList(raw, 'schritte', errors, 3, 7);
  if (schritte) requireUnique(schritte, 'schritte', errors);
  return errors;
}

export function isReihenfolgeComplete(task: ReihenfolgeTask, answer: ReihenfolgeAnswer | null): boolean {
  return answer !== null && answer.length === task.schritte.length;
}

export function checkReihenfolge(task: ReihenfolgeTask, answer: ReihenfolgeAnswer): boolean {
  return answer.length === task.schritte.length && answer.every((schritt, i) => schritt === task.schritte[i]);
}
