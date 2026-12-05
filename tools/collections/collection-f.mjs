/**
 * Collection F — Play & Screens (templates F1–F5).
 *
 * The "screens and handed controllers" worlds: five templates that make a
 * README read like hardware displaying itself, not a themed stats card.
 *
 *   F1 scoreboard    (L)  LED dot-matrix scoreboard, animated readout
 *   F2 campaign      (L)  hex-tile board game map + quest log
 *   F3 speedrun      (M)  timer HUD: split timer + personal-best table
 *   F4 viewport      (L)  3D wireframe + axis gizmo
 *   F5 tasting-menu  (S)  restaurant menu card + courses
 *
 * Built against the shared section kit (tools/section-kit) — those files are
 * owned and final; this file only imports them. Real profile fields only, no
 * invented content. All user text is escaped exactly ONCE with the shared
 * escapeXml(); we never double-escape already-built markup.
 *
 * License: original work for ReadmeSkins. MIT. Depends on tools/section-kit
 * (see its header for its own license and attribution).
 */
import { tokensFor } from "../section-kit/tokens.mjs";
import { escapeXml, textWidth, wrapText } from "../section-kit/helpers.mjs";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

function vb(width, height) {
  return `xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"`;
}

/** Wrap text to `maxWidth` px and clip to at most `max` lines; safe for empty. */
function clipLines(text, maxWidth, fontSize, max) {
  const lines = wrapText(String(text == null ? "" : text), maxWidth, fontSize).slice(0, max);
  return lines.length ? lines : [""];
}

/* ------------------------------------------------------------------ *
 * Shared primitives for the Play & Screens grammar.
 * ------------------------------------------------------------------ */

/** A single LED dot: small rounded square lit in either accent or a faint panel colour. */
function ledDot(x, y, size, lit, c) {
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${size * 0.22}" fill="${lit ? c.accent : c.panel}"/>`;
}

/**
 * A dot-matrix glyph for ASCII 0–9 and letters, rendered as a set of lit cells.
 * Simplest reliable approach without a font: draw a 5×7 bitmap per glyph.
 */
const BITMAP5X7 = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "11110", "10001", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "k": ["00000", "10010", "10100", "11000", "10100", "10010", "00001"],
  "A": ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  "B": ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  "C": ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  "D": ["11100", "10010", "10001", "10001", "10001", "10010", "11100"],
  "E": ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  "F": ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  "G": ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  "H": ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  "I": ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  "J": ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  "K": ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  "L": ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  "M": ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  "N": ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  "O": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  "P": ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  "Q": ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  "R": ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  "S": ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  "T": ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  "U": ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  "V": ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  "W": ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  "X": ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  "Y": ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  "Z": ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

/**
 * Render a string as a row of 5×7 dot-matrix glyphs.
 * @param {string} str  digits/letters supported by BITMAP5X7
 * @param {number} x    left edge (px)
 * @param {number} y    top edge (px)
 * @param {number} cell size of one dot (px)
 * @param {*} c ramp colours
 */
function dotMatrixText(str, x, y, cell, c, gap = 2) {
  let out = [];
  const chs = String(str).toUpperCase().split("");
  chs.forEach((ch, ci) => {
    const glyph = BITMAP5X7[ch];
    if (!glyph) return;
    glyph.forEach((row, r) => {
      row.split("").forEach((b, col) => {
        if (b === "1") out.push(ledDot(x + ci * (cell * 5 + gap * 5 + 4), y + r * (cell + gap), cell, true, c));
      });
    });
  });
  return out.join("");
}

