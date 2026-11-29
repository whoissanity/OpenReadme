/**
 * Render the Foil Pass panels for the builder's sample profile.
 *
 * Writes dark + light pairs into public/sections/foil-pass/ and checks each
 * panel: one root <svg>, viewBox matching width/height, no stray entities or
 * junk, no reference copy or branding, and a swap test across five very
 * different profiles (nothing personal is baked into a renderer).
 *
 * Run: node tools/collections/render-foil-pass.mjs
 */
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderPass, renderCardholder, renderTicket, renderLedger, renderSeason } from "./collection-j.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const OUT = join(ROOT, "public", "sections", "foil-pass");
const THEME = "github-dark";

/** Anthony Fu's calendar, captured 2026-11-27: the last 26 weekly columns. */
const WEEKS_26 = [
  "0012111", "0101110", "0101000", "0112110", "1111110", "0101110", "0122120", "0134221", "0112120",
  "0211210", "0211221", "1212311", "1112211", "1122221", "0131420", "1244120", "0101020", "0111210",
  "0322110", "0132220", "0123121", "0123211", "1211211", "1141110", "1111111", "1013120",
];

const payload = JSON.parse(readFileSync(join(ROOT, "src", "data", "readme-templates.json"), "utf8"));

let portrait = null;
try {
  portrait = JSON.parse(readFileSync(join(HERE, "_data", "pixel-portrait.json"), "utf8"));
} catch {
  console.log("note: tools/collections/_data/pixel-portrait.json missing, the pass draws an empty photo");
}

const SAMPLE = {
  ...payload.profile,
  handle: payload.username,
  weeks: WEEKS_26,
  contributions: 4032,
  streak: 4,
  bestStreak: 27,
  avatarGrid: portrait?.grid,
};

const EDGE = {
  empty: {},
  long: {
    name: "Bartholomew Maximilian Featherstonehaugh-Ó Súilleabháin",
    handle: "bartholomew-maximilian",
    bio: "Building deeply unhinged developer tools for people who ship on Fridays and regret it.",
    location: "Reykjavík, Iceland",
    followers: 1234567,
    following: 9001,
    totalRepos: 200,
    totalStars: 9876543,
    totalContributions: 0,
    contributions: 0,
    streak: 0,
    bestStreak: 0,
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
    location: null,
    bio: null,
    followers: 0,
    following: 0,
    totalRepos: 1,
    totalStars: 0,
    totalContributions: 0,
    contributions: 0,
    streak: 0,
    bestStreak: 0,
    languages: [],
    pinnedRepos: [
      { name: "notes", description: null, stars: 0, forks: 0, language: null, url: "https://github.com/ada/notes", pushedAt: "2026-01-02T00:00:00Z" },
    ],
    weeks: [],
  },
  nonAscii: {
    name: "李雷",
    handle: "lilei",
    location: "上海",
    bio: "一個小工具，處理中文檔案。",
    followers: 12,
    following: 3,
    totalRepos: 3,
    totalStars: 7,
    totalContributions: 5,
    streak: 1,
    bestStreak: 2,
    languages: [{ name: "Python", color: "#3572A5", percentage: 100 }],
    pinnedRepos: [
      { name: "工具", description: "一個小工具，處理中文檔案。", stars: 7, forks: 1, language: "Python", url: "https://github.com/lilei/tool", pushedAt: "2026-02-03T00:00:00Z" },
    ],
    weeks: ["0000001"],
  },
};

const has = (profile, i) => (profile?.pinnedRepos || [])[i] || {};

const PANELS = [
  ["pass", (profile, theme, variant) => renderPass(profile, theme, variant), 880, 430],
  ["cardholder", (profile, theme, variant) => renderCardholder(profile, theme, variant), 880, 168],
  ["card-01", (profile, theme, variant) => renderTicket(has(profile, 0), 0, theme, variant), 420, 152],
  ["card-02", (profile, theme, variant) => renderTicket(has(profile, 1), 1, theme, variant), 420, 152],
  ["card-03", (profile, theme, variant) => renderTicket(has(profile, 2), 2, theme, variant), 420, 152],
  ["card-04", (profile, theme, variant) => renderTicket(has(profile, 3), 3, theme, variant), 420, 152],
  ["ledger", (profile, theme, variant) => renderLedger(profile, theme, variant), 880, 302],
  ["season", (profile, theme, variant) => renderSeason(profile, theme, variant), 880, 262],
];

