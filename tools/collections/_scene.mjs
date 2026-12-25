/**
 * Shared primitives for the redrawn worlds (Night Line, Quest Sheet, Reef Tank,
 * Tape Deck, Data Broadsheet). Same job as the kit in collection-j.mjs, kept in
 * one place so each world only writes its own art direction.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor, contrast, luminance } from "../section-kit/tokens.mjs";
import { escapeXml, ellipsise, formatCompact, wrapText } from "../section-kit/helpers.mjs";

export { tokensFor, contrast, luminance, escapeXml, ellipsise, formatCompact, wrapText };

export const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
export const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
export const SERIF = "Georgia, 'Iowan Old Style', 'Times New Roman', serif";
export const W = 880;
export const PAD = 32;

/* ------------------------------------------------------------------ *
 * Slots — the profile contract, read defensively
 * ------------------------------------------------------------------ */
export const clean = (value, fallback = "") => {
  const text = value === null || value === undefined ? "" : String(value).trim();
  return text || fallback;
};
export const num = (p, key) => Number(p?.[key] ?? 0) || 0;
export const nameOf = (p) => clean(p?.name, "your name");
export const handleOf = (p) => clean(p?.handle ?? p?.username, "you");
export const reposOf = (p) => (Array.isArray(p?.pinnedRepos) ? p.pinnedRepos : []);
export const langsOf = (p) => (Array.isArray(p?.languages) ? p.languages : []).filter((l) => l && l.name);
export const yearTotal = (p) => num(p, "contributions") || num(p, "totalContributions");
export const grouped = (n) => new Intl.NumberFormat("en", { maximumFractionDigits: 0 }).format(Number(n) || 0);
export const pctOf = (lang, langs) => {
  const total = langs.reduce((sum, l) => sum + (Number(l.percentage) || 0), 0) || 1;
  return Math.round(((Number(lang?.percentage) || 0) / total) * 100);
};

export function weekRows(profile) {
  const weeks = Array.isArray(profile?.weeks) ? profile.weeks : [];
  return weeks.slice(-26).map((week) => {
    const levels = typeof week === "string" ? Array.from(week).map(Number) : Array.from(week ?? []);
    return Array.from({ length: 7 }, (_, i) => Math.min(4, Math.max(0, Number(levels[i]) || 0)));
  });
}

/** One number per week, derived from that week's seven real cells. */
export const weekTotals = (profile) => weekRows(profile).map((week) => week.reduce((a, b) => a + b, 0));

/* ------------------------------------------------------------------ *
 * Colour
 * ------------------------------------------------------------------ */
const hexToRgb = (hex) => {
  const v = String(hex).replace("#", "");
  const s = v.length === 3 ? v.split("").map((ch) => ch + ch).join("") : v;
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
};

export function mix(a, b, t) {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const k = Math.min(1, Math.max(0, t));
  return `#${[ar + (br - ar) * k, ag + (bg - ag) * k, ab + (bb - ab) * k]
    .map((n) => Math.round(n).toString(16).padStart(2, "0"))
    .join("")}`;
}

/**
 * `fg` moved toward `to` until it clears `min` on the lightest of `grounds`.
 * Returns `fg` untouched when it already passes.
 */
export function legible(fg, grounds, to, min) {
  const ground = grounds.reduce((a, b) => (luminance(a) >= luminance(b) ? a : b));
  if (contrast(fg, ground) >= min) return fg;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 12; i += 1) {
    const mid = (lo + hi) / 2;
    if (contrast(mix(fg, to, mid), ground) >= min) hi = mid;
    else lo = mid;
  }
  return mix(fg, to, hi);
}

export const alpha = (hex, a) =>
  `${hex}${Math.round(Math.min(1, Math.max(0, a)) * 255).toString(16).padStart(2, "0")}`;

/* ------------------------------------------------------------------ *
 * Elements
 * ------------------------------------------------------------------ */
export const rect = (x, y, w, h, fill, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra ? ` ${extra}` : ""}/>`;

export const circle = (cx, cy, r, fill, extra = "") =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${extra ? ` ${extra}` : ""}/>`;