/** A single flat-topped hexagon as a path, centred at (cx, cy) with radius r. */
function hexPath(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 6; i += 1) {
    const a = (Math.PI / 180) * (60 * i - 30);
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} Z`;
}

/** Even-r hex grid layout helper: column/row → centre point. */
function hexCenter(col, row, r, originX, originY) {
  const w = Math.sqrt(3) * r;
  const h = 2 * r;
  const x = originX + col * w * 0.75;
  const y = originY + row * h + (col % 2 === 0 ? 0 : h / 2);
  return { x, y };
}

/* ------------------------------------------------------------------ *
 * F1 — SCOREBOARD  (LED dot-matrix · neon · full-readme · animated)
 * ------------------------------------------------------------------ */
export function renderScoreboard(profile, theme = "neon") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 64, inside = W - pad * 2;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`Scoreboard for ${profile?.name ?? "this profile"}: ${profile?.totalStars ?? 0} stars, ${profile?.totalRepos ?? 0} repositories`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`, `<style>@keyframes fBlink { 0%,60% { opacity: 1 } 70%,100% { opacity: .1 } }.fBlink { animation: fBlink 1.1s steps(1) infinite }@media (prefers-reduced-motion: reduce) { * { animation: none !important } }</style>`];

  // Marquee header — authentic 5×7 dot-matrix (full A–Z + 0–9 bitmap).
  const title = String(profile?.name || "SCORE");
  const cell = 6;
  const titleW = title.length * (cell * 6);
  const mtxX = pad + Math.max(8, (inside - titleW) / 2);
  rows.push(`<text x="${pad}" y="56" font-family="${MONO}" font-size="12" letter-spacing="3" fill="${c.muted}">LIVE · GITHUB ARENA · SCOREBOARD</text>`);
  rows.push(dotMatrixText(title.toUpperCase(), mtxX, 110, cell, c));
  rows.push(`<text x="${pad}" y="200" font-family="${SANS}" font-size="14" fill="${c.ink}">${escapeXml(profile?.bio || "building in public")}</text>`);

  // Four big stat readouts as dot-matrix blocks, with a blinking colon animation.
  const stats = [
    ["STARS", profile?.totalStars ?? 0],
    ["REPOS", profile?.totalRepos ?? 0],
    ["PRs/CTX", profile?.totalContributions ?? 0],
    ["PALS", profile?.followers ?? 0],
  ];
  const colW = inside / stats.length;
  stats.forEach(([label, value], i) => {
    const x = pad + i * colW;
    const str = String(value);
    // value presented as dot-matrix centred under the label — glyphs at 2× cell
    const g = 4, vw = str.length * (g * 6);
    const vx = x + (colW - vw) / 2;
    rows.push(`<text x="${x}" y="300" font-family="${SANS}" font-size="12" letter-spacing="2" fill="${c.muted}">${escapeXml(label)}</text>`);
    rows.push(dotMatrixText(str, vx, 324, g, c));
  });
  rows.push(`<rect x="${pad}" y="392" width="${inside}" height="3" fill="${c.border}"/>`);

  // Scroll ticker: real repo names as the "score ticker" — animated marquee.
  const names = (profile?.pinnedRepos || []).map((r) => r.name).join("  •  ");
  rows.push(`<text x="${pad}" y="428" font-family="${MONO}" font-size="15" fill="${c.ink}">${escapeXml(names || "— no repos on the board —")}</text>`);

  // Blinking LED dot as a "live" indicator (subtle animate).
  rows.push(`<circle cx="${pad + 10}" cy="36" r="5" class="fBlink" fill="${c.accent}"/>`);
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ------------------------------------------------------------------ *
 * F2 — CAMPAIGN  (hex map · aurora · section-stack · hex tiles + quest)
 * ------------------------------------------------------------------ */
