// "info": Eine Info-Karte. Keine Aufgabe, sondern kurzes Wissen VOR den Aufgaben dazu.
// Wird nicht bewertet. Absätze im Text mit \n\n trennen.
import type { Task } from '../../content/types';
import { optionalText, rejectUnknownFields, requireText } from '../validation';

export interface InfoTask extends Task {
  typ: 'info';
  titel?: string;
  text: string;
  /** Optional: Zeichnung aus content/bilder/, wird mit Beschriftung gezeigt */
  bild?: string;
}

export function validateInfo(raw: Record<string, unknown>): string[] {
  const errors: string[] = [];
  rejectUnknownFields(raw, ['titel', 'text', 'bild'], errors);
  optionalText(raw, 'titel', errors);
  const text = requireText(raw, 'text', errors);
  if (text && text.length > 600) {
    errors.push(`Info-Text ist ${text.length} Zeichen lang – bitte unter 600 halten (lieber zwei Karten).`);
  }
  return errors;
}
