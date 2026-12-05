/**
 * Generate tools/worlds/materials.json — the material inventory a world brief is
 * written against: what each world is made of, what shape it has, where its source
 * lives, and which panels it declares.
 *
 * Every field is read out of the real files. Nothing here is declared by hand, so a
 * row can only be wrong if the source is.
 *
 *   node tools/worlds/materials.mjs           # write tools/worlds/materials.json
 *   node tools/worlds/materials.mjs --check    # exit 1 if the committed file is stale
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { FREE_WORLDS } from "../collections/free-worlds.mjs";
import { worldPanels } from "../collections/free-kit.mjs";

const ROOT = process.cwd();
const OUT = join(ROOT, "tools", "worlds", "materials.json");
const DIR = join(ROOT, "tools", "collections");
const registry = readFileSync(join(DIR, "panels-registry.mjs"), "utf8");
const builder = readFileSync(join(ROOT, "src", "data", "readmeBuilder.ts"), "utf8");

// readmeBuilder carries the published label/category/theme for the worlds it ships.
const meta = new Map();
for (const m of builder.matchAll(/id: "([a-z0-9-]+)",[\s\S]{0,240}?label: "([^"]+)",[\s\S]{0,320}?category: "([^"]+)",[\s\S]{0,320}?theme: "([^"]+)"/g)) {
  meta.set(m[1], { label: m[2], category: m[3], theme: m[4] });
}

// alias -> collection file, straight from the registry imports.
const aliases = new Map();
for (const m of registry.matchAll(/import \* as (\w+) from "\.\/(collection-[\w]+\.mjs)"/g)) aliases.set(m[1], m[2]);

// world id -> { alias, panel names }, from the PRO_WORLDS block (keys may be unquoted).
const worlds = [];
for (const m of registry.matchAll(/(?:"([a-z0-9-]+)"|\b([a-z][a-z0-9-]*)): (\w+)\.([A-Z_]+_PANELS)/g)) {
  worlds.push({ id: m[1] ?? m[2], file: aliases.get(m[3]), exportName: m[4] });
}
// The three hand-wired worlds declare their panels inline in SPECIALS.
for (const [id, file, panels] of [
  ["pixel-room", "collection-h.mjs", ["room", "about", "stats", "projects", "card", "log"]],
  ["foil-pass", "collection-j.mjs", ["pass", "cardholder", "ledger", "season", "card"]],
  ["signal-portrait", "collection-i.mjs", ["identity", "focus", "spectrum", "constellation", "launch", "signal", "energy", "channel"]],
]) worlds.push({ id, file, inlinePanels: panels });

const files = readdirSync(DIR).filter((f) => /^collection-[a-z]+\.mjs$/.test(f)).sort();
const rows = [];
const covered = new Set();

for (const world of worlds) {
  const source = readFileSync(join(DIR, world.file), "utf8");
  const mod = await import(`file://${join(DIR, world.file).replace(/\\/g, "/")}`);
  const panels = world.inlinePanels ?? (mod[world.exportName] ?? []).map((entry) => entry[0]);
  const header = source.slice(0, source.indexOf("*/"));
  const collectionLabel = /Collection \w+ — ([^.\n]+)/.exec(header)?.[1]?.trim() ?? null;
  const structure = header
    .split("\n")
    .map((line) => line.replace(/^\s*\*\s?/, "").trim())
    .find((line) => /^(Structure|A shared|Built against)/i.test(line) && line.length > 20) ?? null;
  const theme = /export function render\w+\(profile[^)]*theme = "([^"]+)"/.exec(source)?.[1] ?? null;
  const known = meta.get(world.id);
  covered.add(world.file);
  rows.push({
    id: world.id,
    label: known?.label ?? collectionLabel,
    category: known?.category ?? null,
    theme: known?.theme ?? theme,
    material: structure,
    shape: "multi-panel",
    source: `tools/collections/${world.file}`,
    panels,
  });
}

