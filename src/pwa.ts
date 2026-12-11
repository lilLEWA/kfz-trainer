// ---------------------------------------------------------------------------
// Alles rund um die installierbare Offline-App (PWA):
// Service Worker anmelden, Updates melden, dauerhaften Speicher anfragen.
// ---------------------------------------------------------------------------

/** Name des Ereignisses, wenn eine neue App-Version bereitliegt. */
export const UPDATE_EVENT = 'kfz-trainer:update';

/**
 * Meldet den Service Worker an (nur in der gebauten App, nicht beim Entwickeln –
 * sonst würde der Cache beim Programmieren ständig alte Stände anzeigen).
 */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

  // War schon eine Version aktiv? Dann bedeutet ein Wechsel: Update installiert.
  const hatteVersion = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hatteVersion) window.dispatchEvent(new Event(UPDATE_EVENT));
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((e) => console.warn('Service Worker nicht registriert:', e));
  });
}

/**
 * Bittet den Browser, die Daten dieser App nicht automatisch zu löschen.
 * Safari gewährt das meist nur installierten Apps – schaden kann die Anfrage nicht.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (navigator.storage?.persisted && (await navigator.storage.persisted())) return true;
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}

/** Läuft die App als installierte App (vom Home-Bildschirm gestartet)? */
export function isInstalledApp(): boolean {
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return iosStandalone || window.matchMedia('(display-mode: standalone)').matches;
}

/** iPhone/iPad? (iPads melden sich teils als Mac, haben aber Touch.) */
export function isIOS(): boolean {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}
