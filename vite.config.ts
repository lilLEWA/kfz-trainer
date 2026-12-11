// Konfiguration für Vite (Entwicklungsserver + Build) und Vitest (Tests).
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * Erzeugt beim Bauen den Service Worker (dist/sw.js) aus scripts/sw-template.js.
 * Er bekommt die Liste aller gebauten Dateien, damit die App komplett offline läuft.
 * Die Version ist ein Fingerabdruck dieser Dateien: Ändert sich etwas, gibt es
 * automatisch eine neue Version, und alte Caches werden aufgeräumt.
 */
function serviceWorker(): Plugin {
  return {
    name: 'service-worker',
    apply: 'build',
    // "post": erst ganz am Ende laufen, wenn auch index.html schon erzeugt ist
    enforce: 'post',
    generateBundle(_options, bundle) {
      const gebaut = Object.keys(bundle);
      const oeffentlich = readdirSync(join(process.cwd(), 'public'));
      const dateien = ['./', ...[...gebaut, ...oeffentlich].filter((f) => !f.endsWith('.map')).map((f) => `./${f}`)];

      const hash = createHash('sha256');
      for (const [name, teil] of Object.entries(bundle)) {
        hash.update(name);
        hash.update(teil.type === 'chunk' ? teil.code : String(teil.source));
      }
      const version = hash.digest('hex').slice(0, 12);

      const vorlage = readFileSync(join(process.cwd(), 'scripts', 'sw-template.js'), 'utf8');
      const source = vorlage.replace('__VERSION__', version).replace('__DATEIEN__', JSON.stringify(dateien, null, 2));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorker()],
  // Relative Pfade, damit die App auch in einem Unterordner läuft
  // (z. B. https://name.github.io/kfz-trainer/).
  base: './',
  test: {
    include: ['src/**/*.test.ts'],
  },
});
