/* ==========================================================================
   Copies ONLY web runtime files into ./www for Capacitor Android APK builds.
   Zero bundler overhead — keeps the vanilla HTML/CSS/JS architecture clean.
   ========================================================================== */

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'www');

const include = [
  'index.html',
  'offline.html',
  'manifest.webmanifest',
  'sw.js',
  'assets',
  'css',
  'js'
];

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (const item of include) {
  const src = path.join(root, item);
  const dst = path.join(out, item);
  if (!fs.existsSync(src)) continue;
  fs.cpSync(src, dst, { recursive: true });
}

console.log('Web bundle copied cleanly to ./www');
