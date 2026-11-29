/**
 * Render the 37 free worlds.
 *
 * Writes dark + light pairs into public/sections/<id>/ and the manifest used by
 * the builder (src/data/free-worlds.json). Runs the same panel checks as the
 * pro drivers: one root <svg>, viewBox match, real data in the aria label, no
 * junk, no embedded <image>, a reduced-motion guard wherever there is motion,
 * at least two moving panels and one still panel per animated world, none in
 * still worlds, a five-profile swap, and a reference-text leak audit.
 *
 * Run: node tools/collections/render-free-worlds.mjs
 */
import { mkdirSync, writeFileSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FREE_WORLDS } from "./free-worlds.mjs";
import { worldPanels } from "./free-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");

/** Anthony Fu's calendar, captured 2026-11-27: the last 26 weekly columns. */
const WEEKS_26 = [
  "0012111", "0101110", "0101000", "0112110", "1111110", "0101110", "0122120", "0134221", "0112120",
  "0211210", "0211221", "1212311", "1112211", "1122221", "0131420", "1244120", "0101020", "0111210",
  "0322110", "0132220", "0123121", "0123211", "1211211", "1141110", "1111111", "1013120",
];

const payload = JSON.parse(readFileSync(join(ROOT, "src", "data", "readme-templates.json"), "utf8"));
const SAMPLE = {
  ...payload.profile,
  handle: payload.username,
  weeks: WEEKS_26,
  contributions: 4032,
  streak: 4,
  bestStreak: 27,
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
    name: "Ada", handle: "ada", location: null, bio: null,
    followers: 0, following: 0, totalRepos: 1, totalStars: 0, totalContributions: 0,
    contributions: 0, streak: 0, bestStreak: 0, languages: [],
    pinnedRepos: [{ name: "notes", description: null, stars: 0, forks: 0, language: null, url: "", pushedAt: "2026-01-02T00:00:00Z" }],
    weeks: [],
  },
  nonAscii: {
    name: "李雷", handle: "lilei", location: "上海", bio: "一個小工具，處理中文檔案。",
    followers: 12, following: 3, totalRepos: 3, totalStars: 7, totalContributions: 5,
    streak: 1, bestStreak: 2,
    languages: [{ name: "Python", color: "#3572A5", percentage: 100 }],
    pinnedRepos: [{ name: "工具", description: "一個小工具，處理中文檔案。", stars: 7, forks: 1, language: "Python", url: "", pushedAt: "2026-02-03T00:00:00Z" }],
    weeks: ["0000001"],
  },
};

const JUNK = ["NaN", "undefined", "[object Object]", "&nbsp;", "Infinity"];
let failures = 0;
const fail = (message) => {
  failures += 1;
  console.log(`FAIL ${message}`);
};

/* Reference text corpus: every captured free SVG, for the leak audit. */
const refText = [];
for (const dir of readdirSync(join(ROOT, "export", "free"))) {
  const assets = join(ROOT, "export", "free", dir, "assets");
  if (!statSync(assets, { throwIfNoEntry: false })?.isDirectory()) continue;
  for (const file of readdirSync(assets).filter((f) => f.endsWith(".svg"))) {
    const svg = readFileSync(join(assets, file), "utf8");
    for (const m of svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)) {
      const t = m[1].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
      if (t.length >= 25) refText.push(t);
    }
  }
}
const refGrams = new Set();
for (const t of refText) {
  const w = t.split(/\s+/);
  for (let i = 0; i + 5 < w.length; i += 1) refGrams.add(w.slice(i, i + 6).join(" "));
}

