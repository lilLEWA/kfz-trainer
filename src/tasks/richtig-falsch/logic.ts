// Aufgabentyp "richtig_falsch": eine Aussage, die man als richtig oder falsch einstuft.
import type { Task } from '../../content/types';
import { rejectUnknownFields, requireText } from '../validation';

export interface RichtigFalschTask extends Task {
  typ: 'richtig_falsch';
  aussage: string;
  /** true = die Aussage stimmt, false = sie stimmt nicht. */
  richtig: boolean;
  erklaerung: string;
}

export type RichtigFalschAnswer = boolean;

export function validateRichtigFalsch(raw: Record<string, unknown>): string[] {
  const errors: string[] = [];
  rejectUnknownFields(raw, ['aussage', 'richtig', 'erklaerung'], errors);
  requireText(raw, 'aussage', errors);
  requireText(raw, 'erklaerung', errors);
  if (typeof raw.richtig !== 'boolean') {
    errors.push('Feld "richtig" muss true oder false sein (ohne Anführungszeichen).');
  }
  return errors;
}

export function checkRichtigFalsch(task: RichtigFalschTask, answer: RichtigFalschAnswer): boolean {
  return answer === task.richtig;
}
