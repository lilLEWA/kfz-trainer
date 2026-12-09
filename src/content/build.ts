// ---------------------------------------------------------------------------
// Baut aus den einzelnen JSON-Dateien im Ordner /content den ganzen Kurs zusammen
// und prüft dabei alles. Wird von der App UND vom Prüfskript benutzt
// (npm run check-content), damit beide exakt dieselben Regeln anwenden.
//
// Eingabe: ein Objekt { "/content/kurs.json": {...}, "/content/k01-…/kapitel.json": {...}, … }
// ---------------------------------------------------------------------------
import { getTaskType } from '../tasks/registry';
import { parseSchema, type SchemaInfo } from './schema';
import type { Chapter, ContentError, Course, Lesson, Task, Unit } from './types';

type Raw = Record<string, unknown>;

export interface BuildResult {
  course: Course;
  probleme: ContentError[];
}

/**
 * Ist die richtige Antwort auffällig länger als alle falschen? Dann kann man sie
 * ohne Wissen erraten ("die längste ist richtig") – ein bekannter Fehler bei Tests.
 * Gilt als auffällig: über 30 % UND über 12 Zeichen länger als die längste falsche.
 */
export function richtigVerraetSich(task: Record<string, unknown>): boolean {
  const { optionen, richtig } = task;
  if (!Array.isArray(optionen) || typeof richtig !== 'string' || optionen.length < 2) return false;
  const laengsteFalsche = Math.max(...optionen.filter((o) => o !== richtig).map((o) => String(o).length));
  return richtig.length > laengsteFalsche * 1.3 && richtig.length - laengsteFalsche > 12;
}

/** Empfohlene Anzahl bewerteter Aufgaben pro Lektion (3–5 Minuten). */
export const EMPFOHLEN_MIN = 8;
export const EMPFOHLEN_MAX = 12;

/**
 * @param files  JSON-Dateien: Pfad → Inhalt
 * @param bilder Schemazeichnungen aus /content/bilder: Name (ohne .svg) → SVG-Text
 */