const LEAKS = [
  "gitskins",
  "whoissanity",
  "sanity",
  "ekta",
  "bangladesh",
  "holo card",
  "holo-card",
  "collector's edition",
  "collectors edition",
  "powers",
  "common",
  "since 2025",
];
const JUNK = ["NaN", "undefined", "[object Object]", "&nbsp;"];
let failures = 0;

const fail = (message) => {
  failures += 1;
  console.log(`FAIL ${message}`);
};

function checkSvg(name, svg, width, height, profile) {
  const opens = (svg.match(/<svg\b/g) || []).length;
  const closes = (svg.match(/<\/svg>/g) || []).length;
  if (opens !== 1 || closes !== 1) fail(`${name}: root svg count ${opens}/${closes}`);
  if (!svg.includes(`viewBox="0 0 ${width} ${height}"`)) fail(`${name}: viewBox mismatch`);
  if (!svg.includes(`width="${width}"`) || !svg.includes(`height="${height}"`)) fail(`${name}: size mismatch`);
  if (!svg.includes('role="img"')) fail(`${name}: missing role="img"`);
  const strayAmp = (svg.match(/&(?!(amp|lt|gt|quot|apos|#\d+);)/g) || []).length;
  if (strayAmp) fail(`${name}: ${strayAmp} stray ampersands`);
  for (const junk of JUNK) if (svg.includes(junk)) fail(`${name}: contains ${junk}`);
  if (/<image\b/.test(svg)) fail(`${name}: external <image> (must be inlined)`);
  if (/@keyframes/.test(svg) && !/prefers-reduced-motion/.test(svg)) fail(`${name}: animation without reduced-motion guard`);
  // A profiled name must actually appear, never a baked-in sample value.
  // Ticket panels carry repository data, so the profile name belongs to the
  // other five; every panel must escape and render whatever it was given.
  const profileName = (profile?.name || "").trim();
  const isTicket = /card-\d+/.test(name);
  if (profileName && !isTicket && !svg.includes(profileName.replace(/&/g, "&amp;"))) fail(`${name}: panel does not carry the profile name`);
}

console.log("Foil Pass — panel render\n");
mkdirSync(OUT, { recursive: true });

const written = [];
for (const [panel, render, width, height] of PANELS) {
  for (const variant of ["dark", "light"]) {
    const svg = render(SAMPLE, THEME, variant);
    checkSvg(`${panel}-${variant}`, svg, width, height, SAMPLE);
    writeFileSync(join(OUT, `${panel}-${variant}.svg`), `${svg}\n`);
    written.push({ panel, variant, bytes: Buffer.byteLength(svg) });
  }
}

console.log("panel        variant   bytes");
for (const row of written) {
  console.log(`${row.panel.padEnd(12)} ${row.variant.padEnd(8)} ${String(row.bytes).padStart(6)}`);
}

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
    outputs[label] = PANELS.map(([panel, render, width, height]) => {
      const svg = render(profile, THEME, "dark");
      checkSvg(`swap ${label}/${panel}`, svg, width, height, label === "empty" ? null : profile);
      return svg;
    }).join("\n");
    console.log(`  ok   ${label}`);
  } catch (error) {
    fail(`swap ${label}: ${error.message}`);
  }
}
if (new Set(Object.values(outputs)).size !== swapProfiles.length) fail("swap test: profiles produced identical output");
for (const [label, svg] of Object.entries(outputs)) {
  if (label === "sample") continue;
  for (const leak of ["Anthony Fu", "antfu", "Gifu, Japan", "vitest", "slot machine"]) {
    if (svg.includes(leak)) fail(`swap ${label}: inherited sample value "${leak}"`);
  }
}

console.log("\nleak audit");
const shipped = readdirSync(OUT).filter((name) => name.endsWith(".svg"));
for (const name of shipped) {
  const svg = readFileSync(join(OUT, name), "utf8").toLowerCase();
  for (const leak of LEAKS) if (svg.includes(leak)) fail(`${name}: contains reference string "${leak}"`);
}
console.log(`  ${shipped.length} files scanned for ${LEAKS.length} reference strings`);

console.log(
  failures === 0
    ? `\nFoil Pass: ${written.length} panels written, all checks passed.`
    : `\nFoil Pass: ${failures} failure(s).`,
);
process.exit(failures === 0 ? 0 : 1);
