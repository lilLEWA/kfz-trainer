// Zeigt unten einen Hinweis, wenn eine neue Version der App installiert wurde.
import { useEffect, useState } from 'react';
import { UPDATE_EVENT } from '../pwa';

export function UpdateBanner() {
  const [sichtbar, setSichtbar] = useState(false);

  useEffect(() => {
    const zeigen = () => setSichtbar(true);
    window.addEventListener(UPDATE_EVENT, zeigen);
    return () => window.removeEventListener(UPDATE_EVENT, zeigen);
  }, []);

  if (!sichtbar) return null;
  return (
    <div className="update-banner" role="status">
      <span>✨ Neue Version installiert.</span>
      <button className="button button-small button-primary" onClick={() => window.location.reload()}>
        Neu laden
      </button>
    </div>
  );
}
