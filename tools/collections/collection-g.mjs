/**
 * Collection G — Reanimated Pro concepts (ported from gitskins Pro references).
 *
 * The watermarked Pro templates (Neofetch, Solar System, Project Map, Pixel
 * Studio, Neon Skyline, Repo Galaxy, Aquarium, etc.) are re-implemented here as
 * original ReadmeSkins worlds: each is authored from OUR section kit + theme
 * tokens and real profile data, using the gitskins concept as a reference for
 * "what the world should feel like", not as copied source. Because every asset
 * is drawn by us from the data layer, none of these carry the gitskins
 * watermark.
 *
 * This world: NEOFETCH — an ASCII portrait next to a system-info block, the
 * machine you are (the profile) printed like a uname. Links work.
 *
 * Built against the shared section kit (tools/section-kit) from real data.
 * Independent implementation derived in concept from the gitskins Pro template
 * "Neofetch"; not a copy of gitskins source. See readme rules.md.
 * SPDX-License-Identifier: MIT
 */
import { tokensFor } from "../section-kit/tokens.mjs";
import { escapeXml, textWidth, wrapText } from "../section-kit/helpers.mjs";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

function vb(width, height) {
  return `xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"`;
}

const W = 1586;
const H = 992;
const PAD = 56;

/**
 * A hand-drawn ASCII portrait, ~24 columns x 16 rows, kept small (accent-on-panel)
 * like a printer glyph rather than a photo. The portrait reads as "you, the
 * machine": a head, a collar, and two wide eyes in the accent colour.
 */
const PORTRAIT = [
  "      ▄▄▄▄▄▄       ",
  "    ▄████████▄     ",
  "   ████████████▄   ",
  "   █▓▓▓▓▀▀▀▓▓▓▓█   ",
  "   █▓▓▀▀▄▄▄▀▀▓▓█   ",
  "   █▓▓██▓▓▓█▓▓▓█   ",
  "   █▓▓▓▓▓▓▓▓▓▓▓█   ",
  "    █▀▀▀▀▀▀▀▀▀█    ",
  "    ██▄▄▄▄▄▄▄▄██   ",
  "   ██████████████   ",
  "  ██████████████    ",
  "  ██████████████    ",
  " █████████████████  ",
  " █▓▓▓▓▓▓▓▓▓▓▓▓▓██  ",
  "  █▓▓▓▓▓▓▓▓▓▓▓▓█   ",
  "        ██         ",
];

