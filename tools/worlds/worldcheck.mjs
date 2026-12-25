/**
 * worldcheck — structural gate for one world (multi-panel) or one legacy canvas
 * (single-canvas), with the shape detected rather than declared.
 *
 *   node tools/worlds/worldcheck.mjs thermal
 *   node tools/worlds/worldcheck.mjs night-line --json
 *   node tools/worlds/worldcheck.mjs --all
 *
 * Multi-panel is the canonical shape (a world owns named panels, and the
 * <picture> light/dark pair is added by the assembly layer, src/data/readmeBuilder.ts).
 * Single-canvas is the older family in collection-a…g; it is checked for render
 * and structure only, because it never reaches the README assembly.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { panelsFor, panelFor, themeFor, ALL_WORLD_IDS } from "../collections/panels-registry.mjs";
import { worldPanels as kitPanels } from "../collections/free-kit.mjs";
import { PLACEHOLDER } from "../collections/_placeholder.mjs";
import { THEMES, tokensFor } from "../section-kit/tokens.mjs";

const ROOT = process.cwd();
const COLLECTIONS = join(ROOT, "tools", "collections");
const BUILDER = join(ROOT, "src", "data", "readmeBuilder.ts");
const SIZE_CAP = 250 * 1024;

const CANVAS_FILES = readdirSync(COLLECTIONS)
  .filter((file) => /^collection-[a-z]+\.mjs$/.test(file))
  .sort();

const PROFILES = {
  normal: PLACEHOLDER,
  empty: {},
  "long-name": {
    ...PLACEHOLDER,
    name: "A Very Long Display Name That Keeps Going And Going And Going Indeed",
    bio: "A bio that runs on well past the point where a single line could hold it, so every panel has to clamp or wrap it instead of drawing off the edge of the viewBox.",
  },
  "non-ascii": { ...PLACEHOLDER, name: "李雷 · Zoë Østergård", bio: "Créateur d’outils — 日本語も書けます", location: "München" },
  "zero-contributions": {
    ...PLACEHOLDER,
    totalContributions: 0,
    contributions: 0,
    totalStars: 0,
    totalRepos: 0,
    followers: 0,
    following: 0,
    streak: 0,
    bestStreak: 0,
    weeks: [],
    languages: [],
    pinnedRepos: [],
  },
};

const HOSTILE = {
  ...PLACEHOLDER,
  handle: 'a"><script>alert(1)</script>',
  username: 'a"><script>alert(1)</script>',
  name: 'A" onload="alert(1)',
  bio: "<img src=x onerror=alert(1)>",
  location: '"><script>alert(1)</script>',
  company: "'><svg/onload=alert(1)>",
  languages: [{ name: '"><script>x</script>', color: '" onload="alert(1)', percentage: 50 }],
  pinnedRepos: [{ name: 'r"><script>x</script>', description: "<img src=x onerror=1>", stars: 1, forks: 2, language: '" onload="1', url: 'https://x/"' }],
};

const SAFE_TAGS = new Set([
  "svg", "g", "defs", "style", "title", "desc", "rect", "circle", "ellipse", "line",
  "path", "polyline", "polygon", "text", "tspan", "pattern", "clipPath", "mask",
  "linearGradient", "radialGradient", "stop", "marker", "image", "symbol", "use",
  "filter", "feGaussianBlur", "feOffset", "feBlend", "feColorMatrix", "feMerge",
  "feMergeNode", "feFlood", "feComposite", "feTurbulence", "feDisplacementMap", "foreignObject",
  "animate", "animateTransform", "animateMotion", "mpath", "set",
]);

/** Every element name in the string, ignoring comments and CDATA. */
function tagsOf(svg) {
  const clean = svg.replace(/<!--[\s\S]*?-->/g, "").replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, "");
  return [...clean.matchAll(/<\s*\/?\s*([A-Za-z][\w:-]*)/g)].map((m) => m[1]);
}

