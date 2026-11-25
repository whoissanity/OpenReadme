/**
 * README renderer for the builder preview.
 *
 * The templates' markdown is mostly GitHub-flavoured markdown plus raw HTML
 * blocks (divs, tables, details), so this walks block by block, passes HTML
 * through, and applies inline markdown to the text between tags. Images get
 * the source preview's document classes.
 */

const IMG_CLASS =
  '_readmeDocumentImage_1e818_1639 _readmeDocumentImageLoaded_1e818_1640';

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function mdInline(text: string): string {
  return text
    .replace(
      /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g,
      (_m, alt: string, src: string, title?: string) =>
        `<img alt="${alt}" src="${src}"${title ? ` title="${title}"` : ""}>`,
    )
    .replace(
      /\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g,
      (_m, label: string, href: string, title?: string) =>
        `<a href="${href}"${title ? ` title="${title}"` : ""}>${label}</a>`,
    )
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/__([^_]+)__/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(/(^|[^_\w])_([^_\n]+)_/g, "$1<em>$2</em>")
    .replace(/~~([^~]+)~~/g, "<del>$1</del>");
}

/** Inline markdown for text between HTML tags; tags themselves are left alone. */
function inlineHtmlAware(text: string): string {
  return text
    .split(/(<[^>]*>)/g)
    .map((segment) => (segment.startsWith("<") ? segment : mdInline(segment)))
    .join("");
}

function inline(text: string): string {
  return text
    .split(/(`[^`]*`)/g)
    .map((part) =>
      part.length > 1 && part.startsWith("`") && part.endsWith("`")
        ? `<code>${escapeHtml(part.slice(1, -1))}</code>`
        : inlineHtmlAware(part),
    )
    .join("");
}

/** HTML block: keep tags, convert markdown only outside <pre>/<code>. */
function htmlBlock(lines: string[]): string {
  const text = lines.join("\n");
  return text
    .split(/(<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>)/gi)
    .map((segment) => (/^<(pre|code)\b/i.test(segment) ? segment : inlineHtmlAware(segment)))
    .join("");
}

const BLOCK_START = /^\s*(#{1,6}\s|```|>|[-*+]\s|\||<)/;

/** Tags GitHub renders as bare HTML rather than wrapping in a paragraph. */
const BLOCK_TAGS = new Set([
  "div",
  "section",
  "table",
  "tbody",
  "thead",
  "tr",
  "td",
  "th",
  "p",
  "details",
  "summary",
  "ul",
  "ol",
  "blockquote",
  "figure",
  "center",
  "picture",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "br",
  "img",
]);

/** Inline HTML lines become paragraphs, matching the source's document output. */
function wrapInlineBlock(lines: string[], html: string): string {
  const first = lines[0].trim();
  if (first.startsWith("</")) return html;
  const tag = /^<([a-zA-Z0-9]+)/.exec(first)?.[1]?.toLowerCase();
  if (tag && BLOCK_TAGS.has(tag)) {
    // A lone image or <br> stays bare; several on one line are a paragraph.
    if (tag === "img" && (html.match(/<img\b/gi) ?? []).length < 2) return html;
    if (tag === "br" && (html.match(/<br\b/gi) ?? []).length < 2) return html;
    if (tag !== "img" && tag !== "br") return html;
  }
  if (!tag && !first) return html;
  return `<p>${html}</p>`;
}

function renderBlocks(lines: string[]): string {
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    const fence = /^\s*```(\S*)\s*$/.exec(line);
    if (fence) {
      const lang = fence[1];
      const body: string[] = [];
      i += 1;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) body.push(lines[i++]);
      if (i < lines.length) i += 1;
      out.push(
        `<pre><code${lang ? ` class="language-${lang}"` : ""}>${escapeHtml(body.join("\n"))}</code></pre>`,
      );
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      out.push(`<h${level}>${inline(heading[2].trim())}</h${level}>`);
      i += 1;
      continue;
    }

    if (/^\s*(---|\*\*\*|___)\s*$/.test(line)) {
      out.push("<hr>");
      i += 1;
      continue;
    }

    if (/^\s*>/.test(line)) {
      const body: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) body.push(lines[i++].replace(/^\s*>\s?/, ""));
      out.push(`<blockquote>\n${renderBlocks(body)}\n</blockquote>`);
      continue;
    }

    if (/^\s*[-*+]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i++].replace(/^\s*[-*+]\s+/, ""));
      }
      out.push(`<ul>\n${items.map((item) => `<li>${inline(item)}</li>`).join("\n")}\n</ul>`);
      continue;
    }

    if (/^\s*\|/.test(line) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|?\s*$/.test(lines[i + 1])) {
      const cells = (row: string) =>
        row
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((cell) => cell.trim());
      const head = cells(lines[i]);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]));
      out.push(
        `<table>\n<thead>\n<tr>${head
          .map((cell) => `<th>${inline(cell)}</th>`)
          .join("")}</tr>\n</thead>\n<tbody>\n${rows
          .map((row) => `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join("")}</tr>`)
          .join("\n")}\n</tbody>\n</table>`,
      );
      continue;
    }

    if (/^\s*</.test(line)) {
      const open = /^\s*<(details|div|section|table|p|ul|ol|blockquote|figure|center)\b/i.exec(line);
      if (open && open[1].toLowerCase() === "details") {
        let depth = 0;
        const body: string[] = [];
        let start = i;
        while (i < lines.length) {
          const current = lines[i];
          if (/<details\b/i.test(current)) depth += 1;
          if (/<\/details>/i.test(current)) depth -= 1;
          if (depth === 0 && i > start) {
            body.push(current.replace(/<\/details>[\s\S]*$/, ""));
            i += 1;
            break;
          }
          if (i > start) body.push(current);
          i += 1;
        }
        const opening = /<details\b[^>]*>/i.exec(lines[start])?.[0] ?? "<details>";
        out.push(`${opening}\n${renderBlocks(body)}\n</details>`);
        continue;
      }

      const block: string[] = [];
      while (i < lines.length && lines[i].trim() !== "") block.push(lines[i++]);
      out.push(wrapInlineBlock(block, htmlBlock(block)));
      continue;
    }

    const paragraph: string[] = [];
    while (i < lines.length && lines[i].trim() !== "" && !BLOCK_START.test(lines[i])) {
      paragraph.push(lines[i++]);
    }
    out.push(`<p>${inline(paragraph.join("\n"))}</p>`);
  }

  return out.join("\n");
}

/** Markdown -> preview HTML, with the source document's image attributes. */
export function renderReadme(markdown: string): string {
  const html = renderBlocks(markdown.replace(/\r\n/g, "\n").split("\n"));
  return html
    // The source preview drops <source> elements and keeps the <picture> wrapper.
    .replace(/<source\b[^>]*>/gi, "")
    .replace(/<img\b(?![^>]*\bclass=)/gi, `<img class="${IMG_CLASS}" loading="lazy" decoding="async"`);
}
