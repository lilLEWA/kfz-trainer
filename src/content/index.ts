// Lädt alle JSON-Dateien und Zeichnungen aus /content in die App.
// import.meta.glob ist eine Vite-Funktion: Sie bündelt beim Bauen alle passenden
// Dateien mit ein. Nach einer Änderung am Content lädt der Entwicklungsserver neu.
import { buildCourse } from './build';
import type { Lesson, Unit } from './types';

const files = import.meta.glob('/content/**/*.json', { eager: true, import: 'default' });

// SVG-Zeichnungen als Text laden ("?raw"), Schlüssel = Dateiname ohne .svg
const svgFiles = import.meta.glob('/content/bilder/*.svg', { eager: true, query: '?raw', import: 'default' });
const bilder: Record<string, string> = Object.fromEntries(
  Object.entries(svgFiles).map(([pfad, text]) => [pfad.split('/').pop()!.replace(/\.svg$/, ''), text as string]),
);

export const { course, probleme } = buildCourse(files, bilder);

/** Alle Lektionen und Tests in Lernpfad-Reihenfolge. */
export const allLessons: Lesson[] = course.kapitel.flatMap((k) => k.units.flatMap((u) => [...u.lektionen, u.test]));

export function findLesson(key: string): { lesson: Lesson; unit: Unit } | undefined {
  for (const kapitel of course.kapitel) {
    for (const unit of kapitel.units) {
      const lesson = [...unit.lektionen, unit.test].find((l) => l.key === key);
      if (lesson) return { lesson, unit };
    }
  }
  return undefined;
}
