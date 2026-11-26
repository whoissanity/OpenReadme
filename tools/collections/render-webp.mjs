/**
 * Phase 3 — render all 30 collection templates to 1586x992 WebP previews via
 * the shared Playwright browser, into public/template-previews/collections/.
 *
 * Run: node tools/collections/render-webp.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import * as A from "./collection-a.mjs";
import * as B from "./collection-b.mjs";
import * as C from "./collection-c.mjs";
import * as D from "./collection-d.mjs";
import * as E from "./collection-e.mjs";
import * as F from "./collection-f.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, "..", "..", "public", "template-previews", "collections");

const profile = {
  name: "Anthony Fu",
  bio: "A ship in harbor is safe, but that is not what ships are built for.",
  avatarUrl: "",
  location: "Gifu, Japan",
  company: "@vercel | @nuxt",
  followers: 40817,
  following: 391,
  totalContributions: 3999,
  totalStars: 62958,
  totalRepos: 242,
  languages: [
    { name: "TypeScript", color: "#3178c6", percentage: 41 },
    { name: "JavaScript", color: "#f1e05a", percentage: 29 },
    { name: "Vue", color: "#41b883", percentage: 18 },
    { name: "Markdown", color: "#083fa1", percentage: 6 },
  ],
  pinnedRepos: [
    { name: "vitest", description: "Next generation testing framework powered by Vite.", stars: 17449, forks: 2287, language: "TypeScript", url: "https://github.com/vitest-dev/vitest", languageColor: "#3178c6", homepage: null, pushedAt: "2026-11-25T12:00:00Z" },
    { name: "slidev", description: "Presentation Slides for Developers", stars: 49630, forks: 2285, language: "TypeScript", url: "https://github.com/slidevjs/slidev", languageColor: "#3178c6", homepage: null, pushedAt: "2026-11-24T10:00:00Z" },
    { name: "unocss", description: "The instant on-demand atomic CSS engine.", stars: 18993, forks: 1024, language: "TypeScript", url: "https://github.com/unocss/unocss", languageColor: "#3178c6", homepage: null, pushedAt: "2026-11-23T09:00:00Z" },
    { name: "devtools", description: "Unleash Nuxt Developer Experience", stars: 3316, forks: 224, language: "TypeScript", url: "https://github.com/nuxt/devtools", languageColor: "#3178c6", homepage: null, pushedAt: "2026-11-22T08:00:00Z" },
    { name: "vueuse", description: "Collection of essential Vue Composition Utilities", stars: 22406, forks: 2957, language: "TypeScript", url: "https://github.com/vueuse/vueuse", languageColor: "#3178c6", homepage: null, pushedAt: "2026-11-21T07:00:00Z" },
    { name: "devframe", description: "Framework neutral foundation for DevTools.", stars: 713, forks: 36, language: "TypeScript", url: "https://github.com/devframes/devframe", languageColor: "#3178c6", homepage: null, pushedAt: "2026-11-20T06:00:00Z" },
  ],
};

const CATALOG = [
  ["A", A, "draft-table", "midnight"], ["A", A, "spec-sheet", "zen"], ["A", A, "open-ledger", "zen"], ["A", A, "sprint-board", "aurora"], ["A", A, "thermal", "satan"],
  ["B", B, "lab-report", "zen"], ["B", B, "seismograph", "midnight"], ["B", B, "patent-drawing", "github-dark"], ["B", B, "radiograph", "matrix"], ["B", B, "spectrogram", "neon"],
  ["C", C, "chart-room", "midnight"], ["C", C, "passport", "aurora"], ["C", C, "expedition-log", "zen"], ["C", C, "trail", "zen"], ["C", C, "departures", "github-dark"],
  ["D", D, "pull-request", "github-dark"], ["D", D, "runbook", "satan"], ["D", D, "schema", "neon"], ["D", D, "branching", "matrix"], ["D", D, "postmortem", "midnight"],
  ["E", E, "wall-label", "zen"], ["E", E, "specimen-sheet", "satan"], ["E", E, "seed-catalog", "aurora"], ["E", E, "arcana", "midnight"], ["E", E, "card-catalog", "zen"],
  ["F", F, "scoreboard", "neon"], ["F", F, "campaign", "aurora"], ["F", F, "speedrun", "satan"], ["F", F, "viewport", "matrix"], ["F", F, "tasting-menu", "satan"],
];

async function main() {
  const only = process.argv.slice(2); // optional: render only matching slugs
  mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1586, height: 992 }, deviceScaleFactor: 1 });
  let ok = 0;
  for (const [col, mod, slug, theme] of CATALOG) {
    if (only.length && !only.includes(slug)) continue;
    try {
      const svg = mod.renderTemplate(col, slug, profile, theme);
      const html = `<!doctype html><html><body style="margin:0">${svg}</body></html>`;
      await page.setContent(html, { waitUntil: "load" });
      await page.waitForTimeout(120);
      const out = join(OUT_DIR, `${col}-${slug}.webp`);
      await page.screenshot({ path: out, type: "webp", clip: { x: 0, y: 0, width: 1586, height: 992 } });
      ok += 1;
      console.log(`  webp  ${col}/${slug} (${theme})`);
    } catch (error) {
      console.error(`FAIL ${col}/${slug}: ${error.message}`);
    }
  }
  await browser.close();
  console.log(`\nPhase 3 previews: ${ok}/${CATALOG.length} WebP rendered → public/template-previews/collections/`);
}

main().catch((error) => { console.error(error); process.exit(1); });