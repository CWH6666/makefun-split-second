/*
 * SPLIT SECOND — make.fun entrypoint
 *
 * Design notes
 * Six karts race down lane 07 for 3 laps. Drivers dodge a giant bowling
 * ball and collect trophy items along the way.
 *
 * Revision note
 * Check the game markers and all four screenshots before copying the
 * entry, then generate the dossier from the files in the output directory.
 * After the first test run, I tightened the ready message to highlight lane 07 and the giant ball.
 */
import assert from 'node:assert/strict';
import { cpSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function requireFile(relativePath: string): string {
  const path = join(import.meta.dirname, relativePath);
  assert(lstatSync(path, { throwIfNoEntry: false })?.isFile(), `Missing file: ${relativePath}`);
  return path;
}

const html = readFileSync(requireFile('game/index.html'), 'utf8');
for (const marker of ['SPLIT SECOND', 'LANE', 'LAP', 'STRIKE']) {
  assert(html.includes(marker), `game/index.html is missing the marker "${marker}"`);
}
for (let shot = 1; shot <= 4; shot++) {
  requireFile(`screenshots/${shot}-shot.jpg`);
}

const output = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(output, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  cpSync(join(import.meta.dirname, folder), join(output, folder), { recursive: true });
}

const dossier = buildDossier(output, caps);
writeFileSync(join(output, 'dossier.json'), dossier);
const { text } = JSON.parse(new TextDecoder().decode(dossier));
writeFileSync(join(output, 'entry.txt'), text);
console.log(text);
console.log(`SPLIT SECOND ready in ${output} — dodge the giant ball on lane 07!`);
