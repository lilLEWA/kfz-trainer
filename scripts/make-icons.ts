// ---------------------------------------------------------------------------
// Erzeugt die App-Icons (PNG) aus public/icon.svg.   Aufruf: npm run icons
// Nur nötig, wenn du das Icon änderst – die fertigen PNGs liegen im Projekt.
// ---------------------------------------------------------------------------
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const pub = join(process.cwd(), 'public');
const svg = readFileSync(join(pub, 'icon.svg'), 'utf8');

const groessen: [string, number][] = [
  ['icon-192.png', 192], // Android / Manifest
  ['icon-512.png', 512], // Manifest, Startbildschirm
  ['apple-touch-icon.png', 180], // iPhone-Home-Bildschirm
  ['favicon-32.png', 32], // Browser-Tab
];

for (const [name, groesse] of groessen) {
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: groesse } }).render().asPng();
  writeFileSync(join(pub, name), png);
  console.log(`✔ ${name} (${groesse}×${groesse})`);
}
