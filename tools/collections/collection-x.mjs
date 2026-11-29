/**
 * Collection X — Openings.
 *
 * Structure ported from the Chess Replay reference: a board hero, a score-sheet
 * identity strip, four piece cards, an opening-tree panel and an endgame log.
 * The reference replayed a game; here the opening is the language mix, each
 * piece is one language placed by its real share, and the clocks are the
 * current and best streaks. No moves are invented.
 *
 * A still world: a position does not move.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor, W, PAD, MONO, SANS, SERIF, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, path, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#efe9dc", 0.9) : mix(c.surface, "#0b0a08", 0.9),
    table: light ? mix(c.surface, "#efe9dc", 0.9) : mix(c.surface, "#0b0a08", 0.9),
    boardLight: light ? "#f7f1e3" : mix(c.panel, "#d9d2c0", 0.16),
    boardDark: light ? mix(c.accent, "#6b5a44", 0.55) : mix(c.panel, c.accent, 0.32),
    ink: c.ink,
    muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.24 : 0.18),
    accent: c.accent,
    second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.05 : 0.1),
  };
}

/* Simple wooden piece silhouettes, drawn once each. */
const piecePath = (kind, x, y, s, fill, stroke) => {
  const parts = [];
  if (kind === "pawn") {
    parts.push(circle(x, y - s * 0.55, s * 0.22, fill));
    parts.push(path(`M${x - s * 0.2} ${y - s * 0.3} L${x + s * 0.2} ${y - s * 0.3} L${x + s * 0.3} ${y} L${x - s * 0.3} ${y} Z`, `fill="${fill}"`));
    parts.push(rect(x - s * 0.42, y, s * 0.84, s * 0.16, fill, 'rx="2"'));
  } else if (kind === "rook") {
    parts.push(rect(x - s * 0.3, y - s * 0.9, s * 0.6, s * 0.3, fill, 'rx="1"'));
    [0, 1, 2].forEach((i) => parts.push(rect(x - s * 0.3 + i * s * 0.24, y - s * 1.02, s * 0.12, s * 0.16, fill)));
    parts.push(rect(x - s * 0.24, y - s * 0.62, s * 0.48, s * 0.62, fill));
    parts.push(rect(x - s * 0.42, y, s * 0.84, s * 0.16, fill, 'rx="2"'));
  } else if (kind === "bishop") {
    parts.push(circle(x, y - s * 0.82, s * 0.1, fill));
    parts.push(path(`M${x} ${y - s * 0.66} C${x + s * 0.34} ${y - s * 0.5} ${x + s * 0.26} ${y - s * 0.1} ${x + s * 0.1} ${y} L${x - s * 0.1} ${y} C${x - s * 0.26} ${y - s * 0.1} ${x - s * 0.34} ${y - s * 0.5} ${x} ${y - s * 0.66} Z`, `fill="${fill}"`));
    parts.push(rect(x - s * 0.42, y, s * 0.84, s * 0.16, fill, 'rx="2"'));
  } else {
    parts.push(path(`M${x - s * 0.28} ${y} L${x - s * 0.2} ${y - s * 0.7} L${x + s * 0.34} ${y - s * 0.82} L${x + s * 0.12} ${y - s * 0.3} L${x + s * 0.3} ${y} Z`, `fill="${fill}"`));
    parts.push(rect(x - s * 0.42, y, s * 0.84, s * 0.16, fill, 'rx="2"'));
  }
  return parts.join("");
};

const KINDS = ["rook", "bishop", "knight", "pawn"];

/* ------------------------------------------------------------------ *
 * 1. Position — hero (880 x 470)
 * ------------------------------------------------------------------ */
