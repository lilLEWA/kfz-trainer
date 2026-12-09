// Darstellung: Frage oben, darunter große Antwort-Buttons (in zufälliger Reihenfolge).
import { ChoiceList } from '../../components/ChoiceList';
import type { TaskViewProps } from '../types';
import type { AuswahlAnswer, AuswahlTask } from './logic';

export function AuswahlView({ task, answer, setAnswer, locked, result }: TaskViewProps<AuswahlTask, AuswahlAnswer>) {
  return (
    <div className="task">
      <p className="task-label">Wähle die richtige Antwort</p>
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
