/**
 * Render antfu's real profile into the eight deck worlds' hero panels, as
 * static SVGs for the landing page.
 *
 * The gallery normally ships with a deliberately-generic placeholder profile so
 * a panel is a picture of the world, not of a person. But the hero deck is the
 * product's front door: it should look populated and realistic, so this draws
 * the eight featured hero panels from Anthony Fu's real sample profile (the
 * same one the live preview shows) and writes them alongside the placeholder
 * panels as `<hero>.antfu.svg`. The placeholder samples are untouched; only the
 * deck's `preview` pointers change to the `.antfu.svg` files.
 *
 * Run: node tools/collections/render-antfu-decks.mjs
 */
import { writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { panelFor, themeFor } from "./panels-registry.mjs";

const ROOT = "public/sections";

const payload = JSON.parse(readFileSync("src/data/readme-templates.json", "utf8"));

let portrait = null;
try {
  portrait = JSON.parse(readFileSync(join("tools", "collections", "_data", "pixel-portrait.json"), "utf8"));
} catch {
  console.log("note: pixel-portrait.json missing, avatars draw empty");
}

/** Anthony Fu's calendar, captured 2026-11-27: the last 26 weekly columns. */
const WEEKS_26 = [
  "0012111", "0101110", "0101000", "0112110", "1111110", "0101110", "0122120", "0134221", "0112120",
  "0211210", "0211221", "1212311", "1112211", "1122221", "0131420", "1244120", "0101020", "0111210",
  "0322110", "0132220", "0123121", "0123211", "1211211", "1141110", "1111111", "1013120",
];

const ANTFU = {
  ...payload.profile,
  handle: payload.username,
  weeks: WEEKS_26,
  contributions: 4032,
  streak: 4,
  bestStreak: 27,
  avatarGrid: portrait?.grid,
};

/** The eight deck worlds and their hero panel names (the `<name>-dark.svg` file). */
const DECKS = [
  ["night-line", "map"],
  ["quest-sheet", "sheet"],
  ["reef-tank", "tank"],
  ["tape-deck", "tape"],
  ["data-broadsheet", "masthead"],
  ["neon-blocks", "skyline"],
  ["orbit-chart", "orbits"],
  ["broadcast-set", "set"],
];

let wrote = 0;
for (const [id, panel] of DECKS) {
  const theme = themeFor(id) ?? "github-dark";
  const entry = panelFor(id, panel);
  if (!entry) {
    console.error(`SKIP ${id}/${panel}: no renderer`);
    continue;
  }
  const svg =
    entry.kind === "card"
      ? entry.render(ANTFU.pinnedRepos[entry.index] ?? ANTFU.pinnedRepos[0], entry.index, ANTFU, theme, "dark")
      : entry.render(ANTFU, theme, "dark");
  if (typeof svg !== "string" || !svg.startsWith("<svg")) {
    console.error(`SKIP ${id}/${panel}: renderer returned no SVG`);
    continue;
  }
  writeFileSync(join(ROOT, id, `${panel}.antfu.svg`), svg);
  wrote += 1;
  console.log(`  antfu  ${id}/${panel}.antfu.svg`);
}
console.log(`\nwrote ${wrote}/${DECKS.length} antfu hero panels -> public/sections/<world>/<hero>.antfu.svg`);
process.exit(wrote === DECKS.length ? 0 : 1);