export function renderBoard(profile = {}, theme = "mono", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 470;
  const cell = 40;
  const x0 = 36;
  const y0 = 88;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);

  const body = [GUARD, page(p, { H, label: "OPENINGS · POSITION AFTER 26 WEEKS", handle: handleOf(profile) })];

  body.push(text(PAD, 74, `${clean(profile?.name, "unnamed")} — white to play`, { size: 8, fill: p.muted, spacing: 1.8 }));

  // Board with coordinates.
  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const dark = (row + col) % 2 === 1;
      body.push(rect(x0 + col * cell, y0 + row * cell, cell, cell, dark ? p.boardDark : p.boardLight, dark ? 'opacity="0.75"' : ""));
    }
  }
  body.push(rect(x0, y0, 8 * cell, 8 * cell, "none", `stroke="${p.rule}"`));
  ["a", "b", "c", "d", "e", "f", "g", "h"].forEach((file, i) =>
    body.push(text(x0 + i * cell + cell / 2, y0 + 8 * cell + 14, file, { size: 6, fill: p.muted, anchor: "middle" })),
  );
  for (let r = 0; r < 8; r += 1) body.push(text(x0 - 10, y0 + r * cell + cell / 2 + 2, `${8 - r}`, { size: 6, fill: p.muted, anchor: "end" }));

  // Pieces: one per language, rank by share, on its own file.
  langs.forEach((lang, i) => {
    const pct = pctOf(lang, all);
    const rank = Math.min(5, Math.max(0, 5 - Math.floor(pct / 8)));
    const file = i;
    const x = x0 + file * cell + cell / 2;
    const y = y0 + rank * cell + cell - 8;
    body.push(piecePath(KINDS[i % KINDS.length], x, y, cell * 0.62, i % 2 === 0 ? p.ink : p.accent, p.second));
    body.push(text(x, y + 13, `${pct}%`, { size: 5.6, fill: p.muted, anchor: "middle" }));
  });

  // Score sheet.
  const sx = 420;
  body.push(text(sx, 92, "SCORE SHEET", { size: 6.2, fill: p.muted, spacing: 1.8 }));
  body.push(line(sx, 100, W - PAD, 100, p.rule));
  langs.forEach((lang, i) => {
    const y = 124 + i * 26;
    body.push(text(sx, y, `${i + 1}.`, { size: 8, fill: p.accent }));
    body.push(text(sx + 24, y, ellipsise(clean(lang.name), 160, 10.5).text, { size: 10.5, fill: p.ink }));
    body.push(text(W - PAD, y, `${pctOf(lang, all)}%`, { size: 10, family: SANS, weight: 700, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(sx, 130, "no opening moves", { size: 10, fill: p.muted }));
  body.push(line(sx, 292, W - PAD, 292, p.rule));
  body.push(text(sx, 312, "OPENING", { size: 6, fill: p.muted, spacing: 1.6 }));
  body.push(text(sx, 330, ellipsise(clean(langs[0]?.name, "undeclared"), 220, 12).text, { size: 12, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(sx, 350, `${langs.length} pieces developed · ${grouped(yearTotal(profile))} moves this year`, { size: 8, fill: p.muted }));

  // Clocks.
  const clock = (x, label, value) => [
    rect(x, 372, 196, 44, p.empty, 'rx="6"'),
    rect(x, 372, 196, 44, "none", `rx="6" stroke="${p.rule}"`),
    text(x + 12, 388, label, { size: 5.6, fill: p.muted, spacing: 1.4 }),
    text(x + 12, 408, value, { size: 16, family: MONO, weight: 700, fill: p.accent }),
  ];
  body.push(...clock(PAD, "WHITE CLOCK · CURRENT STREAK", `${num(profile, "streak")}d`));
  body.push(...clock(PAD + 212, "BLACK CLOCK · BEST STREAK", `${num(profile, "bestStreak")}d`));
  body.push(text(W - PAD, 400, `${num(profile, "totalRepos")} captured pieces`, { size: 8, fill: p.muted, anchor: "end" }));
  body.push(text(W - PAD, 418, `${formatCompact(num(profile, "totalStars"))} stars on the board`, { size: 8, fill: p.muted, anchor: "end" }));
  body.push(text(W - PAD, 440, "figures from public GitHub data", { size: 6, fill: p.muted, anchor: "end", opacity: 0.7 }));

  return `${open(W, H, `${nameOf(profile)}: chess position. Opening ${clean(langs[0]?.name, "undeclared")}, ${langs.length} pieces, ${yearTotal(profile)} contributions this year, ${num(profile, "streak")} day streak, best ${num(profile, "bestStreak")}`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 2. Score sheet — identity (880 x 160), static
 * ------------------------------------------------------------------ */
export function renderSheet(profile = {}, theme = "mono", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 160;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no annotation"), 250, 10, 2);

  const body = [GUARD, page(p, { H, label: "SCORE SHEET · ROUND 01", handle: handleOf(profile) })];
  body.push(line(PAD, 54, W - PAD, 54, p.ink, 'stroke-width="1"'));
  body.push(text(PAD, 76, "WHITE", { size: 6, fill: p.muted, spacing: 1.6 }));
  body.push(text(PAD, 96, ellipsise(nameOf(profile), 260, 17).text, { size: 17, family: SERIF, weight: 700, fill: p.ink }));
  bio.forEach((row, i) => body.push(text(PAD, 114 + i * 12, row, { size: 10, fill: p.muted })));
  body.push(text(PAD, 146, clean(profile?.location, "unlisted venue"), { size: 7.6, fill: p.muted }));

  body.push(line(330, 54, 330, 148, p.rule));
  [
    ["RATING", `${formatCompact(num(profile, "totalStars"))}`],
    ["GAMES", `${num(profile, "totalRepos")}`],
    ["FOLLOWERS", `${formatCompact(num(profile, "followers"))}`],
  ].forEach(([key, value], i) => {
    const x = 354 + i * 140;
    body.push(text(x, 76, key, { size: 5.8, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 100, value, { size: 17, family: SANS, weight: 700, fill: i === 0 ? p.accent : p.ink }));
    body.push(line(x, 110, x + 108, 110, p.rule));
  });
  body.push(line(330, 122, W - PAD, 122, p.rule));
  body.push(text(354, 140, `next move: ${clean(repo.name, "none")}`, { size: 9, fill: p.ink }));
  body.push(text(W - PAD, 140, `${clean(repo.language, "mixed")} · ★ ${formatCompact(Number(repo.stars) || 0)}`, { size: 8, fill: p.muted, anchor: "end" }));

  return `${open(W, H, `${nameOf(profile)} score sheet: ${clean(profile?.bio, "no bio")}, ${clean(profile?.location, "unlisted venue")}, rating ${num(profile, "totalStars")}, ${num(profile, "totalRepos")} games, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. Piece card (420 x 152)
 * ------------------------------------------------------------------ */
export function renderPiece(repo = {}, index = 0, theme = "mono", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420;
  const H = 152;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no annotation"), 246, 9.5, 2);
  const stars = Number(repo?.stars) || 0;

  const body = [
    GUARD,
    rect(0.5, 0.5, Wc - 1, H - 1, p.empty, 'rx="3"'),
    rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`),
    rect(14, 14, 84, 84, p.boardLight, 'rx="2"'),
    rect(14, 14, 42, 42, p.boardDark, 'opacity="0.35"'),
    rect(56, 56, 42, 42, p.boardDark, 'opacity="0.35"'),
    piecePath(KINDS[index % KINDS.length], 56, 84, 44, p.ink, p.second),
    text(14, 118, `${String(index + 1).padStart(2, "0")} · ${ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 90, 5.8).text}`, { size: 5.8, fill: p.muted, spacing: 1.1 }),
    text(112, 40, ellipsise(name, 220, 16).text, { size: 16, family: SERIF, weight: 700, fill: p.ink }),
  ];
  lines.forEach((row, i) => body.push(text(112, 56 + i * 12, row, { size: 9.5, fill: p.muted })));
  body.push(line(112, 84, Wc - 16, 84, p.rule));
  body.push(text(112, 100, "RATING", { size: 5.4, fill: p.muted, spacing: 1.2 }));
  body.push(text(112, 116, `★ ${formatCompact(stars)}`, { size: 12, family: SANS, weight: 700, fill: p.accent }));
  body.push(text(206, 100, "TAKES", { size: 5.4, fill: p.muted, spacing: 1.2 }));
  body.push(text(206, 116, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 9, fill: p.ink }));
  body.push(text(Wc - 16, 116, clean(repo?.pushedAt).slice(0, 10) || "unplayed", { size: 7, fill: p.muted, anchor: "end" }));
  body.push(text(112, 136, `${clean(repo?.language, "mixed")} opening · piece ${index + 1} of 4`, { size: 6.2, fill: p.muted, spacing: 0.4 }));

  return `${open(Wc, H, `${name}: piece ${index + 1}, ${clean(repo?.language, "mixed")}, ${stars} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 4. Opening tree — skills (880 x 280), static
 * ------------------------------------------------------------------ */
export function renderTree(profile = {}, theme = "mono", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 280;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const x0 = 168;
  const span = 596;

  const body = [GUARD, page(p, { H, label: "OPENING TREE · LANGUAGE LINES", handle: handleOf(profile) })];
  body.push(text(PAD, 74, "The opening tree, by share of play", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 74, "SHARE", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  for (let i = 0; i <= 4; i += 1) {
    const x = x0 + (span / 4) * i;
    body.push(line(x, 94, x, 226, p.rule, 'opacity="0.45"'));
    body.push(text(x, 242, `${i * 25}%`, { size: 6, fill: p.muted, anchor: "middle" }));
  }
  langs.forEach((lang, i) => {
    const pct = pctOf(lang, all);
    const y = 106 + i * 21;
    body.push(text(PAD - 8, y + 9, `${i + 1}.`, { size: 7, fill: p.accent }));
    body.push(text(PAD + 6, y + 9, ellipsise(clean(lang.name), 130, 10).text, { size: 10, family: SERIF, fill: p.ink }));
    body.push(rect(x0, y, Math.max(pct ? 3 : 0, (span * pct) / 100), 11, i % 2 ? p.accent : p.ink, 'opacity="0.8"'));
    body.push(text(W - PAD, y + 9, `${pct}%`, { size: 9.5, family: SANS, weight: 700, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 130, "no lines played", { size: 11, family: SERIF, fill: p.muted }));
  body.push(line(PAD, 258, W - PAD, 258, p.rule));
  body.push(text(PAD, 272, `${langs.length} lines · ${num(profile, "totalRepos")} games on record`, { size: 6.6, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)} opening tree: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no lines played"}, ${langsOf(profile).length} languages, ${num(profile, "totalRepos")} repositories`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 5. Endgame log — activity (880 x 300)
 * ------------------------------------------------------------------ */
export function renderEndgame(profile = {}, theme = "mono", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 300;
  const weeks = weekRows(profile);
  const step = 15;
  const x0 = 44;
  const y0 = 102;

  const body = [GUARD, page(p, { H, label: "ENDGAME LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Every day that held the position", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "ANALYSIS", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));

  if (!weeks.length) body.push(text(x0, y0 + 40, "no games recorded", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => {
    week.forEach((level, row) => {
      const light = (col + row) % 2 === 0;
      body.push(rect(x0 + col * step + 2, y0 + row * step + 2, 11, 11, level ? levelFill(p.empty, level > 2 ? p.accent : p.second, level) : light ? p.boardLight : p.boardDark, level ? "" : `opacity="${light ? 0.7 : 0.35}"`));
    });
  });
  body.push(text(x0, y0 + 7 * step + 16, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(x0 + 26 * step - 4, y0 + 7 * step + 16, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));

  body.push(line(486, 88, 486, 240, p.rule));
  [
    ["CURRENT STREAK", `${num(profile, "streak")} days`],
    ["BEST STREAK", `${num(profile, "bestStreak")} days`],
    ["THIS YEAR", `${grouped(yearTotal(profile))}`],
  ].forEach(([key, value], i) => {
    const y = 108 + i * 44;
    body.push(text(510, y, key, { size: 6.4, fill: p.muted, spacing: 1.6 }));
    body.push(text(510, y + 21, value, { size: 18, family: SERIF, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(line(PAD, 262, W - PAD, 262, p.rule));
  body.push(text(PAD, 278, "26 weeks · 182 squares · every square a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)}: endgame log, 26 weeks of contributions as board squares, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const OPENINGS_PANELS = [
  ["board", renderBoard, W, 470],
  ["sheet", renderSheet, W, 160],
  ["piece", renderPiece, 420, 152, true],
  ["tree", renderTree, W, 280],
  ["endgame", renderEndgame, W, 300],
];
