/**
 * Re-render `public/sections/**` with the placeholder profile.
 *
 * The shipped samples were drawn from a captured real profile, so the gallery
 * and the pre-username preview showed a stranger's name, avatar and numbers.
 * This walks the files that already exist (their names are what the templates'
 * markdown points at), draws each one again from `_placeholder.mjs`, and checks
 * that no captured identity survived.
 *
 * Run: node tools/collections/render-placeholder-samples.mjs
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ALL_WORLD_IDS, panelFor } from "./panels-registry.mjs";
import { PLACEHOLDER } from "./_placeholder.mjs";

const ROOT = "public/sections";
const SOURCE = readFileSync("src/data/readmeBuilder.ts", "utf8");
const FREE = JSON.parse(readFileSync("src/data/free-worlds.json", "utf8"));
const DEFAULT_THEME = "github-dark";

/** The world's own theme, or the design colours would drift on regeneration. */
function themeFor(id) {
  const free = FREE.find((spec) => spec.id === id);
  if (free) return free.theme;
  const redrawn = new RegExp(`id: "${id}"[\\s\\S]{0,1200}?theme: "([a-z0-9-]+)"`).exec(SOURCE);
  if (redrawn) return redrawn[1];
  const batch = new RegExp(`\\["${id}", "[^"]*", "[^"]*", "([a-z0-9-]+)"`).exec(SOURCE);
  if (batch) return batch[1];
  return null;
}

const problems = [];
const themes = new Map();
let written = 0;

for (const id of ALL_WORLD_IDS) {
  const dir = join(ROOT, id);
  const theme = themeFor(id);
  themes.set(id, theme);
  if (!theme) problems.push(`${id}: no theme found`);

  for (const file of readdirSync(dir)) {
    const name = /^(.+)-(dark|light)\.svg$/.exec(file);
    if (!name) {
      problems.push(`${id}/${file}: unexpected file name`);
      continue;
    }
    const variant = name[2];
    const entry = panelFor(id, name[1]);
    if (!entry) {
      problems.push(`${id}/${file}: no renderer for panel "${name[1]}"`);
      continue;
    }

    const profile = { ...PLACEHOLDER, handle: PLACEHOLDER.handle };
    let svg;
    if (entry.kind === "card") {
      const repo = PLACEHOLDER.pinnedRepos[entry.index] ?? PLACEHOLDER.pinnedRepos[0];
      svg =
        entry.cardKind === "card"
          ? entry.render(repo, entry.index, profile, theme ?? DEFAULT_THEME, variant)
          : entry.render(repo, entry.index, theme ?? DEFAULT_THEME, variant);
    } else {
      svg = entry.render(profile, theme ?? DEFAULT_THEME, variant);
    }
    if (typeof svg !== "string" || !svg.startsWith("<svg")) {
      problems.push(`${id}/${file}: renderer returned no SVG`);
      continue;
    }
    writeFileSync(join(dir, file), svg);
    written += 1;
  }
}

const leaked = [];
for (const id of ALL_WORLD_IDS) {
  for (const file of readdirSync(join(ROOT, id))) {
    const body = readFileSync(join(ROOT, id, file), "utf8");
    for (const needle of ["Anthony Fu", "antfu", "Gifu"]) {
      if (body.includes(needle)) leaked.push(`${id}/${file} still contains "${needle}"`);
    }
  }
}

console.log(`rewrote ${written} sample panels across ${themes.size} worlds`);
if (problems.length) {
  console.log(`\n${problems.length} problems:`);
  for (const line of problems.slice(0, 20)) console.log(`  ${line}`);
}
console.log(`captured-identity leaks: ${leaked.length}`);
for (const line of leaked.slice(0, 10)) console.log(`  ${line}`);
process.exit(problems.length || leaked.length ? 1 : 0);
