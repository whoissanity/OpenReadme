/**
 * Collection J — Foil Pass (ported in structure from a GitSkins Pro reference).
 *
 * The reference is a five-panel collector-card README: a laminated ID card with
 * a foil edge, an identity strip, a powers ledger, a season heatmap and a
 * collector card. Composition, panel order, canvas sizes and the data-to-object
 * bindings follow the reference; every shape here is drawn from scratch and the
 * palette comes from our own theme ramp. Where the reference left a slot empty
 * (its stat tiles and heatmap render blank for a small profile) this draws the
 * real value instead.
 *
 * Scene / panel bindings (object -> slot -> rule):
 *   laminated card  -> name, handle, avatar grid, top two languages
 *   serial strip    -> repos, stars, contributions, issue year
 *   four tiles      -> repositories / stars / contributions / followers
 *   identity strip  -> bio, location, following, stars, avatar grid
 *   ticket cards    -> pinnedRepos[0..3] -> name, description, language, stars, forks
 *   material ledger -> languages[0..5]   -> name, integer percentage
 *   season grid     -> weeks[26] x 7     -> one cell per day, level 0-4
 *   counters        -> streak, best, year
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor } from "../section-kit/tokens.mjs";
import { escapeXml, ellipsise, formatCompact } from "../section-kit/helpers.mjs";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
const W = 880;
const PAD = 32;

/* ------------------------------------------------------------------ *
 * Slots
 * ------------------------------------------------------------------ */
const clean = (value, fallback = "") => {
  const text = value === null || value === undefined ? "" : String(value).trim();
  return text || fallback;
};
const nameOf = (p) => clean(p?.name, "your name");
const handleOf = (p) => clean(p?.handle ?? p?.username, "you");
const reposOf = (p) => (Array.isArray(p?.pinnedRepos) ? p.pinnedRepos : []);
const langsOf = (p) => (Array.isArray(p?.languages) ? p.languages : []).filter((l) => l && l.name);
const num = (p, key) => Number(p?.[key] ?? 0) || 0;
const yearTotal = (p) => num(p, "contributions") || num(p, "totalContributions");
/** Exact grouped integer (4,032) — compact form loses a year total's last digits. */
const grouped = (n) => new Intl.NumberFormat("en", { maximumFractionDigits: 0 }).format(Number(n) || 0);

function weekRows(profile) {
  const weeks = Array.isArray(profile?.weeks) ? profile.weeks : [];
  return weeks.slice(-26).map((week) => {
    const levels = typeof week === "string" ? Array.from(week).map(Number) : Array.from(week ?? []);
    return Array.from({ length: 7 }, (_, i) => Math.min(4, Math.max(0, Number(levels[i]) || 0)));
  });
}

/* ------------------------------------------------------------------ *
 * Colour helpers
 * ------------------------------------------------------------------ */
const hexToRgb = (hex) => {
  const v = String(hex).replace("#", "");
  const s = v.length === 3 ? v.split("").map((ch) => ch + ch).join("") : v;
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
};

function mix(a, b, t) {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const k = Math.min(1, Math.max(0, t));
  return `#${[ar + (br - ar) * k, ag + (bg - ag) * k, ab + (bb - ab) * k]
    .map((n) => Math.round(n).toString(16).padStart(2, "0"))
    .join("")}`;
}

const alpha = (hex, a) =>
  `${hex}${Math.round(Math.min(1, Math.max(0, a)) * 255).toString(16).padStart(2, "0")}`;

/** Laminate palette: a cool sheet, a card stock, and a two-hue foil. */
function palette(c, variant) {
  const light = variant === "light";
  return {
    sheet: mix(c.surface, light ? "#e9edf6" : "#050810", 0.72),
    stock: mix(c.panel, light ? "#ffffff" : "#0a101a", 0.58),
    ink: c.ink,
    muted: c.muted,
    line: mix(c.panel, c.ink, light ? 0.2 : 0.15),
    accent: c.accent,
    second: c["accent-2"],
    foil: light ? 0.5 : 0.42,
  };
}

/* ------------------------------------------------------------------ *
 * Primitives
 * ------------------------------------------------------------------ */
const rect = (x, y, w, h, fill, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra ? ` ${extra}` : ""}/>`;

const circle = (cx, cy, r, fill, extra = "") =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${extra ? ` ${extra}` : ""}/>`;

