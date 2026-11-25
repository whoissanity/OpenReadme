/**
 * Preview harness — builds a self-contained 1586×992 HTML document that renders
 * a template's README through src/lib/markdown.ts and styles it like a GitHub
 * README document. The pipeline screenshots this at exactly 1586×992.
 *
 * The document is fixed at 1586×992 with overflow hidden, matching how the
 * site's own preview cards are cropped: content taller than the card is clipped,
 * so the screenshot is a true preview, not a scaled-down full page.
 */
import { renderReadme } from "../../src/lib/markdown.ts";

const CSS = `
  :root { color-scheme: light dark; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #ffffff; }
  .doc {
    width: 1586px; height: 992px; overflow: hidden;
    padding: 40px 56px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans",
      Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
    font-size: 14px; line-height: 1.6; color: #1f2328;
  }
  @media (prefers-color-scheme: dark) {
    body { background: #0d1117; }
    .doc { color: #e6edf3; }
  }
  .doc .readme { max-width: 100%; }
  .doc img { max-width: 100%; }
  .doc ._readmeDocumentImage, .doc ._readmeDocumentImageLoaded {
    display: block; max-width: 100%; height: auto; border: 0;
  }
  /* GitHub-style block spacing */
  .doc h1, .doc h2, .doc h3, .doc h4 {
    margin: 24px 0 12px; line-height: 1.25; font-weight: 600;
    border-bottom: 1px solid #d0d7de;
    padding-bottom: 8px;
  }
  .doc h1 { font-size: 2em; border-bottom: 1px solid #d0d7de; }
  @media (prefers-color-scheme: dark) {
    .doc h1, .doc h2, .doc h3, .doc h4 { border-bottom-color: #30363d; }
  }
  .doc table { border-collapse: collapse; width: 100%; margin: 12px 0; }
  .doc th, .doc td { border: 1px solid #d0d7de; padding: 6px 12px; text-align: left; }
  @media (prefers-color-scheme: dark) { .doc th, .doc td { border-color: #30363d; } }
  .doc pre { background: #f6f8fa; padding: 12px; border-radius: 6px; overflow: hidden; }
  @media (prefers-color-scheme: dark) { .doc pre { background: #161b22; } }
  .doc code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  .doc blockquote { margin: 0; padding-left: 12px; border-left: 4px solid #d0d7de; color: #656d76; }
  @media (prefers-color-scheme: dark) { .doc blockquote { border-left-color: #30363d; color: #8b949e; } }
  .doc a { color: #0969da; text-decoration: none; }
  @media (prefers-color-scheme: dark) { .doc a { color: #4493f8; } }
  .doc hr { border: 0; border-top: 1px solid #d0d7de; margin: 24px 0; }
  @media (prefers-color-scheme: dark) { .doc hr { border-top-color: #30363d; } }
`;

/**
 * Build a full 1586×992 HTML document string that renders `markdown`.
 * @param {string} markdown template markdown
 */
export function buildPreviewHtml(markdown) {
  const readmeHtml = renderReadme(markdown);
  return `<!doctype html>
<html><head>
<meta charset="utf-8">
<meta name="viewport" content="width=1586, initial-scale=1">
<title>preview</title>
<style>${CSS}</style>
</head>
<body>
<div class="doc"><div class="readme">${readmeHtml}</div></div>
</body></html>`;
}