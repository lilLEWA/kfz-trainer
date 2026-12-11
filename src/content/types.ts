// ---------------------------------------------------------------------------
// Datentypen für die Lerninhalte.
// Die JSON-Dateien im Ordner /content werden beim Laden in diese Form gebracht.
// Feldnamen sind deutsch, damit die JSON-Dateien ohne Programmierkenntnisse
// lesbar bleiben (siehe CONTENT_GUIDE.md).
// ---------------------------------------------------------------------------

/** Prüfstatus einer Lektion: wurde der Inhalt fachlich gegengeprüft? */
export type LessonStatus = 'ungeprüft' | 'geprüft';

/**
 * Eine einzelne Aufgabe (oder Info-Karte).
 * Welche Felder außer "typ" vorhanden sind, hängt vom Aufgabentyp ab –
 * das prüft der jeweilige Aufgabentyp in src/tasks/.
 */
export interface Task {
  typ: string;
  /** Kurze, innerhalb der Lektion eindeutige ID, z. B. "a3". Bei Info-Karten optional. */
  id: string;
  /** Eindeutiger Schlüssel über den ganzen Kurs: "<lektionsschlüssel>#<id>". */
  key: string;
  /** Optionaler Sicherheitshinweis, wird deutlich hervorgehoben angezeigt. */
  sicherheitshinweis?: string;
  /** Vom Lader angehängt, wenn die Aufgabe ein Bild nennt: SVG-Text und Bauteilnamen. */
  _svg?: string;
  _teile?: Record<string, string>;
  [feld: string]: unknown;
}

/** Eine Lektion oder ein Unit-Abschlusstest. */
export interface Lesson {
  /** Eindeutiger Schlüssel, z. B. "k01-grundlagen/u01-ueberblick/l01-baugruppen". */
  key: string;
  /** Dateiname ohne .json, z. B. "l01-baugruppen". */
  id: string;
  /** "wiederholung" gibt es nur für die von der App zusammengestellten Wiederholungsrunden. */
  kind: 'lektion' | 'test' | 'wiederholung';
  titel: string;
  status: LessonStatus;
  /** Anteil richtiger Antworten zum Bestehen (nur bei Tests), z. B. 0.8. */
  bestehensgrenze: number;
  aufgaben: Task[];
}

export interface Unit {
  key: string;
  id: string;
  titel: string;
  beschreibung: string;
  /** Auf welchem Wissensstand / welcher Art Quelle die Unit basiert. */
  quellen: string;
  /** Konkrete Punkte, die man gezielt gegenprüfen sollte. */
  gegenpruefen: string[];
  lektionen: Lesson[];
  test: Lesson;
}

export interface Chapter {
  key: string;
  id: string;
  titel: string;
  beschreibung: string;
  units: Unit[];
}

export interface Course {
  titel: string;
  kapitel: Chapter[];
}

/**
 * Ein Problem im Content, mit Fundort – wird in der App und im Prüfskript angezeigt.
 * "fehler" = muss behoben werden (die Aufgabe wird weggelassen),
 * "hinweis" = Empfehlung (z. B. Lektion ungewöhnlich lang).
 */
export interface ContentError {
  stufe: 'fehler' | 'hinweis';
  datei: string;
  meldung: string;
}