export const line = (x1, y1, x2, y2, stroke, extra = "") =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}"${extra ? ` ${extra}` : ""}/>`;

export const path = (d, extra = "") => `<path d="${d}"${extra ? ` ${extra}` : ""}/>`;

export function text(x, y, body, { size = 11, fill = "#000", family = MONO, weight = 400, spacing = 0, anchor = "start", opacity = 1, style = "" } = {}) {
  return (
    `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}"` +
    `${weight !== 400 ? ` font-weight="${weight}"` : ""}` +
    `${spacing ? ` letter-spacing="${spacing}"` : ""}` +
    `${anchor !== "start" ? ` text-anchor="${anchor}"` : ""}` +
    `${opacity !== 1 ? ` opacity="${opacity}"` : ""}` +
    `${style ? ` ${style}` : ""} fill="${fill}">${escapeXml(body)}</text>`
  );
}

/** A mono caps label with tracking — used for one label per panel, never for body. */
export const label = (x, y, body, p, extra = {}) =>
  text(x, y, body, { size: 8.5, spacing: 2.4, fill: p.muted, ...extra });

export const open = (width, height, aria) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(aria)}">`;

export const GUARD = `<style>@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>`;

/** At most `max` wrapped lines, with the last one ellipsised if the copy runs on. */
export function clampLines(body, width, size, max = 2) {
  const lines = wrapText(body, width, size);
  if (lines.length <= max) return lines;
  const tail = ellipsise(lines.slice(max - 1).join(" "), width, size).text;
  return [...lines.slice(0, max - 1), tail];
}

/** The avatar as colour runs, baked in — an <img> SVG cannot fetch the photo. */
export function mosaic(grid, { x, y, cell, clipId, opacity = 1 }) {
  if (!Array.isArray(grid) || !grid.length) {
    return circle(x + (14 * cell), y + (14 * cell), 14 * cell, "none", 'stroke="currentColor" opacity="0.18"');
  }
  const rows = [];
  for (let r = 0; r < grid.length; r += 1) {
    const cells = grid[r] || [];
    let runStart = 0;
    let runColour = cells[0];
    for (let col = 1; col <= cells.length; col += 1) {
      if (col === cells.length || cells[col] !== runColour) {
        if (runColour) {
          rows.push(rect(x + runStart * cell, y + r * cell, (col - runStart) * cell + 0.4, cell + 0.4, runColour));
        }
        runStart = col;
        runColour = cells[col];
      }
    }
  }
  return `<g${clipId ? ` clip-path="url(#${clipId})"` : ""}${opacity !== 1 ? ` opacity="${opacity}"` : ""}>${rows.join("")}</g>`;
}

/** A paper/shell page: rounded ground, hairline, corner label, handle mark. */
export function page(p, { H, width = W, label: cap, handle, radius = 14 }) {
  return [
    rect(0.5, 0.5, width - 1, H - 1, p.paper, `rx="${radius}"`),
    rect(0.5, 0.5, width - 1, H - 1, "none", `rx="${radius}" stroke="${p.rule}"`),
    label(PAD, 34, cap, p),
    // Dimming muted text is a dark-ground device: at 0.7 on a light page it drops
    // to 2.9:1. `p.light` is set only by the free kit's palette.
    text(width - PAD, H - 16, `github.com/${handle}`, { size: 8.5, fill: p.muted, anchor: "end", opacity: p.light ? 1 : 0.7 }),
  ].join("");
}

/** Five-step activity ramp from a world's empty tone to its accent. */
export function levelFill(empty, accent, level) {
  return level === 0 ? empty : mix(empty, accent, 0.18 + Math.min(4, level) * 0.205);
}

/** A number + caption pair, the atom every world uses for its counters. */
export function stat(x, y, value, caption, p, { size = 22, fill = null, anchor = "start", family = SANS } = {}) {
  return [
    text(x, y, value, { size, fill: fill || p.ink, family, weight: 700, anchor }),
    text(x, y + 16, caption, { size: 7.5, fill: p.muted, spacing: 1.5, anchor }),
  ].join("");
}
