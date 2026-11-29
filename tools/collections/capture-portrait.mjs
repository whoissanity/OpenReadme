/**
 * Capture a GitHub avatar as a tiny pixel mosaic for the Pixel Room's about panel.
 *
 * An SVG loaded through <img> (which is how both GitHub and the builder's
 * preview load it) cannot fetch external resources, so the avatar has to be
 * inline. This downsamples the square-cropped avatar to a 28x28 PNG with
 * smoothing off and stores it as a data URI — the same "pixel portrait" the
 * reference world draws, from the profile's real image.
 *
 * Run: node tools/collections/capture-portrait.mjs [username]
 * Writes: tools/collections/_data/pixel-portrait.json
 */
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const outFile = join(HERE, "_data", "pixel-portrait.json");
const SIZE = 28;

const payload = JSON.parse(readFileSync(join(ROOT, "src", "data", "readme-templates.json"), "utf8"));
const username = process.argv[2] || payload.username;
const url = process.argv[3] || payload.profile.avatarUrl;

const response = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } });
if (!response.ok) throw new Error(`avatar ${response.status} ${response.statusText}`);
const bytes = Buffer.from(await response.arrayBuffer());
const src = `data:${response.headers.get("content-type") || "image/png"};base64,${bytes.toString("base64")}`;

const browser = await chromium.launch();
const page = await browser.newPage();
const { png, grid } = await page.evaluate(
  async ({ src, size }) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    const side = Math.min(img.width, img.height);
    ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);
    const hex = (i) =>
      `#${[data[i], data[i + 1], data[i + 2]].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
    const rows = [];
    for (let y = 0; y < size; y += 1) {
      const row = [];
      for (let x = 0; x < size; x += 1) row.push(hex((y * size + x) * 4));
      rows.push(row);
    }
    return { png: canvas.toDataURL("image/png"), grid: rows };
  },
  { src, size: SIZE },
);
await browser.close();

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(
  outFile,
  `${JSON.stringify({ source: url, username, captured: "2026-11-27", size: SIZE, png, grid }, null, 2)}\n`,
);
console.log(
  `captured ${username} -> ${outFile} (${SIZE}x${SIZE} png, ${grid.length}x${grid[0].length} colour grid)`,
);