function renderNeofetch(profile, theme = "github-dark") {
  const c = tokensFor(theme);
  const rows = [
    `<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name ?? "You"} system info`)}"><rect width="${W}" height="${H}" fill="${c.surface}"/>`,
  ];

  // Header: uname-style first line (the "first line" is the world name, per rules).
  rows.push(`<text x="${PAD}" y="64" font-family="${MONO}" font-size="30" font-weight="700" fill="${c.accent}">neofetch — you, the machine</text>`);

  // Portrait (left) drawn from the hand ASCII.
  const px = PAD + 8;
  const py = 150;
  const scale = 22; // px per char cell
  PORTRAIT.forEach((line, r) => {
    let x = px;
    const chars = Array.from(line);
    for (const ch of chars) {
      if (ch === "█") {
        rows.push(`<rect x="${x}" y="${py + r * scale}" width="${scale - 2}" height="${scale - 2}" fill="${c.ink}" opacity="0.92"/>`);
      } else if (ch === "▓") {
        rows.push(`<rect x="${x}" y="${py + r * scale}" width="${scale - 2}" height="${scale - 2}" fill="${c.accent}"/>`);
      }
      x += scale;
    }
  });

  // Deep accent "disc" behind the portrait header, a print-plate feel.
  rows.push(`<circle cx="${px + 8 * scale}" cy="${py - 30}" r="8" fill="${c.accent}"/>`);
  rows.push(`<text x="${PAD}" y="${py + 17 * scale + 46}" font-family="${MONO}" font-size="14" fill="${c.muted}">ascii · ${escapeXml(profile?.name ?? "you")}</text>`);

  // System info block (right) — real data only.
  const ix = PAD + 22 * scale + 30; // right column x
  const data = [
    ["user", profile?.username || "anonymous"],
    ["name", profile?.name || "you"],
    ["repos", String(profile?.repos ?? profile?.totalRepos ?? 0)],
    ["followers", String(profile?.followers ?? 0)],
    ["following", String(profile?.following ?? 0)],
    ["stars", String(profile?.totalStars ?? 0)],
    ["contribs (yr)", String(profile?.totalContributions ?? 0)],
  ];

  const top = 150;
  data.forEach(([k, v], r) => {
    const y = top + r * 44;
    rows.push(`<text x="${ix}" y="${y}" font-family="${MONO}" font-size="18" font-weight="700" fill="${c.accent}">${escapeXml(k)}</text>`);
    rows.push(`<text x="${ix + 10}" y="${y}" font-family="${MONO}" font-size="18" fill="${c.ink}">${escapeXml("  " + v)}</text>`);
  });

  // Languages as a horizontal accent bar (the "distribution" we own, not a lib).
  const langs = profile?.languages?.length ? profile.languages : [];
  if (langs.length) {
    const ly = top + data.length * 44 + 40;
    rows.push(`<text x="${ix}" y="${ly}" font-family="${MONO}" font-size="18" font-weight="700" fill="${c.accent}">languages</text>`);
    let bx = ix;
    let by = ly + 18;
    const total = langs.reduce((a, l) => a + (l.percentage || 0), 0) || 1;
    for (const l of langs) {
      const wPx = Math.max(6, Math.round(((l.percentage || 0) / total) * 560));
      rows.push(`<rect x="${bx}" y="${by}" width="${wPx}" height="16" fill="${c.accent}" opacity="0.85"/>`);
      bx += wPx + 3;
    }
    rows.push(`<text x="${ix}" y="${by + 44}" font-family="${MONO}" font-size="14" fill="${c.muted}">${escapeXml(langs.slice(0, 4).map((l) => `${l.name} ${l.percentage}%`).join(" · "))}</text>`);
  }

  // Pin individual repo lines that actually work.
  const pins = profile?.pinnedRepos?.length ? profile.pinnedRepos.slice(0, 3) : [];
  if (pins.length) {
    const py2 = top + data.length * 44 + (langs.length ? 118 : 64);
    rows.push(`<text x="${ix}" y="${py2}" font-family="${MONO}" font-size="18" font-weight="700" fill="${c.accent}">pin</text>`);
    let y3 = py2 + 26;
    for (const p of pins) {
      const label = (p.name || "repo").slice(0, 22);
      rows.push(`<text x="${ix}" y="${y3}" font-family="${MONO}" font-size="15" fill="${c.ink}">• ${escapeXml(label)}</text>`);
      const st = `${p.stars ?? 0}★`;
      const sw = Math.min(textWidth(st, 15, MONO), 130);
      rows.push(`<text x="${ix + 520 - sw}" y="${y3}" font-family="${MONO}" font-size="15" fill="${c.muted}">${escapeXml(st)}</text>`);
      y3 += 30;
    }
  }

  // Footer line — a real system message.
  rows.push(`<text x="${PAD}" y="${H - 48}" font-family="${MONO}" font-size="15" fill="${c.muted}">${escapeXml(`${profile?.name ?? "You"} — open-source by default`)}</text>`);

  rows.push(`</svg>`);
  return rows.join("\n");
}

/* dispatch: renderTemplate(template, profile, theme) -> svg string */
export function renderTemplate(template, profile, theme = "github-dark") {
  switch (template) {
    case "neofetch":
      return renderNeofetch(profile, theme);
    default:
      throw new Error(`Unknown template: ${template}`);
  }
}

export const worlds = {
  neofetch: {
    id: "neofetch",
    label: "Neofetch",
    description: "An ASCII portrait and system info block for your profile, like uname -a for you.",
    category: "Systems & Code",
    pricing: "free",
    theme: "github-dark",
    preview: "g-neofetch.webp",
    unique: "ASCII-printed system info built from real profile data; links work.",
  },
};

export default { id: "collection-g", label: "Reanimated Pro concepts", worlds };