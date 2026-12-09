// Dezente Anzeige, ob eine Lektion fachlich schon gegengeprüft wurde.
import type { LessonStatus } from '../content/types';

export function StatusBadge({ status }: { status: LessonStatus }) {
  return status === 'geprüft' ? (
    <span className="badge badge-ok" title="Inhalt wurde fachlich gegengeprüft">geprüft</span>
  ) : (
    <span className="badge" title="Inhalt wurde noch nicht fachlich gegengeprüft">ungeprüft</span>
  );
}
