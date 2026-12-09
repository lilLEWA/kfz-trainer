// Darstellung: Frage oben, darunter große Antwort-Buttons (in zufälliger Reihenfolge).
import { useMemo } from 'react';
import { shuffle } from '../../engine/shuffle';
import type { TaskViewProps } from '../types';
import type { AuswahlAnswer, AuswahlTask } from './logic';

export function AuswahlView({ task, answer, setAnswer, locked, result }: TaskViewProps<AuswahlTask, AuswahlAnswer>) {
  // useMemo: nur einmal mischen, nicht bei jedem Neuzeichnen.
  const optionen = useMemo(() => shuffle(task.optionen), [task]);

  return (
    <div className="task">
      <p className="task-label">Wähle die richtige Antwort</p>
      <h2 className="task-question">{task.frage}</h2>
      <div className="choice-list">
        {optionen.map((option) => {
          // Nach dem Prüfen: richtige Antwort grün, falsch gewählte rot markieren.
          let state = '';
          if (locked && option === task.richtig) state = 'is-correct';
          else if (locked && option === answer && result === false) state = 'is-wrong';
          else if (option === answer) state = 'is-selected';
          return (
            <button
              key={option}
              className={`choice ${state}`}
              disabled={locked}
              onClick={() => setAnswer(option)}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
