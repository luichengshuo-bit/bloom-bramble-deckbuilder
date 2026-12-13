import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || resolve(__dirname, "output");

mkdirSync(outputDir, { recursive: true });

cpSync(resolve(__dirname, "game"), resolve(outputDir, "game"), { recursive: true });
cpSync(resolve(__dirname, "screenshots"), resolve(outputDir, "screenshots"), { recursive: true });

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
};

const dossierData = buildDossier(outputDir, caps);
writeFileSync(join(outputDir, "dossier.json"), dossierData);

console.log(`[Bloom & Bramble] Build complete -> ${outputDir}`);
