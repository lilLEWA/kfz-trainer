// Startpunkt der App: hängt die React-Oberfläche in das <div id="root"> aus index.html.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { UpdateBanner } from './components/UpdateBanner';
import { isInstalledApp, registerServiceWorker, requestPersistentStorage } from './pwa';
import { unlockAudio } from './sound';
import { ProgressProvider } from './storage/ProgressContext';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProgressProvider>
      <App />
      <UpdateBanner />
    </ProgressProvider>
  </StrictMode>,
);

// Ton beim ersten Antippen freischalten (iPhone erlaubt Ton erst nach einer Berührung)
document.addEventListener('pointerdown', unlockAudio, { once: true });

// Offline-Fähigkeit: Service Worker anmelden (nur in der gebauten App)
registerServiceWorker();
// Als installierte App: Browser bitten, die Daten nicht automatisch zu löschen
if (isInstalledApp()) void requestPersistentStorage();
