// Darstellung: Szenario-Karte (Symptom + bisherige Befunde), darunter Frage und Antworten.
import { ChoiceList } from '../../components/ChoiceList';
import type { TaskViewProps } from '../types';
import type { DiagnoseAnswer, DiagnoseTask } from './logic';

export function DiagnoseView({ task, answer, setAnswer, locked, result }: TaskViewProps<DiagnoseTask, DiagnoseAnswer>) {
  return (
    <div className="task">
      <p className="task-label">🔧 Diagnose</p>
      <div className="scenario">
        <p className="scenario-text">{task.szenario}</p>
        {task.befunde && (
          <>
            <p className="scenario-subtitle">Bisher festgestellt:</p>
            <ul className="scenario-list">
              {task.befunde.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </>
        )}
      </div>
      <h2 className="task-question">{task.frage}</h2>
      <ChoiceList
        optionen={task.optionen}
        richtig={task.richtig}
        answer={answer}
        setAnswer={setAnswer}
        locked={locked}
        result={result}
      />
    </div>
  );
}
