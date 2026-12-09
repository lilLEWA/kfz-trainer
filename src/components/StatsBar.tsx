// Kopfzeile auf dem Lernpfad: Streak, Tagesziel und Zahnrad für die Einstellungen.
import { toDayString } from '../engine/dates';
import { activeToday, displayedStreak } from '../engine/streak';
import { navigate } from '../router';
import { useProgress } from '../storage/ProgressContext';

export function StatsBar() {
  const { progress } = useProgress();
  const today = toDayString();
  const streak = displayedStreak(progress.streak, today);
  const heute = progress.xpByDay[today] ?? 0;
  const ziel = progress.settings.dailyGoal;
  const anteil = Math.min(1, heute / ziel);

  return (
    <header className="statsbar">
      <div
        className={`stat streak ${activeToday(progress.streak, today) ? 'is-active' : ''}`}
        title={activeToday(progress.streak, today) ? 'Heute schon gelernt' : 'Heute noch keine Lektion'}
      >
        <span aria-hidden="true">🔥</span> {streak}
        <span className="sr-only"> Tage in Folge</span>
      </div>

      <div className="stat goal" title={`Tagesziel: ${heute} von ${ziel} XP`}>
        <div className="goal-bar">
          <div className="goal-fill" style={{ width: `${anteil * 100}%` }} />
        </div>
        <span className="goal-text">
          {anteil >= 1 ? '✓ ' : ''}
          {heute}/{ziel} XP
        </span>
      </div>

      <button className="icon-button" onClick={() => navigate({ seite: 'einstellungen' })} aria-label="Einstellungen">
        ⚙️
      </button>
    </header>
  );
}
