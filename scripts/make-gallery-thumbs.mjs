// Makes small copies of every gallery photo so pages load fast.
//
//   public/images/gallery-thumbs/<album>/<name>.jpg   800px wide, for grids and cards
//   public/images/gallery-display/<album>/<name>.jpg  2400px long edge, for the full-screen viewer
//
// Originals stay untouched in public/images/gallery/. Run `npm run gallery:thumbs`
// after adding photos, then commit the new files. Uses `sips` (built into macOS)
// or ImageMagick (`magick` / `convert`), whichever is installed.

import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "src", ".vuepress", "public", "images");
const galleryRoot = path.join(publicDir, "gallery");

export const SIZES = [
  { dir: "gallery-thumbs", width: 800, mode: "width", quality: 78 },
  { dir: "gallery-display", width: 2400, mode: "long", quality: 85 },
];

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);

function has(cmd) {
  try {
    execFileSync("which", [cmd], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function pickTool() {
  if (has("magick")) return "magick";
  if (has("convert")) return "convert";
  if (has("sips")) return "sips";
  return null;
}

async function walk(dir, acc = []) {
  let entries = [];
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return acc;
  }
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, acc);
    else if (IMAGE_EXT.has(path.extname(entry.name).toLowerCase())) acc.push(full);
  }
  return acc;
}

function resize(tool, src, dest, size) {
  if (tool === "sips") {
    const flag = size.mode === "width" ? "--resampleWidth" : "-Z";
    execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", String(size.quality), flag, String(size.width), src, "--out", dest], { stdio: "ignore" });
    return;
  }
  const geometry = size.mode === "width" ? `${size.width}x>` : `${size.width}x${size.width}>`;
  execFileSync(tool, [src, "-auto-orient", "-resize", geometry, "-strip", "-interlace", "Plane", "-quality", String(size.quality), dest], { stdio: "ignore" });
}

async function isFresh(src, dest) {
  try {
    const [a, b] = await Promise.all([fs.stat(src), fs.stat(dest)]);
    return b.mtimeMs >= a.mtimeMs;
  } catch {
    return false;
  }
}

async function main() {
  const tool = pickTool();
  if (!tool) {
    console.warn("[thumbs] no image tool found (sips, magick or convert); skipping");
    return;
  }

  const files = await walk(galleryRoot);
  let made = 0;
  for (const file of files) {
    const rel = path.relative(galleryRoot, file).replace(/\.[^.]+$/, ".jpg");
    for (const size of SIZES) {
      const dest = path.join(publicDir, size.dir, rel);
      if (await isFresh(file, dest)) continue;
      await fs.mkdir(path.dirname(dest), { recursive: true });
      resize(tool, file, dest, size);
      made += 1;
    }
  }
  console.log(`[thumbs] ${files.length} photos checked, ${made} copies made with ${tool}`);
}

main().catch((error) => {
  console.error("[thumbs] failed");
  console.error(error);
  process.exitCode = 1;
});
