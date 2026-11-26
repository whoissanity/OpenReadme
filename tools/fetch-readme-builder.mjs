/**
 * Refreshes the README Studio catalog and its preview assets from the live site.
 *
 * The builder's own endpoint returns all 78 templates with their generated
 * markdown, metadata and preview asset paths; the sample profile defaults to
 * `antfu`, which is the profile the live page previews before you type one.
 *
 * Usage: node tools/fetch-readme-builder.mjs [username]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const ORIGIN = "https://www.gitskins.com";
const username = process.argv[2] ?? "antfu";
const endpoint = `${ORIGIN}/api/onboarding/templates?username=${encodeURIComponent(username)}`;

const response = await fetch(endpoint);
if (!response.ok) throw new Error(`${endpoint} -> ${response.status} ${response.statusText}`);
const payload = await response.json();

// Upstream sometimes ships a light <source> whose URL is the dark one (`mode=dark`),
// so light-mode readers get the dark artwork. The same endpoint serves a distinct
// light SVG for `mode=light`, so normalise every light source here rather than
// hand-patching the generated catalog.
for (const template of payload.templates) {
  template.markdown = template.markdown.replace(/<source\b[^>]*>/gi, (tag) =>
    /prefers-color-scheme:\s*light/i.test(tag) ? tag.replace(/mode=dark\b/, "mode=light") : tag,
  );
}

writeFileSync("src/data/readme-templates.json", `${JSON.stringify(payload)}\n`);

const assets = [
  ...new Set(
    payload.templates
      .map((template) => template.previewAsset?.split("?")[0])
      .filter(Boolean),
  ),
];

let downloaded = 0;
for (const asset of assets) {
  const file = await fetch(`${ORIGIN}${asset}`);
  if (!file.ok) {
    console.warn(`skip ${asset} (${file.status})`);
    continue;
  }
  const target = join("public", asset);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, Buffer.from(await file.arrayBuffer()));
  downloaded += 1;
}

console.log(`${payload.templates.length} templates -> src/data/readme-templates.json`);
console.log(`${downloaded}/${assets.length} preview assets -> public/`);
