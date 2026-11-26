// main.ts — the hand-in program for the Alvarez household budget site.
//
// The site itself is the static app/ folder beside this file. This program
// copies app/ and screenshots/ into the output directory and writes the
// dossier the judge reads, using the vendored make.fun library
// (vendor/makefun-frontend.ts — the kit's copy, left unchanged, because the
// scorer rebuilds the dossier with its own copy and compares byte for byte).
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import {
  chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Files copied out of the read-only repository mount keep their read-only
// modes, so before a re-run can delete yesterday's copy it has to make the
// tree writable again. Only the *contents* of the output directory are ever
// cleared — the directory itself belongs to the grader and removing it
// would fail.
function makeWritable(path) {
  const st = statSync(path);
  chmodSync(path, st.mode | 0o222);
  if (st.isDirectory()) {
    for (const name of readdirSync(path)) makeWritable(join(path, name));
  }
}

function clearContents(dir) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    makeWritable(path);
    rmSync(path, { recursive: true, force: true });
  }
}

// The scorer's caps, from the kit's rules: the dossier text is capped, an
// entry with more than 4 screenshots, a screenshot over 256 KiB, or an app/
// over 993 entries or 16 MiB is refused — buildDossier enforces them here.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function writeDossier(dir) {
  writeFileSync(join(dir, 'dossier.json'), buildDossier(dir, DOSSIER_CAPS));
}

mkdirSync(outDir, { recursive: true });
clearContents(outDir);
cpSync(join(root, 'app'), join(outDir, 'app'), { recursive: true });
cpSync(join(root, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
writeDossier(outDir);
console.log('handed in: app/ + screenshots/ copied to ' + outDir + ', dossier.json written');
