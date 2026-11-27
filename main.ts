// NationScope hand-in program (Node 22, standard library only).
//
// The site lives in app/ beside this file: plain static files that a
// browser opens at app/index.html with no build step — ES modules and CSS
// only, every figure held in the site's own files, nothing loaded over the
// network. This program hands the entry in: it copies app/ and
// screenshots/ into the output directory and writes dossier.json there
// with the vendored make.fun library, which is the summary the judge
// reads (screenshots, first-load files and bytes, and the source).
// vendor/makefun-frontend.ts must stay exactly as the kit shipped it:
// the scorer rebuilds the dossier with its own copy and requires the
// two to match byte for byte.
//
// Run it locally with MAKEFUN_OUTPUT_DIR set, e.g.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// and serve the site for a look with `node serve.ts` (http://localhost:8080).

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const entryRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyFolderInto(sourceName, destinationDir) {
  const source = join(entryRoot, sourceName);
  const destination = join(destinationDir, sourceName);
  mkdirSync(destination, { recursive: true });
  if (existsSync(source)) cpSync(source, destination, { recursive: true });
  return destination;
}

function countScreenshots(destinationDir) {
  return readdirSync(join(destinationDir, 'screenshots')).filter((name) => !name.startsWith('.')).length;
}

mkdirSync(outputDir, { recursive: true });
if (!existsSync(join(entryRoot, 'app', 'index.html'))) {
  throw new Error('NationScope: app/index.html is missing — nothing to hand in.');
}
copyFolderInto('app', outputDir);
copyFolderInto('screenshots', outputDir);

const shotCount = countScreenshots(outputDir);
if (shotCount < 3 || shotCount > 4) {
  console.warn(`NationScope: ${shotCount} screenshot(s) in screenshots/ — the gate wants 3 or 4.`);
}

// The scorer's caps: only text_max_bytes shapes the dossier's bytes; the
// other caps refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories
// in app/ or 16 MiB of app files, counted beside /output's own
// 1000-entry cap shared with screenshots/ and dossier.json).
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`NationScope: wrote ${outputDir}/dossier.json (${dossier.length} bytes) from ${shotCount} screenshot(s).`);