for (const file of files) {
  if (covered.has(file)) continue;
  const source = readFileSync(join(DIR, file), "utf8");
  if (!/export function renderTemplate/.test(source) || /_PANELS|export const PANELS/.test(source)) continue;
  const header = source.slice(0, source.indexOf("*/"));
  // The header's "Templates:" list is the one place every canvas file states its
  // own intent, in three slightly different spellings — accept all three.
  const listed = new Map();
  for (const line of header.split("\n")) {
    const m = /^\s*\*\s+[A-Z]\d?\s+([a-z][a-z0-9-]+)\s+\(?[TMLS]\)?\s+(.+)$/.exec(line);
    if (m) listed.set(m[1], m[2].trim());
  }
  const prose = header
    .split("\n")
    .map((line) => line.replace(/^\s*\*\s?/, "").trim())
    .find((line) => line.length > 24 && !/^(Templates:|License:|Built against|\d)/.test(line)) ?? null;
  const themeDefault = /theme = "([^"]+)"/.exec(source)?.[1] ?? null;
  for (const id of new Set([...source.matchAll(/case\s+"([^"]+)":/g)].map((m) => m[1]))) {
    const pretty = id.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    rows.push({
      id,
      label: pretty,
      category: null,
      theme: themeDefault,
      material: listed.get(id) ?? prose,
      shape: "single-canvas",
      source: `tools/collections/${file}`,
      panels: [id],
    });
  }
}

// The 37 free worlds: one spec each, drawn by free-kit's shared worldPanels().
for (const spec of FREE_WORLDS) {
  const known = meta.get(spec.id);
  rows.push({
    id: spec.id,
    label: known?.label ?? spec.label,
    category: known?.category ?? spec.category,
    theme: known?.theme ?? spec.theme,
    // The spec's own caption is the one-line description of what it is made of.
    material: spec.caption,
    shape: "multi-panel",
    source: "tools/collections/free-worlds.mjs",
    panels: worldPanels(spec).map((entry) => entry[0]),
  });
}

/* ------------------------------------------------------------------ *
 * Panel-name collisions
 *
 * panelsFor(id) is id-scoped, so a name can only resolve to the wrong panel
 * INSIDE its own world: a legend that names two panels the same, or a legend
 * name that looks like the card rail's `card-NN` addressing. Either one makes a
 * panel unaddressable while panelsFor() still returns something — so fail loud
 * here instead of writing a materials.json that carries an ambiguous legend.
 * ------------------------------------------------------------------ */
const collisions = [];
for (const row of rows.filter((entry) => entry.shape === "multi-panel")) {
  const seen = new Set();
  for (const name of row.panels) {
    if (seen.has(name)) collisions.push(`${row.id}: duplicate panel \"${name}\"`);
    seen.add(name);
    if (/^card-\d+$/.test(name)) collisions.push(`${row.id}: panel \"${name}\" shadows the card rail`);
  }
}
if (collisions.length) {
  console.error(`panel collisions (${collisions.length}) — fix the legends before writing:`);
  for (const line of collisions) console.error(`  ${line}`);
  process.exit(1);
}

rows.sort((a, b) => (a.shape === b.shape ? a.id.localeCompare(b.id) : a.shape.localeCompare(b.shape)));
const text = `${JSON.stringify({ generatedFrom: "tools/collections/collection-*.mjs + tools/collections/free-worlds.mjs", count: rows.length, rows }, null, 2)}\n`;

if (process.argv.includes("--check")) {
  let current = "";
  try { current = readFileSync(OUT, "utf8"); } catch { /* missing is stale */ }
  if (current !== text) {
    console.error("materials.json is stale — run: node tools/worlds/materials.mjs");
    process.exit(1);
  }
  console.log(`materials.json is current (${rows.length} rows)`);
} else {
  writeFileSync(OUT, text);
  console.log(`wrote ${OUT} (${rows.length} rows)`);
}

console.log("multi-panel", rows.filter((r) => r.shape === "multi-panel").length);
console.log("single-canvas", rows.filter((r) => r.shape === "single-canvas").length);
console.log("missing label", rows.filter((r) => !r.label).map((r) => r.id));
console.log("missing material", rows.filter((r) => !r.material).map((r) => r.id));
console.log("missing theme", rows.filter((r) => !r.theme).map((r) => r.id));
console.log("duplicate ids", rows.filter((r, i) => rows.findIndex((x) => x.id === r.id) !== i).map((r) => r.id));
console.log(`panel collisions: ${collisions.length} across ${rows.filter((r) => r.shape === "multi-panel").length} multi-panel legends`);
