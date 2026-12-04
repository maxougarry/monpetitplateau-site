/**
 * Rend scripts/og-image.html en public/og-image.png (1200 × 630) avec Chrome ou Edge sans interface.
 * Usage : npm run og   (CHROME=/chemin/vers/chrome pour forcer un navigateur)
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(fileURLToPath(import.meta.url), '../..');
const source = pathToFileURL(resolve(root, 'scripts/og-image.html')).href;
const target = resolve(root, 'public/og-image.png');

const candidates = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const browser = candidates.find((p) => existsSync(p));
if (!browser) throw new Error('Chrome ou Edge introuvable : passe son chemin dans la variable CHROME.');

execFileSync(browser, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  '--allow-file-access-from-files',
  '--virtual-time-budget=3000',
  '--window-size=1200,630',
  `--screenshot=${target}`,
  source,
], { stdio: 'inherit' });
console.log(`Écrit : ${target}`);
