/**
 * Render the Signal Portrait panels for the builder's sample profile.
 *
 * Writes dark + light SVG pairs into public/sections/signal-portrait/ and
 * checks each panel: one root <svg>, viewBox matching width/height, no stray
 * entities or NaN, no reference copy or branding, and a swap test across five
 * very different profiles (nothing personal is baked into a renderer).
 *
 * Run: node tools/collections/render-signal-portrait.mjs
 */
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  renderIdentity,
  renderFocus,
  renderSpectrum,
  renderConstellation,
  renderLaunch,
  renderSignal,
  renderEnergy,
  renderChannel,
} from "./collection-i.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const OUT = join(ROOT, "public", "sections", "signal-portrait");
const THEME = "github-dark";

/**
 * Anthony Fu's public contribution calendar, captured 2026-11-27 from the
 * profile page's contribution fragment: 53 weekly columns, Sunday first,
 * values are GitHub's own 0-4 levels.
 */
const WEEKS = [
  "1012410", "1212110", "0212011", "3211110", "1211110", "0011001", "0023111", "0122111", "0121010",
  "1213113", "1112213", "0122111", "1001110", "1023120", "1122330", "0222230", "0132100", "0321111",
  "0101110", "0012120", "0211420", "1111210", "0010221", "1000320", "0431221", "0133223", "0211321",
  "0012111", "0101110", "0101000", "0112110", "1111110", "0101110", "0122120", "0134221", "0112120",
  "0211210", "0211221", "1212311", "1112211", "1122221", "0131420", "1244120", "0101020", "0111210",
  "0322110", "0132220", "0123121", "0123211", "1211211", "1141110", "1111111", "1013120",
];

const payload = JSON.parse(readFileSync(join(ROOT, "src", "data", "readme-templates.json"), "utf8"));

/** Pixel portrait + colour grid captured from the sample avatar. */
let portrait = null;
try {
  portrait = JSON.parse(readFileSync(join(HERE, "_data", "pixel-portrait.json"), "utf8"));
} catch {
  console.log("note: tools/collections/_data/pixel-portrait.json missing, the hero falls back to dot type");
}

const SAMPLE = {
  ...payload.profile,
  handle: payload.username,
  weeks: WEEKS,
  contributions: 4032,
  avatarGrid: portrait?.grid,
};

const EDGE = {
  empty: {},
  long: {
    name: "Bartholomew Maximilian Featherstonehaugh-Ó Súilleabháin",
    handle: "bartholomew-maximilian",
    bio: "Building deeply unhinged developer tools.",
    location: "Reykjavík, Iceland",
    followers: 1234567,
    totalRepos: 200,
    totalStars: 9876543,
    totalContributions: 0,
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
    followers: 0,
    totalRepos: 1,
    totalStars: 0,
    totalContributions: 0,
    languages: [],
    pinnedRepos: [
      {
        name: "notes",
        description: null,
        stars: 0,
        language: null,
        url: "https://github.com/ada/notes",
        pushedAt: "2026-01-02T00:00:00Z",
      },
    ],
    weeks: [],
  },
  nonAscii: {
    name: "李雷",
    handle: "lilei",
    location: "上海",
    followers: 12,
    totalRepos: 3,
    totalStars: 7,
    totalContributions: 5,
    languages: [{ name: "Python", color: "#3572A5", percentage: 100 }],
    pinnedRepos: [
      {
        name: "工具",
        description: "一個小工具，處理中文檔案。",
        stars: 7,
        language: "Python",
        url: "https://github.com/lilei/tool",
        pushedAt: "2026-02-03T00:00:00Z",
      },
    ],
    weeks: ["0000001"],
  },
};

const PANELS = [
  ["identity", renderIdentity, 1000, 570],
  ["focus", renderFocus, 1000, 490],
  ["spectrum", renderSpectrum, 1000, 490],
  ["constellation", renderConstellation, 1000, 490],
  ["launch", renderLaunch, 1000, 490],
  ["signal", renderSignal, 1000, 490],
  ["energy", renderEnergy, 1000, 490],
  ["channel", renderChannel, 1000, 490],
];

const LEAKS = [
  "sanity",
  "wholsanity",
  "ekta",
  "bangladesh",
  "gitskins",
  "living identity",
  "hello, world",
  "ideas taking shape",
  "universe of work",
  "momentum, made visible",
  "every day leaves a trace",
  "build the next chapter",
];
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
}

console.log("Signal Portrait — panel render\n");
mkdirSync(OUT, { recursive: true });

const written = [];
for (const [panel, render, width, height] of PANELS) {
  for (const variant of ["dark", "light"]) {
    const svg = render(SAMPLE, THEME, variant);
    checkSvg(`${panel}-${variant}`, svg, width, height);
    writeFileSync(join(OUT, `${panel}-${variant}.svg`), `${svg}\n`);
    written.push({ panel, variant, bytes: Buffer.byteLength(svg) });
  }
}

console.log("panel          variant   bytes");
for (const row of written) {
  console.log(`${row.panel.padEnd(14)} ${row.variant.padEnd(8)} ${String(row.bytes).padStart(6)}`);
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
      checkSvg(`swap ${label}/${panel}`, svg, width, height);
      return svg;
    }).join("\n");
    console.log(`  ok   ${label}`);
  } catch (error) {
    fail(`swap ${label}: ${error.message}`);
  }
}

if (new Set(Object.values(outputs)).size !== swapProfiles.length) {
  fail("swap test: profiles produced identical output");
}
for (const [label, svg] of Object.entries(outputs)) {
  if (label === "sample") continue;
  for (const leak of ["Anthony Fu", "antfu", "Gifu, Japan", "vitest"]) {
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
    ? `\nSignal Portrait: ${written.length} panels written, all checks passed.`
    : `\nSignal Portrait: ${failures} failure(s).`,
);
process.exit(failures === 0 ? 0 : 1);
