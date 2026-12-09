// Aufgabentyp "bild_benennen": Ein Bauteil ist in der Zeichnung markiert – wie heißt es?
import type { Task } from '../../content/types';
import type { ValidationContext } from '../types';
import { rejectUnknownFields, requireText, validateOptionen } from '../validation';

export interface BildBenennenTask extends Task {
  typ: 'bild_benennen';
  bild: string;
  /** data-teil-ID des markierten Bauteils */
  markiert: string;
  /** Optional, Standard: "Wie heißt das markierte Bauteil?" */
  frage?: string;
  optionen: string[];
  richtig: string;
  erklaerung: string;
  erklaerungen_falsch?: Record<string, string>;
}

export type BildBenennenAnswer = string;

export const STANDARD_FRAGE = 'Wie heißt das markierte Bauteil?';

export function validateBildBenennen(raw: Record<string, unknown>, ctx: ValidationContext): string[] {
  const errors: string[] = [];
  rejectUnknownFields(raw, ['bild', 'markiert', 'frage', 'optionen', 'richtig', 'erklaerung', 'erklaerungen_falsch'], errors);
  requireText(raw, 'bild', errors);
  requireText(raw, 'erklaerung', errors);
  if (raw.frage !== undefined) requireText(raw, 'frage', errors);
  const markiert = requireText(raw, 'markiert', errors);
  validateOptionen(raw, errors);
  if (ctx.teile && markiert && !(markiert in ctx.teile)) {
    errors.push(`"markiert" ("${markiert}") ist kein Bauteil der Zeichnung. Vorhanden: ${Object.keys(ctx.teile).join(', ')}.`);
  }
  return errors;
}

export function checkBildBenennen(task: BildBenennenTask, answer: BildBenennenAnswer): boolean {
  return answer === task.richtig;
}
