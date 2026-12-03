/**
 * README renderer for the builder preview.
 *
 * The templates' markdown is mostly GitHub-flavoured markdown plus raw HTML
 * blocks (divs, tables, details), so this walks block by block, passes HTML
 * through, and applies inline markdown to the text between tags. Images get
 * the source preview's document classes.
 */

import DOMPurify from "dompurify";
import { sampleProfile } from "../data/readmeBuilder";

const IMG_CLASS =
  '_readmeDocumentImage_1e818_1639 _readmeDocumentImageLoaded_1e818_1640';

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Attribute values: escape quotes too, so a value can never close its attribute. */
function escapeAttr(value: string): string {
  return escapeHtml(value).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function mdInline(text: string): string {
  return text
    .replace(
      /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g,
      (_m, alt: string, src: string, title?: string) =>
        `<img alt="${escapeAttr(alt)}" src="${escapeAttr(src)}"${title ? ` title="${escapeAttr(title)}"` : ""}>`,
    )
    .replace(
      /\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g,
      (_m, label: string, href: string, title?: string) =>
        `<a href="${escapeAttr(href)}"${title ? ` title="${escapeAttr(title)}"` : ""}>${label}</a>`,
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

/** Attributes the templates carry that DOMPurify's defaults don't keep. */
const KEEP_ATTRS = ["loading", "decoding", "target", "rel", "align", "valign"];

/**
 * Markdown -> preview HTML, with the source document's image attributes.
 *
 * Raw HTML blocks go on to `dangerouslySetInnerHTML`, so the finished string is
 * sanitised here, at the one boundary every template crosses: the repo's own
 * templates render unchanged, and a community or fetched template can no longer
 * smuggle script or event handlers into the page.
 */
export function renderReadme(markdown: string): string {
  const html = renderBlocks(markdown.replace(/\r\n/g, "\n").split("\n"));
  const preview = html
    // The source preview drops <source> elements and keeps the <picture> wrapper.
    .replace(/<source\b[^>]*>/gi, "")
    .replace(/<img\b(?![^>]*\bclass=)/gi, `<img class="${IMG_CLASS}" loading="lazy" decoding="async"`);
  // No DOM to parse into (build scripts): that string never reaches a browser.
  return DOMPurify.isSupported ? DOMPurify.sanitize(preview, { ADD_ATTR: KEEP_ATTRS }) : preview;
}

export type PersonalisedProfile = {
  name: string;
  username: string;
  bio: string | null;
  location: string | null;
  company: string | null;
  followers: number;
  following: number;
  totalContributions: number;
  totalStars: number;
  totalRepos: number;
  streak: number;
  bestStreak: number;
  avatarUrl: string;
  languages: { name: string; percentage: number }[];
  pinnedRepos: {
    name: string;
    description: string | null;
    stars: number;
    forks: number;
    language: string | null;
    url: string;
  }[];
};

const REGEX_SPECIALS = "\\^$.*+?()[]{}|/";

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/**
 * Text a stranger's GitHub page contributes (bio, location, repo descriptions)
 * is pasted into Markdown that the preview renders as HTML. Escape it here, at
 * the one boundary where untrusted text enters the document.
 */
const safeText = (value: string) => value.replace(/[&<>"']/g, (char) => ENTITIES[char]);

/** A profile-supplied URL goes into an attribute: keep it unable to close one. */
const safeUrl = (value: string) => value.replace(/["'<>\s]/g, "");

/** Escape a literal string so it can be embedded in a RegExp. */
const escaped = (value: string) =>
  [...value].map((char) => (REGEX_SPECIALS.includes(char) ? `\\${char}` : char)).join("");

const compactNumber = (n: number) => {
  try {
    return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
  } catch {
    return String(n);
  }
};

/** The one-decimal form the templates were written with ("62.9k", not Intl's "63K"). */
function truncatedCompact(n: number): string {
  if (n >= 1_000_000) return `${Math.floor(n / 100_000) / 10}M`;
  if (n >= 1_000) return `${Math.floor(n / 100) / 10}K`.replace(".0K", "K");
  return String(n);
}

/** Every spelling a count can take in a template ("62.9k", "63K" and "62,958"). */
function spellingsOf(n: number): string[] {
  return [
    ...new Set([
      compactNumber(n),
      truncatedCompact(n),
      new Intl.NumberFormat("en").format(n),
      // Some generated alt text prints the digits with no grouping ("40817").
      String(n),
    ]),
  ];
}

/**
 * Replace sample counts in one pass: a queue of several values maps them to the
 * occurrences in document order (each repo card gets its own repository), and a
 * single value applies everywhere (the profile's totals).
 */
function applyCounts(text: string, jobs: Map<string, number[]>): string {
  const keys = [...jobs.keys()].sort((a, b) => b.length - a.length);
  if (!keys.length) return text;
  const byLower = new Map(keys.map((key) => [key.toLowerCase(), key]));
  const pattern = new RegExp(`\\b(${keys.map(escaped).join("|")})(?!\\d|%)`, "gi");
  return text.replace(pattern, (match) => {
    const key = byLower.get(match.toLowerCase());
    const values = key ? jobs.get(key) : undefined;
    if (!values?.length) return match;
    const value = values.length === 1 ? values[0] : values.shift() ?? values[0];
    const compact = compactNumber(value);
    return match === match.toLowerCase() ? compact.toLowerCase() : compact;
  });
}

/**
 * Swap the baked-in sample profile ("Anthony Fu", @antfu, "Gifu, Japan", the
 * demo repos, languages and counts) in a template's markdown for a real
 * profile's values, so the live preview and exported copy reflect the GitHub
 * user you typed in.
 */
export function personaliseReadme(markdown: string, profile: PersonalisedProfile): string {
  const handle = profile.username;
  const name = safeText(profile.name || `@${handle}`);
  const fallback = safeText(profile.location || profile.company || profile.name || `@${handle}`);
  let out = markdown;

  // Repo text is parked behind placeholders so one repo's replacement cannot be
  // re-swapped by the next (or by the totals below).
  const held: string[] = [];
  const hold = (value: string) => `\u0000${held.push(value) - 1}\u0001`;

  // Two repos can share a sample count ("2.3k" forks): queue one real value per
  // sample occurrence so each card gets its own repository's number.
  const countJobs = new Map<string, number[]>();
  sampleProfile.pinnedRepos.forEach((sample, index) => {
    const repo = profile.pinnedRepos[index] ?? profile.pinnedRepos[0];
    if (!repo) return;
    const url = safeUrl(repo.url || `https://github.com/${handle}/${repo.name}`);
    const samplePath = sample.url.replace(/^https:\/\/github\.com\//, "");

    out = out.split(sample.url).join(hold(url));
    out = out.split(samplePath).join(hold(`${handle}/${repo.name}`));
    out = out.replace(new RegExp(`\\b${escaped(sample.name)}\\b`, "g"), hold(safeText(repo.name)));
    if (sample.description) {
      const wanted = safeText(repo.description || repo.name);
      // Templates write the same description with and without its full stop.
      for (const variant of new Set([sample.description, sample.description.replace(/\.$/, "")])) {
        if (variant && variant !== wanted) out = out.split(variant).join(hold(wanted));
      }
    }
    for (const [from, to] of [
      [sample.stars, repo.stars],
      [sample.forks, repo.forks],
    ] as const) {
      for (const spelling of spellingsOf(from)) {
        countJobs.set(spelling, [...(countJobs.get(spelling) ?? []), to]);
      }
    }
  });

  // Languages: replace the whole sample list run with the user's own shares.
  const sampleLangs = sampleProfile.languages.slice(0, 6);
  const item = `(?:${sampleLangs.map((language) => escaped(language.name)).join("|")})\\s*(?:[·:]\\s*)?\\d{1,3}%`;
  out = out.replace(new RegExp(`${item}(?:\\s*[,·]\\s*${item})+`, "g"), (match) => {
    const count = (match.match(/%/g) ?? []).length;
    const list = profile.languages.slice(0, count);
    if (!list.length) return match;
    const separator = match.includes("·") ? " · " : ", ";
    return list.map((language) => `${safeText(language.name)} ${Math.round(language.percentage)}%`).join(separator);
  });
  sampleLangs.forEach((sample, index) => {
    const language = profile.languages[index];
    if (!language || language.name === sample.name) return;
    out = out.replace(new RegExp(`\\b${escaped(sample.name)}\\b`, "g"), safeText(language.name));
  });

  // Streaks, written as "4-day" and "best 27" in the sample copy.
  out = out
    .replace(/\b4-day\b/g, `${profile.streak}-day`)
    .replace(/\b27-day\b/g, `${profile.bestStreak}-day`)
    .replace(/\bbest 27\b/g, `best ${profile.bestStreak}`);

  // The profile's own totals.
  const totals: [number, number][] = [
    [sampleProfile.totalRepos, profile.totalRepos],
    [sampleProfile.followers, profile.followers],
    [sampleProfile.following, profile.following],
    [sampleProfile.totalStars, profile.totalStars],
    [4032, profile.totalContributions],
  ];
  for (const [from, to] of totals) {
    if (to === from) continue;
    for (const spelling of spellingsOf(from)) {
      countJobs.set(spelling, [...(countJobs.get(spelling) ?? []), to]);
    }
  }
  out = applyCounts(out, countJobs);

  // Remote badge URLs (stats, streak, typing, hosted section APIs) take a query.
  out = out
    .replace(/([?&](?:username|user)=)[^&"'\s)]+/g, `$1${handle}`)
    .replace(/([?&]avatar=)[^&"'\s)]+/g, `$1${profile.avatarUrl ? encodeURIComponent(profile.avatarUrl) : ""}`)
    .replace(/avatars\.githubusercontent\.com\/u\/\d+[^"'\s)]*/g, safeUrl(profile.avatarUrl || ""));

  out = out
    .replace(/Anthony Fu/g, name)
    .replace(/github\.com\/antfu\b/g, `github.com/${handle}`)
    .replace(/@antfu\b/g, `@${handle}`)
    .replace(/antfu\.app/g, `github.com/${handle}`);
  if (sampleProfile.bio && sampleProfile.bio !== profile.bio) {
    out = out.split(sampleProfile.bio).join(safeText(profile.bio || ""));
  }
  if (sampleProfile.company && sampleProfile.company !== profile.company) {
    out = out.split(sampleProfile.company).join(safeText(profile.company || ""));
  }
  out = out.split("Gifu, Japan").join(fallback);

  return out.replace(/\u0000(\d+)\u0001/g, (_match, index: string) => held[Number(index)] ?? "");
}
