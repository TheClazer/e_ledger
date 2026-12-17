// Builds the three screens (React) into the folders their servers already serve:
//   registry/public, node/public, eu-checker/public  ->  index.html, app.js, app.css, fonts/
// Run: node ui/build.mjs        (add --watch while editing)
import { build, context } from 'esbuild';
import { mkdirSync, copyFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FONTS = ['archivo-latin-wdth-normal.woff2', 'ibm-plex-mono-latin-400-normal.woff2', 'ibm-plex-mono-latin-500-normal.woff2'];
const SCREENS = [
  { entry: 'ui/src/registry/main.jsx', out: 'registry/public', title: 'Registry · E-Ledger', desc: 'Public registry: checks proofs, keeps hashes and spent tags.' },
  { entry: 'ui/src/node/main.jsx', out: 'node/public', title: 'Firm node · E-Ledger', desc: 'A firm\'s own node: its private book of lots and the proofs it makes.' },
  { entry: 'ui/src/eu/main.jsx', out: 'eu-checker/public', title: 'EU importer check · E-Ledger', desc: 'Checks an E-Ledger CBAM declaration file.' },
];
const html = s => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${s.title}</title>
<meta name="description" content="${s.desc}">
<link rel="preload" href="fonts/archivo-latin-wdth-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="app.css">
</head>
<body>
<div id="root"></div>
<script src="app.js"></script>
</body>
</html>
`;

const watch = process.argv.includes('--watch');
for (const s of SCREENS) {
  const out = join(ROOT, s.out);
  mkdirSync(join(out, 'fonts'), { recursive: true });
  for (const f of FONTS) copyFileSync(join(ROOT, 'app/public/fonts', f), join(out, 'fonts', f));
  writeFileSync(join(out, 'index.html'), html(s));
  const opts = {
    entryPoints: [join(ROOT, s.entry)], bundle: true, outfile: join(out, 'app.js'), format: 'iife', jsx: 'automatic',
    minify: !watch, sourcemap: watch, target: ['es2020'], define: { 'process.env.NODE_ENV': watch ? '"development"' : '"production"' },
    loader: { '.woff2': 'file' }, external: ['fonts/*'], logLevel: 'warning', legalComments: 'none',
  };
  if (watch) { const c = await context(opts); await c.watch(); console.log('watching', s.entry); }
  else { await build(opts); console.log('built', s.out); }
}
