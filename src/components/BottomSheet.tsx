// Ein Fenster, das von unten hereingleitet (wie auf dem Handy üblich).
// Antippen des abgedunkelten Hintergrunds schließt es.
import type { ReactNode } from 'react';

export function BottomSheet({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      {/* stopPropagation: Tippen IN das Fenster soll es nicht schließen */}
      <div className="sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
