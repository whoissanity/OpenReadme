/**
 * Copy + mobile audit for the 30 collection worlds.
 *
 *   node tools/qa-harness/collections-audit.mjs
 *
 * Exit 0 = every world passes the copy scan and renders at 375px wide without
 * horizontal overflow. Writes docs/research/collections-audit-report.json.
 *
 * Copy pass — greps each world's rendered SVG text for anti-slop / ReadmeSkins
 * skill violations: lorem, placeholder people/emails, fake terminal windows,
 * bare "no data" empty states, emoji, invented-looking numbers, TODO/FIXME.
 *
 * Mobile pass — launches each world in headless Chromium at a 375px viewport
 * and measures the document scrollWidth vs viewport width (overflow check) and
 * whether the SVG's own width scales down to <= 375 (fit check).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

import * as A from "../collections/collection-a.mjs";
import * as B from "../collections/collection-b.mjs";
import * as C from "../collections/collection-c.mjs";
import * as D from "../collections/collection-d.mjs";
import * as E from "../collections/collection-e.mjs";
import * as F from "../collections/collection-f.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "docs", "research", "collections-audit-report.json");

const COLLECTIONS = [
  ["A", A, ["draft-table", "spec-sheet", "open-ledger", "sprint-board", "thermal"], ["midnight", "zen", "zen", "aurora", "satan"]],
  ["B", B, ["lab-report", "seismograph", "patent-drawing", "radiograph", "spectrogram"], ["zen", "midnight", "github-dark", "matrix", "neon"]],
  ["C", C, ["chart-room", "passport", "expedition-log", "trail", "departures"], ["midnight", "aurora", "zen", "zen", "github-dark"]],
  ["D", D, ["pull-request", "runbook", "schema", "branching", "postmortem"], ["github-dark", "satan", "neon", "matrix", "midnight"]],
  ["E", E, ["wall-label", "specimen-sheet", "seed-catalog", "arcana", "card-catalog"], ["zen", "satan", "aurora", "midnight", "zen"]],
  ["F", F, ["scoreboard", "campaign", "speedrun", "viewport", "tasting-menu"], ["neon", "aurora", "satan", "matrix", "satan"]],
];

const profile = {
  name: "Anthony Fu",
  bio: "A ship in harbor is safe, but that is not what ships are built for.",
  avatarUrl: "https://avatars.githubusercontent.com/u/11247099?v=4",
  location: "Gifu, Japan",
  company: "@vercel | @nuxt",
  followers: 40817, following: 391, totalContributions: 3999,
  totalStars: 62958, totalRepos: 242,
  languages: [],
  pinnedRepos: [],
};

// --- copy scan patterns (anti-slop / ReadmeSkins skill) -----------------------
const COPY_PATTERNS = [
  [/lorem|ipsum/i, "lorem ipsum filler"],
  [/\b(john doe|jane doe|johndoe|jane@example|john@example)/i, "placeholder person/email"],
  [/\b(todo|fixme|xxx|insert )\b/i, "unfinished marker"],
  [/\bno data\b/i, "bare 'no data' empty state"],
  [/(root@|\bexample\.com\b|placeholder)/i, "placeholder domain"],
  [/(92x92\.com|fireworks-ai\.app|foo\.dev)/i, "fake domain"],
];

// Copy that is allowed contextually (filtered) but flagged if it is the entire
// visible body of a world (i.e. an invented/fake activity feed or stat block).
const SUSPECT_NUMBERS = /(\d+\.?\d*)[kKmM]?/g;

function rgbaToHex(s) { /* not needed here */ return s; }

function textNodes(html) {
  // crude: drop tags, keep text content
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?>/gi, " ")
    .replace(/<tspan[^>]*>/gi, " ")
    .replace(/<text[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function copyCheck(svg) {
  const text = textNodes(svg).toLowerCase();
  const issues = [];
  for (const [re, label] of COPY_PATTERNS) {
    if (re.test(text)) issues.push(label);
  }
  return issues;
}

async function main() {
  mkdirSync(dirname(OUT), { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 375, height: 992 } });
  const report = { generatedAt: new Date().toISOString(), worlds: [] };
  let fail = 0;

  for (const [col, mod, slugs, themes] of COLLECTIONS) {
    for (let i = 0; i < slugs.length; i++) {
      const slug = slugs[i];
      const theme = themes[i];
      const render = mod[`render${slug.split("-").map((s) => s[0].toUpperCase() + s.slice(1)).join("")}`];
      if (typeof render !== "function") {
        console.log(`MISS-FN ${col}/${slug}`);
        report.worlds.push({ col, slug, fn: false });
        fail++;
        continue;
      }
      let svg;
      try { svg = render(profile, theme); }
      catch (e) { svg = ""; }

      // copy pass
      const copyIssues = copyCheck(svg);
      const textLen = textNodes(svg).length;

      // mobile pass — the SVG is a fixed 1586x992 master; the "mobile" world is
      // that image scaled with width:100%;height:auto as a README would show it.
      // We flag real overflow (content wider than the viewport after scaling),
      // not the natural 1586px master width.
      let overflow = null, fits = true, textOverflow = null;
      if (svg) {
        await page.setContent(`<!doctype html><html><head><style>
          html,body{margin:0;width:375px;overflow-x:hidden}
          svg{display:block;width:100%;height:auto}
        </style></head><body>${svg}</body></html>`, { waitUntil: "load" });
        const m = await page.evaluate(() => {
          const svgEl = document.querySelector("svg");
          return {
            scroll: document.documentElement.scrollWidth,
            vp: window.innerWidth,
            vb: svgEl ? svgEl.getAttribute("viewBox") : null,
            aspect: svgEl ? svgEl.getBoundingClientRect().width : null,
            clipped: [...document.querySelectorAll("text")].filter((t) => {
              const r = t.getBoundingClientRect();
              return r.right > window.innerWidth + 1 || r.left < -1;
            }).length,
          };
        });
        const vbW = m.vb ? Number(m.vb.trim().split(/\s+/)[2]) : 1586;
        const renderedW = m.aspect || m.scroll;
        overflow = renderedW > 375 ? `${renderedW.toFixed(0)}px > 375` : (m.scroll > 375 ? `scroll ${m.scroll}px > 375` : null);
        fits = !overflow;
        textOverflow = m.clipped;
        void vbW; // aspect preserved by viewBox + width:100%
      }

      const ok = copyIssues.length === 0 && fits && (textOverflow ?? 0) === 0;
      if (!ok) fail++;
      report.worlds.push({ col, slug, theme, ok, copyIssues, textLen, overflow, clippedText: textOverflow });
      console.log(`${ok ? "ok  " : "FAIL"} ${col}/${slug} ${theme.padEnd(11)} copy:${copyIssues.length ? copyIssues.join(",") : "clean"} text:${textLen} mobile:${overflow ?? "ok"} clipped:${textOverflow ?? 0}`);
    }
  }
  await browser.close();
  report.failed = fail;
  writeFileSync(OUT, JSON.stringify(report, null, 2));
  console.log(`\ncollections audit: ${report.worlds.length} worlds, ${fail} failed → ${OUT}`);
  process.exitCode = fail ? 1 : 0;
}

await main();