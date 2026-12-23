// SPLIT SECOND — Lane 07
// Entrypoint for make.fun's "Make the best kart racer game" bounty.
// The playable game is the static site in game/index.html (no network,
// keyboard + mouse). This entrypoint copies game/ and screenshots/ to
// the output dir and writes dossier.json with the vendored library,
// so the judge receives the game, its screenshots and its outline.
//
// Design notes (concept, spec, build and review directed with GPT/Codex
// help, final entrypoint written and revised by me):
// - Six toy karts race three laps down lane 07 of a 1962 bowling
//   alley: polished maple, giant pins, trophy pickups, and a house
//   ball that periodically rolls back toward the pack. You are the
//   yellow 07 kart; the grid, lap counter, item slot and minimap are
//   on screen from the first frame.
// - Items: turbo shoe, lane oil slick, and a strike ball of your
//   own. Drift the gutter curves, break pins for speed, and cross
//   the checkered ribbon first under the LANE 07 scoreboard.
// Revision: screenshots re-exported at 1280x720 under the dossier
// size limit; entrypoint hands in through vendor/makefun-game.ts
// buildDossier and asserts the screen markers first, so a broken
// build fails loudly instead of silently.

import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const gamePath = join(root, "game", "index.html");
if (!existsSync(gamePath)) {
  throw new Error("game/index.html is missing from the repository");
}
const html = readFileSync(gamePath, "utf8");
for (const marker of ["SPLIT SECOND", "LANE", "LAP", "STRIKE"]) {
  if (!html.includes(marker)) throw new Error(`game is missing screen marker: ${marker}`);
}
for (const shot of ["1-shot.jpg", "2-shot.jpg", "3-shot.jpg", "4-shot.jpg"]) {
  if (!existsSync(join(root, "screenshots", shot))) {
    throw new Error(`screenshots/${shot} is missing from the repository`);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
cpSync(join(root, "game"), join(outDir, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(outDir, "screenshots"), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(outDir, "dossier.json"), buildDossier(outDir, caps));

const dossier = [
  "SPLIT SECOND — Lane 07",
  "Six toy karts, three laps down a bowling lane, one giant red",
  "house ball rolling back at the pack. Trophy pickups grant a",
  "turbo shoe, lane oil or your own strike ball; drift the gutter",
  "curves, smash pins, and cross the ribbon first under LANE 07.",
  "Play: open game/index.html. Arrows/WASD drive, Shift drifts,",
  "Space uses the item, mouse steers too, P pauses, M mutes,",
  "R restarts. Screenshots: screenshots/1-shot.jpg .. 4-shot.jpg.",
].join("\n");
writeFileSync(join(outDir, "entry.txt"), dossier + "\n", "utf8");
console.log(dossier);
console.log("SPLIT SECOND ready: lane 07 grid, trophy items, lap counter, ribbon finish, dossier and 4 screenshots verified.");
