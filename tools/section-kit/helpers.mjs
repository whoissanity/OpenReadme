/**
 * Section-kit building blocks: pure helpers shared by the five beat builders.
 *
 * Part of the section kit derived from the GitSkins README template system
 * (gitskins.com) conventions. Independent implementation, not a copy of
 * GitSkins source. See readme rules.md for the measured conventions.
 * SPDX-License-Identifier: MIT
 *
 * Everything here is browser-safe (no Node or DOM APIs) except the numeric
 * formatting, which uses Intl and is available in both. Text "measurement" is a
 * conservative character-width estimate so builders produce predictable layouts
 * without a canvas: it is deliberately tuned to be slightly wide, so wrapped
 * lines never overflow the declared box.
 */

/** Rough average glyph width as a fraction of font-size (slightly pessimistic). */
const GLYPH_W = 0.62;

/** Estimate the rendered width of a string at a given font size, in px. */
export function textWidth(text, fontSize) {
  return Array.from(text).reduce((w, ch) => w + glyphWidth(ch) * fontSize, 0);
}

/** Per-character width factor for a rough but monotonic estimate. */
function glyphWidth(ch) {
  if (ch === " ") return 0.3;
  if (ch === "W" || ch === "M" || ch === "@") return 0.86;
  if (ch === "i" || ch === "l" || ch === "t" || ch === "|" || ch === "'") return 0.3;
  if (/[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/.test(ch)) return 1; // CJK full-width
  return GLYPH_W;
}

/**
 * Wrap a string to fit `maxWidth` px at `fontSize`. Splits on spaces, keeps
 * overflowing single tokens whole (no mid-word breaks), preserves the rest as
 * one long word if it alone exceeds the line.
 * @returns {string[]} lines, each no wider than maxWidth
 */
export function wrapText(text, maxWidth, fontSize) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (!current || textWidth(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // A word wider than the box on its own still becomes its own line.
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/** Ellipsise text that cannot fit even one line. */
export function ellipsise(text, maxWidth, fontSize) {
  if (textWidth(text, fontSize) <= maxWidth) return { text, clipped: false };
  let cut = "";
  for (const ch of text) {
    // Account for the character being added *and* the ellipsis: testing the
    // candidate before committing the character is what keeps the result
    // inside maxWidth.
    if (textWidth(cut + ch + "…", fontSize) > maxWidth) break;
    cut += ch;
  }
  return { text: cut.trimEnd() + "…", clipped: true };
}

/**
 * Number formatting with a fixed max fraction digit (compact for thousands+).
 *   formatNumber(42)          -> "42"
 *   formatNumber(40817)       -> "40.8k"
 *   formatNumber(62958)       -> "63k"
 */
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
export function formatNumber(n) {
  return compact.format(n);
}

/** Two-significant-digit short format for reuse inside labels ("40.8k stars"). */
export function formatCompact(n, digits = 1) {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: digits,
  }).format(n);
}

/**
 * Avatar clipping: wrap a source URL in an SVG that clips to a rounded shape.
 * Returns an <image> element ready for the SVG; the clip path is re-used by
 * registering it under `id`.
 * @param {{x:number,y:number,size:number,src:string,r:number,id:string}} opts
 */
export function avatarClip({ x, y, size, src, r = size / 4, id = "avatarClip" }) {
  const clip = `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${r}"/></clipPath>`;
  const image = `<image x="${x}" y="${y}" width="${size}" height="${size}" href="${escapeXml(src)}" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/>`;
  return { clip, image };
}

/**
 * Escape text for safe embedding in an SVG <text> element.
 */
export function escapeXml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * A semantic alt description of a section image, for `alt`/`aria` attributes.
 */
export function altFor(section, profile) {
  const name = profile?.name || "Profile";
  switch (section) {
    case "hero":
      return `${name}'s GitHub hero`;
    case "stats": {
      const items = Array.isArray(profile?.stats) && profile.stats.length
        ? profile.stats.slice(0, 4).map((i) => `${i.value} ${i.caption}`).join(", ")
        : `${profile?.totalRepos ?? 0} repos, ${profile?.totalStars ?? 0} stars`;
      return `${name} at a glance: ${items}`;
    }
    case "panel":
      return profile?.title
        ? `${name}: ${profile.title}`
        : `${name} selected project`;
    case "close":
      return profile?.website
        ? `${name}: contact links, ${profile.website}`
        : `${name}: contact links`;
    default:
      return `${name} GitHub ${section}`;
  }
}

/**
 * <picture> wrapper for two saved SVG assets. GitHub's sanitiser drops inline
 * SVG data URIs, so each variant must be a file/URL; this is the only supported
 * form and it delegates to `pictureHtml`.
 * @param {{dark:string, light:string, alt:string, width?:string}} opts
 */
export function picture(opts) {
  if (!opts || !opts.dark || !opts.light) {
    throw new Error(
      "picture() needs { dark, light, alt }: the URLs of two saved SVG files. " +
        "Inline SVG strings do not survive GitHub's sanitiser.",
    );
  }
  return pictureHtml(opts);
}

/**
 * <picture> with two separate SVG files (dark + light variants) as <source>
 * elements and a light <img> fallback. This is the pattern for image assets.
 * @param {{dark:string, light:string, alt:string}} opts  file paths/URLs for each variant
 */
export function pictureHtml({ dark, light, alt = "", width = "100%" }) {
  return (
    `<picture>\n  <source srcset="${escapeXml(dark)}" media="(prefers-color-scheme: dark)">\n  ` +
    `<source srcset="${escapeXml(light)}" media="(prefers-color-scheme: light)">\n  ` +
    `<img alt="${escapeXml(alt)}" src="${escapeXml(light)}" width="${escapeXml(width)}">\n</picture>`
  );
}