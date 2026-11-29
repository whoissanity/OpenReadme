/**
 * Study the captured Pro templates: measure each panel's canvas, weight, palette,
 * motion and layer roles from the saved SVGs, then write one readable index.
 *
 * Run: node scripts/analyze-pro-templates.mjs
 * Reads:  export/pro/<slug>/{meta.json,markdown.md,assets/*.svg}
 * Writes: export/pro/analysis.json, export/pro/STUDY.md
 */
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const PRO = join(ROOT, "export", "pro");

const dirs = readdirSync(PRO).filter((name) => statSync(join(PRO, name)).isDirectory());

const analyseSvg = (svg) => {
  const attr = (name) => (svg.match(new RegExp(`${name}="([^"]+)"`)) || [])[1] || null;
  const width = Number(attr("width")) || null;
  const height = Number(attr("height")) || null;
  const colours = {};
  for (const match of svg.matchAll(/(?:fill|stroke|stop-color)="(#[0-9a-fA-F]{3,8})"/g)) {
    colours[match[1].toLowerCase()] = (colours[match[1].toLowerCase()] || 0) + 1;
  }
  const palette = Object.entries(colours)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([hex, n]) => `${hex}×${n}`);
  return {
    width,
    height,
    bytes: Buffer.byteLength(svg),
    elements: (svg.match(/<(rect|path|circle|line|text|tspan|g|polygon|ellipse|use|image)\b/g) || []).length,
    loops: (svg.match(/animation(-name)?:/g) || []).length,
    keyframes: (svg.match(/@keyframes/g) || []).length,
    reducedMotion: /prefers-reduced-motion/.test(svg),
    fonts: [...new Set([...svg.matchAll(/font-family="([^"]+)"/g)].map((m) => m[1]))].slice(0, 3),
    fontSizes: [...new Set([...svg.matchAll(/font-size="([^"]+)"/g)].map((m) => m[1]))].slice(0, 8),
    palette,
    images: (svg.match(/<image\b/g) || []).length,
    gradients: (svg.match(/<(linearGradient|radialGradient)\b/g) || []).length,
    filters: (svg.match(/<filter\b/g) || []).length,
    ariaLabel: attr("aria-label"),
  };
};

const rows = [];
for (const slug of dirs) {
  const dir = join(PRO, slug);
  const metaFile = join(dir, "meta.json");
  if (!existsSync(metaFile)) continue;
  const meta = JSON.parse(readFileSync(metaFile, "utf8"));
  const assetsDir = join(dir, "assets");
  const files = existsSync(assetsDir) ? readdirSync(assetsDir).filter((f) => f.endsWith(".svg")) : [];
  const panels = files.map((file) => {
    const svg = readFileSync(join(assetsDir, file), "utf8");
    return { file, ...analyseSvg(svg) };
  });
  const markdown = existsSync(join(dir, "markdown.md")) ? readFileSync(join(dir, "markdown.md"), "utf8") : "";
  rows.push({
    slug,
    label: meta.label,
    templateId: meta.template?.id || null,
    theme: meta.template?.theme || null,
    animated: meta.template?.animated ?? null,
    category: meta.template?.category || null,
    widths: [...new Set(panels.map((p) => p.width))],
    heights: [...new Set(panels.map((p) => p.height))],
    panelCount: panels.length,
    loops: panels.reduce((sum, p) => sum + p.loops, 0),
    bytes: panels.reduce((sum, p) => sum + p.bytes, 0),
    markdownBytes: markdown.length,
    words: markdown.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length,
    resources: [...new Set([...markdown.matchAll(/https:\/\/www\.gitskins\.com\/api\/(?:section|[a-z]+)\/([a-z0-9-]+)/g)].map((m) => m[1]))],
    markup: {
      picture: (markdown.match(/<picture>/g) || []).length,
      tables: (markdown.match(/<table/g) || []).length,
      details: (markdown.match(/<details/g) || []).length,
      badges: (markdown.match(/img\.shields\.io/g) || []).length,
      subs: (markdown.match(/<sub>/g) || []).length,
      mode: { light: (markdown.match(/mode=light/g) || []).length, dark: (markdown.match(/mode=dark/g) || []).length },
    },
    panels,
  });
}

rows.sort((a, b) => b.panelCount - a.panelCount);
writeFileSync(join(PRO, "analysis.json"), `${JSON.stringify(rows, null, 2)}\n`);

const totalPanels = rows.reduce((n, r) => n + r.panelCount, 0);
const lines = [];
lines.push("# GitSkins Pro templates — captured study index", "");
lines.push(`Captured ${rows.length} Pro templates, ${totalPanels} SVG panels, ${(rows.reduce((n, r) => n + r.bytes, 0) / 1e6).toFixed(1)} MB of panel art.`, "");
lines.push("Source: `https://www.gitskins.com/readme-builder?username=whoissanity`, one card at a time, markdown from the builder's own template payload, panels downloaded from the exact URLs the preview requested.", "");
lines.push("| template | id | theme | panels | canvas | loops | md bytes | markup |", "| --- | --- | --- | --- | --- | --- | --- | --- |");
for (const r of rows) {
  const canvas = `${r.widths.join("/")}×${r.heights.join("/")}`;
  const markup = `${r.markup.picture}picture ${r.markup.tables}tbl ${r.markup.subs}sub`;
  lines.push(
    `| ${r.label} | \`${r.templateId}\` | ${r.theme} | ${r.panelCount} | ${canvas} | ${r.loops} | ${r.markdownBytes} | ${markup} |`,
  );
}
lines.push("", "## Panel roles", "");
for (const r of rows) {
  lines.push(`### ${r.label} (\`${r.slug}\`)`, "");
  lines.push(`endpoints: ${r.resources.join(", ") || "—"}`, "");
  lines.push("| panel | canvas | elements | loops | fonts | palette |", "| --- | --- | --- | --- | --- | --- |");
  for (const p of r.panels) {
    lines.push(
      `| \`${p.file}\` | ${p.width}×${p.height} | ${p.elements} | ${p.loops} | ${p.fontSizes.join(" ")} | ${p.palette.slice(0, 4).join(" ")} |`,
    );
  }
  lines.push("");
}
writeFileSync(join(PRO, "STUDY.md"), `${lines.join("\n")}\n`);
console.log(`analysed ${rows.length} templates, ${totalPanels} panels -> export/pro/STUDY.md`);
