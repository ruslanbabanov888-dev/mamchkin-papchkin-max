import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const webDir = resolve(root, 'www');

const files = [
  'index.html',
  'platform-adapter.js',
  'max-auth-client.js',
  'i18n.js',
  'addon-i18n.js',
  'notes-storage.js',
  'printer.js',
  'premium-account.js',
  'telegram-export.js',
  'book-export.js',
  'book-viewer.js',
  'vip-passes.js',
  'time-capsule.js',
  'winter-fairytale.css',
  'winter-music.js',
  'emblem.png',
  'icon-silver.svg',
  'h-waiting.jpg',
  'h-team.jpg',
  'h-secret.jpg',
  'h-memories.jpg',
  'new-year-memories-cover-ru.png',
  'new-year-memories.js',
  'E-h-main.jpg',
  'E-h-waiting.jpg',
  'E-h-team.jpg',
  'E-h-secret.jpg',
  'E-h-memories.jpg',
  'notes-calm.webp',
  'notes-dreamer.webp',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'about.html',
  'privacy.html',
  'android.html',
  'agreement.html',
  'sw.js',
  'OFL-Cormorant-Garamond.txt'
];

await rm(webDir, { recursive: true, force: true });
await mkdir(webDir, { recursive: true });

for (const file of files) {
  await cp(resolve(root, file), resolve(webDir, file));
}

await cp(resolve(root, 'assets/audio'), resolve(webDir, 'assets/audio'), { recursive: true });

// Publish the isolated Family Helper prototype as /family/ inside the MAX web app.
await cp(resolve(root, 'family'), resolve(webDir, 'family'), { recursive: true });

console.log(`Prepared ${files.length} web assets plus soundtrack directory in www/ for Capacitor.`);
