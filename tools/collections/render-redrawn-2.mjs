/**
 * Render the second batch of redrawn worlds: Night Line, Quest Sheet, Reef
 * Tank, Tape Deck and Data Broadsheet.
 *
 * Writes dark + light pairs into public/sections/<id>/ and runs the same checks
 * as render-foil-pass.mjs for every panel: one root <svg>, viewBox match, no
 * junk, no external <image>, a reduced-motion guard wherever there is motion,
 * five-profile swap coverage, and a reference-string leak audit.
 *
 * Run: node tools/collections/render-redrawn-2.mjs
 */
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { NIGHT_LINE_PANELS } from "./collection-k.mjs";
import { QUEST_SHEET_PANELS } from "./collection-l.mjs";
import { REEF_TANK_PANELS } from "./collection-m.mjs";
import { TAPE_DECK_PANELS } from "./collection-n.mjs";
import { DATA_BROADSHEET_PANELS } from "./collection-o.mjs";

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
    id: "night-line",
    label: "Night Line",
    theme: "forest",
    panels: NIGHT_LINE_PANELS,
    leaks: ["commit metro", "metro-map", "metro map", "every line is a language", "whoissanity"],
  },
  {
    id: "quest-sheet",
    label: "Quest Sheet",
    theme: "autumn",
    panels: QUEST_SHEET_PANELS,
    leaks: ["character sheet", "sheet-main", "sheet-quests", "sheet-inventory", "rpg-log"],
  },
  {
    id: "reef-tank",
    label: "Reef Tank",
    theme: "ocean",
    panels: REEF_TANK_PANELS,
    leaks: ["aquarium", "aqua-tank", "aqua-about", "every fish is one of my repositories"],
  },
  {
    id: "tape-deck",
    label: "Tape Deck",
    theme: "summer",
    panels: TAPE_DECK_PANELS,
    leaks: ["mixtape", "mix-tape", "tape-about", "track titles are my repos"],
  },
  {
    id: "data-broadsheet",
    label: "Data Broadsheet",
    theme: "satan",
    panels: DATA_BROADSHEET_PANELS,
    leaks: ["data story", "story-mast", "story-life", "charts from my public github activity"],
  },
];

const SHARED_LEAKS = ["gitskins", "whoissanity", "ekta", "bangladesh", "sanity.two", "holo card", "foil pass"];
const JUNK = ["NaN", "undefined", "[object Object]", "&nbsp;"];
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
  const profileName = (profile?.name || "").trim();
  if (carriesName && profileName && !svg.includes(profileName.replace(/&/g, "&amp;"))) {
    fail(`${name}: panel does not carry the profile name`);
  }
}

console.log("Redrawn batch 2 — panel render\n");

for (const world of WORLDS) {
  const out = join(ROOT, "public", "sections", world.id);
  mkdirSync(out, { recursive: true });
  const written = [];

  for (const [panel, render, width, height, cards] of world.panels) {
    const names = cards ? [1, 2, 3, 4].map((n) => `card-0${n}`) : [panel];
    names.forEach((name, index) => {
      for (const variant of ["dark", "light"]) {
        const repo = (SAMPLE.pinnedRepos || [])[index] || {};
        const svg = cards ? render(repo, index, world.theme, variant) : render(SAMPLE, world.theme, variant);
        checkSvg(`${world.id}/${name}-${variant}`, svg, width, height, SAMPLE, !cards);
        writeFileSync(join(out, `${name}-${variant}.svg`), `${svg}\n`);
        written.push({ panel: name, variant, bytes: Buffer.byteLength(svg) });
      }
    });
  }

  console.log(`\n${world.label}  →  public/sections/${world.id}/`);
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
    for (const leak of ["Anthony Fu", "antfu", "Gifu, Japan", "vitest", "slidev", "unocss"]) {
      if (svg.includes(leak)) fail(`${world.id} swap ${label}: inherited sample value "${leak}"`);
    }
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

console.log(failures === 0 ? "\nBatch 2: all panels written, all checks passed." : `\nBatch 2: ${failures} failure(s).`);
process.exit(failures === 0 ? 0 : 1);
