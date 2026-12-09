// Darstellung: Aussage in einer Karte, darunter zwei große Buttons "Richtig" / "Falsch".
import type { TaskViewProps } from '../types';
import type { RichtigFalschAnswer, RichtigFalschTask } from './logic';

export function RichtigFalschView({
  task,
  answer,
  setAnswer,
  locked,
  result,
}: TaskViewProps<RichtigFalschTask, RichtigFalschAnswer>) {
  const buttons: { value: boolean; label: string }[] = [
    { value: true, label: 'Richtig' },
    { value: false, label: 'Falsch' },
  ];
  return (
    <div className="task">
      <p className="task-label">Stimmt diese Aussage?</p>
      <blockquote className="statement">{task.aussage}</blockquote>
      <div className="choice-row">
        {buttons.map(({ value, label }) => {
          let state = '';
          if (locked && value === task.richtig) state = 'is-correct';
          else if (locked && value === answer && result === false) state = 'is-wrong';
          else if (value === answer) state = 'is-selected';
          return (
            <button key={label} className={`choice ${state}`} disabled={locked} onClick={() => setAnswer(value)}>
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
