// Konfiguration für Vite (Entwicklungsserver + Build) und Vitest (Tests).
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative Pfade, damit die App auch in einem Unterordner läuft
  // (z. B. https://name.github.io/kfz-trainer/).
  base: './',
  test: {
    include: ['src/**/*.test.ts'],
  },
});
