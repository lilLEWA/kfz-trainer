// Stellt den Fortschritt allen Bildschirmen zur Verfügung ("React Context")
// und speichert jede Änderung automatisch in localStorage.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { loadProgress, saveProgress, type Progress } from './progress';

interface ProgressContextValue {
  progress: Progress;
  /** Fortschritt ändern: bekommt den alten Stand, gibt den neuen zurück. */
  update: (change: (old: Progress) => Progress) => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(() => loadProgress(window.localStorage));

  // Bei jeder Änderung speichern
  useEffect(() => saveProgress(window.localStorage, progress), [progress]);

  const update = useCallback((change: (old: Progress) => Progress) => setProgress(change), []);

  return <ProgressContext.Provider value={{ progress, update }}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const value = useContext(ProgressContext);
  if (!value) throw new Error('useProgress muss innerhalb von <ProgressProvider> benutzt werden.');
  return value;
}
