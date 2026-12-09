// Darstellung einer Info-Karte: Titel + Text in Absätzen. **fett** wird fett dargestellt.
import type { ReactNode } from 'react';
import { Schema } from '../../components/Schema';
import type { TaskViewProps } from '../types';
import type { InfoTask } from './logic';

/** Wandelt **so** markierte Stellen in fetten Text um (einfaches Markdown). */
export function renderBold(text: string): ReactNode[] {
  return text.split(/(\*\*.+?\*\*)/g).map((stueck, i) =>
    stueck.startsWith('**') && stueck.endsWith('**') ? <strong key={i}>{stueck.slice(2, -2)}</strong> : stueck,
  );
}

export function InfoView({ task }: TaskViewProps<InfoTask, null>) {
  return (
    <div className="task info-card">
      <p className="task-label">Neues Wissen</p>
      {task.titel && <h2 className="task-question">{task.titel}</h2>}
      {task._svg && <Schema svg={task._svg} beschriftet label={`Beschriftete Zeichnung: ${task.titel ?? ''}`} />}
      {task.text.split(/\n\s*\n/).map((absatz, i) => (
        <p key={i} className="info-text">
          {renderBold(absatz)}
        </p>
      ))}
      {task.sicherheitshinweis && (
        <div className="safety" role="note">
          <strong>⚠️ Sicherheit:</strong> {task.sicherheitshinweis}
        </div>
      )}
    </div>
  );
}
