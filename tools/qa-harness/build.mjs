/**
 * QA harness — one page that renders every README template in all four states:
 * light/dark × 1280/375 wide.
 *
 *   node tools/qa-harness/build.mjs        # writes public/qa-harness.html
 *   node tools/qa-harness/check.mjs        # headless audit of that page
 *
 * Why not `<picture>` media queries: a page showing light and dark panes side by
 * side cannot let `prefers-color-scheme` decide per pane — it is a document-level
 * media feature. So each pane carries an explicit theme class, and for light
 * panes the <img> is repointed at the <picture>'s light <source>, because
 * src/lib/markdown.ts deliberately drops <source> elements.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { renderReadme } from "../../src/lib/markdown.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "public", "qa-harness.html");
const WIDTHS = [1280, 375];
const THEMES = ["light", "dark"];

/**
 * Point every <picture>'s <img> at the light <source>, so a light pane shows the
 * light artwork. Templates without a light source are returned untouched.
 */
export function lightImages(markdown) {
  return markdown.replace(/<picture\b[\s\S]*?<\/picture>/gi, (block) => {
    const lightSource =
      /<source\b[^>]*media=["'][^"']*prefers-color-scheme:\s*light[^"']*["'][^>]*srcset=["']([^"']+)["']/i.exec(
        block,
      ) ??
      /<source\b[^>]*srcset=["']([^"']+)["'][^>]*media=["'][^"']*prefers-color-scheme:\s*light[^"']*["']/i.exec(
        block,
      );
    if (!lightSource) return block;
    return block.replace(/(<img\b[^>]*\bsrc=["'])[^"']*(["'])/i, `$1${lightSource[1]}$2`);
  });
}

const CSS = `
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body {
    margin: 0; background: #f6f8fa; color: #1f2328;
    font: 13px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }
  header.bar {
    position: sticky; top: 0; z-index: 10;
    display: flex; flex-wrap: wrap; gap: 18px; align-items: center;
    padding: 10px 16px; background: #fff; border-bottom: 1px solid #d0d7de;
  }
  header.bar h1 { font-size: 15px; margin: 0; }
  header.bar label { display: inline-flex; gap: 6px; align-items: center; cursor: pointer; }
  header.bar .meta { color: #656d76; margin-left: auto; font-variant-numeric: tabular-nums; }
  nav.index { padding: 8px 16px; background: #fff; border-bottom: 1px solid #d0d7de; }
  nav.index a { display: inline-block; margin: 2px 4px 2px 0; color: #0969da; text-decoration: none; }
  nav.index a:hover { text-decoration: underline; }
  main { padding: 16px; }
  section.tpl { margin: 0 0 28px; background: #fff; border: 1px solid #d0d7de; border-radius: 8px; }
  section.tpl > h2 {
    margin: 0; padding: 10px 14px; font-size: 13px;
    border-bottom: 1px solid #d0d7de; display: flex; gap: 10px; align-items: baseline;
  }
  section.tpl > h2 code { font-size: 12px; }
  section.tpl > h2 .pill {
    font-size: 11px; font-weight: 600; padding: 1px 7px; border-radius: 999px;
    background: #eef1f4; color: #57606a;
  }
  .panes { display: flex; gap: 12px; padding: 12px; overflow-x: auto; align-items: flex-start; }
  .pane { flex: 0 0 auto; border: 1px solid #d0d7de; border-radius: 6px; overflow: hidden; }
  .pane > .cap {
    font: 600 10px/1 ui-monospace, SFMono-Regular, Menlo, monospace;
    text-transform: uppercase; letter-spacing: .06em;
    padding: 5px 8px; background: #eef1f4; color: #57606a;
  }
  .pane > .doc { padding: 32px 24px; overflow-wrap: break-word; }
  .pane[data-w="375"] > .doc { padding: 20px 14px; }
  .pane[data-t="light"] { background: #ffffff; }
  .pane[data-t="dark"] { background: #0d1117; }
  .pane[data-t="light"] > .cap { background: #eef1f4; color: #57606a; }
  .pane[data-t="dark"] > .cap { background: #21262d; color: #8b949e; }

  /* README document, themed by pane */
  .pane[data-t="light"] > .doc { --fg: #1f2328; --muted: #59636e; --border: #d1d9e0; --code: #f6f8fa; --link: #0969da; }
  .pane[data-t="dark"]  > .doc { --fg: #e6edf3; --muted: #9198a1; --border: #3d444d; --code: #161b22; --link: #4493f8; }
  .doc { color: var(--fg); }
  .doc > :first-child { margin-top: 0; }
  .doc h1, .doc h2, .doc h3, .doc h4, .doc h5, .doc h6 {
    margin: 24px 0 12px; font-weight: 600; line-height: 1.25;
    padding-bottom: .3em; border-bottom: 1px solid var(--border);
  }
  .doc h1 { font-size: 2em; }
  .doc h2 { font-size: 1.5em; }
  .doc h3 { font-size: 1.25em; }
  .doc p, .doc ul, .doc ol, .doc blockquote, .doc table, .doc pre { margin: 0 0 16px; }
  .doc ul, .doc ol { padding-left: 2em; }
  .doc a { color: var(--link); text-decoration: none; }
  .doc a:hover { text-decoration: underline; }
  .doc blockquote { padding: 0 1em; border-left: .25em solid var(--border); color: var(--muted); }
  .doc hr { height: .25em; padding: 0; margin: 24px 0; border: 0; background: var(--border); }
  .doc code { font: 85%/1.45 ui-monospace, SFMono-Regular, Menlo, monospace;
    background: var(--code); padding: .2em .4em; border-radius: 6px; }
  .doc pre { background: var(--code); padding: 16px; border-radius: 6px; overflow: auto; }
  .doc pre code { padding: 0; background: none; }
  .doc table { border-collapse: collapse; border-spacing: 0; display: block; max-width: 100%; overflow: auto; }
  .doc th, .doc td { border: 1px solid var(--border); padding: 6px 13px; }
  .doc img { max-width: 100%; height: auto; border: 0; }
  .doc sub { color: var(--muted); }
  .doc details { margin: 0 0 16px; }
  .doc summary { cursor: pointer; }

  /* filters */
  body.hide-light .pane[data-t="light"],
  body.hide-dark .pane[data-t="dark"],
  body.hide-1280 .pane[data-w="1280"],
  body.hide-375 .pane[data-w="375"] { display: none; }
`;

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function pane({ id, theme, width, html }) {
  return `      <div class="pane" data-t="${theme}" data-w="${width}" data-tpl="${esc(id)}" style="width:${width}px">
        <div class="cap">${width} · ${theme}</div>
        <div class="doc">${html}</div>
      </div>`;
}