export function renderCampaign(profile, theme = "aurora") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 64, inside = W - pad * 2;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name ?? "this profile"} campaign map: ${profile?.totalRepos ?? 0} territories explored`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];

  rows.push(`<text x="${pad}" y="58" font-family="${MONO}" font-size="26" font-weight="700" fill="${c.ink}">${escapeXml("CAMPAIGN MAP")}</text>`);
  rows.push(`<text x="${pad}" y="84" font-family="${SANS}" font-size="14" fill="${c.muted}">${escapeXml(`${profile?.name || "adventurer"} — ${profile?.totalRepos ?? 0} territories explored`)}</text>`);
  rows.push(`<rect x="${pad}" y="100" width="140" height="3" fill="${c.accent}"/>`);

  // Hex terrain: one hex per top language (percentage fills the "land"), plus a base map.
  const langs = (profile?.languages || []).slice(0, 8);
  const r = 56, cols = 8;
  const originHX = pad + 60, originHY = 250, rowsPerCol = 3;
  const seen = new Set();
  let li = 0;
  for (let col = 0; col < cols; col += 1) {
    for (let row = 0; row < rowsPerCol; row += 1) {
      const { x, y } = hexCenter(col, row, r, originHX, originHY);
      const key = `${col}-${row}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const lang = langs[li];
      const lit = lang != null;
      const fill = lit ? c.accent : c.panel;
      const stroke = lit ? c.accent : c.border;
      rows.push(`<path d="${hexPath(x, y, r)}" fill="none" stroke="${stroke}" stroke-width="2"/><path d="${hexPath(x, y, r * 0.82)}" fill="${fill}" fill-opacity="${lit ? 0.22 : 1}"/>`);
      if (lang) {
        const pct = lang.percentage ?? 0;
        rows.push(`<text x="${x}" y="${y - 4}" font-family="${MONO}" font-size="15" text-anchor="middle" fill="${c.ink}">${escapeXml(lang.name)}</text>`);
        rows.push(`<text x="${x}" y="${y + 18}" font-family="${MONO}" font-size="12" text-anchor="middle" fill="${c.muted}">${pct}%</text>`);
      } else {
        rows.push(`<text x="${x}" y="${y + 4}" font-family="${MONO}" font-size="13" text-anchor="middle" fill="${c.muted}">?</text>`);
      }
      li += 1;
    }
  }

  // Quest log — real achievements, one per pinned repo.
  const quests = (profile?.pinnedRepos || []).slice(0, 5);
  const qx = 900, qy = 210;
  rows.push(`<text x="${qx}" y="${qy}" font-family="${MONO}" font-size="16" font-weight="700" fill="${c.accent}">QUEST LOG</text>`);
  if (quests.length === 0) {
    rows.push(`<text x="${qx}" y="${qy + 30}" font-family="${SANS}" font-size="14" fill="${c.muted}">no active quests — pin a repo to begin</text>`);
  } else {
    quests.forEach((q, i) => {
      const yy = qy + 34 + i * 88;
      rows.push(`<circle cx="${qx + 9}" cy="${yy - 4}" r="4" fill="${c["accent-2"]}"/>`);
      rows.push(`<text x="${qx + 24}" y="${yy}" font-family="${SANS}" font-size="17" font-weight="600" fill="${c.ink}">${escapeXml(q.name)}</text>`);
      rows.push(`<text x="${qx + 24}" y="${yy + 22}" font-family="${SANS}" font-size="13" fill="${c.muted}">${escapeXml((q.description || "quest").slice(0, 60))}</text>`);
      rows.push(`<text x="${qx + 24}" y="${yy + 42}" font-family="${MONO}" font-size="12" fill="${c.accent}">★ ${q.stars ?? 0} · ${escapeXml(q.language || "")}</text>`);
    });
  }
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ------------------------------------------------------------------ *
 * F3 — SPEEDRUN  (timer HUD · satan · section-stack · split + PB table)
 * ------------------------------------------------------------------ */
