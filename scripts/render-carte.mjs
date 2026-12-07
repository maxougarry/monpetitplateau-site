/**
 * Génère les fichiers prêts à imprimer (format fini 54 × 85 mm portrait coins arrondis,
 * gabarit 58 × 89 mm avec 2 mm de fond perdu — PrintOclock / Pixartprinting / VistaPrint) :
 *   - PDF 2 pages vectoriel (58 × 89 mm, polices Baloo 2 + Nunito Sans intégrées)
 *   - PNG recto & verso 300 DPI exact (685 × 1051 px)
 *
 * Usage : node scripts/render-carte.mjs [dossier-de-sortie]
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(fileURLToPath(import.meta.url), '../..');
const outDir = resolve(process.argv[2] || resolve(root, 'scripts/carte-out'));
mkdirSync(outDir, { recursive: true });

const sourcePath = resolve(root, 'scripts/carte-print.html');
const sourceUrl = pathToFileURL(sourcePath).href;

const candidates = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const browser = candidates.find((p) => existsSync(p));
if (!browser) throw new Error('Chrome ou Edge introuvable.');

const commonFlags = [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  '--hide-scrollbars',
  '--allow-file-access-from-files',
  '--virtual-time-budget=3000',
];

// 1. PDF vectoriel 2 pages (58 × 89 mm exact)
const pdfTarget = resolve(outDir, 'carte-mon-petit-plateau-58x89mm.pdf');
execFileSync(browser, [
  ...commonFlags,
  '--no-pdf-header-footer',
  `--print-to-pdf=${pdfTarget}`,
  sourceUrl,
], { stdio: 'inherit' });

// 2. PNG 300 DPI exact : 58 mm = 219.21 px CSS, 89 mm = 336.38 px CSS
// Avec scale factor 3.125 (= 300 / 96), 219 × 3.125 = 684.4 ≈ 685 px et 336 × 3.125 = 1050 px
for (const face of ['recto', 'verso']) {
  const pngTarget = resolve(outDir, `carte-${face}-58x89mm-300dpi.png`);
  execFileSync(browser, [
    ...commonFlags,
    '--force-device-scale-factor=3.125',
    '--window-size=219,336',
    `--screenshot=${pngTarget}`,
    `${sourceUrl}?face=${face}`,
  ], { stdio: 'inherit' });
}

console.log(`Fichiers générés dans : ${outDir}`);
