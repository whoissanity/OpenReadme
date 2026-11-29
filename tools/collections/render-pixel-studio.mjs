/**
 * Render the Pixel Room panels for the builder's sample profile.
 *
 * Writes dark + light SVG pairs into public/sections/pixel-room/ and checks
 * every panel against the port's contract:
 *   - one root <svg>, viewBox matching width/height, no stray entities
 *   - no NaN / undefined / [object Object] / hard-coded reference copy
 *   - swap test: five very different profiles render without throwing and
 *     produce different output (nothing personal is baked into a renderer)
 *   - no reference leaks: the reference's name, handle, repo, country and
 *     product are absent from every rendered file
 *
 * Run: node tools/collections/render-pixel-studio.mjs
 */
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  renderRoom,
  renderAbout,
  renderStats,
  renderProjectsRule,
  renderCard,
  renderLog,
} from "./collection-h.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const OUT = join(ROOT, "public", "sections", "pixel-room");
const THEME = "github-dark";

/**
 * Anthony Fu's public contribution calendar, captured 2026-11-27 from the
 * profile page's contribution fragment (26 weekly columns, Sunday first,
 * values are GitHub's own 0-4 levels). The payload the builder ships has no
 * calendar series, so this is the sample world's real data — nothing here is
 * generated.
 */
const WEEKS = [
  "0012111", "0101110", "0101000", "0112110", "1111110", "0101110", "0122120",
  "0134221", "0112120", "0211210", "0211221", "1212311", "1112211", "1122221",
  "0131420", "1244120", "0101020", "0111210", "0322110", "0132220", "0123121",
  "0123211", "1211211", "1141110", "1111111", "1013120",
];

/** Sample profile: the same one the builder renders for every template. */
const payload = JSON.parse(readFileSync(join(ROOT, "src", "data", "readme-templates.json"), "utf8"));

/** Pixel portrait captured from the sample avatar by capture-portrait.mjs. */
let portrait = null;
try {
  portrait = JSON.parse(readFileSync(join(HERE, "_data", "pixel-portrait.json"), "utf8"));
} catch {
  console.log("note: tools/collections/_data/pixel-portrait.json missing, using the mosaic stand-in");
}

const SAMPLE = {
  ...payload.profile,
  handle: payload.username,
  avatarDataUri: portrait?.png,
  weeks: WEEKS,
  // Calendar total for the same window as WEEKS (sum of its day counts), so the
  // activity panel and the stats strip agree, plus the streaks read off that
  // calendar on the capture date (2026-11-27).
  contributions: 4032,
  streak: 4,
  bestStreak: 27,
};

const EDGE = {
  empty: {},
  long: {
    name: "Bartholomew Maximilian Featherstonehaugh-Ó Súilleabháin",
    handle: "bartholomew-maximilian",
    bio: "Building deeply unhinged developer tools for people who read source code for fun, and also for people who do not.",
    location: "Reykjavík, Iceland",
    followers: 1234567,
    totalRepos: 200,
    totalStars: 9876543,
    totalContributions: 0,
    avatarUrl: "",
    languages: [
      { name: "Rust", color: "#dea584", percentage: 62 },
      { name: "Haskell", color: "#5e5086", percentage: 38 },
    ],
    pinnedRepos: [],
    weeks: [],
  },
  oneRepo: {
    name: "Ada",
    handle: "ada",
    bio: null,
    location: null,
    followers: 0,
    totalRepos: 1,
    totalStars: 0,
    totalContributions: 0,
    avatarUrl: "",
    languages: [],
    pinnedRepos: [
      { name: "notes", description: null, stars: 0, forks: 0, language: null, url: "https://github.com/ada/notes", pushedAt: "2026-01-02T00:00:00Z" },
    ],
    weeks: [],
  },
  nonAscii: {
    name: "李雷",
    handle: "lilei",
    bio: "寫程式，也寫字。",
    location: "上海",
    followers: 12,
    totalRepos: 3,
    totalStars: 7,
    totalContributions: 5,
    avatarUrl: "",
    languages: [{ name: "Python", color: "#3572A5", percentage: 100 }],
    pinnedRepos: [
      { name: "工具", description: "一個小工具，處理中文檔案。", stars: 7, forks: 1, language: "Python", url: "https://github.com/lilei/tool", pushedAt: "2026-02-03T00:00:00Z" },
    ],
    weeks: ["0000001"],
  },
};

const PANELS = [
  ["room", (profile, variant) => renderRoom(profile, THEME, variant), 880, 448],
  ["about", (profile, variant) => renderAbout(profile, THEME, variant), 880, 230],
  ["stats", (profile, variant) => renderStats(profile, THEME, variant), 880, 84],
  ["projects", (profile, variant) => renderProjectsRule(profile, THEME, variant), 880, 44],
  ["log", (profile, variant) => renderLog(profile, THEME, variant), 880, 264],
];

