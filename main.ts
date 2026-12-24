// Lanternmere Atlas — entry hand-in program (Node 22, standard library only).
// The grader runs this file twice in a networkless sandbox; both runs must
// write identical bytes. It therefore copies the finished browser game and
// its four screenshots verbatim, then asks the vendored make.fun library to
// build the dossier a judge reads (contact sheet plus source outline).
// For a local rehearsal:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// Start from a clean slate so a stale file from an earlier rehearsal can
// never leak into the judged artifact and break the two-runs-same-bytes rule.
mkdirSync(destination, { recursive: true });
for (const name of ['game', 'screenshots', 'dossier.json']) {
  const stale = join(destination, name);
  if (existsSync(stale)) rmSync(stale, { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(destination, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(destination, 'screenshots'), { recursive: true });

// Caps mirror the competition gate: a 160 KiB source text, at most four
// screenshots of 256 KiB, and the game tree inside its file/byte budget.
const dossier = buildDossier(destination, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(destination, 'dossier.json'), dossier);
console.log(`Lanternmere Atlas handed in: dossier.json ${dossier.length} bytes -> ${destination}`);