const text = (x, y, body, { size = 11, fill, family = MONO, weight = 400, spacing = 0, anchor = "start", opacity = 1 } = {}) =>
  `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}"${weight !== 400 ? ` font-weight="${weight}"` : ""}${spacing ? ` letter-spacing="${spacing}"` : ""}${anchor !== "start" ? ` text-anchor="${anchor}"` : ""}${opacity !== 1 ? ` opacity="${opacity}"` : ""} fill="${fill}">${escapeXml(body)}</text>`;

const line = (x1, y1, x2, y2, stroke, extra = "") =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}"${extra ? ` ${extra}` : ""}/>`;

/** Foil: a three-stop gradient between the two accents, unique per panel. */
const foilDefs = (p, id) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">` +
  `<stop offset="0%" stop-color="${p.accent}"/>` +
  `<stop offset="52%" stop-color="${p.second}"/>` +
  `<stop offset="100%" stop-color="${p.accent}"/>` +
  `</linearGradient></defs>`;

function open(width, height, label) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(label)}">`;
}

const GUARD = `<style>@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>`;

/** Page, hairline, panel label and the handle mark every panel carries. */
function chrome(p, { H, label, handle, width = W }) {
  return [
    rect(0.5, 0.5, width - 1, H - 1, p.sheet, 'rx="14"'),
    rect(0.5, 0.5, width - 1, H - 1, "none", `rx="14" stroke="${p.line}"`),
    text(PAD, 38, label, { size: 9.5, spacing: 2.8, fill: p.muted }),
    text(width - PAD, H - 18, `github.com/${handle}`, { size: 9, spacing: 0.5, fill: p.muted, anchor: "end", opacity: 0.65 }),
  ].join("");
}

/**
 * The avatar as a mosaic of colour runs, one rect per horizontal run of cells.
 * An SVG loaded through <img> cannot fetch the avatar URL, so the grid is baked
 * in — the same pixel portrait the world's card shows.
 */
