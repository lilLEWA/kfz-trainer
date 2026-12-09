// Kleine Hilfsfunktionen, mit denen die Aufgabentypen ihren Content prüfen.
// Jede Funktion hängt bei einem Problem eine verständliche deutsche Meldung an "errors".

type Raw = Record<string, unknown>;

/** Feld muss ein nicht-leerer Text sein. */
export function requireText(raw: Raw, field: string, errors: string[]): string | undefined {
  const value = raw[field];
  if (typeof value !== 'string' || value.trim() === '') {
    errors.push(`Feld "${field}" fehlt oder ist leer (erwartet: Text).`);
    return undefined;
  }
  return value;
}

/** Feld ist optional, muss aber ein Text sein, falls vorhanden. */
export function optionalText(raw: Raw, field: string, errors: string[]): void {
  if (raw[field] !== undefined && typeof raw[field] !== 'string') {
    errors.push(`Feld "${field}" muss ein Text sein.`);
  }
}

/** Feld muss eine Liste von Texten sein, mit Mindest- und Höchstanzahl. */
export function requireTextList(
  raw: Raw,
  field: string,
  errors: string[],
  min: number,
  max = Infinity,
): string[] | undefined {
  const value = raw[field];
  if (!Array.isArray(value) || value.some((v) => typeof v !== 'string' || v.trim() === '')) {
    errors.push(`Feld "${field}" muss eine Liste von Texten sein, z. B. ["A", "B"].`);
    return undefined;
  }
  if (value.length < min || value.length > max) {
    const range = max === Infinity ? `mindestens ${min}` : `${min} bis ${max}`;
    errors.push(`Feld "${field}" braucht ${range} Einträge (hat ${value.length}).`);
  }
  return value as string[];
}

/** Meldet doppelte Einträge in einer Liste. */
export function requireUnique(list: string[], field: string, errors: string[]): void {
  const seen = new Set<string>();
  for (const item of list) {
    if (seen.has(item)) errors.push(`In "${field}" kommt "${item}" doppelt vor.`);
    seen.add(item);
  }
}

/** Meldet Felder, die dieser Aufgabentyp nicht kennt (meist Tippfehler wie "erklärung"). */
export function rejectUnknownFields(raw: Raw, allowed: string[], errors: string[]): void {
  const common = ['typ', 'id', 'sicherheitshinweis', 'hinweis_autor'];
  for (const field of Object.keys(raw)) {
    if (!common.includes(field) && !allowed.includes(field)) {
      errors.push(`Unbekanntes Feld "${field}" – Tippfehler? Erlaubt sind: ${allowed.join(', ')}.`);
    }
  }
}