/** A staged draft, so the gate can run before the world is published. */
function readDraft(id) {
  const file = join(ROOT, ".drafts", id, "world.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
}

function resolve(id, draft) {
  if (draft) return { shape: "multi-panel", id, theme: draft.theme ?? "github-dark", spec: draft };
  if (panelsFor(id)) return { shape: "multi-panel", id, theme: themeFor(id) ?? "github-dark" };
  for (const file of CANVAS_FILES) {
    const source = readFileSync(join(COLLECTIONS, file), "utf8");
    if (/export const PANELS|_PANELS/.test(source)) continue; // a world, not a canvas
    if (!new RegExp(`case\\s+"${id}":`).test(source)) continue;
    const first = (/export function renderTemplate\(([^)]*)\)/.exec(source)?.[1] ?? "").split(",")[0].trim();
    const letter = file.match(/collection-([a-z]+)/)[1];
    return { shape: "single-canvas", id, file, firstParam: first, letter, theme: themeHint(source, id) };
  }
  return null;
}

/** The theme a canvas was authored with, from its own section comment. */
function themeHint(source, id) {
  const block = new RegExp(`\\* \\d+\\. [^\\n]*\\(\\w+ · (\\w+)`).exec(source);
  return block ? block[1] : "github-dark";
}

async function loadCanvas(target) {
  const mod = await import(`file://${join(COLLECTIONS, target.file).replace(/\\/g, "/")}`);
  target.render = target.firstParam === "collection"
    ? (profile, theme, variant) => mod.renderTemplate(target.letter, target.id, profile, theme)
    : (profile, theme) => mod.renderTemplate(target.id, profile, theme);
  return target;
}

/** Panels of a world, including its card layouts. */
function worldPanels(id, theme, spec) {
  const panels = spec ? kitPanels(spec) : panelsFor(id);
  const out = [];
  for (const [name, render, , , cards, kind] of panels) {
    if (cards) {
      for (let index = 0; index < 4; index += 1) {
        const repo = PLACEHOLDER.pinnedRepos[index] ?? PLACEHOLDER.pinnedRepos[0];
        out.push({
          name: `card-0${index + 1}`,
          run: (profile, variant) =>
            (kind ?? "ticket") === "card"
              ? render(repo, index, profile, theme, variant)
              : render(repo, index, theme, variant),
        });
      }
      continue;
    }
    out.push({ name, run: (profile, variant) => render(profile, theme, variant) });
  }
  return out;
}

/** The assembly layer: <picture> pair, width ladder, cache token, alt text. */
function assemblyCheck(id) {
  const source = readFileSync(BUILDER, "utf8");
  const blocks = [...source.matchAll(/<picture>[\s\S]*?<\/picture>/g)]
    .map((m) => m[0])
    .filter((block) => block.includes(`/sections/${id}/`));

  if (blocks.length) {
    const bad = blocks.filter(
      (block) =>
        !/<source[^>]*prefers-color-scheme: light[^>]*srcset="[^"]+\.svg\?v=\d+"/.test(block) ||
        !/<img[^>]*src="[^"]+\.svg\?v=\d+"/.test(block) ||
        !/<img[^>]*alt="[^"]+"/.test(block) ||
        !/<img[^>]*width="[^"]+"/.test(block) ||
        block.indexOf("<source") > block.indexOf("<img"),
    );
    return bad.length
      ? { ok: false, detail: `${bad.length}/${blocks.length} literal picture blocks miss order, width, alt or v=` }
      : { ok: true, detail: `${blocks.length} literal picture blocks` };
  }

  const helper = /const worldPicture[\s\S]*?;/.exec(source)?.[0] ?? "";
  const generated =
    /<source[^>]*prefers-color-scheme: light[^>]*srcset=/.test(helper) &&
    /<img[^>]*width=/.test(helper) &&
    /alt=/.test(helper) &&
    /\?v=/.test(helper) &&
    helper.indexOf("<source") < helper.indexOf("<img");
  return { ok: generated, detail: generated ? "generated by worldPicture()" : "no assembly block found" };
}