export function buildCourse(files: Record<string, unknown>, bilder: Record<string, string> = {}): BuildResult {
  const probleme: ContentError[] = [];
  const benutzt = new Set<string>();
  const benutzteBilder = new Set<string>();

  const fehler = (datei: string, meldung: string) => probleme.push({ stufe: 'fehler', datei, meldung });
  const hinweis = (datei: string, meldung: string) => probleme.push({ stufe: 'hinweis', datei, meldung });

  // Alle Zeichnungen einmal auslesen und prüfen
  const schemas = new Map<string, SchemaInfo>();
  for (const [name, svg] of Object.entries(bilder)) {
    const info = parseSchema(svg);
    schemas.set(name, info);
    for (const p of info.probleme) fehler(`/content/bilder/${name}.svg`, p);
  }

  /** Liest eine Datei und merkt sie sich als "benutzt". */
  function read(pfad: string): Raw | undefined {
    benutzt.add(pfad);
    const data = files[pfad];
    if (data === undefined) {
      fehler(pfad, 'Datei fehlt (wird in der übergeordneten Datei aufgeführt).');
      return undefined;
    }
    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
      fehler(pfad, 'Datei muss ein Objekt { … } enthalten.');
      return undefined;
    }
    return data as Raw;
  }

  function text(raw: Raw, feld: string, datei: string, pflicht = true): string {
    const wert = raw[feld];
    if (typeof wert === 'string' && wert.trim() !== '') return wert;
    if (pflicht) fehler(datei, `Feld "${feld}" fehlt oder ist leer.`);
    return '';
  }

  function idList(raw: Raw, feld: string, datei: string): string[] {
    const wert = raw[feld];
    if (Array.isArray(wert) && wert.every((v) => typeof v === 'string')) return wert;
    fehler(datei, `Feld "${feld}" muss eine Liste von Ordner- bzw. Dateinamen sein, z. B. ["l01-name"].`);
    return [];
  }

  function checkFields(raw: Raw, erlaubt: string[], datei: string) {
    for (const feld of Object.keys(raw)) {
      if (feld !== '$schema' && feld !== 'hinweis_autor' && !erlaubt.includes(feld)) {
        fehler(datei, `Unbekanntes Feld "${feld}" – Tippfehler? Erlaubt: ${erlaubt.join(', ')}.`);
      }
    }
  }

  /** Liest eine Lektion oder einen Test inkl. aller Aufgaben. */
  function readLesson(pfad: string, key: string, id: string, kind: Lesson['kind']): Lesson {
    const raw = read(pfad) ?? {};
    checkFields(raw, kind === 'test' ? ['titel', 'status', 'bestehensgrenze', 'aufgaben'] : ['titel', 'status', 'aufgaben'], pfad);

    const titel = kind === 'test' ? text(raw, 'titel', pfad, false) || 'Abschlusstest' : text(raw, 'titel', pfad);

    let status: Lesson['status'] = 'ungeprüft';
    if (raw.status === 'geprüft') status = 'geprüft';
    else if (raw.status !== 'ungeprüft') {
      fehler(pfad, 'Feld "status" muss "ungeprüft" oder "geprüft" sein. Es wird "ungeprüft" angenommen.');
    }

    let bestehensgrenze = 0.8;
    if (raw.bestehensgrenze !== undefined) {
      const b = raw.bestehensgrenze;
      if (typeof b === 'number' && b > 0 && b <= 1) bestehensgrenze = b;
      else fehler(pfad, '"bestehensgrenze" muss eine Zahl zwischen 0 und 1 sein, z. B. 0.8 für 80 %.');
    }

    const aufgaben: Task[] = [];
    const ids = new Set<string>();
    const rohAufgaben = Array.isArray(raw.aufgaben) ? raw.aufgaben : [];
    if (!Array.isArray(raw.aufgaben)) fehler(pfad, 'Feld "aufgaben" fehlt (Liste der Aufgaben).');

    rohAufgaben.forEach((t: unknown, i: number) => {
      const wo = `Aufgabe ${i + 1}`;
      if (typeof t !== 'object' || t === null) {
        fehler(pfad, `${wo}: ist kein Objekt { … }.`);
        return;
      }
      const task = t as Raw;
      const typDef = typeof task.typ === 'string' ? getTaskType(task.typ) : undefined;
      if (!typDef) {
        fehler(pfad, `${wo}: unbekannter "typ" ${JSON.stringify(task.typ)}. Siehe CONTENT_GUIDE.md.`);
        return;
      }
      // Verweist die Aufgabe auf eine Zeichnung? Dann diese mitprüfen und anhängen.
      let schema: SchemaInfo | undefined;
      const vorab: string[] = [];
      if (task.bild !== undefined) {
        if (typeof task.bild === 'string' && bilder[task.bild] !== undefined) {
          schema = schemas.get(task.bild);
          benutzteBilder.add(task.bild);
        } else {
          vorab.push(`Bild ${JSON.stringify(task.bild)} gibt es nicht. Vorhanden: ${Object.keys(bilder).join(', ') || '(keine)'}.`);
        }
      }
      const meldungen = [...vorab, ...typDef.validate(task, { teile: schema?.teile })];
      // Bewertete Aufgaben brauchen eine eindeutige ID (für Statistik und Wiederholung).
      let taskId = typeof task.id === 'string' ? task.id : '';
      if (typDef.bewertet && !taskId) meldungen.push('Feld "id" fehlt (z. B. "a1").');
      if (taskId && ids.has(taskId)) meldungen.push(`ID "${taskId}" kommt in dieser Datei doppelt vor.`);
      if (!taskId) taskId = `info-${i + 1}`;
      ids.add(taskId);

      if (meldungen.length > 0) {
        for (const m of meldungen) fehler(pfad, `${wo} (id ${taskId}, ${typDef.name}): ${m}`);
        return; // fehlerhafte Aufgabe weglassen, Rest der Lektion funktioniert trotzdem
      }
      if (richtigVerraetSich(task)) {
        hinweis(
          pfad,
          `${wo} (id ${taskId}): Die richtige Antwort ist deutlich länger als alle anderen – das verrät sie. ` +
            'Antworten ähnlich lang formulieren, Details in die Erklärung.',
        );
      }
      aufgaben.push({
        ...(task as Omit<Task, 'key' | 'id'>),
        typ: typDef.typ,
        id: taskId,
        key: `${key}#${taskId}`,
        // Für die Anzeige: SVG-Text und Bauteilnamen direkt an die Aufgabe hängen
        ...(schema && typeof task.bild === 'string' ? { _svg: bilder[task.bild], _teile: schema.teile } : {}),
      });
    });

    const bewertet = aufgaben.filter((a) => getTaskType(a.typ)?.bewertet).length;
    if (bewertet === 0) fehler(pfad, 'Enthält keine (gültige) bewertete Aufgabe.');
    else if (kind === 'lektion' && (bewertet < EMPFOHLEN_MIN || bewertet > EMPFOHLEN_MAX)) {
      hinweis(pfad, `${bewertet} bewertete Aufgaben – empfohlen sind ${EMPFOHLEN_MIN} bis ${EMPFOHLEN_MAX}.`);
    }
    if (kind === 'test' && aufgaben.some((a) => a.typ === 'info')) {
      hinweis(pfad, 'Ein Abschlusstest sollte keine Info-Karten enthalten.');
    }

    return { key, id, kind, titel, status, bestehensgrenze, aufgaben };
  }

  // --- Kurs → Kapitel → Units → Lektionen -----------------------------------
  const kursPfad = '/content/kurs.json';
  const kurs = read(kursPfad) ?? {};
  checkFields(kurs, ['titel', 'kapitel'], kursPfad);

  const kapitel: Chapter[] = idList(kurs, 'kapitel', kursPfad).map((kId) => {
    const kPfad = `/content/${kId}/kapitel.json`;
    const kRaw = read(kPfad) ?? {};
    checkFields(kRaw, ['titel', 'beschreibung', 'units'], kPfad);

    const units: Unit[] = idList(kRaw, 'units', kPfad).map((uId) => {
      const uKey = `${kId}/${uId}`;
      const uPfad = `/content/${uKey}/unit.json`;
      const uRaw = read(uPfad) ?? {};
      checkFields(uRaw, ['titel', 'beschreibung', 'quellen', 'gegenpruefen', 'lektionen'], uPfad);

      const gegenpruefen = Array.isArray(uRaw.gegenpruefen) ? uRaw.gegenpruefen.filter((g) => typeof g === 'string') : [];
      const lektionen = idList(uRaw, 'lektionen', uPfad).map((lId) =>
        readLesson(`/content/${uKey}/${lId}.json`, `${uKey}/${lId}`, lId, 'lektion'),
      );
      const test = readLesson(`/content/${uKey}/test.json`, `${uKey}/test`, 'test', 'test');

      return {
        key: uKey,
        id: uId,
        titel: text(uRaw, 'titel', uPfad),
        beschreibung: text(uRaw, 'beschreibung', uPfad, false),
        quellen: text(uRaw, 'quellen', uPfad),
        gegenpruefen,
        lektionen,
        test,
      };
    });

    return { key: kId, id: kId, titel: text(kRaw, 'titel', kPfad), beschreibung: text(kRaw, 'beschreibung', kPfad, false), units };
  });

  // Dateien, die nirgends aufgeführt sind, werden in der App nie angezeigt.
  for (const pfad of Object.keys(files)) {
    if (!benutzt.has(pfad)) hinweis(pfad, 'Datei wird nirgends aufgeführt und daher nicht angezeigt.');
  }
  for (const name of Object.keys(bilder)) {
    if (!benutzteBilder.has(name)) hinweis(`/content/bilder/${name}.svg`, 'Zeichnung wird in keiner Aufgabe verwendet.');
  }

  return { course: { titel: text(kurs, 'titel', kursPfad, false) || 'KFZ Trainer', kapitel }, probleme };
}
