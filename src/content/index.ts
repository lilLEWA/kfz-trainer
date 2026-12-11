// Lädt alle JSON-Dateien und Zeichnungen aus /content in die App.
// import.meta.glob ist eine Vite-Funktion: Sie bündelt beim Bauen alle passenden
// Dateien mit ein. Nach einer Änderung am Content lädt der Entwicklungsserver neu.
import { getTaskType } from '../tasks/registry';
import { buildCourse } from './build';
import type { Chapter, Lesson, Task, Unit } from './types';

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

// --- Verzeichnis aller bewerteten Aufgaben (für Wiederholung und Statistik) ----

export interface TaskInfo {
  task: Task;
  lesson: Lesson;
  unit: Unit;
  chapter: Chapter;
}

/** Aufgabenschlüssel → Aufgabe mit Fundort. Info-Karten sind nicht enthalten. */
export const taskIndex = new Map<string, TaskInfo>();
for (const chapter of course.kapitel) {
  for (const unit of chapter.units) {
    for (const lesson of [...unit.lektionen, unit.test]) {
      for (const task of lesson.aufgaben) {
        if (getTaskType(task.typ)?.bewertet) taskIndex.set(task.key, { task, lesson, unit, chapter });
      }
    }
  }
}

/** Schlüssel aller bewerteten Aufgaben, die es im Content gibt. */
export const verfuegbareAufgaben = new Set(taskIndex.keys());

/** Kurzer Text, der eine Aufgabe beschreibt (z. B. für die Liste der Schwachstellen). */
export function taskLabel(task: Task): string {
  for (const feld of ['frage', 'aussage', 'szenario']) {
    const wert = task[feld];
    if (typeof wert === 'string') return wert;
  }
  if (typeof task.text === 'string') return task.text.replace(/\{\{.+?\}\}/g, '___');
  return task.id;
}