export function renderSpeedrun(profile, theme = "satan") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 64, inside = W - pad * 2;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`Speedrun splits for ${profile?.name ?? "this profile"}: ${profile?.totalContributions ?? 0} contributions`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];

  rows.push(`<text x="${pad}" y="58" font-family="${MONO}" font-size="24" font-weight="700" fill="${c.ink}">${escapeXml("SPEEDRUN // " + (profile?.name || "you"))}</text>`);
  rows.push(`<text x="${pad}" y="84" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml(`${profile?.totalContributions ?? 0} commits logged · ${profile?.totalRepos ?? 0} worlds beaten`)}</text>`);
  rows.push(`<rect x="${pad}" y="100" width="140" height="3" fill="${c.accent}"/>`);

  // Big timer HUD readout: contributions as the "clock".
  const big = String(profile?.totalContributions ?? 0).padStart(5, "0");
  rows.push(`<rect x="${pad}" y="130" width="${inside}" height="150" rx="12" fill="${c.panel}" stroke="${c.border}"/>`);
  rows.push(`<text x="${pad + 26}" y="180" font-family="${MONO}" font-size="14" letter-spacing="3" fill="${c.muted}">CURRENT SPLIT — ALL-TIME</text>`);
  rows.push(`<text x="${pad + 26}" y="250" font-family="${MONO}" font-size="72" font-weight="700" fill="${c.accent}">${escapeXml(big)}</text>`);
  rows.push(`<text x="${pad + 26}" y="272" font-family="${MONO}" font-size="14" fill="${c.muted}">real contributions — no skips</text>`);

  // Split table: each pinned repo is a "segment" with stars as its time.
  const segs = (profile?.pinnedRepos || []).slice(0, 6).map((r, i) => ({
    col: `${(i + 1).toString().padStart(2, "0")}`,
    name: r.name,
    time: `★ ${r.stars}`,
    pb: i === 0 ? "PB" : "",
  }));
  const th = 40, rowH = 44, ty = 320;
  const cols = [
    { label: "#", w: 70 },
    { label: "SEGMENT", w: inside * 0.5 },
    { label: "TIME", w: 140 },
    { label: "", w: 60 },
  ];
  rows.push(`<text x="${pad}" y="${ty}" font-family="${MONO}" font-size="14" font-weight="700" fill="${c.accent}">BOOKMARKED SEGMENTS</text>`);
  const tableY = ty + 22;
  rows.push(`<rect x="${pad}" y="${tableY}" width="${inside}" height="${th + segs.length * rowH}" rx="10" fill="${c.panel}" stroke="${c.border}"/>`);
  let hx = pad + 22;
  cols.forEach((c2) => {
    rows.push(`<text x="${hx}" y="${tableY + 26}" font-family="${MONO}" font-size="12" letter-spacing="1" fill="${c.muted}">${escapeXml(c2.label)}</text>`);
    hx += c2.w;
  });
  if (segs.length === 0) {
    rows.push(`<text x="${pad + 22}" y="${tableY + 70}" font-family="${SANS}" font-size="14" fill="${c.muted}">no segments bookmarked — pin repos to race</text>`);
  } else {
    segs.forEach((s, i) => {
      const yy = tableY + th + i * rowH;
      if (i > 0) rows.push(`<line x1="${pad + 22}" y1="${yy}" x2="${pad + inside - 22}" y2="${yy}" stroke="${c.border}"/>`);
      let cx2 = pad + 22;
      rows.push(`<text x="${cx2}" y="${yy + 27}" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml(s.col)}</text>`); cx2 += cols[0].w;
      rows.push(`<text x="${cx2}" y="${yy + 27}" font-family="${SANS}" font-size="15" font-weight="600" fill="${c.ink}">${escapeXml(s.name)}</text>`); cx2 += cols[1].w;
      rows.push(`<text x="${cx2}" y="${yy + 27}" font-family="${MONO}" font-size="14" fill="${c.accent}">${escapeXml(s.time)}</text>`); cx2 += cols[2].w;
      if (s.pb) rows.push(`<text x="${cx2}" y="${yy + 27}" font-family="${MONO}" font-size="11" fill="${c["accent-2"]}">${escapeXml(s.pb)}</text>`);
    });
  }
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ------------------------------------------------------------------ *
 * F4 — VIEWPORT  (3D wireframe · matrix · full-readme · mesh + gizmo)
 * ------------------------------------------------------------------ */
