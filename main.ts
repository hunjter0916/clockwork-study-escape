// The Clockwork Study — entry packager.
//
// Copies the playable game (game/) and its screenshots (screenshots/) into the
// output directory and writes dossier.json there with the vendored make.fun
// library. Before copying, it sanity-checks the screenshots itself so a local
// run fails loudly with a readable reason instead of a bare library refusal:
// 3-4 images, each at most 256 KiB, each really a PNG or JPEG by magic bytes.
//
// Local run:  MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader the output directory defaults to /output.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const ENTRY_NAME = 'The Clockwork Study';
const MAX_SCREENSHOTS = 4;
const MIN_SCREENSHOTS = 3;
const MAX_SCREENSHOT_BYTES = 262144; // 256 KiB

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function log(message: string): void {
  console.log(`[${ENTRY_NAME}] ${message}`);
}

/** True when the file starts with PNG or JPEG magic bytes. */
function looksLikeImage(path: string): boolean {
  const head = readFileSync(path).subarray(0, 8);
  const isPng = head.length >= 8 && head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
  const isJpeg = head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  return isPng || isJpeg;
}

/**
 * Validate the screenshots folder before packaging. Returns one problem string
 * per issue found; an empty list means the folder is good to ship.
 */
function checkScreenshots(dir: string): string[] {
  if (!existsSync(dir)) return ['screenshots/ is missing'];
  const names = readdirSync(dir)
    .filter((name) => !name.startsWith('.'))
    .sort();
  const problems: string[] = [];
  if (names.length < MIN_SCREENSHOTS) {
    problems.push(`screenshots/ holds ${names.length} file(s), need at least ${MIN_SCREENSHOTS}`);
  }
  if (names.length > MAX_SCREENSHOTS) {
    problems.push(`screenshots/ holds ${names.length} files, at most ${MAX_SCREENSHOTS} allowed: ${names.join(', ')}`);
  }
  for (const name of names) {
    const path = join(dir, name);
    const { size } = statSync(path);
    if (size > MAX_SCREENSHOT_BYTES) {
      problems.push(`screenshots/${name} is ${size} bytes, over the ${MAX_SCREENSHOT_BYTES}-byte cap`);
    }
    if (!looksLikeImage(path)) {
      problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  if (problems.length === 0) {
    const total = names.reduce((sum, name) => sum + statSync(join(dir, name)).size, 0);
    log(`screenshots ok: ${names.length} images, ${total} bytes total, cover is ${names[0]}`);
  }
  return problems;
}

function main(): void {
  const startedAt = Date.now();
  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');

  if (!existsSync(join(gameDir, 'index.html'))) {
    console.error(`[${ENTRY_NAME}] game/index.html not found — nothing to package`);
    process.exitCode = 1;
    return;
  }

  const problems = checkScreenshots(shotsDir);
  if (problems.length > 0) {
    for (const problem of problems) console.error(`[${ENTRY_NAME}] ${problem}`);
    process.exitCode = 1;
    return;
  }

  mkdirSync(outputDir, { recursive: true });
  cpSync(gameDir, join(outputDir, 'game'), { recursive: true });
  log('copied game/ to output');
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });
  log('copied screenshots/ to output');

  // The scorer's caps for this bounty: only text_max_bytes shapes the dossier
  // bytes; the rest make this program refuse exactly what the scorer refuses.
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: MAX_SCREENSHOTS, max_bytes: MAX_SCREENSHOT_BYTES },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };

  try {
    const dossier = buildDossier(outputDir, caps);
    writeFileSync(join(outputDir, 'dossier.json'), dossier);
    log(`wrote dossier.json (${dossier.length} bytes) to ${outputDir} in ${Date.now() - startedAt} ms`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`[${ENTRY_NAME}] dossier refused: ${err.message}`);
    process.exitCode = 1;
  }
}

main();
