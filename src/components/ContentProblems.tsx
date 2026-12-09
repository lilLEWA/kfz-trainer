// Zeigt Fehler im Content direkt in der App an (z. B. nach dem Bearbeiten einer JSON-Datei).
// Fehlerhafte Aufgaben werden weggelassen, der Rest funktioniert weiter.
import { useState } from 'react';
import { probleme } from '../content';

export function ContentProblems() {
  const [offen, setOffen] = useState(false);
  const fehler = probleme.filter((p) => p.stufe === 'fehler');
  // Hinweise nur während der Entwicklung zeigen, Fehler immer.
  const sichtbar = import.meta.env.DEV ? probleme : fehler;
  if (sichtbar.length === 0) return null;

  return (
    <div className={`problems ${fehler.length ? 'has-errors' : ''}`}>
      <button className="problems-toggle" onClick={() => setOffen(!offen)}>
        {fehler.length ? `⚠️ ${fehler.length} Fehler im Content` : `ℹ️ ${sichtbar.length} Content-Hinweise`}
        {' – '}
        {offen ? 'ausblenden' : 'anzeigen'}
      </button>
      {offen && (
        <ul>
          {sichtbar.map((p, i) => (
            <li key={i}>
              <code>{p.datei}</code>
              <br />
              {p.stufe === 'fehler' ? '✖ ' : '• '}
              {p.meldung}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