function checkSvg(name, svg, width, height, profile, carriesName) {
  if ((svg.match(/<svg\b/g) || []).length !== 1) fail(`${name}: root svg count`);
  if (!svg.includes(`viewBox="0 0 ${width} ${height}"`)) fail(`${name}: viewBox mismatch`);
  if (!svg.includes(`width="${width}"`) || !svg.includes(`height="${height}"`)) fail(`${name}: size mismatch`);
  if (!svg.includes('role="img"')) fail(`${name}: missing role="img"`);
  const aria = (svg.match(/aria-label="([^"]*)"/) || [])[1] || "";
  if (aria.trim().length < 20) fail(`${name}: aria-label too thin`);
  if (!/\d/.test(aria)) fail(`${name}: aria-label has no number`);
  if ((svg.match(/&(?!(amp|lt|gt|quot|apos|#\d+);)/g) || []).length) fail(`${name}: stray ampersand`);
  for (const junk of JUNK) if (svg.includes(junk)) fail(`${name}: contains ${junk}`);
  if (/<image\b/.test(svg)) fail(`${name}: embedded <image>`);
  if (/<script\b|<animate\b|<foreignObject\b/.test(svg)) fail(`${name}: script/SMIL/foreignObject`);
  if (/@keyframes/.test(svg) && !/prefers-reduced-motion/.test(svg)) fail(`${name}: motion without reduced-motion guard`);
  const profileName = (profile?.name || "").trim();
  if (carriesName && profileName && !svg.includes(profileName.replace(/&/g, "&amp;"))) fail(`${name}: no profile name`);
}

const manifest = [];
console.log(`Free worlds — ${FREE_WORLDS.length} specs\n`);

for (const spec of FREE_WORLDS) {
  const panels = worldPanels(spec);
  const out = join(ROOT, "public", "sections", spec.id);
  mkdirSync(out, { recursive: true });
  let animatedPanels = 0;
  let stillPanels = 0;
  let files = 0;

  for (const [panel, render, width, height, cards] of panels) {
    const names = cards ? [1, 2, 3, 4].map((n) => `card-0${n}`) : [panel];
    names.forEach((name, index) => {
      for (const variant of ["dark", "light"]) {
        const repo = (SAMPLE.pinnedRepos || [])[index] || {};
        const svg = cards ? render(repo, index, spec.theme, variant) : render(SAMPLE, spec.theme, variant);
        const carriesName = !cards && (panel === spec.panels.hero || panel === spec.panels.about);
        checkSvg(`${spec.id}/${name}-${variant}`, svg, width, height, SAMPLE, carriesName);
        writeFileSync(join(out, `${name}-${variant}.svg`), `${svg}\n`);
        files += 1;
        if (variant === "dark") {
          if (/@keyframes/.test(svg)) animatedPanels += 1;
          else stillPanels += 1;
        }
      }
    });
  }

  if (files !== 16) fail(`${spec.id}: ${files} files, expected 16`);
  if (spec.animated) {
    if (animatedPanels < 2) fail(`${spec.id}: only ${animatedPanels} animated panels`);
    if (stillPanels < 1) fail(`${spec.id}: no still panel`);
  } else {
    if (animatedPanels !== 0) fail(`${spec.id}: still world has ${animatedPanels} animated panels`);
  }

  // Swap test: every renderer must take an arbitrary profile.
  const swapProfiles = [["sample", SAMPLE], ["empty", EDGE.empty], ["long", EDGE.long], ["one repo", EDGE.oneRepo], ["non-ASCII", EDGE.nonAscii]];
  const outputs = {};
  for (const [label, profile] of swapProfiles) {
    try {
      outputs[label] = panels
        .flatMap(([panel, render, width, height, cards]) =>
          (cards ? [0, 1, 2, 3] : [null]).map((index) => {
            const svg = cards ? render((profile.pinnedRepos || [])[index] || {}, index, spec.theme, "dark") : render(profile, spec.theme, "dark");
            checkSvg(`swap ${spec.id}/${label}/${panel}`, svg, width, height, label === "empty" ? null : profile, false);
            return svg;
          }),
        )
        .join("\n");
    } catch (error) {
      fail(`swap ${spec.id}/${label}: ${error.message}`);
    }
  }
  if (new Set(Object.values(outputs)).size !== swapProfiles.length) fail(`${spec.id}: swap test identical output`);
  for (const [label, svg] of Object.entries(outputs)) {
    if (label === "sample") continue;
    for (const leak of ["Anthony Fu", "antfu", "Gifu, Japan", "vitest", "slidev", "unocss"]) {
      if (svg.includes(leak)) fail(`${spec.id} swap ${label}: inherited sample value "${leak}"`);
    }
  }

  // Leak audit: no six-word run shared with any captured free SVG.
  for (const name of readdirSync(out).filter((f) => f.endsWith(".svg"))) {
    const svg = readFileSync(join(out, name), "utf8").toLowerCase();
    for (const bad of ["whoissanity", "gitskins", "sanity.two"]) if (svg.includes(bad)) fail(`${spec.id}/${name}: reference string "${bad}"`);
    const words = svg.replace(/<[^>]*>/g, " ").split(/\s+/);
    for (let i = 0; i + 5 < words.length; i += 1) {
      const g = words.slice(i, i + 6).join(" ").replace(/[".!?,:;()]/g, "");
      if (refGrams.has(g)) { fail(`${spec.id}/${name}: copied run "${g}"`); break; }
    }
  }

  const base = payload.templates.find((t) => t.id === spec.id);
  let meta = {};
  try {
    meta = JSON.parse(readFileSync(join(ROOT, "export", "free", spec.id, "meta.json"), "utf8"));
  } catch {
    meta = {};
  }
  if (!base) console.log(`  note ${spec.id}: not in the site payload; saves/likes come from the capture`);

  manifest.push({
    id: spec.id,
    label: spec.label,
    kicker: spec.kicker,
    ref: spec.ref,
    category: spec.category,
    theme: spec.theme,
    animated: spec.animated,
    panels: spec.panels,
    noun: spec.noun,
    caption: spec.caption,
    tagline: spec.tagline,
    description: `${spec.label}: ${spec.caption}`,
    saves: meta?.template?.saves ?? base?.saves ?? 0,
    likes: meta?.template?.likes ?? base?.likes ?? 0,
  });

  console.log(`  ${spec.id.padEnd(42)} ${files} files  animated ${animatedPanels}  still ${stillPanels}`);
}

writeFileSync(join(ROOT, "src", "data", "free-worlds.json"), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`\nmanifest: src/data/free-worlds.json (${manifest.length} worlds)`);
console.log(failures === 0 ? "All free worlds written, all checks passed." : `${failures} failure(s).`);
process.exit(failures === 0 ? 0 : 1);
