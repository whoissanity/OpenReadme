/**
 * Render the fourth batch of redrawn worlds: Type in Motion, Trail Runner,
 * Northern Band, Race Board, Silver Frame, Grid District, Set Page, Parlour,
 * Issue One, The Commons, Proof Sheet, Build Log, Loop Station, Atlas Plate,
 * Deep Field, Spotlight, Relay, Cap Tip, Serpentine, Star Run, Shell Session,
 * Marquee Profile and Fetch Card.
 *
 * Same contract as render-redrawn-3.mjs: size/viewBox/aria, junk, no <image>,
 * animation counts per world (an animated world needs @keyframes in two panels
 * and one still panel; a still world needs none), reduced-motion guard on every
 * animated panel, duplicate attributes, five-profile swap, leak audit.
 *
 * Run: node tools/collections/render-redrawn-4.mjs
 */
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TYPE_IN_MOTION_PANELS } from "./collection-z.mjs";
import { TRAIL_RUNNER_PANELS } from "./collection-aa.mjs";
import { NORTHERN_BAND_PANELS } from "./collection-ab.mjs";
import { RACE_BOARD_PANELS } from "./collection-ac.mjs";
import { SILVER_FRAME_PANELS } from "./collection-ad.mjs";
import { GRID_DISTRICT_PANELS } from "./collection-ae.mjs";
import { SET_PAGE_PANELS } from "./collection-af.mjs";
import { PARLOUR_PANELS } from "./collection-ag.mjs";
import { ISSUE_ONE_PANELS } from "./collection-ah.mjs";
import { COMMONS_PANELS } from "./collection-ai.mjs";
import { PROOF_SHEET_PANELS } from "./collection-aj.mjs";
import { BUILD_LOG_PANELS } from "./collection-ak.mjs";
import { LOOP_STATION_PANELS } from "./collection-al.mjs";
import { ATLAS_PLATE_PANELS } from "./collection-am.mjs";
import { DEEP_FIELD_PANELS } from "./collection-an.mjs";
import { SPOTLIGHT_PANELS } from "./collection-ao.mjs";
import { RELAY_PANELS } from "./collection-ap.mjs";
import { CAP_TIP_PANELS } from "./collection-aq.mjs";
import { SERPENTINE_PANELS } from "./collection-ar.mjs";
import { STAR_RUN_PANELS } from "./collection-as.mjs";
import { SHELL_SESSION_PANELS } from "./collection-at.mjs";
import { MARQUEE_PANELS } from "./collection-au.mjs";
import { FETCH_CARD_PANELS } from "./collection-av.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");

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
  console.log("note: tools/collections/_data/pixel-portrait.json missing, portraits draw empty");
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

