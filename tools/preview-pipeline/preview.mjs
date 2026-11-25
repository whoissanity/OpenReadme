/**
 * Preview pipeline — renders every README template through src/lib/markdown.ts,
 * screenshots it at 1586×992 and exports WebP to public/template-previews/<slug>.webp.
 *
 * Usage:
 *   node tools/preview-pipeline/preview.mjs                 # all templates
 *   node tools/preview-pipeline/preview.mjs showcase founder   # specific slugs
 *   node tools/preview-pipeline/preview.mjs --list            # print slugs
 *
 * The harness builds a fixed 1586×992 document (see harness.mjs) whose content
 * is clipped, so the WebP is a true preview card at the exact target size.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { buildPreviewHtml } from "./harness.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..", "..");

const WIDTH = 1586;
const HEIGHT = 992;
const OUT_DIR = join(ROOT, "public", "template-previews");

function loadCatalogue() {
  const payload = JSON.parse(readFileSync(join(ROOT, "src", "data", "readme-templates.json"), "utf8"));
  return payload.templates;
}

async function renderOne(page, markdown) {
  const html = buildPreviewHtml(markdown);
  await page.setContent(html, { waitUntil: "load" });
  // Allow images/fonts to settle; short but sufficient for local CSS + data URIs.
  await page.waitForTimeout(250);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--list") || args.length === 0) {
    const slugs = loadCatalogue().map((t) => t.id);
    console.log(slugs.join("\n"));
    if (args.includes("--list")) return;
    process.exit(0);
  }
  const wanted = new Set(args);
  const templates = loadCatalogue().filter((t) => wanted.has(t.id));
  const missing = [...wanted].filter((slug) => !templates.some((t) => t.id === slug));
  if (missing.length) console.warn(`skipping unknown slugs: ${missing.join(", ")}`);

  mkdirSync(OUT_DIR, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });

  const done = [];
  for (const template of templates) {
    const out = join(OUT_DIR, `${template.id}.webp`);
    try {
      await renderOne(page, template.markdown);
      await page.screenshot({ path: out, type: "webp", clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT } });
      done.push(template.id);
      console.log(`  webp  ${template.id} → ${template.id}.webp`);
    } catch (error) {
      console.error(`FAIL  ${template.id}: ${error.message}`);
    }
  }
  await browser.close();
  console.log(`\nRendered ${done.length}/${templates.length} previews → public/template-previews/`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});