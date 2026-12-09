// ---------------------------------------------------------------------------
// Prüfskript für die Lerninhalte. Aufruf:  npm run check-content
// Liest alle JSON-Dateien in /content, prüft sie mit denselben Regeln wie die App
// und listet Fehler und Hinweise auf Deutsch auf.
// ---------------------------------------------------------------------------
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { buildCourse } from '../src/content/build';

const root = process.cwd();
const contentDir = join(root, 'content');
const files: Record<string, unknown> = {};
const bilder: Record<string, string> = {};
let jsonFehler = 0;

/** Geht rekursiv durch alle Ordner und liest jede .json-Datei. */
function walk(dir: string) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else if (name.endsWith('.svg') && dir === join(contentDir, 'bilder')) {
      bilder[name.replace(/\.svg$/, '')] = readFileSync(full, 'utf8');
    } else if (name.endsWith('.json')) {
      // Gleiche Schreibweise wie in der App: "/content/…" mit Schrägstrichen
      const key = '/' + relative(root, full).split(sep).join('/');
      try {
        files[key] = JSON.parse(readFileSync(full, 'utf8'));
      } catch (e) {
        jsonFehler++;
        console.log(`\n✖ ${key}\n   Die Datei ist kein gültiges JSON: ${(e as Error).message}`);
        console.log('   Häufige Ursachen: fehlendes Komma, Komma nach dem letzten Eintrag, " statt „ vergessen.');
      }
    }
  }
}

walk(contentDir);
const { course, probleme } = buildCourse(files, bilder);

// Nach Datei gruppiert ausgeben
const nachDatei = new Map<string, typeof probleme>();
for (const p of probleme) nachDatei.set(p.datei, [...(nachDatei.get(p.datei) ?? []), p]);
for (const [datei, liste] of nachDatei) {
  console.log(`\n${datei}`);
  for (const p of liste) console.log(`   ${p.stufe === 'fehler' ? '✖ Fehler ' : '• Hinweis'}  ${p.meldung}`);
}

const fehler = probleme.filter((p) => p.stufe === 'fehler').length + jsonFehler;
const hinweise = probleme.filter((p) => p.stufe === 'hinweis').length;
const lektionen = course.kapitel.flatMap((k) => k.units.flatMap((u) => [...u.lektionen, u.test]));
const aufgaben = lektionen.reduce((n, l) => n + l.aufgaben.length, 0);
const ungeprueft = lektionen.filter((l) => l.status === 'ungeprüft').length;

console.log(
  `\n${course.kapitel.length} Kapitel, ${lektionen.length} Lektionen/Tests, ${aufgaben} Aufgaben/Karten ` +
    `(${ungeprueft} davon noch ungeprüft).`,
);
console.log(fehler ? `✖ ${fehler} Fehler, ${hinweise} Hinweise.` : `✔ Keine Fehler. ${hinweise} Hinweise.`);
process.exit(fehler ? 1 : 0);
