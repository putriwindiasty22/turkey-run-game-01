// Turkey Run — the hand-in program (Node 22, standard library only).
// The game is plain static files under game/ plus 3 screenshots under
// screenshots/. This program copies both into the output directory and
// writes /output/dossier.json with the vendored make.fun library, so the
// judge reads the same dossier the gate rebuilds from those files.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader MAKEFUN_OUTPUT_DIR is unset and /output is used.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The caps mirror the gate: at most 4 screenshots of 256 KiB, game/ at
// most 993 files and 48 MiB, paths under game/ at most 1000 bytes, and
// the dossier text capped at 160 KiB. An entry over a cap is refused
// here before it can be refused by the scorer. The program writes the
// same bytes on every run: it copies files and builds the dossier from
// them, with no timestamps, randomness or network anywhere in the path.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