async function check(id, draft) {
  const target = resolve(id, draft);
  if (!target) return { id, shape: "unknown", checks: [{ name: "resolve", ok: false, detail: "no world or canvas with that id" }] };

  const checks = [];
  const add = (name, ok, detail) => checks.push({ name, ok, detail });
  const renders = [];

  if (target.shape === "single-canvas") await loadCanvas(target);

  const units = target.shape === "multi-panel"
    ? worldPanels(id, target.theme, target.spec)
    : [{ name: id, run: (profile, variant) => target.render(profile, target.theme, variant) }];

  for (const [label, profile] of Object.entries(PROFILES)) {
    let failed = null;
    for (const unit of units) {
      try {
        const svg = unit.run(profile, "dark");
        if (typeof svg !== "string" || !svg.trim()) throw new Error("empty output");
        if (label === "normal") renders.push(svg);
      } catch (error) {
        failed = `${unit.name}: ${error.message}`;
        break;
      }
    }
    add(`render:${label}`, !failed, failed ?? `${units.length} unit(s)`);
  }

  const svg = renders.join("\n");
  const opens = (svg.match(/<svg\b/g) ?? []).length;
  const closes = (svg.match(/<\/svg>/g) ?? []).length;
  add("svg:root", opens === units.length && closes === units.length, `${opens} open / ${closes} close for ${units.length} panels`);
  add("svg:viewBox", (svg.match(/viewBox="0 0 [\d.]+ [\d.]+"/g) ?? []).length === units.length, "one viewBox per panel");
  add("svg:numbers", !/\b(NaN|undefined|Infinity)\b/.test(svg), "no NaN/undefined/Infinity");
  add("svg:entities", !/&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);)/i.test(svg), "no raw ampersand");

  const unknown = [...new Set(tagsOf(svg))].filter((tag) => !SAFE_TAGS.has(tag));
  add("svg:tags", unknown.length === 0, unknown.length ? `unknown tags: ${unknown.slice(0, 6).join(", ")}` : "all tags allowlisted");

  let hostileBad = null;
  for (const unit of units) {
    try {
      const out = unit.run(HOSTILE, "dark");
      const breakout = /"\s+on[a-z]+\s*=/i.test(out);
      const rawTag = /<(script|iframe|img)\b/i.test(out.replace(/<image\b/g, ""));
      if (breakout || rawTag) {
        hostileBad = `${unit.name}: ${breakout ? "attribute breakout" : "raw tag"}`;
        break;
      }
    } catch (error) {
      hostileBad = `${unit.name}: threw ${error.message}`;
      break;
    }
  }
  add("escape:hostile", !hostileBad, hostileBad ?? "no breakout on hostile profile");

  add("a11y:role", (svg.match(/role="img"/g) ?? []).length === units.length, "role=img on every panel");
  add("a11y:aria", (svg.match(/aria-label="[^"]+"/g) ?? []).length === units.length, "non-empty aria-label on every panel");

  const animated = /<animate\b|@keyframes|animation:/.test(svg);
  const guarded = /prefers-reduced-motion/.test(svg);
  add("motion:guard", !animated || guarded, animated ? (guarded ? "animation guarded" : "animation without guard") : "no animation");

  const biggest = Math.max(...renders.map((r) => Buffer.byteLength(r)), 0);
  add("size:budget", biggest <= SIZE_CAP, `${(biggest / 1024).toFixed(1)} KB of ${SIZE_CAP / 1024} KB`);

  if (target.shape === "multi-panel") {
    // The full theme matrix: render under every theme the project ships and hash
    // each result. A world that never paints with a slot a theme changes renders
    // two themes byte-identically — halloween and autumn differ only in accent-2,
    // so a world that ignores accent-2 collapses them. This replaces the old
    // two-theme swap check, which is a strict subset of it.
    const byTheme = new Map();
    let matrixBad = null;
    for (const theme of THEMES) {
      let text;
      try {
        text = worldPanels(id, theme, target.spec).map((unit) => unit.run(PLACEHOLDER, "dark")).join("\n");
      } catch (error) {
        matrixBad = `threw on ${theme}: ${error.message}`;
        break;
      }
      const key = createHash("sha1").update(text).digest("hex");
      if (!byTheme.has(key)) byTheme.set(key, []);
      byTheme.get(key).push(theme);
    }
    const dupes = [...byTheme.values()].filter((group) => group.length > 1);
    const detail = matrixBad ?? (dupes.length
      ? dupes.map((group) => {
        const [a, b] = group;
        const left = tokensFor(a, "dark");
        const right = tokensFor(b, "dark");
        const slots = Object.keys(left).filter((slot) => left[slot] !== right[slot]);
        return `${group.join(" = ")}${slots.length === 1 ? ` (only ${slots[0]} differs — ${slots[0]} never painted)` : ""}`;
      }).join(", ")
      : `${THEMES.length} themes, all distinct`);
    add("theme:matrix", !matrixBad && dupes.length === 0, detail);

    const assembly = assemblyCheck(id);
    add("assembly:picture", assembly.ok, assembly.detail);
  }

  const passed = checks.filter((c) => c.ok).length;
  return { id, shape: target.shape, checks, score: { passed, total: checks.length } };
}

const args = process.argv.slice(2);
const json = args.includes("--json");
const draftMode = args.includes("--draft");
const ids = args.includes("--all")
  ? [...ALL_WORLD_IDS, ...canvasIds()]
  : args.filter((arg) => !arg.startsWith("--"));

function canvasIds() {
  const seen = [];
  for (const file of CANVAS_FILES) {
    const source = readFileSync(join(COLLECTIONS, file), "utf8");
    if (!/export function renderTemplate/.test(source) || /export const PANELS|_PANELS/.test(source)) continue;
    for (const match of source.matchAll(/case\s+"([^"]+)":/g)) if (!seen.includes(match[1])) seen.push(match[1]);
  }
  return seen;
}

if (!ids.length) {
  console.error("usage: node tools/worlds/worldcheck.mjs <world|canvas> [--json] | --all [--json]");
  process.exit(2);
}

const results = [];
for (const id of ids) results.push(await check(id, draftMode ? readDraft(id) : null));

if (json) {
  console.log(JSON.stringify(results, null, 2));
} else if (results.length === 1) {
  const [result] = results;
  console.log(`${result.id} — ${result.shape}`);
  for (const item of result.checks) console.log(`  ${item.ok ? "PASS" : "FAIL"}  ${item.name.padEnd(20)} ${item.detail}`);
  console.log(`  ${result.score.passed}/${result.score.total} checks passed`);
} else {
  const width = Math.max(...results.map((r) => r.id.length), 4);
  console.log(`${"id".padEnd(width)}  shape         score  failures`);
  for (const result of results) {
    const failed = result.checks.filter((c) => !c.ok).map((c) => c.name);
    console.log(
      `${result.id.padEnd(width)}  ${result.shape.padEnd(13)} ${String(`${result.score.passed}/${result.score.total}`).padStart(5)}  ${failed.join(", ") || "-"}`,
    );
  }
  const clean = results.filter((r) => r.score.passed === r.score.total).length;
  const byShape = results.reduce((acc, r) => ({ ...acc, [r.shape]: (acc[r.shape] ?? 0) + 1 }), {});
  console.log(`\n${results.length} checked · ${clean} fully passing · ${JSON.stringify(byShape)}`);
}

const failedAny = results.some((r) => r.score.passed !== r.score.total);
process.exit(failedAny ? 1 : 0);
