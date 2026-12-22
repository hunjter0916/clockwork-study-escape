// The Clockwork Study — packager for the make.fun escape-room bounty.
//
// Copies game/ and screenshots/ into the output directory (MAKEFUN_OUTPUT_DIR,
// default /output) and writes dossier.json with the vendored make.fun library.
// Screenshots are validated first (count, size cap, PNG/JPEG magic bytes,
// dimensions from the image headers) so a bad shot fails here with a readable
// reason instead of a bare refusal from the scorer.
//
// Local run:  MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const TITLE = "The Clockwork Study";
const SHOT_MIN = 3;
const SHOT_MAX = 4;
const SHOT_MAX_BYTES = 262144; // 256 KiB
const SHOT_MAX_LONG_SIDE = 1280;
const SHOT_MIN_SHORT_SIDE = 480;

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function say(message: string): void {
  console.log(`[${TITLE}] ${message}`);
}
function fail(message: string): void {
  console.error(`[${TITLE}] ${message}`);
  process.exitCode = 1;
}

interface ShotInfo {
  name: string;
  bytes: number;
  width: number;
  height: number;
  kind: "png" | "jpeg";
}

/** Read pixel dimensions straight from a PNG IHDR or JPEG SOF segment. */
function imageSize(buf: Buffer): { kind: "png" | "jpeg"; width: number; height: number } | null {
  const isPng =
    buf.length >= 24 &&
    buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  if (isPng) {
    return { kind: "png", width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  const isJpeg = buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8;
  if (isJpeg) {
    let off = 2;
    while (off + 9 < buf.length) {
      if (buf[off] !== 0xff) { off++; continue; }
      const marker = buf[off + 1];
      const segLen = buf.readUInt16BE(off + 2);
      const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isSof) {
        return { kind: "jpeg", height: buf.readUInt16BE(off + 5), width: buf.readUInt16BE(off + 7) };
      }
      off += 2 + segLen;
    }
  }
  return null;
}

/** Validate screenshots/ and return what was found; throws Error listing every problem. */
function inspectScreenshots(dir: string): ShotInfo[] {
  if (!existsSync(dir)) throw new Error("screenshots/ is missing");
  const names = readdirSync(dir).filter((n) => !n.startsWith(".")).sort();
  const problems: string[] = [];
  if (names.length < SHOT_MIN) problems.push(`only ${names.length} screenshot(s), need at least ${SHOT_MIN}`);
  if (names.length > SHOT_MAX) problems.push(`${names.length} screenshots, at most ${SHOT_MAX} allowed`);

  const shots: ShotInfo[] = [];
  for (const name of names) {
    const path = join(dir, name);
    const bytes = statSync(path).size;
    if (bytes > SHOT_MAX_BYTES) {
      problems.push(`screenshots/${name} is ${bytes} bytes, over the ${SHOT_MAX_BYTES}-byte cap`);
    }
    const size = imageSize(readFileSync(path));
    if (!size) {
      problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
      continue;
    }
    const longSide = Math.max(size.width, size.height);
    const shortSide = Math.min(size.width, size.height);
    if (longSide > SHOT_MAX_LONG_SIDE) {
      problems.push(`screenshots/${name} long side is ${longSide}px, over ${SHOT_MAX_LONG_SIDE}px`);
    }
    if (shortSide < SHOT_MIN_SHORT_SIDE) {
      problems.push(`screenshots/${name} short side is ${shortSide}px, under ${SHOT_MIN_SHORT_SIDE}px`);
    }
    shots.push({ name, bytes, width: size.width, height: size.height, kind: size.kind });
  }
  if (problems.length > 0) throw new Error(problems.join("\n"));
  return shots;
}

function copyTree(from: string, to: string, label: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
  say(`copied ${label}`);
}

function main(): void {
  const startedAt = performance.now();
  const gameDir = join(repoRoot, "game");
  const shotsDir = join(repoRoot, "screenshots");
  if (!existsSync(join(gameDir, "index.html"))) {
    fail("game/index.html not found — nothing to package");
    return;
  }

  let shots: ShotInfo[];
  try {
    shots = inspectScreenshots(shotsDir);
  } catch (err) {
    fail(err instanceof Error ? err.message : String(err));
    return;
  }
  const totalBytes = shots.reduce((sum, s) => sum + s.bytes, 0);
  say(`screenshots ok: ${shots.length} images, ${totalBytes} bytes, cover ${shots[0].name} ` +
      `(${shots[0].width}x${shots[0].height} ${shots[0].kind})`);

  mkdirSync(outputDir, { recursive: true });
  copyTree(gameDir, join(outputDir, "game"), "game/ -> output/game/");
  copyTree(shotsDir, join(outputDir, "screenshots"), "screenshots/ -> output/screenshots/");

  // The bounty's caps: only text_max_bytes shapes the dossier bytes; the
  // others make this packager refuse exactly what the scorer would refuse.
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: SHOT_MAX, max_bytes: SHOT_MAX_BYTES },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  try {
    const dossier = buildDossier(outputDir, caps);
    writeFileSync(join(outputDir, "dossier.json"), dossier);
    const elapsed = Math.round(performance.now() - startedAt);
    say(`wrote dossier.json (${dossier.length} bytes) in ${outputDir} — packaged in ${elapsed} ms`);
  } catch (err) {
    if (err instanceof DossierError) fail(`dossier refused: ${err.message}`);
    else throw err;
  }
}

main();
