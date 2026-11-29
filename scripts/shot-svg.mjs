/**
 * Rasterise captured panel SVGs to PNG so they can be eyeballed as images.
 * Run: node scripts/shot-svg.mjs out-dir file.svg [file.svg ...]
 * Writes <out>/<basename>.png at the SVG's own pixel size (capped at 1400 wide).
 */
import { mkdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { chromium } from "playwright";

const [outDir, ...files] = process.argv.slice(2);
if (!outDir || !files.length) throw new Error("usage: node scripts/shot-svg.mjs out-dir file.svg [...]");
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const file of files) {
  const svg = readFileSync(file, "utf8");
  const width = Number((svg.match(/width="(\d+)"/) || [])[1]) || 1000;
  const height = Number((svg.match(/height="(\d+)"/) || [])[1]) || 400;
  await page.setViewportSize({ width: Math.min(width, 1400), height: Math.min(height, 1200) });
  await page.setContent(
    `<body style="margin:0;background:#000"><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}" style="display:block;width:${Math.min(width, 1400)}px"></body>`,
  );
  await page.waitForTimeout(120);
  const out = join(outDir, `${basename(file, ".svg")}.png`);
  await page.screenshot({ path: out });
  console.log(out);
}
await browser.close();
