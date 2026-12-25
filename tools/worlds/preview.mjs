#!/usr/bin/env node
/**
 * world preview — one world id in, one README preview out.
 *
 *   node tools/worlds/preview.mjs y2k-terminal
 *
 * Writes `worlds/<id>/preview.html`: one self-contained file (every panel inlined
 * as a data URI, no server and no subresources) that shows the real rendered
 * SVGs, laid out by `readme.mjs` in the same `<picture>` pairs and 100%/49%
 * width ladder the builder's markdown uses:
 *
 *   1. GitHub light and GitHub dark, on GitHub's own backgrounds and body font
 *      at its ~1012px content width — what a visitor sees after the paste.
 *   2. Our site's preview chrome (README Studio: paper, frame, README.md head).
 *   Each context at 1280 and 375.
 *
 * Hero-first drafts show the hero alone: a panel whose SVG pair is not on disk
 * is dropped from the markdown before it is drawn, so nothing is faked. The
 * only labels sit outside the rendered README.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { FREE_WORLDS } from "../collections/free-worlds.mjs";
import { readmeMarkdown } from "./readme.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const id = String(process.argv[2] ?? "").trim();
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) {
  console.log("\n  usage: node tools/worlds/preview.mjs <world-id>\n");
  process.exit(1);
}
const die = (message) => {
  console.error(`\n  ${message}\n`);
  process.exit(1);
};
const load = (path) => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
};
const escape = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const draft = join(ROOT, ".drafts", id);
const spec = load(join(draft, "world.json")) ?? FREE_WORLDS.find((world) => world.id === id);
if (!spec) die(`unknown world "${id}" — no .drafts/${id}/world.json and no FREE_WORLDS row`);

// Published worlds carry no draft: their markdown is written from the sample
// profile in src/data/readmeBuilder.ts, so preview them with that same profile.
const sampleProfile = () => {
  const payload = load(join(ROOT, "src", "data", "readme-templates.json"));
  const profile = payload.profile;
  return {
    ...profile,
    handle: payload.username,
    contributions: profile.totalContributions,
    streak: 4,
    bestStreak: 27,
  };
};
const profile = load(join(draft, "profile.json")) ?? sampleProfile();

const svgDir = [join(draft, "sections"), join(ROOT, "public", "sections", id)].find(
  (dir) => existsSync(dir) && statSync(dir).isDirectory(),
);
if (!svgDir) die(`no rendered panels for "${id}" — run press hero or press new first`);

const uris = new Map();
const dataUri = (name, variant) => {
  const key = `${name}-${variant}`;
  if (!uris.has(key)) {
    const file = join(svgDir, `${key}.svg`);
    uris.set(key, existsSync(file) ? `data:image/svg+xml;base64,${readFileSync(file).toString("base64")}` : null);
  }
  return uris.get(key);
};

// A section is drawn only when both variants of every panel in it exist.
const MARKDOWN_IMG = /\/sections\/[^/"\s]+\/([a-z0-9-]+)-(?:light|dark)\.svg\?v=1/g;

const blocks = readmeMarkdown(spec, profile)
  .split(/\n\n+/)
  .map((block) => block.trim())
  .filter(Boolean);
const drawn = blocks.filter((block) =>
  [...block.matchAll(MARKDOWN_IMG)].every((match) => dataUri(match[1], "dark") && dataUri(match[1], "light")),
);
if (!drawn.length) die(`no panel marked up in ${relative(ROOT, svgDir).replace(/\\/g, "/")} — nothing to preview`);

// The signature line promises the whole world; leave it off while sections are
// still missing, so a hero-only preview reads as one hero and nothing else.
const complete = drawn.length === blocks.length;
const shown = complete ? drawn : drawn.filter((block) => !/made with/.test(block));

// Each context pins one variant into both the <source> and the <img>, so the
// reader's OS colour scheme cannot swap the artwork inside a labelled context.
const pin = (block, variant) => block.replace(MARKDOWN_IMG, (_match, name) => dataUri(name, variant));
const body = (variant) =>
  shown
    .map((block) => {
      const html = pin(block, variant);
      const pictures = (block.match(/<picture>/g) ?? []).length;
      if (!pictures) return `<p class="sub">${html}</p>`;
      return pictures > 1 ? `<div class="row">${html}</div>` : `<div class="pic">${html}</div>`;
    })
    .join("\n");

const WIDTHS = [1280, 375];
const github = (variant, width) => `<section>
  <p class="label">GitHub — ${variant} — ${width}px</p>
  <div class="stage gh-stage" style="width:${width}px"><div class="doc gh${variant === "dark" ? " is-dark" : ""}">
    <div class="md${width < 500 ? " narrow" : ""}">${body(variant)}</div>
  </div></div>
</section>`;
const site = (variant, width) => `<section>
  <p class="label">Our site (README Studio) — ${variant} — ${width}px</p>
  <div class="stage site-stage" style="width:${width}px">
    <div class="box">
      <div class="box-head"><span class="path">${escape(profile.handle)} <b>/</b> README.md</span><span class="tabs"><span class="tab is-active">Preview</span><span class="tab">Code</span></span></div>
      <div class="doc${variant === "dark" ? " is-dark" : ""}">
        <div class="md${width < 500 ? " narrow" : ""}">${body(variant)}</div>
      </div>
    </div>
  </div>
</section>`;

const stages = [
  ...WIDTHS.flatMap((width) => [github("light", width), github("dark", width)]),
  ...WIDTHS.flatMap((width) => [site("light", width), site("dark", width)]),
].join("\n");

// Our site's own typeface, so the site frame is not a generic system stack.
const siteFont = readFileSync(join(ROOT, "public", "fonts", "archivo-latin.woff2")).toString("base64");

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escape(spec.id)} — README preview</title>
<style>
  @font-face { font-family: "Archivo"; src: url(data:font/woff2;base64,${siteFont}) format("woff2"); font-weight: 300 700; font-display: swap; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 24px 28px 72px; overflow-x: auto; background: #191a1d; color: #cfd0d2; font: 13px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif; }
  h1 { margin: 0 0 6px; font-size: 15px; font-weight: 600; color: #f0f1f2; }
  .note { margin: 0; max-width: 820px; color: #9aa0a6; }
  section { margin: 30px 0 0; }
  .label { margin: 0 0 10px; font: 600 12px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace; color: #9aa0a6; }
  .stage { max-width: none; }
  /* ---- the document: GitHub's markdown body ---- */
  .doc { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"; font-size: 16px; line-height: 1.5; }
  .gh { background: #ffffff; color: #1f2328; }
  .gh.is-dark { background: #0d1117; color: #e6edf3; }
  .doc .md { max-width: 1012px; margin: 0 auto; padding: 32px 45px; }
  .doc .md.narrow { padding: 16px; }
  .doc p { margin: 0; }
  .doc .pic { margin: 0 0 16px; }
  .doc .pic img { display: block; max-width: 100%; height: auto; }
  .doc .row { margin: 0 0 16px; }
  .doc .row picture { display: inline-block; width: 49%; vertical-align: top; }
  .doc .row picture img { display: block; width: 100%; height: auto; }
  .doc .sub { margin: 0 0 16px; }
  .doc sub { font-size: .75em; line-height: 0; position: relative; bottom: -.25em; vertical-align: baseline; }
  .doc a { text-decoration: none; }
  .gh a { color: #0969da; }
  .gh.is-dark a { color: #58a6ff; }
  /* ---- the site's preview chrome (README Studio) ---- */
  .site-stage { padding: 20px; background: #0b0a0e; font-family: "Archivo", ui-sans-serif, system-ui, sans-serif; }
  .site-stage .box { border: 1px solid #2e2839; border-radius: 6px; overflow: hidden; background: #ffffff; }
  .site-stage .box-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 12px; background: #15121b; border-bottom: 1px solid #2e2839; }
  .site-stage .path { font: 13px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace; color: #f4f1ea; }
  .site-stage .path b { color: #a29aad; font-weight: 400; }
  .site-stage .tabs { display: inline-flex; gap: 4px; }
  .site-stage .tab { padding: 4px 10px; border: 1px solid transparent; border-radius: 6px; font-size: 13px; color: #a29aad; }
  .site-stage .tab.is-active { background: #0d1117; border-color: #2e2839; color: #f4f1ea; font-weight: 600; }
  .site-stage .doc { font-size: 15.5px; line-height: 1.6; color: #1f2328; background: #ffffff; }
  .site-stage .doc.is-dark { color: #e6edf3; background: #0d1117; }
  .site-stage .doc .md { padding: 12px 10px 20px; }
</style></head>
<body>
  <h1>${escape(spec.label)} — README preview</h1>
  <p class="note">${complete ? "All six sections built." : `Hero only: about, four cards, skills, activity and the footer are not built yet.`} The images are the real rendered SVGs, in the order and widths the builder's markdown uses.</p>
${stages}
</body></html>`;

const out = join(ROOT, "worlds", id);
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "preview.html"), html);
const written = [...uris.values()].filter(Boolean).length;
console.log(`\n  ${spec.label} · ${spec.id} · ${complete ? "full world" : `${shown.length} of ${blocks.length} blocks`} · ${written} svg${written === 1 ? "" : "s"}`);
console.log(`  source   ${relative(ROOT, svgDir).replace(/\\/g, "/")}`);
console.log(`  preview  ${relative(ROOT, join(out, "preview.html")).replace(/\\/g, "/")}  (${Math.round(html.length / 1024)} KB, self-contained)\n`);