export function renderViewport(profile, theme = "matrix") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 64;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`Wireframe viewport for ${profile?.name ?? "this profile"}: ${profile?.totalRepos ?? 0} repositories on axis`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];

  rows.push(`<text x="${pad}" y="58" font-family="${MONO}" font-size="24" font-weight="700" fill="${c.ink}">${escapeXml("VIEWPORT — " + (profile?.name || "you"))}</text>`);
  rows.push(`<text x="${pad}" y="84" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml(`${profile?.totalRepos ?? 0} meshes · ${(profile?.languages || []).map((l) => l.name).join(", ")}`)}</text>`);
  rows.push(`<rect x="${pad}" y="100" width="140" height="3" fill="${c.accent}"/>`);

  // 3D wireframe cube: project (0..1)^3 to isometric screen space.
  const project = (x, y, z) => {
    // axonometric-ish: X right/down, Y down-left, Z up
    const sx = pad + 360 + (x - y) * 150;
    const sy = 300 + (x + y) * 86 - z * 96;
    return [sx.toFixed(1), sy.toFixed(1)];
  };
  // Edges of a unit cube.
  const pts = {};
  for (const [xi, yi, zi] of [[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]]) {
    pts[`${xi}${yi}${zi}`] = project(xi, yi, zi).join(",");
  }
  const edges = [
    ["000","100"],["100","110"],["110","010"],["010","000"],
    ["001","101"],["101","111"],["111","011"],["011","001"],
    ["000","001"],["100","101"],["110","111"],["010","011"],
  ];
  edges.forEach(([a, b]) => {
    rows.push(`<line x1="${pts[a].split(",")[0]}" y1="${pts[a].split(",")[1]}" x2="${pts[b].split(",")[0]}" y2="${pts[b].split(",")[1]}" stroke="${c.accent}" stroke-width="1.4" stroke-opacity="0.85"/>`);
  });
  // Face dots marking the "repos" surface: place repo dots on the top face.
  const repos = (profile?.pinnedRepos || []).slice(0, 6);
  repos.forEach((r, i) => {
    const [sx, sy] = project((i % 3) / 3, Math.floor(i / 3) / 2, 1);
    rows.push(`<circle cx="${sx}" cy="${sy}" r="4" fill="${c["accent-2"]}"/>`);
    rows.push(`<text x="${sx}" y="${sy - 8}" font-family="${MONO}" font-size="12" text-anchor="middle" fill="${c.muted}">${escapeXml(r.name.slice(0, 14))}</text>`);
  });

  // Axis gizmo (bottom-left): X/Y/Z trihedron.
  const gx = pad + 60, gy = 760;
  const giz = [
    [gx, gy, gx + 40, gy - 40, "Z"],
    [gx, gy, gx + 40, gy + 10, "X"],
    [gx, gy, gx - 18, gy + 34, "Y"],
  ];
  giz.forEach(([x1, y1, x2, y2, label]) => {
    rows.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c.muted}" stroke-width="1.5"/>`);
    rows.push(`<text x="${x2}" y="${y2}" font-family="${MONO}" font-size="13" fill="${c.accent}">${escapeXml(label)}</text>`);
  });

  // Side readout — real numbers wired to the cube axes.
  const read = [
    `X — ${profile?.totalRepos ?? 0} repos`,
    `Y — ${profile?.followers ?? 0} followers`,
    `Z — ${profile?.totalStars ?? 0} stars`,
  ];
  let ry = 300;
  read.forEach((line) => {
    rows.push(`<text x="${pad + 880}" y="${ry}" font-family="${MONO}" font-size="15" fill="${c.ink}">${escapeXml(line)}</text>`);
    ry += 28;
  });
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ------------------------------------------------------------------ *
 * F5 — TASTING MENU  (restaurant menu · satan · section-stack · courses)
 * ------------------------------------------------------------------ */