const WORLDS = [
  { id: "type-in-motion", label: "Type in Motion", theme: "dracula", animated: true, panels: TYPE_IN_MOTION_PANELS, leaks: ["animated-frontend", "the type is the portfolio", "animated text hero"] },
  { id: "trail-runner", label: "Trail Runner", theme: "forest", animated: true, panels: TRAIL_RUNNER_PANELS, leaks: ["arcade-trail", "trail-run", "every pixel is a real day"] },
  { id: "northern-band", label: "Northern Band", theme: "aurora", animated: true, panels: NORTHERN_BAND_PANELS, leaks: ["aurora-signal", "aurora-sky", "my commits are the aurora"] },
  { id: "race-board", label: "Race Board", theme: "sunset", animated: true, panels: RACE_BOARD_PANELS, leaks: ["bar-chart-race", "race-bar", "the race to ship"] },
  { id: "silver-frame", label: "Silver Frame", theme: "minimal", animated: false, panels: SILVER_FRAME_PANELS, leaks: ["cinematic-title", "film-poster", "now screening"] },
  { id: "grid-district", label: "Grid District", theme: "midnight", animated: true, panels: GRID_DISTRICT_PANELS, leaks: ["contribution-city", "commit-metro", "the city is my year"] },
  { id: "set-page", label: "Set Page", theme: "pastel", animated: false, panels: SET_PAGE_PANELS, leaks: ["designed-page", "page-spread", "designed in figma"] },
  { id: "parlour", label: "Parlour", theme: "halloween", animated: false, panels: PARLOUR_PANELS, leaks: ["game-night", "table-top", "pull up a chair"] },
  { id: "issue-one", label: "Issue One", theme: "autumn", animated: false, panels: ISSUE_ONE_PANELS, leaks: ["magazine-spread", "issue-cover", "the year in print"] },
  { id: "the-commons", label: "The Commons", theme: "zen", animated: false, panels: COMMONS_PANELS, leaks: ["open-source-page", "the-commons-page", "fork it and go"] },
  { id: "proof-sheet", label: "Proof Sheet", theme: "minimal", animated: false, panels: PROOF_SHEET_PANELS, leaks: ["open-source-proof", "contact-sheet", "the proof is in the commits"] },
  { id: "build-log", label: "Build Log", theme: "matrix", animated: false, panels: BUILD_LOG_PANELS, leaks: ["oss-builder", "build-log-page", "changelog life"] },
  { id: "loop-station", label: "Loop Station", theme: "retro", animated: true, panels: LOOP_STATION_PANELS, leaks: ["playable-signal", "mixtape-deck", "press play on my year"] },
  { id: "atlas-plate", label: "Atlas Plate", theme: "winter", animated: false, panels: ATLAS_PLATE_PANELS, leaks: ["project-map", "atlas-map", "here be dragons"] },
  { id: "deep-field", label: "Deep Field", theme: "midnight", animated: true, panels: DEEP_FIELD_PANELS, leaks: ["repo-galaxy", "solar-system", "every star a repository"] },
  { id: "spotlight", label: "Spotlight", theme: "sunset", animated: true, panels: SPOTLIGHT_PANELS, leaks: ["showcase-page", "spotlight-four", "four in the light"] },
  { id: "relay", label: "Relay", theme: "matrix", animated: true, panels: RELAY_PANELS, leaks: ["signal-run", "relay-leg", "pass the baton"] },
  { id: "cap-tip", label: "Cap Tip", theme: "zen", animated: false, panels: CAP_TIP_PANELS, leaks: ["signature-cap-tip", "tip-of-the-cap", "thanks for stopping by"] },
  { id: "serpentine", label: "Serpentine", theme: "matrix", animated: true, panels: SERPENTINE_PANELS, leaks: ["snake-trail", "snake-game", "eat the commits"] },
  { id: "star-run", label: "Star Run", theme: "neon", animated: true, panels: STAR_RUN_PANELS, leaks: ["space-shooter", "shooter-game", "shoot the stars"] },
  { id: "shell-session", label: "Shell Session", theme: "matrix", animated: true, panels: SHELL_SESSION_PANELS, leaks: ["terminal-window", "zsh-theme", "sudo make me a sandwich"] },
  { id: "marquee-profile", label: "Marquee Profile", theme: "dracula", animated: false, panels: MARQUEE_PANELS, leaks: ["wow-profile", "marquee-hero", "big type energy"] },
  { id: "fetch-card", label: "Fetch Card", theme: "matrix", animated: true, panels: FETCH_CARD_PANELS, leaks: ["neofetch-card", "fetch.sh", "btw i use arch"] },
];

const SHARED_LEAKS = ["gitskins", "whoissanity", "ekta", "bangladesh", "sanity.two", "holo card", "foil pass", "data story", "character sheet"];
const JUNK = ["NaN", "undefined", "[object Object]", "&nbsp;"];
const SAMPLE_VALUES = ["Anthony Fu", "antfu", "Gifu, Japan", "vitest", "slidev", "unocss"];
let failures = 0;

const fail = (message) => {
  failures += 1;
  console.log(`FAIL ${message}`);
};

