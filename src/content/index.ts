// Lädt alle JSON-Dateien aus /content in die App.
// import.meta.glob ist eine Vite-Funktion: Sie bündelt beim Bauen alle passenden
// Dateien mit ein. Nach einer Änderung am Content lädt der Entwicklungsserver neu.
import { buildCourse } from './build';
import type { Lesson, Unit } from './types';

const files = import.meta.glob('/content/**/*.json', { eager: true, import: 'default' });

export const { course, probleme } = buildCourse(files);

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