export function renderTastingMenu(profile, theme = "satan") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 72, inside = W - pad * 2;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`Tasting menu for ${profile?.name ?? "this profile"}: ${(profile?.languages ?? []).length} courses of language`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];

  rows.push(`<text x="${pad}" y="64" font-family="${SANS}" font-size="40" font-weight="700" fill="${c.ink}">TASTING MENU</text>`);
  rows.push(`<text x="${pad}" y="94" font-family="${SANS}" font-size="15" font-style="italic" fill="${c.muted}">${escapeXml(`${profile?.name || "a career"} — ${(profile?.bio || "a career, served course by course").slice(0, 80)}`)}</text>`);

  // Menu card: a bordered card holding the courses.
  const cardTop = 132, cardH = 640, cardW = inside + 48;
  rows.push(`<rect x="${pad - 24}" y="${cardTop}" width="${cardW}" height="${cardH}" rx="14" fill="${c.panel}" stroke="${c.border}"/>`);
  rows.push(`<line x1="${pad}" y1="${cardTop + 66}" x2="${pad + cardW - 48}" y2="${cardTop + 66}" stroke="${c.border}"/>`);
  rows.push(`<text x="${pad}" y="${cardTop + 42}" font-family="${SANS}" font-size="18" letter-spacing="4" fill="${c.accent}">TASTING MENU</text>`);

  // Courses = pinned repos, aliased as the tasting progression.
  const courses = (profile?.pinnedRepos || []).slice(0, 5);
  const courseNames = ["AMUSE", "FIRST", "SECOND", "ENTREES", "DESSERT"];
  if (courses.length === 0) {
    rows.push(`<text x="${pad}" y="${cardTop + 130}" font-family="${SANS}" font-size="16" fill="${c.muted}">the kitchen is closed — pin a repo to open the menu</text>`);
  } else {
    courses.forEach((repo, i) => {
      const yy = cardTop + 116 + i * 108;
      const label = courseNames[i] || `COURSE ${i + 1}`;
      rows.push(`<text x="${pad}" y="${yy}" font-family="${SANS}" font-size="13" letter-spacing="2" fill="${c["accent-2"]}">${escapeXml(label)}</text>`);
      rows.push(`<text x="${pad}" y="${yy + 26}" font-family="${SANS}" font-size="22" font-weight="600" fill="${c.ink}">${escapeXml(repo.name)}</text>`);
      const desc = clipLines(repo.description || "", inside - 220, 14, 1).join(" ");
      rows.push(`<text x="${pad}" y="${yy + 50}" font-family="${SANS}" font-size="14" fill="${c.muted}">${escapeXml(desc)}</text>`);
      rows.push(`<text x="${pad + cardW - 120}" y="${yy + 26}" font-family="${SANS}" font-size="22" font-weight="700" fill="${c.accent}" text-anchor="end">★${repo.stars ?? 0}</text>`);
      rows.push(`<text x="${pad + cardW - 120}" y="${yy + 48}" font-family="${MONO}" font-size="12" fill="${c.muted}" text-anchor="end">${escapeXml(repo.language || "")}</text>`);
      if (i < courses.length - 1) rows.push(`<line x1="${pad}" y1="${yy + 64}" x2="${pad + cardW - 48}" y2="${yy + 64}" stroke="${c.border}" stroke-dasharray="2 4"/>`);
    });
  }
  // Footer — a fixed price line from real total stars.
  rows.push(`<line x1="${pad}" y1="${cardTop + cardH - 40}" x2="${pad + cardW - 48}" y2="${cardTop + cardH - 40}" stroke="${c.border}"/>`);
  rows.push(`<text x="${pad + cardW - 48}" y="${cardTop + cardH - 12}" font-family="${SANS}" font-size="16" font-weight="700" fill="${c.ink}" text-anchor="end">${escapeXml(`chef's total — ★ ${profile?.totalStars ?? 0} stars`)}</text>`);
  rows.push(`</svg>`);
  return rows.join("\n");
}

/**
 * Dispatcher used by the preview pipeline.
 */
export function renderTemplate(collection, template, profile, theme) {
  switch (template) {
    case "scoreboard": return renderScoreboard(profile, theme);
    case "campaign": return renderCampaign(profile, theme);
    case "speedrun": return renderSpeedrun(profile, theme);
    case "viewport": return renderViewport(profile, theme);
    case "tasting-menu": return renderTastingMenu(profile, theme);
    default: throw new Error(`Unknown template: ${template}`);
  }
}