/**
 * Render the third batch of redrawn worlds: Neon Skyline, Orbit Chart, Broadcast
 * Set, Market Tape, Credit Roll, Hatchling, High Score, Deck of Weeks, Openings
 * and Weather Window.
 *
 * Same shape as render-redrawn-2.mjs, plus an animation contract: a world
 * flagged animated must actually carry @keyframes in more than one panel and
 * keep at least one still panel; a still world must carry none. Every panel
 * that animates must also carry the reduced-motion guard.
 *
 * Run: node tools/collections/render-redrawn-3.mjs
 */
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { NEON_BLOCKS_PANELS } from "./collection-p.mjs";
import { ORBIT_CHART_PANELS } from "./collection-q.mjs";
import { BROADCAST_SET_PANELS } from "./collection-r.mjs";
import { MARKET_TAPE_PANELS } from "./collection-s.mjs";
import { CREDIT_ROLL_PANELS } from "./collection-t.mjs";
import { HATCHLING_PANELS } from "./collection-u.mjs";
import { HIGH_SCORE_PANELS } from "./collection-v.mjs";
import { DECK_OF_WEEKS_PANELS } from "./collection-w.mjs";
import { OPENINGS_PANELS } from "./collection-x.mjs";
import { WEATHER_WINDOW_PANELS } from "./collection-y.mjs";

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
  {
    id: "neon-blocks",
    label: "Neon Skyline",
    theme: "midnight",
    animated: true,
    panels: NEON_BLOCKS_PANELS,
    leaks: ["neon-city", "neon-about", "neon-card", "neon-stack", "neon-log", "every tower is a week", "billboards are the languages"],
  },
  {
    id: "orbit-chart",
    label: "Orbit Chart",
    theme: "aurora",
    animated: true,
    panels: ORBIT_CHART_PANELS,
    leaks: ["solar-orbits", "solar-about", "solar-card", "solar-stack", "solar-log", "i am the sun", "planets are languages"],
  },
  {
    id: "broadcast-set",
    label: "Broadcast Set",
    theme: "retro",
    animated: true,
    panels: BROADCAST_SET_PANELS,
    leaks: ["tv-set", "tv-about", "tv-list", "tv-stack", "tv-log", "four channels of my real"],
  },
  {
    id: "market-tape",
    label: "Market Tape",
    theme: "matrix",
    animated: true,
    panels: MARKET_TAPE_PANELS,
    leaks: ["stock-chart", "stock-about", "stock-list", "stock-stack", "stock-log", "not financial advice"],
  },
  {
    id: "credit-roll",
    label: "Credit Roll",
    theme: "minimal",
    animated: true,
    panels: CREDIT_ROLL_PANELS,
    leaks: ["film-title", "film-about", "film-list", "film-stack", "film-log", "now showing"],
  },
  {
    id: "hatchling",
    label: "Hatchling",
    theme: "spring",
    animated: true,
    panels: HATCHLING_PANELS,
    leaks: ["pet-device", "pet-about", "pet-card", "pet-stack", "pet-log", "my pet grows", "fed by my real contributions"],
  },
  {
    id: "high-score",
    label: "High Score",
    theme: "neon",
    animated: true,
    panels: HIGH_SCORE_PANELS,
    leaks: ["arcade-cabinet", "arcade-about", "arcade-scores", "arcade-stack", "arcade-log", "the level is my last 26 weeks"],
  },
  {
    id: "deck-of-weeks",
    label: "Deck of Weeks",
    theme: "zen",
    animated: false,
    panels: DECK_OF_WEEKS_PANELS,
    leaks: ["slides-deck", "slides-about", "slides-card", "slides-stack", "slides-log", "year on github in slides"],
  },
  {
    id: "openings",
    label: "Openings",
    theme: "winter",
    animated: false,
    panels: OPENINGS_PANELS,
    leaks: ["showcase-chess", "chess visual", "chess?username", "section/chess"],
  },
  {
    id: "weather-window",
    label: "Weather Window",
    theme: "pastel",
    animated: true,
    panels: WEATHER_WINDOW_PANELS,
    leaks: ["scene-sky", "page-work", "the sky above", "the garden grows", "the view from"],
  },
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

console.log("Redrawn batch 3 — panel render\n");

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

  // Animation contract.
  if (world.animated && movingPanels < 2) fail(`${world.id}: flagged animated but only ${movingPanels} moving panel(s)`);
  if (world.animated && stillPanels < 1) fail(`${world.id}: animated world has no still panel`);
  if (!world.animated && movingPanels > 0) fail(`${world.id}: still world contains ${movingPanels} animated panel(s)`);

  console.log(`\n${world.label}  →  public/sections/${world.id}/  (${world.animated ? "animated" : "still"}: ${movingPanels} moving / ${stillPanels} still)`);
  for (const row of written) console.log(`  ${row.panel.padEnd(11)} ${row.variant.padEnd(5)} ${String(row.bytes).padStart(6)} B`);

  // Swap test: every renderer must take an arbitrary profile.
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

console.log(failures === 0 ? "\nBatch 3: all panels written, all checks passed." : `\nBatch 3: ${failures} failure(s).`);
process.exit(failures === 0 ? 0 : 1);