function mosaic(grid, { x, y, cell, clipId }) {
  if (!Array.isArray(grid) || !grid.length) {
    return circle(x + (28 * cell) / 2, y + (28 * cell) / 2, (28 * cell) / 3, "none", 'stroke="currentColor" opacity="0.2"');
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
  return `<g${clipId ? ` clip-path="url(#${clipId})"` : ""}>${rows.join("")}</g>`;
}

const levelColour = (p, level, light) =>
  level === 0 ? mix(p.stock, p.ink, light ? 0.06 : 0.08) : mix(p.stock, p.accent, 0.2 + level * 0.2);

/* ------------------------------------------------------------------ *
 * 1. Collector pass — hero (880 x 430)
 * ------------------------------------------------------------------ */
export function renderPass(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const light = variant === "light";
  const H = 430;
  const handle = handleOf(profile);
  const name = nameOf(profile);
  const langs = langsOf(profile);
  const grid = profile?.avatarGrid;

  const cardX = PAD;
  const cardY = 58;
  const cardW = 404;
  const cardH = 320;

  const body = [
    GUARD,
    chrome(p, { H, label: "COLLECTOR PASS", handle }),
    foilDefs(p, "foil"),
  ];

  // Card: foil ring (gradient fill) with the stock inset on top of it.
  body.push(rect(cardX, cardY, cardW, cardH, "url(#foil)", 'rx="18"'));
  // Foil sheen: one slow opacity loop, and only on the ring (it sits under the
  // stock, so nothing tints the photo the card carries).
  body.push(
    `<style>.sheen{animation:sheen 7s ease-in-out infinite}@keyframes sheen{0%,100%{opacity:0}50%{opacity:0.75}}</style>`,
  );
  body.push(rect(cardX, cardY, cardW, cardH, "url(#foil)", `rx="18" class="sheen" opacity="0"`));
  body.push(rect(cardX + 3, cardY + 3, cardW - 6, cardH - 6, p.stock, 'rx="15.5"'));

  // Punched hole and the stock's own hairline.
  body.push(circle(cardX + cardW - 26, cardY + 26, 7, p.sheet, `stroke="${p.line}"`));
  body.push(circle(cardX + cardW - 26, cardY + 26, 3, p.stock));

  // Photo.
  const photoX = cardX + 22;
  const photoY = cardY + 26;
  const cell = 6;
  body.push(`<defs><clipPath id="photo"><rect x="${photoX}" y="${photoY}" width="${28 * cell}" height="${28 * cell}" rx="10"/></clipPath></defs>`);
  body.push(rect(photoX, photoY, 28 * cell, 28 * cell, mix(p.stock, p.ink, light ? 0.05 : 0.06), 'rx="10"'));
  body.push(mosaic(grid, { x: photoX, y: photoY, cell, clipId: "photo" }));

  // Name, role, and the two headline numbers on the card face.
  const faceX = photoX + 186;
  body.push(text(faceX, cardY + 48, ellipsise(name, 168, 20).text, { size: 20, fill: p.ink, family: SANS, weight: 700 }));
  const role = langs.length
    ? `${langs[0].name}${langs[1] ? ` · ${langs[1].name}` : ""}`
    : "open-source builder";
  body.push(text(faceX, cardY + 70, ellipsise(role, 168, 10.5).text, { size: 10.5, fill: p.muted, spacing: 0.4 }));
  // Two headline numbers, one under the other, each with its own caption.
  body.push(text(faceX, cardY + 124, `${num(profile, "totalRepos")}`, { size: 24, fill: p.accent, family: SANS, weight: 700 }));
  body.push(text(faceX + 66, cardY + 124, `${formatCompact(num(profile, "totalStars"))}`, { size: 24, fill: p.ink, family: SANS, weight: 700 }));
  body.push(text(faceX, cardY + 140, "REPOS", { size: 7.5, fill: p.muted, spacing: 1.8 }));
  body.push(text(faceX + 66, cardY + 140, "STARS", { size: 7.5, fill: p.muted, spacing: 1.8 }));

  // Foil sweep: one highlight crosses the laminate, clipped to the card face.
  // Three loops on this panel (sweep, sheen, dash drift), the rest are static.
  body.push(`<defs><clipPath id="face"><rect x="${cardX + 3}" y="${cardY + 3}" width="${cardW - 6}" height="${cardH - 6}" rx="15.5"/></clipPath>`);
  body.push(
    `<linearGradient id="glint" x1="0" y1="0" x2="1" y2="0">` +
      `<stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>` +
      `<stop offset="50%" stop-color="#ffffff" stop-opacity="0.5"/>` +
      `<stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs>`,
  );
  body.push(
    `<style>.glint{animation:glint 9s linear infinite}@keyframes glint{0%{transform:translateX(0)}100%{transform:translateX(${cardW + 260}px)}}` +
      `.drift{animation:drift 4s linear infinite}@keyframes drift{to{stroke-dashoffset:-14}}</style>`,
  );
  body.push(`<g clip-path="url(#face)" opacity="0.55"><g transform="skewX(-14)">`);
  body.push(rect(cardX - 240, cardY, 150, cardH, "url(#glint)", 'class="glint"'));
  body.push(`</g></g>`);

  // Serial strip along the card's foot: the pass's own register numbers.
  const stripY = cardY + cardH - 56;
  body.push(line(cardX + 22, stripY, cardX + cardW - 22, stripY, p.line, 'stroke-dasharray="2 5" class="drift"'));
  const serial = [
    ["SERIES", `GP-${String(Math.max(0, num(profile, "totalRepos"))).padStart(3, "0")}`],
    ["ISSUE", String(new Date().getFullYear())],
    ["ACTIVITY", grouped(yearTotal(profile))],
  ];
  serial.forEach(([key, value], i) => {
    const x = cardX + 22 + i * 124;
    body.push(text(x, stripY + 20, key, { size: 7.5, fill: p.muted, spacing: 1.8 }));
    body.push(text(x, stripY + 38, value, { size: 13, fill: p.ink, family: SANS, weight: 600 }));
  });

  // Right column: four tiles, every one carrying a real number.
  const tiles = [
    ["REPOSITORIES", `${num(profile, "totalRepos")}`, "public"],
    ["STARS EARNED", formatCompact(num(profile, "totalStars")), "across repos"],
    ["CONTRIBUTIONS", grouped(yearTotal(profile)), "this year"],
    ["FOLLOWERS", formatCompact(num(profile, "followers")), "watching"],
  ];
  const tx = 468;
  const tw = 380;
  const th = 104;
  tiles.forEach(([label, value, note], i) => {
    const x = tx + (i % 2) * (tw / 2 + 12);
    const y = cardY + Math.floor(i / 2) * (th + 12);
    body.push(rect(x, y, tw / 2, th, p.stock, `rx="12" stroke="${p.line}"`));
    body.push(rect(x, y, 3, th, i === 0 ? p.accent : i === 3 ? p.second : p.line, 'rx="1.5"'));
    body.push(text(x + 16, y + 26, label, { size: 8, fill: p.muted, spacing: 1.6 }));
    body.push(text(x + 16, y + 64, `${value}`, { size: value.length > 6 ? 26 : 30, fill: p.ink, family: SANS, weight: 700 }));
    body.push(text(x + 16, y + 86, note, { size: 9, fill: p.muted }));
  });

  // One line of copy under the card, in the world's voice.
  body.push(text(PAD, H - 26, "one card, punched and laminated", { size: 10, fill: p.muted, spacing: 0.6 }));

  return `${open(W, H, `${name}: collector pass, ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 2. Cardholder strip (880 x 168)
 * ------------------------------------------------------------------ */
export function renderCardholder(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 168;
  const handle = handleOf(profile);

  const bio = ellipsise(clean(profile?.bio, "building in public, one commit at a time"), 560, 12.5).text;
  const meta = [
    clean(profile?.location),
    `${num(profile, "following")} following`,
    `${num(profile, "totalRepos")} repositories`,
    `${formatCompact(num(profile, "totalStars"))} stars`,
  ]
    .filter(Boolean)
    .join("  ·  ");

  const avatarR = 42;
  const cx = W - PAD - avatarR - 6;
  const cy = H / 2 - 4;
  const cell = 3;
  const size = 28 * cell;
  const body = [
    GUARD,
    chrome(p, { H, label: "CARDHOLDER", handle }),
    foilDefs(p, "strip"),
    rect(PAD, 56, 4, H - 96, "url(#strip)", 'rx="2"'),
    text(PAD + 20, 74, nameOf(profile), { size: 23, fill: p.ink, family: SANS, weight: 700 }),
    text(PAD + 20, 100, bio, { size: 12.5, fill: p.muted }),
    text(PAD + 20, 130, meta, { size: 9.5, fill: p.muted, spacing: 0.3 }),
    `<defs><clipPath id="ring"><circle cx="${cx}" cy="${cy}" r="${avatarR}"/></clipPath></defs>`,
    circle(cx, cy, avatarR + 2.5, "url(#strip)"),
    circle(cx, cy, avatarR, p.stock),
    mosaic(profile?.avatarGrid, { x: cx - size / 2, y: cy - size / 2, cell, clipId: "ring" }),
    circle(cx, cy, avatarR, "none", `stroke="${p.line}"`),
  ];
  return `${open(W, H, `${nameOf(profile)}: cardholder strip, ${clean(profile?.location, "no location")}, ${num(profile, "totalRepos")} repositories`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. Ticket card (420 x 152), four of them
 * ------------------------------------------------------------------ */
export function renderTicket(repo = {}, index = 0, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420;
  const H = 152;
  const light = variant === "light";
  const name = clean(repo?.name, "untitled");
  const description = ellipsise(clean(repo?.description, "no description yet"), Wc - 44, 10.5).text;
  const language = clean(repo?.language, "mixed");

  const body = [
    GUARD,
    rect(0.5, 0.5, Wc - 1, H - 1, p.stock, 'rx="12"'),
    rect(0.5, 0.5, Wc - 1, H - 1, "none", `rx="12" stroke="${p.line}"`),
    // Ticket notches: the card is punched on both edges.
    circle(0, 76, 9, p.sheet),
    circle(Wc, 76, 9, p.sheet),
    rect(0, 76 - 9, 9, 18, p.sheet),
    rect(Wc - 9, 76 - 9, 9, 18, p.sheet),
    text(20, 30, String(index + 1).padStart(2, "0"), { size: 9, fill: p.muted, spacing: 2 }),
    text(Wc - 20, 30, "REPO", { size: 8, fill: p.muted, spacing: 2, anchor: "end", opacity: 0.8 }),
    text(20, 60, name, { size: 17, fill: p.ink, family: SANS, weight: 700 }),
    text(20, 82, description, { size: 10.5, fill: p.muted }),
    line(20, 96, Wc - 20, 96, p.line, 'stroke-dasharray="2 5"'),
    circle(26, 116, 4, clean(repo?.languageColor, p.accent)),
    text(38, 120, language, { size: 10, fill: mix(p.ink, p.muted, light ? 0.1 : 0.15) }),
    text(Wc - 20, 120, `★ ${formatCompact(Number(repo?.stars) || 0)} · ${formatCompact(Number(repo?.forks) || 0)} forks`, {
      size: 10,
      fill: p.muted,
      anchor: "end",
    }),
    text(20, 140, clean(repo?.pushedAt).slice(0, 10) || "never pushed", { size: 8, fill: p.muted, opacity: 0.75, spacing: 0.4 }),
    text(Wc - 20, 140, `ISSUE ${String(index + 1).padStart(2, "0")}`, { size: 8, fill: p.muted, anchor: "end", spacing: 0.8, opacity: 0.75 }),
  ];
  return `${open(Wc, H, `${name}: ${language} repository, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 4. Material ledger (880 x 262)
 * ------------------------------------------------------------------ */
export function renderLedger(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 302;
  const handle = handleOf(profile);
  const langs = langsOf(profile).slice(0, 6);
  const body = [
    GUARD,
    chrome(p, { H, label: "MATERIAL LEDGER", handle }),
    foilDefs(p, "bars"),
    `<style>.rule{animation:rule 6s linear infinite}@keyframes rule{to{stroke-dashoffset:-18}}</style>`,
    line(PAD, H - 18, W - PAD, H - 18, p.line, 'stroke-dasharray="2 7" class="rule"'),
    text(PAD, 74, "what the card is made of", { size: 11.5, fill: p.muted }),
  ];

  const barX = 216;
  const barW = W - PAD - 60 - barX;
  const rowH = 30;
  const top = 96;
  if (!langs.length) {
    body.push(text(PAD, top + 10, "no language data", { size: 11, fill: p.muted }));
  }
  const total = langs.reduce((sum, l) => sum + (Number(l.percentage) || 0), 0) || 1;
  langs.forEach((lang, i) => {
    const y = top + i * rowH;
    const pct = Math.round((Number(lang.percentage) || 0) / total * 100);
    body.push(text(PAD, y + 12, clean(lang.name), { size: 11, fill: p.ink }));
    body.push(rect(barX, y + 2, barW, 12, mix(p.stock, p.ink, 0.08), 'rx="6"'));
    body.push(rect(barX, y + 2, Math.max(pct > 0 ? 6 : 0, (barW * pct) / 100), 12, i % 2 ? p.second : "url(#bars)", 'rx="6"'));
    body.push(text(W - PAD, y + 12, `${pct}%`, { size: 11, fill: p.muted, anchor: "end" }));
  });

  return `${open(W, H, `${nameOf(profile)}: language ledger, ${langs.map((l) => `${l.name} ${Math.round(Number(l.percentage) || 0)}%`).join(", ")}`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 5. Season grid (880 x 262)
 * ------------------------------------------------------------------ */
export function renderSeason(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 262;
  const light = variant === "light";
  const handle = handleOf(profile);
  const weeks = weekRows(profile);

  const cell = 13;
  const gap = 4;
  const gx = PAD;
  const gy = 96;

  const body = [
    GUARD,
    chrome(p, { H, label: "SEASON · 26 WEEKS", handle }),
    foilDefs(p, "season"),
  ];

  if (!weeks.length) {
    body.push(text(PAD, gy + 14, "no activity recorded", { size: 11, fill: p.muted }));
  }
  weeks.forEach((week, col) => {
    week.forEach((level, row) => {
      body.push(
        rect(gx + col * (cell + gap), gy + row * (cell + gap), cell, cell, levelColour(p, level, light), 'rx="2.5"'),
      );
    });
  });

  // Counters on the right, each a real number.
  const counters = [
    ["CURRENT STREAK", `${num(profile, "streak")} days`],
    ["BEST STREAK", `${num(profile, "bestStreak")} days`],
    ["THIS YEAR", `${grouped(yearTotal(profile))} contributions`],
  ];
  counters.forEach(([label, value], i) => {
    const y = 96 + i * 46;
    body.push(text(548, y, label, { size: 7.5, fill: p.muted, spacing: 1.6 }));
    body.push(text(548, y + 20, value, { size: 15, fill: i === 0 ? p.accent : p.ink, family: SANS, weight: 600 }));
  });

  // Legend.
  const legendY = H - 30;
  body.push(text(PAD, legendY + 4, "LESS", { size: 7.5, fill: p.muted, spacing: 1.4 }));
  [0, 1, 2, 3, 4].forEach((level, i) => {
    body.push(rect(PAD + 34 + i * 16, legendY - 6, 11, 11, levelColour(p, level, light), 'rx="2"'));
  });
  body.push(text(PAD + 34 + 5 * 16 + 8, legendY + 4, "MORE", { size: 7.5, fill: p.muted, spacing: 1.4 }));

  return `${open(W, H, `${nameOf(profile)}: 26 weeks of contributions, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const FOIL_PANELS = [
  ["pass", renderPass, W, 430],
  ["cardholder", renderCardholder, W, 168],
  ["ticket", renderTicket, 420, 152],
  ["ledger", renderLedger, W, 262],
  ["season", renderSeason, W, 262],
];
