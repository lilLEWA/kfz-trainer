// Navigationsleiste unten (wie bei Handy-Apps üblich). Beim Wiederholen zeigt ein
// kleines Abzeichen, wie viele Aufgaben heute fällig sind.
import { useMemo } from 'react';
import { verfuegbareAufgaben } from '../content';
import { toDayString } from '../engine/dates';
import { dueCount } from '../engine/leitner';
import { navigate, type Route } from '../router';
import { useProgress } from '../storage/ProgressContext';

type Ziel = Exclude<Route['seite'], 'lektion'>;

const EINTRAEGE: { seite: Ziel; icon: string; label: string }[] = [
  { seite: 'pfad', icon: '🗺️', label: 'Lernpfad' },
  { seite: 'wiederholen', icon: '🔁', label: 'Wiederholen' },
  { seite: 'statistik', icon: '📊', label: 'Statistik' },
  { seite: 'einstellungen', icon: '⚙️', label: 'Einstellungen' },
];

export function BottomNav({ aktiv }: { aktiv: Ziel }) {
  const { progress } = useProgress();
  const faellig = useMemo(() => dueCount(progress.tasks, verfuegbareAufgaben, toDayString()), [progress.tasks]);

  return (
    <nav className="bottom-nav" aria-label="Hauptnavigation">
      {EINTRAEGE.map(({ seite, icon, label }) => (
        <button
          key={seite}
          className={`bottom-nav-item ${aktiv === seite ? 'is-active' : ''}`}
          aria-current={aktiv === seite ? 'page' : undefined}
          onClick={() => navigate({ seite } as Route)}
        >
          <span className="bottom-nav-icon" aria-hidden="true">
            {icon}
            {seite === 'wiederholen' && faellig > 0 && <span className="nav-badge">{faellig > 99 ? '99+' : faellig}</span>}
          </span>
          <span className="bottom-nav-label">{label}</span>
          {seite === 'wiederholen' && faellig > 0 && <span className="sr-only">, {faellig} fällig</span>}
        </button>
      ))}
    </nav>
  );
}
