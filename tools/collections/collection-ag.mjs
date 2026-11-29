/**
 * Collection AG — Parlour.
 * Structure from the game-night reference: a board-table hero, a score pad,
 * four playing cards, a hand panel, a board log. Still world.
 */
import { tokensFor, W, PAD, MONO, SANS, SERIF, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, path, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#f0e8d8", 0.9) : mix(c.surface, "#100c07", 0.9),
    panel: light ? "#fffaf0" : mix(c.panel, "#1c1610", 0.5),
    board: light ? mix(c.accent, "#d9c9a8", 0.75) : mix(c.panel, c.accent, 0.22),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.26 : 0.2),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

const pip = (x, y, p) => circle(x, y, 3.4, p.ink);

/* 1. Table — 880 x 430, still */
export function renderTable(profile = {}, theme = "autumn", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const repos = reposOf(profile).slice(0, 4);
  const body = [GUARD, page(p, { H, label: "PARLOUR · TABLE 01", handle: handleOf(profile) })];

  body.push(text(PAD, 78, ellipsise(nameOf(profile), 420, 26).text, { size: 26, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 78, "GAME NIGHT · 4 PLAYERS", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));

  // Board: seven files by five ranks.
  const bx = 52, by = 128, cell = 48;
  body.push(rect(bx - 8, by - 8, 7 * cell + 16, 5 * cell + 16, p.board, 'rx="4"'));
  body.push(rect(bx - 8, by - 8, 7 * cell + 16, 5 * cell + 16, "none", `rx="4" stroke="${p.rule}"`));
  for (let r = 0; r < 5; r += 1) for (let col = 0; col < 7; col += 1) {
    body.push(rect(bx + col * cell, by + r * cell, cell, cell, "none", `stroke="${p.rule}" opacity="0.55"`));
  }
  const tokens = [[0, 0], [6, 4], [3, 0], [6, 0]];
  tokens.forEach(([col, r], i) => {
    const x = bx + col * cell + cell / 2;
    const y = by + r * cell + cell / 2;
    body.push(circle(x, y, 11, i === 0 ? p.accent : p.second, 'opacity="0.9"'));
    body.push(circle(x, y, 4, p.panel));
  });

  // Dice.
  [[470, 140], [548, 158]].forEach(([x, y], i) => {
    body.push(rect(x, y, 58, 58, p.panel, 'rx="9"'));
    body.push(rect(x, y, 58, 58, "none", `rx="9" stroke="${p.rule}"`));
    const pips = i === 0 ? [[15, 15], [43, 15], [29, 29], [15, 43], [43, 43]] : [[15, 15], [43, 43], [29, 29]];
    pips.forEach(([dx, dy]) => body.push(pip(x + dx, y + dy, p)));
  });

  // Hand of four cards.
  repos.forEach((repo, i) => {
    const x = 452 + i * 92;
    const y = 250 + (i % 2) * 8;
    body.push(rect(x, y, 84, 118, p.panel, 'rx="5"'));
    body.push(rect(x, y, 84, 118, "none", `rx="5" stroke="${p.rule}"`));
    body.push(text(x + 8, y + 18, `${i + 1}`, { size: 9, family: SERIF, weight: 700, fill: i % 2 ? p.second : p.accent }));
    body.push(text(x + 42, y + 52, "◇", { size: 16, fill: p.muted, anchor: "middle" }));
    body.push(text(x + 8, y + 74, ellipsise(clean(repo.name), 70, 7).text, { size: 7, family: SERIF, fill: p.ink }));
    body.push(text(x + 8, y + 88, `★ ${formatCompact(Number(repo.stars) || 0)}`, { size: 6.4, fill: p.muted }));
    body.push(text(x + 8, y + 108, ellipsise(clean(repo.language, "mixed"), 68, 6).text, { size: 6, fill: p.muted }));
  });
  body.push(text(800, 250, "HAND", { size: 5.8, fill: p.muted, spacing: 1.4, anchor: "end" }));
  body.push(text(800, 266, `${num(profile, "totalRepos")} cards`, { size: 8, fill: p.ink, anchor: "end" }));

  body.push(line(PAD, 388, W - PAD, 388, p.rule));
  [["ROUNDS", `${num(profile, "streak")}`], ["BEST HAND", `${num(profile, "bestStreak")}`], ["SCORE", grouped(yearTotal(profile))], ["PLAYERS", `${num(profile, "followers")}`]].forEach(([k, v], i) => {
    const x = PAD + i * 204;
    body.push(text(x, 410, k, { size: 5.8, fill: p.muted, spacing: 1.4 }));
    body.push(text(x, 426, v, { size: 14, family: SERIF, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  return `${open(W, H, `${nameOf(profile)} parlour table: ${yearTotal(profile)} points this year, ${num(profile, "streak")} round streak, best hand ${num(profile, "bestStreak")}, ${num(profile, "totalRepos")} cards, ${num(profile, "followers")} players`)}${body.join("")}</svg>`;
}

/* 2. Score pad — 880 x 156, still */
export function renderPad(profile = {}, theme = "autumn", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no table talk"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "SCORE PAD · ROUND 01", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 260, 17).text, { size: 17, family: SERIF, weight: 700, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 92 + i * 12, r, { size: 10, family: SERIF, fill: p.muted })));
  body.push(text(PAD, 132, `${clean(profile?.location, "unlisted table")} · ${clean(repo.name, "no lead card")}`, { size: 8, fill: p.muted }));
  [["PLAYERS", `${num(profile, "followers")}`], ["CARDS", `${num(profile, "totalRepos")}`], ["BEST", `${num(profile, "bestStreak")}d`], ["FOLLOWING", `${num(profile, "following")}`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.8, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 98, v, { size: 13, family: SERIF, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(350, 130, `${langsOf(profile).length} suits · ${grouped(yearTotal(profile))} points this year`, { size: 8, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} score pad: ${clean(profile?.bio, "no bio")}, ${clean(profile?.location, "unlisted table")}, ${num(profile, "totalRepos")} cards, best ${num(profile, "bestStreak")} days, ${num(profile, "followers")} players`)}${body.join("")}</svg>`;
}

/* 3. Card — 420 x 148, still */
export function renderCard(repo = {}, index = 0, theme = "autumn", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no card text"), 316, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="6"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(text(16, 32, `0${index + 1}`, { size: 13, family: SERIF, weight: 700, fill: index % 2 ? p.second : p.accent }));
  body.push(text(16, 128, "◇", { size: 20, fill: index % 2 ? p.second : p.accent }));
  body.push(line(44, 26, 44, 120, p.rule, 'opacity="0.6"'));
  body.push(text(60, 30, "PLAYING CARD", { size: 5.6, fill: p.muted, spacing: 1.6 }));
  body.push(text(Wc - 14, 30, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 100, 5.6).text, { size: 5.6, fill: p.muted, spacing: 1.2, anchor: "end" }));
  body.push(text(60, 58, ellipsise(name, 330, 18).text, { size: 18, family: SERIF, weight: 700, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(60, 76 + i * 12, r, { size: 9.5, family: SERIF, fill: p.muted })));
  body.push(text(60, 112, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 10, family: SERIF, fill: p.ink }));
  body.push(text(140, 112, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8.5, fill: p.muted }));
  body.push(text(Wc - 14, 112, clean(repo?.pushedAt).slice(0, 10) || "undealt", { size: 6.4, fill: p.muted, anchor: "end" }));
  body.push(text(60, 134, `${clean(repo?.language, "mixed")} · card ${index + 1} of 4`, { size: 6.2, fill: p.muted }));
  return `${open(Wc, H, `${name}: playing card ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Hand — 880 x 264, still */
export function renderHand(profile = {}, theme = "autumn", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "THE HAND · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Six cards in the hand", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "SHARE", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 94 + i * 25;
    body.push(rect(PAD, y, 46, 18, i % 2 ? p.second : p.accent, 'rx="3"'));
    body.push(text(PAD + 23, y + 13, clean(l.name).slice(0, 1).toUpperCase(), { size: 8, family: SERIF, weight: 700, fill: p.paper, anchor: "middle" }));
    body.push(text(PAD + 58, y + 13, ellipsise(clean(l.name), 130, 10).text, { size: 10, family: SERIF, fill: p.ink }));
    for (let s = 0; s < 10; s += 1) body.push(circle(PAD + 240 + s * 44, y + 9, s * 10 < pct ? 4 : 2.4, s * 10 < pct ? p.ink : p.rule));
    body.push(text(W - PAD, y + 13, `${pct}%`, { size: 9.5, family: SERIF, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "no hand dealt", { size: 11, family: SERIF, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} suits · ${grouped(yearTotal(profile))} points behind them`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} hand: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} points`)}${body.join("")}</svg>`;
}

/* 5. Board log — 880 x 288, still */
export function renderBoardLog(profile = {}, theme = "autumn", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, page(p, { H, label: "BOARD LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Every square the year landed on", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "TURN 26", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "board empty", { size: 10, family: SERIF, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    const light = (col + row) % 2 === 0;
    body.push(rect(44 + col * 15 + 2, 96 + row * 15 + 2, 11, 11, lvl ? mix(p.board, p.accent, 0.2 + lvl * 0.16) : light ? p.board : p.empty, lvl ? "" : `opacity="0.7"`));
  }));
  body.push(text(44, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT RUN", `${num(profile, "streak")} days`], ["BEST RUN", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(504, 127 + i * 44, v, { size: 17, family: SERIF, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 squares · every square a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} board log: 26 weeks of contributions, ${num(profile, "streak")} day current run, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const PARLOUR_PANELS = [
  ["table", renderTable, W, 430],
  ["pad", renderPad, W, 156],
  ["card", renderCard, 420, 148, true],
  ["hand", renderHand, W, 264],
  ["board-log", renderBoardLog, W, 288],
];