function checkSvg(name, svg, width, height, profile, carriesName) {
  const opens = (svg.match(/<svg\b/g) || []).length;
  const closes = (svg.match(/<\/svg>/g) || []).length;
  if (opens !== 1 || closes !== 1) fail(`${name}: root svg count ${opens}/${closes}`);
  if (!svg.includes(`viewBox="0 0 ${width} ${height}"`)) fail(`${name}: viewBox mismatch`);
  if (!svg.includes(`width="${width}"`) || !svg.includes(`height="${height}"`)) fail(`${name}: size mismatch`);
  if (!svg.includes('role="img"')) fail(`${name}: missing role="img"`);
  const aria = (svg.match(/aria-label="([^"]*)"/) || [])[1] || "";
  if (aria.trim().length < 20) fail(`${name}: aria-label too thin`);
  const strayAmp = (svg.match(/&(?!(amp|lt|gt|quot|apos|#\d+);)/g) || []).length;
  if (strayAmp) fail(`${name}: ${strayAmp} stray ampersands`);
  for (const junk of JUNK) if (svg.includes(junk)) fail(`${name}: contains ${junk}`);
  if (/<image\b/.test(svg)) fail(`${name}: external <image> (must be inlined)`);
  if (/@keyframes/.test(svg) && !/prefers-reduced-motion/.test(svg)) fail(`${name}: animation without reduced-motion guard`);
  if (/<clippath\b/.test(svg)) fail(`${name}: malformed clipPath tag`);
  for (const [, tag, attrs] of svg.matchAll(/<([a-zA-Z]+)\s([^>]*?)\/?>/g)) {
    const names = [...attrs.matchAll(/([a-zA-Z:-]+)=/g)].map((m) => m[1]);
    if (new Set(names).size !== names.length) fail(`${name}: duplicate attribute on <${tag}>`);
  }
  const profileName = (profile?.name || "").trim();
  if (carriesName && profileName && !svg.includes(profileName.replace(/&/g, "&amp;"))) {
    fail(`${name}: panel does not carry the profile name`);
  }
}

const moving = (svg) => /@keyframes/.test(svg);

console.log("Redrawn batch 4 — panel render\n");

for (const world of WORLDS) {
  const out = join(ROOT, "public", "sections", world.id);
  mkdirSync(out, { recursive: true });
  const written = [];
  let movingPanels = 0;
  let stillPanels = 0;

  for (const [panel, render, width, height, cards] of world.panels) {
    const names = cards ? [1, 2, 3, 4].map((n) => `card-0${n}`) : [panel];
    let panelMoves = false;
    names.forEach((name, index) => {
      for (const variant of ["dark", "light"]) {
        const repo = (SAMPLE.pinnedRepos || [])[index] || {};
        const svg = cards ? render(repo, index, world.theme, variant) : render(SAMPLE, world.theme, variant);
        checkSvg(`${world.id}/${name}-${variant}`, svg, width, height, SAMPLE, !cards);
        writeFileSync(join(out, `${name}-${variant}.svg`), `${svg}\n`);
        written.push({ panel: name, variant, bytes: Buffer.byteLength(svg) });
        if (variant === "dark" && moving(svg)) panelMoves = true;
      }
    });
    if (panelMoves) movingPanels += 1;
    else stillPanels += 1;
  }

  if (world.animated && movingPanels < 2) fail(`${world.id}: flagged animated but only ${movingPanels} moving panel(s)`);
  if (world.animated && stillPanels < 1) fail(`${world.id}: animated world has no still panel`);
  if (!world.animated && movingPanels > 0) fail(`${world.id}: still world contains ${movingPanels} animated panel(s)`);

  console.log(`\n${world.label}  →  public/sections/${world.id}/  (${world.animated ? "animated" : "still"}: ${movingPanels} moving / ${stillPanels} still)`);
  for (const row of written) console.log(`  ${row.panel.padEnd(11)} ${row.variant.padEnd(5)} ${String(row.bytes).padStart(6)} B`);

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
      outputs[label] = world.panels
        .flatMap(([panel, render, width, height, cards]) =>
          (cards ? [0, 1, 2, 3] : [null]).map((index) => {
            const svg = cards ? render((profile.pinnedRepos || [])[index] || {}, index, world.theme, "dark") : render(profile, world.theme, "dark");
            checkSvg(`swap ${label}/${panel}`, svg, width, height, label === "empty" ? null : profile, !cards);
            return svg;
          }),
        )
        .join("\n");
    } catch (error) {
      fail(`swap ${label}: ${error.message}`);
    }
  }
  if (new Set(Object.values(outputs)).size !== swapProfiles.length) fail(`${world.id}: swap test produced identical output`);
  for (const [label, svg] of Object.entries(outputs)) {
    if (label === "sample") continue;
    for (const leak of SAMPLE_VALUES) if (svg.includes(leak)) fail(`${world.id} swap ${label}: inherited sample value "${leak}"`);
  }
}

console.log("\nleak audit");
for (const world of WORLDS) {
  const out = join(ROOT, "public", "sections", world.id);
  const files = readdirSync(out).filter((name) => name.endsWith(".svg"));
  const expected = world.panels.flatMap(([panel, , , , cards]) => (cards ? [1, 2, 3, 4].map((n) => `card-0${n}`) : [panel])).length * 2;
  if (files.length !== expected) fail(`${world.id}: ${files.length} files, expected ${expected}`);
  for (const name of files) {
    const svg = readFileSync(join(out, name), "utf8").toLowerCase();
    for (const leak of [...world.leaks, ...SHARED_LEAKS]) if (svg.includes(leak)) fail(`${world.id}/${name}: reference string "${leak}"`);
  }
  console.log(`  ${world.id.padEnd(16)} ${files.length} files`);
}

console.log(failures === 0 ? "\nBatch 4: all panels written, all checks passed." : `\nBatch 4: ${failures} failure(s).`);
process.exit(failures === 0 ? 0 : 1);
