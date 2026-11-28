// Lullock — the hand-in: copy game/ and screenshots/ to the output
// directory and write dossier.json with buildDossier, exactly as the
// dossier house's library writes it. Node 22, standard library only.

import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Clear only the output directory's contents, never the directory itself:
// the grader runs as an unprivileged user with /output read-only-owned by
// root, so removing /output itself throws EPERM.
mkdirSync(outDir, { recursive: true });
for (const child of readdirSync(outDir)) rmSync(join(outDir, child), { recursive: true, force: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

writeFileSync(join(outDir, 'dossier.json'), dossier);
