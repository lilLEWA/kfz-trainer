// ---------------------------------------------------------------------------
// Service Worker: macht die App offline nutzbar.
// Diese Vorlage wird beim Bauen (npm run build) zu dist/sw.js. Dabei werden
// die beiden Platzhalter unten durch die echte Version und Dateiliste ersetzt
// (siehe Plugin "serviceWorker" in vite.config.ts).
//
// Ablauf:
//  1. install:  alle Dateien der App in einen Cache laden ("vorab speichern")
//  2. activate: Caches älterer Versionen löschen
//  3. fetch:    Anfragen zuerst aus dem Cache beantworten → funktioniert offline
// ---------------------------------------------------------------------------
const VERSION = '__VERSION__';
const CACHE = `kfz-trainer-${VERSION}`;
const DATEIEN = __DATEIEN__;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(DATEIEN))
      // Neue Version sofort aktivieren, nicht erst nach dem Schließen aller Tabs
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((namen) => Promise.all(namen.filter((n) => n.startsWith('kfz-trainer-') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const anfrage = event.request;
  if (anfrage.method !== 'GET' || new URL(anfrage.url).origin !== self.location.origin) return;

  // Seitenaufrufe (z. B. Start vom Home-Bildschirm): immer die App-Seite aus dem Cache
  if (anfrage.mode === 'navigate') {
    event.respondWith(caches.match('./index.html').then((antwort) => antwort || fetch(anfrage)));
    return;
  }

  // Alles andere: Cache zuerst, sonst aus dem Netz (und für später merken)
  event.respondWith(
    caches.match(anfrage).then(
      (antwort) =>
        antwort ||
        fetch(anfrage).then((netz) => {
          if (netz.ok) {
            const kopie = netz.clone();
            caches.open(CACHE).then((cache) => cache.put(anfrage, kopie));
          }
          return netz;
        }),
    ),
  );
});