const LEAKS = ["sanity", "wholsanity", "ekta", "bangladesh", "gitskins", "pixel studio"];
const JUNK = ["NaN", "undefined", "[object Object]", "&nbsp;"];
let failures = 0;

function fail(message) {
  failures += 1;
  console.log(`FAIL ${message}`);
}

function checkSvg(name, svg, width, height) {
  const opens = (svg.match(/<svg\b/g) || []).length;
  const closes = (svg.match(/<\/svg>/g) || []).length;
  if (opens !== 1 || closes !== 1) fail(`${name}: root svg count ${opens}/${closes}`);
  if (!svg.includes(`viewBox="0 0 ${width} ${height}"`)) fail(`${name}: viewBox mismatch`);
  if (!svg.includes(`width="${width}"`) || !svg.includes(`height="${height}"`)) fail(`${name}: size mismatch`);
  const strayAmp = (svg.match(/&(?!(amp|lt|gt|quot|apos|#\d+);)/g) || []).length;
  if (strayAmp) fail(`${name}: ${strayAmp} stray ampersands`);
  for (const junk of JUNK) if (svg.includes(junk)) fail(`${name}: contains ${junk}`);
  const loops = Math.max(0, (svg.match(/(?:^|[\s;{])animation:/g) || []).length - 1);
  if (svg.includes("@keyframes") && !svg.includes("prefers-reduced-motion")) {
    fail(`${name}: animation without a reduced-motion guard`);
  }
  return loops;
}

console.log("Pixel Room — panel render\n");
mkdirSync(OUT, { recursive: true });

const written = [];
for (const [panel, render, width, height] of PANELS) {
  for (const variant of ["dark", "light"]) {
    const svg = render(SAMPLE, variant);
    const loops = checkSvg(`${panel}-${variant}`, svg, width, height);
    const file = join(OUT, `${panel}-${variant}.svg`);
    writeFileSync(file, `${svg}\n`);
    written.push({ file, panel, variant, bytes: Buffer.byteLength(svg), loops });
  }
}

// 2-up repo cards, 430 x 168.
SAMPLE.pinnedRepos.slice(0, 4).forEach((repo, index) => {
  for (const variant of ["dark", "light"]) {
    const svg = renderCard(repo, index, SAMPLE, THEME, variant);
    const loops = checkSvg(`card-${index}-${variant}`, svg, 430, 168);
    const file = join(OUT, `card-${index}-${variant}.svg`);
    writeFileSync(file, `${svg}\n`);
    written.push({ file, panel: `card-${index}`, variant, bytes: Buffer.byteLength(svg), loops });
  }
});

console.log("panel          variant   bytes   loops");
for (const row of written) {
  console.log(
    `${row.panel.padEnd(14)} ${row.variant.padEnd(8)} ${String(row.bytes).padStart(6)}   ${row.loops}`,
  );
}

/* Swap test: every panel against five profiles that differ in every way that
 * could tempt a hard-coded value. */
console.log("\nswap test");
const swapProfiles = [
  ["sample", SAMPLE],
  ["empty", EDGE.empty],
  ["long", EDGE.long],
  ["one repo", EDGE.oneRepo],
  ["non-ASCII", EDGE.nonAscii],
];
const outputs = {};
for (const [label, profile] of swapProfiles) {
  try {
    let rendered = PANELS.map(([panel, render, width, height]) => {
      const svg = render(profile, "dark");
      checkSvg(`swap ${label}/${panel}`, svg, width, height);
      return svg;
    }).join("\n");
    rendered += `\n${renderCard(profile.pinnedRepos?.[0] ?? {}, 0, profile, THEME, "dark")}`;
    outputs[label] = rendered;
    console.log(`  ok   ${label}`);
  } catch (error) {
    fail(`swap ${label}: ${error.message}`);
  }
}

// Outputs must differ between profiles, and must not carry the sample's identity.
const distinct = new Set(Object.values(outputs));
if (distinct.size !== swapProfiles.length) fail("swap test: profiles produced identical output");
for (const [label, svg] of Object.entries(outputs)) {
  if (label === "sample") continue;
  for (const leak of ["Anthony Fu", "antfu", "Gifu, Japan", "vitest"]) {
    if (svg.includes(leak)) fail(`swap ${label}: inherited sample value "${leak}"`);
  }
}

/* Leak audit over what we actually ship. */
console.log("\nleak audit");
const shipped = readdirSync(OUT).filter((name) => name.endsWith(".svg"));
for (const name of shipped) {
  const svg = readFileSync(join(OUT, name), "utf8").toLowerCase();
  for (const leak of LEAKS) if (svg.includes(leak)) fail(`${name}: contains reference string "${leak}"`);
}
console.log(`  ${shipped.length} files scanned for ${LEAKS.length} reference strings`);

console.log(
  failures === 0
    ? `\nPixel Room: ${written.length} panels written, all checks passed.`
    : `\nPixel Room: ${failures} failure(s).`,
);
process.exit(failures === 0 ? 0 : 1);
