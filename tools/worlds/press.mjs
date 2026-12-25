#!/usr/bin/env node
/**
 * world press — one brief in, one whole readme world out.
 *
 *   node tools/worlds/press.mjs new tools/worlds/briefs/<id>.json
 *   node tools/worlds/press.mjs check <id>
 *   node tools/worlds/press.mjs publish <id> --yes
 *   node tools/worlds/press.mjs list
 *
 * `new` stages everything under .drafts/<id>/ (gitignored): the resolved spec,
 * the invented profile, the dark/light SVGs, readme.md, report.json and a
 * review.html contact sheet. `publish` is the only command that touches the
 * site, and it refuses to run without --yes.
 *
 * A readme world is the same machine the 37 free worlds use: one spec →
 * `worldPanels()` → 16 files in public/sections/<id>/ → a manifest row in
 * src/data/free-worlds.json → `freeWorld()` in readmeBuilder turns it into the
 * six-block markdown the builder copies.
 */
import { mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { FREE_WORLDS } from "../collections/free-worlds.mjs";
import { worldPanels, paletteOf } from "../collections/free-kit.mjs";
import { contrast, escapeXml } from "../collections/_scene.mjs";
import { THEMES } from "../section-kit/tokens.mjs";
import {
  GENRES, MOTIFS, HERO_LAYOUTS, SKILLS_LAYOUTS, ACTIVITY_LAYOUTS, HERO_MOTION, CATEGORIES,
} from "./genres.mjs";
import { readmeMarkdown } from "./readme.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const DRAFTS = join(ROOT, ".drafts");
const SECTIONS = join(ROOT, "public", "sections");
const WORLDS_FILE = join(ROOT, "tools", "collections", "free-worlds.mjs");
const MANIFEST = join(ROOT, "src", "data", "free-worlds.json");
// `connect` is optional: only a world whose brief names it draws one.
const PANEL_KEYS = ["hero", "about", "skills", "activity", "connect"];
const JUNK = ["NaN", "undefined", "[object Object]", "&nbsp;", "Infinity"];

const die = (message) => {
  console.error(`\n  ${message}\n`);
  process.exit(1);
};
const hex = (value) => /^#[0-9a-fA-F]{6}$/.test(String(value));

/* ------------------------------------------------------------------ *
 * Brief → spec
 * ------------------------------------------------------------------ */
function buildSpec(brief) {
  const preset = GENRES[brief.genre];
  if (!preset) die(`unknown genre "${brief.genre}" — pick one of: ${Object.keys(GENRES).join(", ")}`);
  const id = String(brief.id ?? "").trim();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) die("brief.id must be kebab-case, e.g. harbour-lights");
  if (FREE_WORLDS.some((spec) => spec.id === id)) die(`"${id}" is already a world — pick a new id`);
  if (existsSync(join(SECTIONS, id))) die(`public/sections/${id} already exists — pick a new id`);
  if (!brief.label) die("brief.label is required");
  if (!brief.name) die("brief.name is required");
  if (!brief.handle) die("brief.handle is required");

  const spec = {
    id,
    label: String(brief.label).trim(),
    kicker: brief.kicker ?? preset.kicker,
    ref: brief.ref ?? id,
    category: brief.category ?? preset.category,
    theme: brief.theme ?? preset.theme,
    paper: brief.paper ?? preset.paper,
    motif: brief.motif ?? preset.motif,
    heroLayout: brief.heroLayout ?? preset.heroLayout,
    side: brief.side ?? preset.side,
    skillsLayout: brief.skillsLayout ?? preset.skillsLayout,
    activityLayout: brief.activityLayout ?? preset.activityLayout,
    panels: { ...preset.panels, ...(brief.panels ?? {}) },
    noun: brief.noun ?? preset.noun,
    animated: brief.animated ?? preset.animated,
    motion: { ...preset.motion, ...(brief.motion ?? {}) },
    caption: brief.caption ?? preset.caption,
    tagline: brief.tagline ?? preset.tagline,
  };
  if (!spec.animated) spec.motion = { hero: null, skills: null, activity: null };

  if (!THEMES.includes(spec.theme)) die(`theme "${spec.theme}" not in the kit — ${THEMES.join(", ")}`);
  if (!MOTIFS.includes(spec.motif)) die(`motif "${spec.motif}" does not exist — ${MOTIFS.join(", ")}`);
  if (!HERO_LAYOUTS.includes(spec.heroLayout)) die(`heroLayout must be ${HERO_LAYOUTS.join(" / ")}`);
  if (!["left", "right"].includes(spec.side)) die('side must be "left" or "right"');
  if (!SKILLS_LAYOUTS.includes(spec.skillsLayout)) die(`skillsLayout must be ${SKILLS_LAYOUTS.join(" / ")}`);
  if (!ACTIVITY_LAYOUTS.includes(spec.activityLayout)) die(`activityLayout must be ${ACTIVITY_LAYOUTS.join(" / ")}`);
  if (!CATEGORIES.includes(spec.category)) die(`category must be ${CATEGORIES.join(" / ")}`);
  if (!hex(spec.paper)) die("paper must be a #rrggbb hex");
  if (spec.motion.hero !== null && !HERO_MOTION.includes(spec.motion.hero)) die(`motion.hero must be null or ${HERO_MOTION.join(" / ")}`);
  if (spec.motion.skills !== null && spec.motion.skills !== "fade") die('motion.skills must be null or "fade"');
  if (spec.motion.activity !== null && !["blink", "march"].includes(spec.motion.activity)) die('motion.activity must be null, "blink" or "march"');
  if (spec.caption.length < 30) die("caption is the one line under the hero — give it at least 30 characters");
  if (spec.tagline.length > 34) die("tagline is the footer line — keep it under 34 characters");
  for (const [key, value] of Object.entries({ label: spec.label, kicker: spec.kicker, caption: spec.caption, tagline: spec.tagline, noun: spec.noun })) {
    if (/["\\\n]/.test(String(value))) die(`${key} cannot contain a double quote, a backslash or a newline`);
  }
  if (spec.animated && !spec.motion.hero) die("an animated world needs motion.hero, or set animated: false");

  const names = PANEL_KEYS.map((key) => spec.panels[key]).filter(Boolean);
  if (names.some((name) => !/^[a-z][a-z0-9-]*$/.test(name))) die("every panel name must be lowercase kebab-case");
  if (new Set(names).size !== names.length) die(`panel names must be unique — ${names.join(", ")}`);
  if (names.some((name) => /^card-\d+$/.test(name))) die("panel names cannot shadow the card rail (card-01…)");

  return spec;
}

/* ------------------------------------------------------------------ *
 * Brief → profile (deterministic: same id, same numbers)
 * ------------------------------------------------------------------ */
const hash = (text) => {
  let h = 2166136261;
  for (const ch of String(text)) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
const lcg = (seed) => {
  let s = seed || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

function makeWeeks(rand) {
  const weeks = [];
  for (let w = 0; w < 26; w += 1) {
    const density = w < 6 ? 0.36 : w < 18 ? 0.52 : 0.64;
    let row = "";
    for (let d = 0; d < 7; d += 1) row += rand() < density ? String(1 + Math.floor(rand() * 4)) : "0";
    weeks.push(row);
  }
  // A preview persona that ends on an idle day reads as "0 day streak" in the
  // hero. Keep the last day active so the invented profile looks alive.
  const last = weeks.length - 1;
  weeks[last] = `${weeks[last].slice(0, 6)}${1 + Math.floor(rand() * 4)}`;
  return weeks;
}
const weekSum = (weeks) => weeks.reduce((total, row) => total + Array.from(row).reduce((a, c) => a + Number(c), 0), 0);
function streaks(weeks) {
  const days = weeks.join("").split("").map(Number);
  let best = 0;
  let run = 0;
  for (const day of days) {
    run = day > 0 ? run + 1 : 0;
    best = Math.max(best, run);
  }
  let current = 0;
  for (let i = days.length - 1; i >= 0 && days[i] > 0; i -= 1) current += 1;
  return { streak: current, bestStreak: best };
}

function buildProfile(brief, spec) {
  const preset = GENRES[brief.genre];
  const rand = lcg(hash(spec.id));
  const weeks = makeWeeks(rand);
  const projects = (brief.projects ?? preset.projects).slice(0, 4);
  const languages = (brief.stack ?? preset.stack).map(([name, percentage]) => ({ name, percentage }));
  const today = Date.UTC(2026, 10, 25);
  const pinnedRepos = projects.map((entry, i) => {
    const [name, description, language] = Array.isArray(entry) ? entry : [entry.name, entry.description, entry.language];
    const stars = 120 + Math.floor(rand() * 4200);
    return {
      name,
      description,
      stars,
      forks: Math.floor(stars / (6 + rand() * 14)),
      language,
      url: `https://github.com/${brief.handle}/${name}`,
      homepage: null,
      pushedAt: new Date(today - i * 86400000 * (2 + Math.floor(rand() * 4))).toISOString(),
    };
  });
  const totalStars = pinnedRepos.reduce((sum, repo) => sum + repo.stars, 0) + Math.floor(rand() * 9000);
  const contributions = weekSum(weeks);
  const { streak, bestStreak } = streaks(weeks);
  // A captured 28x28 portrait grid, by file name, so the pfp is drawn in the
  // panels without embedding an <image>: `node tools/collections/capture-portrait.mjs`
  // writes that shape into _data/pixel-portrait.json.
  const portrait = brief.portrait
    ? (() => {
        try { return JSON.parse(readFileSync(join(ROOT, "tools", "collections", "_data", brief.portrait), "utf8")); } catch { return null; }
      })()
    : null;
  // A world that ships as a site template draws the site's own sample profile,
  // so the placeholders in src/lib/markdown.ts (name, handle, totals, languages,
  // pinned repos) always match what the panel shows. One flag, no data copy.
  const sample = brief.sample
    ? JSON.parse(readFileSync(join(ROOT, "src", "data", "sample-profile.json"), "utf8")).profile
    : null;
  const profile = {
    name: brief.name,
    handle: brief.handle,
    bio: brief.bio ?? "",
    company: brief.company ?? "",
    location: brief.location ?? "",
    followers: 120 + Math.floor(rand() * 4800),
    following: 8 + Math.floor(rand() * 160),
    totalRepos: 14 + Math.floor(rand() * 40),
    totalStars,
    totalContributions: contributions,
    contributions,
    streak,
    bestStreak,
    weeks,
    languages,
    pinnedRepos,
    ...(Array.isArray(portrait?.grid) ? { avatarGrid: portrait.grid } : {}),
  };
  const merged = { ...profile, ...(brief.profile ?? {}), weeks: brief.profile?.weeks ?? weeks };
  if (!sample) return merged;
  return {
    ...merged,
    ...sample,
    totalContributions: 4032,
    contributions: 4032,
    streak: 4,
    bestStreak: 27,
    pinnedRepos: sample.pinnedRepos.slice(0, 4),
  };
}

/* ------------------------------------------------------------------ *
 * Render
 * ------------------------------------------------------------------ */
function renderAll(spec, profile) {
  const panels = worldPanels(spec);
  const out = [];
  for (const [panel, render, width, height, cards] of panels) {
    const names = cards ? [1, 2, 3, 4].map((n) => `card-0${n}`) : [panel];
    names.forEach((name, index) => {
      for (const variant of ["dark", "light"]) {
        const svg = cards ? render((profile.pinnedRepos || [])[index] || {}, index, spec.theme, variant) : render(profile, spec.theme, variant);
        out.push({ name, variant, width, height, svg, cards: Boolean(cards), index });
      }
    });
  }
  return out;
}

function checkSvg(label, svg, width, height, profile, carriesName) {
  const problems = [];
  const bad = (detail) => problems.push(`${label}: ${detail}`);
  if ((svg.match(/<svg\b/g) || []).length !== 1) bad("root svg count");
  if (!svg.includes(`viewBox="0 0 ${width} ${height}"`)) bad("viewBox mismatch");
  if (!svg.includes(`width="${width}"`) || !svg.includes(`height="${height}"`)) bad("size mismatch");
  if (!svg.includes('role="img"')) bad('missing role="img"');
  const aria = (svg.match(/aria-label="([^"]*)"/) || [])[1] || "";
  if (aria.trim().length < 20) bad("aria-label too thin");
  if (!/\d/.test(aria)) bad("aria-label carries no number");
  if ((svg.match(/&(?!(amp|lt|gt|quot|apos|#\d+);)/g) || []).length) bad("stray ampersand");
  for (const junk of JUNK) if (svg.includes(junk)) bad(`contains ${junk}`);
  if (/<image\b/.test(svg)) bad("embedded <image>");
  if (/<script\b|<animate\b|<foreignObject\b/.test(svg)) bad("script/SMIL/foreignObject");
  if (/@keyframes/.test(svg) && !/prefers-reduced-motion/.test(svg)) bad("motion without reduced-motion guard");
  const name = (profile?.name || "").trim();
  if (carriesName && name && !svg.includes(name.replace(/&/g, "&amp;"))) bad("no profile name");
  return problems;
}

function edgeProfiles(profile) {
  return [
    ["sample", profile],
    ["empty", {}],
    ["long", {
      ...profile,
      name: "Bartholomew Maximilian Featherstonehaugh-Ó Súilleabháin",
      handle: "bartholomew-maximilian",
      bio: "Building deeply unhinged developer tools for people who ship on Fridays and regret it.",
      location: "Reykjavík, Iceland",
      followers: 1234567,
      following: 9001,
      totalRepos: 200,
      totalStars: 9876543,
      languages: [{ name: "Rust", percentage: 62 }, { name: "Haskell", percentage: 38 }],
      pinnedRepos: [],
      weeks: [],
    }],
    ["one repo", {
      name: "Ada", handle: "ada", location: null, bio: null, followers: 0, following: 0,
      totalRepos: 1, totalStars: 0, totalContributions: 0, contributions: 0, streak: 0, bestStreak: 0,
      languages: [], weeks: [],
      pinnedRepos: [{ name: "notes", description: null, stars: 0, forks: 0, language: null, url: "", pushedAt: "2026-01-02T00:00:00Z" }],
    }],
    ["non-ASCII", {
      name: "李雷", handle: "lilei", location: "上海", bio: "一個小工具，處理中文檔案。",
      followers: 12, following: 3, totalRepos: 3, totalStars: 7, totalContributions: 5, contributions: 5,
      streak: 1, bestStreak: 2,
      languages: [{ name: "Python", percentage: 100 }], weeks: ["0000001"],
      pinnedRepos: [{ name: "工具", description: "一個小工具，處理中文檔案。", stars: 7, forks: 1, language: "Python", url: "", pushedAt: "2026-02-03T00:00:00Z" }],
    }],
  ];
}

function audit(spec, profile, rendered) {
  const checks = [];
  const add = (name, ok, detail = "") => checks.push({ name, ok, detail });

  const units = worldPanels(spec).length;
  const expected = (units + 3) * 2; // one card entry stands for four cards
  add(`${expected} files (${units - 1} panels + 4 cards, dark/light)`, rendered.length === expected, `${rendered.length} rendered`);
  const structure = [];
  for (const item of rendered) {
    const carries = !item.cards && (item.name === spec.panels.hero || item.name === spec.panels.about);
    structure.push(...checkSvg(`${spec.id}/${item.name}-${item.variant}`, item.svg, item.width, item.height, profile, carries));
  }
  add("svg structure, viewBox, aria, no junk", structure.length === 0, structure.slice(0, 3).join(" · "));

  const dark = rendered.filter((item) => item.variant === "dark");
  const moving = dark.filter((item) => /@keyframes/.test(item.svg)).length;
  const still = dark.length - moving;
  add("motion budget", spec.animated ? moving >= 2 && still >= 1 : moving === 0,
    spec.animated ? `${moving} animated · ${still} still` : `${moving} animated (still world)`);

  const ed = edgeProfiles(profile);
  const outputs = [];
  let swapError = "";
  for (const [label, variantProfile] of ed) {
    try {
      outputs.push(renderAll(spec, variantProfile).map((item) => item.svg).join("\n"));
    } catch (error) {
      swapError = `${label}: ${error.message}`;
    }
  }
  add("profile swap (5 shapes)", !swapError && new Set(outputs).size === ed.length,
    swapError || (new Set(outputs).size === ed.length ? "5 distinct outputs" : "identical output"));
  const leaked = outputs.slice(1).some((svg) => ["Anthony Fu", "antfu", "Gifu, Japan", "vitest"].some((word) => svg.includes(word)));
  add("no sample data leaks", !leaked);

  const contrastLines = [];
  for (const variant of ["dark", "light"]) {
    const p = paletteOf(spec, variant, spec.theme);
    for (const ground of [["paper", p.paper], ["panel", p.panel]]) {
      const ink = contrast(p.ink, ground[1]);
      const muted = contrast(p.muted, ground[1]);
      if (ink < 4.5 || muted < 4.5) contrastLines.push(`${variant}/${ground[0]} ink ${ink.toFixed(2)} muted ${muted.toFixed(2)}`);
    }
    const accent = contrast(p.accent, p.paper);
    if (accent < 3) contrastLines.push(`${variant} accent on paper ${accent.toFixed(2)}`);
  }
  add("text contrast (ink/muted 4.5, accent 3)", contrastLines.length === 0, contrastLines.join(" · "));
  return checks;
}

/* ------------------------------------------------------------------ *
 * Outputs
 * ------------------------------------------------------------------ */
function reviewHtml(spec, brief, profile, checks, markdown, rendered) {
  const checkRows = checks.map((check) =>
    `<tr><td class="${check.ok ? "ok" : "bad"}">${check.ok ? "PASS" : "FAIL"}</td><td>${escapeXml(check.name)}</td><td>${escapeXml(check.detail)}</td></tr>`).join("");
  const swatches = ["dark", "light"].map((variant) => {
    const p = paletteOf(spec, variant, spec.theme);
    const chips = [["paper", p.paper], ["panel", p.panel], ["ink", p.ink], ["muted", p.muted], ["accent", p.accent], ["second", p.second]]
      .map(([name, value]) => `<span class="chip" style="background:${value}"></span><code>${name} ${value}</code>`).join("");
    return `<div class="swatch"><b>${variant}</b>${chips}</div>`;
  }).join("");
  // Inline the SVGs so the sheet is one self-contained file: no server, no
  // subresources, and it still opens from disk after the draft is moved.
  const panels = [...new Set(worldPanels(spec).flatMap(([panel, , , , cards]) => (cards ? ["card-01", "card-02", "card-03", "card-04"] : [panel])))];
  const rows = panels.map((name) => {
    const dark = rendered.find((item) => item.name === name && item.variant === "dark")?.svg ?? "";
    const light = rendered.find((item) => item.name === name && item.variant === "light")?.svg ?? "";
    return `<section class="panel"><h3>${name}</h3><div class="pair">
      <figure>${dark}</figure>
      <figure>${light}</figure>
    </div></section>`;
  }).join("");

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><title>${escapeXml(spec.label)} — draft review</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 32px; background: #0f0e13; color: #ece9f2; font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  h1 { font-size: 26px; margin: 0 0 4px; } h2 { font-size: 15px; margin: 36px 0 12px; letter-spacing: .08em; text-transform: uppercase; color: #a79fb8; }
  h3 { font-size: 12px; margin: 0 0 8px; color: #a79fb8; letter-spacing: .06em; text-transform: uppercase; }
  .meta { color: #a79fb8; } .meta b { color: #ece9f2; }
  .swatch { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 6px 0; }
  .swatch b { width: 48px; } .chip { width: 22px; height: 22px; border-radius: 4px; border: 1px solid #3a3448; display: inline-block; }
  code { font: 11px ui-monospace, Menlo, monospace; color: #a79fb8; }
  table { border-collapse: collapse; width: 100%; max-width: 1000px; }
  td { padding: 5px 10px; border-bottom: 1px solid #241f2e; vertical-align: top; }
  td:first-child { width: 60px; font-weight: 700; } td.ok { color: #7ee2a8; } td.bad { color: #ff8f8f; }
  .panel { margin: 0 0 26px; } .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  figure { margin: 0; } svg { width: 100%; height: auto; display: block; background: #15121b; border-radius: 8px; }
  @media (max-width: 720px) { .pair { grid-template-columns: 1fr; } body { padding: 16px; } }
  figcaption { font: 11px ui-monospace, Menlo, monospace; color: #a79fb8; margin-top: 4px; }
  pre { white-space: pre-wrap; background: #15121b; border: 1px solid #2e2839; border-radius: 8px; padding: 16px; max-width: 1000px; }
</style></head>
<body>
  <h1>${escapeXml(spec.label)}</h1>
  <p class="meta"><b>${escapeXml(spec.id)}</b> · ${escapeXml(brief.genre)} · ${escapeXml(spec.category)} · ${escapeXml(spec.theme)} · ${spec.animated ? "animated" : "still"} · ${escapeXml(profile.name)} @${escapeXml(profile.handle)}</p>
  <p class="meta">${escapeXml(spec.caption)}</p>
  ${swatches}
  <h2>Checks</h2>
  <table>${checkRows}</table>
  <h2>Panels — dark / light at 880</h2>
  ${rows}
  <h2>Phone</h2>
  <p class="meta">Narrow the window below 720px: each pair stacks to one column at phone width. The panels are fixed-viewBox SVGs, so this is the same drawing scaled, not a second layout.</p>
  <h2>readme.md</h2>
  <pre>${escapeXml(markdown)}</pre>
</body></html>`;
}

function writeDraft(dir, spec, brief, profile, rendered, checks, markdown) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(join(dir, "sections"), { recursive: true });
  for (const item of rendered) writeFileSync(join(dir, "sections", `${item.name}-${item.variant}.svg`), `${item.svg}\n`);
  writeFileSync(join(dir, "world.json"), `${JSON.stringify(spec, null, 2)}\n`);
  writeFileSync(join(dir, "profile.json"), `${JSON.stringify(profile, null, 2)}\n`);
  writeFileSync(join(dir, "readme.md"), `${markdown}\n`);
  writeFileSync(join(dir, "review.html"), reviewHtml(spec, brief, profile, checks, markdown, rendered));
  writeFileSync(join(dir, "report.json"), `${JSON.stringify({
    id: spec.id,
    genre: brief.genre,
    label: spec.label,
    generatedAt: new Date().toISOString(),
    checks,
  }, null, 2)}\n`);
}

/* ------------------------------------------------------------------ *
 * Publish (the only site-writing path)
 * ------------------------------------------------------------------ */
function serializeSpec(spec) {
  const q = (value) => (value === null ? "null" : `"${value}"`);
  return [
    "  {",
    `    id: "${spec.id}",`,
    `    label: "${spec.label}",`,
    `    kicker: "${spec.kicker}",`,
    `    ref: "${spec.ref}",`,
    `    category: "${spec.category}",`,
    `    theme: "${spec.theme}",`,
    `    paper: "${spec.paper}",`,
    `    motif: "${spec.motif}",`,
    `    heroLayout: "${spec.heroLayout}",`,
    `    side: "${spec.side}",`,
    `    skillsLayout: "${spec.skillsLayout}",`,
    `    activityLayout: "${spec.activityLayout}",`,
    `    panels: { hero: "${spec.panels.hero}", about: "${spec.panels.about}", skills: "${spec.panels.skills}", activity: "${spec.panels.activity}"${spec.panels.connect ? `, connect: "${spec.panels.connect}"` : ""} },`,
    `    noun: "${spec.noun}",`,
    `    animated: ${spec.animated},`,
    `    motion: { hero: ${q(spec.motion.hero)}, skills: ${q(spec.motion.skills)}, activity: ${q(spec.motion.activity)} },`,
    `    caption: "${spec.caption}",`,
    `    tagline: "${spec.tagline}",`,
    "  },",
  ].join("\n");
}

function manifestRow(spec) {
  return {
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
    saves: 0,
    likes: 0,
  };
}

/* ------------------------------------------------------------------ *
 * Commands
 * ------------------------------------------------------------------ */
const argv = process.argv.slice(2);
const command = argv[0];
const target = argv.slice(1).find((arg) => !arg.startsWith("--"));
const flag = (name) => argv.includes(`--${name}`);

function summary(spec, profile, checks, dir, extra = "") {
  const failed = checks.filter((check) => !check.ok);
  console.log(`\n  ${spec.label} · ${spec.id}`);
  console.log(`  ${spec.category} · ${spec.theme} · ${spec.motif} · ${spec.heroLayout} · ${spec.animated ? "animated" : "still"}`);
  console.log(`  ${profile.name} @${profile.handle} · ${profile.totalRepos} repos · ${profile.totalStars} stars · ${profile.contributions} contributions`);
  for (const check of checks) console.log(`  ${check.ok ? "PASS" : "FAIL"}  ${check.name}${check.detail ? ` — ${check.detail}` : ""}`);
  if (dir) console.log(`\n  review   ${relative(ROOT, join(dir, "review.html")).replace(/\\/g, "/")}\n  readme   ${relative(ROOT, join(dir, "readme.md")).replace(/\\/g, "/")}`);
  if (extra) console.log(`  ${extra}`);
  console.log(failed.length ? `\n  ${failed.length} check(s) failed — fix the brief or the render before publishing.\n` : "");
  return failed.length;
}

function loadDraft(id) {
  const dir = join(DRAFTS, id);
  if (!existsSync(join(dir, "world.json"))) die(`no draft "${id}" — run: node tools/worlds/press.mjs new tools/worlds/briefs/${id}.json`);
  return {
    dir,
    spec: JSON.parse(readFileSync(join(dir, "world.json"), "utf8")),
    profile: JSON.parse(readFileSync(join(dir, "profile.json"), "utf8")),
    brief: (() => { try { return JSON.parse(readFileSync(join(dir, "brief.json"), "utf8")); } catch { return { genre: "draft" }; } })(),
  };
}

function run(script, args = []) {
  return spawnSync(process.execPath, [script, ...args], { cwd: ROOT, stdio: "inherit" }).status === 0;
}

if (command === "new") {
  if (!target) die("usage: node tools/worlds/press.mjs new tools/worlds/briefs/<id>.json");
  const brief = JSON.parse(readFileSync(target, "utf8"));
  const spec = buildSpec(brief);
  const profile = buildProfile(brief, spec);
  const dir = join(DRAFTS, spec.id);
  if (existsSync(dir) && !flag("force")) die(`draft .drafts/${spec.id} already exists — pass --force to replace it`);
  const rendered = renderAll(spec, profile);
  const checks = audit(spec, profile, rendered);
  const markdown = readmeMarkdown(spec, profile);
  writeDraft(dir, spec, brief, profile, rendered, checks, markdown);
  writeFileSync(join(dir, "brief.json"), `${JSON.stringify(brief, null, 2)}\n`);
  const failed = summary(spec, profile, checks, dir);
  if (!failed) console.log(`  next     node tools/worlds/press.mjs publish ${spec.id} --yes   (asks the user first)\n`);
  process.exit(failed ? 1 : 0);
} else if (command === "hero") {
  // Hero-first, as the skill asks: render slot 1 alone so the art direction can
  // be approved before the other five sections exist. Writes only into the draft.
  if (!target) die("usage: node tools/worlds/press.mjs hero tools/worlds/briefs/<id>.json");
  const brief = JSON.parse(readFileSync(target, "utf8"));
  const spec = buildSpec(brief);
  const profile = buildProfile(brief, spec);
  const dir = join(DRAFTS, spec.id);
  // The same draft layout `new` leaves: one spec, one profile, one brief and
  // sections/<panel>-<variant>.svg. Only the hero panel exists yet.
  mkdirSync(join(dir, "sections"), { recursive: true });
  // Older runs left `hero-<variant>.svg` and `hero.html` at the draft root;
  // the panel's own name is what the markdown points at.
  for (const stale of readdirSync(dir)) if (/^hero\.html$/.test(stale)) rmSync(join(dir, stale));
  for (const stale of readdirSync(join(dir, "sections"))) if (/^hero-/.test(stale)) rmSync(join(dir, "sections", stale));
  const entry = worldPanels(spec).find(([panel]) => panel === spec.panels.hero);
  const [, render, width, height] = entry;
  const variants = ["dark", "light"].map((variant) => ({ variant, svg: render(profile, spec.theme, variant) }));
  for (const item of variants) writeFileSync(join(dir, "sections", `${spec.panels.hero}-${item.variant}.svg`), `${item.svg}\n`);
  writeFileSync(join(dir, "world.json"), `${JSON.stringify(spec, null, 2)}\n`);
  writeFileSync(join(dir, "profile.json"), `${JSON.stringify(profile, null, 2)}\n`);
  writeFileSync(join(dir, "brief.json"), `${JSON.stringify(brief, null, 2)}\n`);
  const problems = variants.flatMap((item) => checkSvg(`${spec.id}/hero-${item.variant}`, item.svg, width, height, profile, true));
  console.log(`\n  ${spec.label} · ${spec.id} · hero only (${width}x${height})`);
  console.log(`  ${profile.name} @${profile.handle} · ${spec.heroLayout} · ${spec.motif} · ${spec.theme}`);
  console.log(`  ${problems.length ? problems.join(" · ") : "structure ok — one svg, viewBox, aria with a number, no junk"}`);
  console.log(`  preview  node tools/worlds/preview.mjs ${spec.id}\n`);
  process.exit(problems.length ? 1 : 0);
} else if (command === "check") {
  if (!target) die("usage: node tools/worlds/press.mjs check <id>");
  const { spec, profile, dir } = loadDraft(target);
  const rendered = renderAll(spec, profile);
  const checks = audit(spec, profile, rendered);
  const failed = summary(spec, profile, checks, dir);
  process.exit(failed ? 1 : 0);
} else if (command === "publish") {
  if (!target) die("usage: node tools/worlds/press.mjs publish <id> --yes");
  const { spec, profile, dir, brief } = loadDraft(target);
  if (!flag("yes")) {
    const files = readdirSync(join(dir, "sections")).length;
    console.log(`\n  publish ${spec.id} would write:\n`);
    console.log(`    public/sections/${spec.id}/           ${files} svg files`);
    console.log(`    tools/collections/free-worlds.mjs     +1 spec (FREE_WORLDS)`);
    console.log(`    src/data/free-worlds.json             +1 manifest row`);
    console.log(`    tools/worlds/materials.json           regenerated\n`);
    console.log("  Nothing was written. Re-run with --yes after the user approves the review sheet.\n");
    process.exit(0);
  }
  if (FREE_WORLDS.some((entry) => entry.id === spec.id)) die(`"${spec.id}" is already in FREE_WORLDS`);
  if (existsSync(join(SECTIONS, spec.id))) die(`public/sections/${spec.id} already exists`);

  const rendered = renderAll(spec, profile);
  const checks = audit(spec, profile, rendered);
  if (checks.some((check) => !check.ok)) {
    summary(spec, profile, checks, dir, "publish refused — fix the draft first");
    process.exit(1);
  }

  const out = join(SECTIONS, spec.id);
  mkdirSync(out, { recursive: true });
  for (const item of rendered) writeFileSync(join(out, `${item.name}-${item.variant}.svg`), `${item.svg}\n`);

  const source = readFileSync(WORLDS_FILE, "utf8");
  const cut = source.lastIndexOf("];");
  if (cut < 0) die("could not find the end of FREE_WORLDS in free-worlds.mjs");
  writeFileSync(WORLDS_FILE, `${source.slice(0, cut).replace(/\n+$/, "\n")}${serializeSpec(spec)}\n];\n`);

  const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
  if (!manifest.some((row) => row.id === spec.id)) manifest.push(manifestRow(spec));
  writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);

  console.log(`\n  published ${spec.id} — 16 files in public/sections/${spec.id}/\n`);
  if (!run("tools/worlds/materials.mjs")) console.log("  materials.mjs failed — materials.json is stale");
  const checked = run("tools/worlds/worldcheck.mjs", [spec.id]);
  console.log(checked ? "  worldcheck passed" : "  worldcheck failed — see the rows above");
  console.log(`  revert   git checkout -- tools/collections/free-worlds.mjs src/data/free-worlds.json tools/worlds/materials.json && rm -rf public/sections/${spec.id}\n`);
} else if (command === "list") {
  if (!existsSync(DRAFTS)) die("no drafts yet — run: node tools/worlds/press.mjs new tools/worlds/briefs/<id>.json");
  const drafts = readdirSync(DRAFTS).filter((name) => statSync(join(DRAFTS, name)).isDirectory());
  if (!drafts.length) die("no drafts yet — run: node tools/worlds/press.mjs new tools/worlds/briefs/<id>.json");
  for (const name of drafts) {
    const report = (() => { try { return JSON.parse(readFileSync(join(DRAFTS, name, "report.json"), "utf8")); } catch { return null; } })();
    const failed = report ? report.checks.filter((check) => !check.ok).length : "?";
    const published = FREE_WORLDS.some((entry) => entry.id === name);
    console.log(`  ${name.padEnd(32)} ${published ? "published" : "draft    "}  ${failed === 0 ? "checks pass" : `${failed} failing`}`);
  }
} else {
  console.log(`
  world press — brief in, whole readme world out

    node tools/worlds/press.mjs new tools/worlds/briefs/<id>.json
    node tools/worlds/press.mjs hero tools/worlds/briefs/<id>.json   (hero only)
    node tools/worlds/press.mjs check <id>
    node tools/worlds/press.mjs publish <id> --yes
    node tools/worlds/press.mjs list

  Drafts live in .drafts/<id>/ (gitignored). Only publish writes to the site,
  and only with --yes after the user has approved .drafts/<id>/review.html.
  Genres: ${Object.keys(GENRES).join(", ")}
`);
}