export function buildHarnessHtml(templates) {
  const sections = templates
    .map((template) => {
      const dark = renderReadme(template.markdown);
      const light = renderReadme(lightImages(template.markdown));
      const panes = [];
      for (const width of WIDTHS) {
        for (const theme of THEMES) {
          panes.push(pane({ id: template.id, theme, width, html: theme === "light" ? light : dark }));
        }
      }
      return `  <section class="tpl" id="t-${esc(template.id)}">
    <h2><code>${esc(template.id)}</code> ${esc(template.label ?? "")}
      <span class="pill">${esc(template.category ?? "")}</span>
      <span class="pill">${esc(template.theme ?? "")}</span></h2>
    <div class="panes">
${panes.join("\n")}
    </div>
  </section>`;
    })
    .join("\n");

  const index = templates
    .map((t) => `<a href="#t-${esc(t.id)}">${esc(t.id)}</a>`)
    .join("");

  const paneCount = templates.length * WIDTHS.length * THEMES.length;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>README QA harness — ${templates.length} templates × light/dark × 1280/375</title>
<style>${CSS}</style>
</head>
<body>
<header class="bar">
  <h1>README QA harness</h1>
  <label><input type="checkbox" id="f-light" checked> light</label>
  <label><input type="checkbox" id="f-dark" checked> dark</label>
  <label><input type="checkbox" id="f-1280" checked> 1280</label>
  <label><input type="checkbox" id="f-375" checked> 375</label>
  <span class="meta">${templates.length} templates · ${paneCount} panes</span>
</header>
<nav class="index">${index}</nav>
<main>
${sections}
</main>
<script>
  for (const key of ["light", "dark", "1280", "375"]) {
    const box = document.getElementById("f-" + key);
    const apply = () => document.body.classList.toggle("hide-" + key, !box.checked);
    box.addEventListener("change", apply);
    apply();
  }
</script>
</body>
</html>`;
}

function main() {
  const payload = JSON.parse(readFileSync(join(ROOT, "src", "data", "readme-templates.json"), "utf8"));
  const templates = payload.templates ?? payload;
  mkdirSync(dirname(OUT), { recursive: true });
  const html = buildHarnessHtml(templates);
  writeFileSync(OUT, html, "utf8");
  const kb = (Buffer.byteLength(html) / 1024).toFixed(0);
  console.log(
    `qa harness → public/qa-harness.html (${kb} KB, ${templates.length} templates, ` +
      `${templates.length * 4} panes: light/dark × 1280/375)`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
