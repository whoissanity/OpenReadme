/**
 * Collection AU — Marquee Profile.
 * Structure from the wow-profile reference: oversized display type, a band,
 * four tiles, a list, a grid. Still world.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#f4f1ea", 0.94) : mix(c.surface, "#0b0a0c", 0.94),
    panel: light ? "#fffef9" : mix(c.panel, "#16131a", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.26 : 0.2),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

/* 1. Display — 880 x 430, still */
export function renderDisplay(profile = {}, theme = "dracula", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const first = (nameOf(profile).split(" ")[0] || "Your").toUpperCase();
  const rest = (nameOf(profile).split(" ").slice(1).join(" ") || "Name").toUpperCase();
  const body = [GUARD, page(p, { H, label: "MARQUEE PROFILE · EST. 2026", handle: handleOf(profile) })];
  body.push(text(PAD - 4, 130, ellipsise(first, 820, 74).text, { size: 74, fontFamily: SANS, weight: 700, fill: p.ink, spacing: -3 }));
  body.push(text(PAD - 4, 206, ellipsise(rest, 820, 74).text, { size: 74, fontFamily: SANS, weight: 700, fill: "none", spacing: -3, style: `stroke="${p.accent}" stroke-width="1.4"` }));
  body.push(text(PAD, 246, ellipsise(clean(profile?.bio, "BUILDING IN PUBLIC"), 620, 11).text, { size: 11, fill: p.muted, spacing: 0.6 }));
  body.push(line(PAD, 264, W - PAD, 264, p.ink, 'stroke-width="1"'));

  [["REPOS", `${num(profile, "totalRepos")}`], ["STARS", formatCompact(num(profile, "totalStars"))], ["YEAR", grouped(yearTotal(profile))], ["STREAK", `${num(profile, "streak")}d`]].forEach(([k, v], i) => {
    const x = PAD + i * 204;
    body.push(text(x, 300, v, { size: 32, fontFamily: SANS, weight: 700, fill: i === 2 ? p.accent : p.ink }));
    body.push(text(x, 316, k, { size: 6.2, fill: p.muted, spacing: 2 }));
  });

  // Marquee band (still).
  body.push(rect(PAD, 344, W - PAD * 2, 30, p.ink, 'rx="2"'));
  const band = `${langsOf(profile).slice(0, 5).map((l) => clean(l.name).toUpperCase()).join("  ★  ") || "NO LANGUAGES"}  ★  OPEN SOURCE  ★  ${clean(profile?.location, "UNLISTED").toUpperCase()}  ★  `;
  body.push(text(PAD + 14, 364, ellipsise(band, 800, 10).text, { size: 10, family: SANS, weight: 700, fill: p.paper, spacing: 2 }));
  body.push(text(PAD, 402, `${num(profile, "followers")} following the marquee · best ${num(profile, "bestStreak")} days`, { size: 7, fill: p.muted }));
  body.push(text(W - PAD, 402, "NO ANIMATION · JUST TYPE", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  return `${open(W, H, `${nameOf(profile)} display: ${num(profile, "totalRepos")} repos, ${num(profile, "totalStars")} stars, ${yearTotal(profile)} this year, ${num(profile, "streak")} day streak, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/* 2. Band — 880 x 156, still */
export function renderBand(profile = {}, theme = "dracula", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no statement"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "THE BAND", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 260, 17).text, { size: 17, fontFamily: SANS, weight: 700, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 92 + i * 12, r, { size: 10, fill: p.muted })));
  body.push(text(PAD, 132, `${clean(profile?.location, "unlisted")} · ${clean(repo.name, "no lead")}`, { size: 8, fill: p.muted }));
  [["FOLLOWERS", formatCompact(num(profile, "followers"))], ["FOLLOWING", `${num(profile, "following")}`], ["LANGS", `${langsOf(profile).length}`], ["BEST", `${num(profile, "bestStreak")}d`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.6, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 98, v, { size: 13, fontFamily: SANS, fill: i === 0 ? p.accent : p.ink }));
  });
  body.push(text(350, 130, `${yearTotal(profile)} contributions · thanks for reading`, { size: 7.6, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)}: ${clean(profile?.bio, "no bio")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${langsOf(profile).length} languages, best ${num(profile, "bestStreak")} days`)}${body.join("")}</svg>`;
}

/* 3. Tile — 420 x 148, still */
export function renderTile(repo = {}, index = 0, theme = "dracula", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no tile copy"), 330, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="2"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(text(14, 30, `0${index + 1}`, { size: 9, fontFamily: SANS, weight: 700, fill: index % 2 ? p.second : p.accent }));
  body.push(text(Wc - 14, 30, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 100, 5.6).text, { size: 5.6, fill: p.muted, spacing: 1.2, anchor: "end" }));
  body.push(text(14, 62, ellipsise(name.toUpperCase(), 380, 22).text, { size: 22, fontFamily: SANS, weight: 700, fill: p.ink, spacing: -0.5 }));
  lines.forEach((r, i) => body.push(text(14, 82 + i * 12, r, { size: 9.5, fill: p.muted })));
  body.push(line(14, 108, Wc - 14, 108, p.ink, 'stroke-width="0.7"'));
  body.push(text(14, 126, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 10, fontFamily: SANS, fill: p.ink }));
  body.push(text(100, 126, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8.5, fill: p.muted }));
  body.push(text(Wc - 14, 126, clean(repo?.pushedAt).slice(0, 10) || "undated", { size: 6.4, fill: p.muted, anchor: "end" }));
  body.push(text(14, 140, `${clean(repo?.language, "mixed")} · tile ${index + 1} of 4`, { size: 6, fill: p.muted }));
  return `${open(Wc, H, `${name}: tile ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. List — 880 x 264, still */
export function renderTypeList(profile = {}, theme = "dracula", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "SET IN · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 76, "Set in", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 76, "SHARE", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 104 + i * 22;
    body.push(text(PAD, y, ellipsise(clean(l.name).toUpperCase(), 300, 12).text, { size: 12, family: SANS, weight: 700, fill: p.ink, spacing: 0.6 }));
    body.push(line(340, y - 4, 340 + (420 * pct) / 100, y - 4, i % 2 ? p.second : p.accent, 'stroke-width="3"'));
    body.push(text(W - PAD, y, `${pct}%`, { size: 9, fill: p.muted, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "nothing set", { size: 11, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} faces · ${grouped(yearTotal(profile))} contributions set`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} type list: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Grid — 880 x 288, still */
export function renderGrid(profile = {}, theme = "dracula", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, page(p, { H, label: "THE GRID · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "The year, on a grid", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "2026", { size: 6, fill: p.muted, spacing: 1.8, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "empty grid", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    body.push(rect(46 + col * 15 + 2, 96 + row * 15 + 2, 11, 11, lvl ? levelFill(p.empty, p.accent, lvl) : p.empty, lvl ? "" : `stroke="${p.rule}"`));
  }));
  body.push(text(44, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT STREAK", `${num(profile, "streak")} days`], ["BEST STREAK", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(504, 127 + i * 44, v, { size: 17, family: SANS, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 cells · every cell a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} grid: 26 weeks, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const MARQUEE_PANELS = [
  ["display", renderDisplay, W, 430],
  ["band", renderBand, W, 156],
  ["tile", renderTile, 420, 148, true],
  ["type-list", renderTypeList, W, 264],
  ["grid", renderGrid, W, 288],
];
