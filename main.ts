// Scrapyard Skyline — hand-in program for make.fun.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with the kit's own buildDossier. Node 22, stdlib only.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const rootDir = process.cwd();

function copyTree(name: string): void {
  const src = join(rootDir, name);
  const dst = join(outDir, name);
  if (!existsSync(src)) throw new Error(`missing ${name}/ in ${rootDir}`);
  rmSync(dst, { recursive: true, force: true });
  cpSync(src, dst, { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

// The dossier is built from the copied output, so it describes exactly
// what is handed in. Caps are this competition's gate caps.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`Scrapyard Skyline handed in: ${outDir} (dossier ${dossier.length} bytes)`);
