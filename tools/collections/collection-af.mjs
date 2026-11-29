/**
 * Collection AF — Set Page.
 * Structure from the designed-page reference: a designed personal page hero,
 * a now strip, four work rows, an index panel, a dated log. Still world.
 */
import { tokensFor, W, PAD, MONO, SANS, SERIF, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#faf7f0", 0.94) : mix(c.surface, "#0c0b09", 0.93),
    panel: light ? "#ffffff" : mix(c.panel, "#161412", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.22 : 0.2),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.05 : 0.12),
  };
}

/* 1. Page — 880 x 430, still */
export function renderPage(profile = {}, theme = "zen", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const langs = langsOf(profile).slice(0, 3);
  const body = [GUARD, page(p, { H, label: "SET PAGE · HOME", handle: handleOf(profile) })];

  body.push(text(PAD, 74, "INDEX", { size: 6, fill: p.muted, spacing: 2.2 }));
  body.push(line(PAD, 84, W - PAD, 84, p.rule));
  body.push(text(PAD, 128, "01", { size: 6.4, fill: p.muted }));
  body.push(text(PAD + 28, 128, "WORK", { size: 6.4, fill: p.muted, spacing: 1.6 }));
  body.push(text(W - PAD, 128, `${num(profile, "totalRepos")} projects`, { size: 6.4, fill: p.muted, anchor: "end" }));

  body.push(text(PAD - 4, 196, ellipsise(nameOf(profile), 440, 44).text, { size: 44, fontFamily: SERIF, weight: 700, fill: p.ink }));
  body.push(text(PAD, 222, ellipsise(clean(profile?.bio, "a short statement, set well"), 470, 12).text, { size: 12, family: SERIF, fill: p.muted }));
  body.push(text(PAD, 248, `${clean(profile?.location, "unlisted")} · open to work in public`, { size: 8.5, fill: p.muted, spacing: 0.4 }));

  body.push(line(PAD, 268, W - PAD, 268, p.rule));
  body.push(text(PAD, 292, "SELECTED WORK", { size: 6, fill: p.muted, spacing: 2 }));
  body.push(text(W - PAD, 292, "2026", { size: 6, fill: p.muted, spacing: 2, anchor: "end" }));
  reposOf(profile).slice(0, 3).forEach((repo, i) => {
    const y = 318 + i * 26;
    body.push(text(PAD, y, `0${i + 1}`, { size: 7.5, fill: p.accent }));
    body.push(text(PAD + 30, y, ellipsise(clean(repo.name), 220, 10.5).text, { size: 10.5, family: SERIF, fill: p.ink }));
    body.push(text(PAD + 270, y, ellipsise(clean(repo.language, "mixed"), 120, 8).text, { size: 8, fill: p.muted }));
    body.push(text(W - PAD, y, `★ ${formatCompact(Number(repo.stars) || 0)}`, { size: 8, fill: p.muted, anchor: "end" }));
  });
  if (!reposOf(profile).length) body.push(text(PAD, 320, "no work filed yet", { size: 10, family: SERIF, fill: p.muted }));

  body.push(text(W - PAD, 200, `${grouped(yearTotal(profile))}`, { size: 40, family: SERIF, weight: 700, fill: p.accent, anchor: "end" }));
  body.push(text(W - PAD, 218, "CONTRIBUTIONS THIS YEAR", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  body.push(text(W - PAD, 244, langs.length ? langs.map((l) => clean(l.name)).join(" / ") : "no languages", { size: 8, fill: p.muted, anchor: "end" }));
  body.push(text(PAD, 408, `${num(profile, "streak")} day streak · best ${num(profile, "bestStreak")}`, { size: 7, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} page: ${yearTotal(profile)} contributions this year, ${num(profile, "totalRepos")} projects, ${num(profile, "streak")} day streak, best ${num(profile, "bestStreak")}, ${clean(profile?.location, "unlisted")}`)}${body.join("")}</svg>`;
}

/* 2. Now — 880 x 156, still */
export function renderNow(profile = {}, theme = "zen", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(repo.description, clean(profile?.bio, "no current note")), 420, 10.5, 2);
  const body = [GUARD, page(p, { H, label: "NOW · UPDATED THIS WEEK", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Right now I'm working on", { size: 9, family: SERIF, fill: p.muted }));
  body.push(text(PAD, 94, ellipsise(clean(repo.name, "nothing public"), 300, 16).text, { size: 16, family: SERIF, weight: 700, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 114 + i * 13, r, { size: 10.5, family: SERIF, fill: p.muted })));
  body.push(text(PAD, 144, clean(repo.pushedAt).slice(0, 10) || "undated", { size: 6.6, fill: p.muted }));
  body.push(line(500, 58, 500, 146, p.rule));
  [["FOLLOWING", `${num(profile, "following")}`], ["FOLLOWERS", `${formatCompact(num(profile, "followers"))}`], ["LANGUAGES", `${langsOf(profile).length}`]].forEach(([k, v], i) => {
    const x = 524 + i * 112;
    body.push(text(x, 72, k, { size: 5.6, fill: p.muted, spacing: 1.4 }));
    body.push(text(x, 96, v, { size: 15, family: SERIF, weight: 700, fill: i === 1 ? p.accent : p.ink }));
  });
  body.push(text(524, 128, `best streak ${num(profile, "bestStreak")} days`, { size: 7.6, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} now: working on ${clean(repo.name, "nothing public")}, ${clean(repo.description, "no description")}, ${num(profile, "following")} following, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/* 3. Work row — 420 x 148, still */
export function renderWork(repo = {}, index = 0, theme = "zen", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no description"), 344, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="2"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(text(14, 32, `0${index + 1}`, { size: 8, fill: p.accent }));
  body.push(text(42, 32, "SELECTED WORK", { size: 5.6, fill: p.muted, spacing: 1.6 }));
  body.push(text(Wc - 14, 32, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 100, 5.6).text, { size: 5.6, fill: p.muted, spacing: 1.2, anchor: "end" }));
  body.push(line(14, 40, Wc - 14, 40, p.rule));
  body.push(text(14, 70, ellipsise(name, 380, 19).text, { size: 19, family: SERIF, weight: 700, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(14, 88 + i * 12, r, { size: 9.5, family: SERIF, fill: p.muted })));
  body.push(text(14, 124, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 10, family: SERIF, fill: p.ink }));
  body.push(text(96, 124, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8.5, fill: p.muted }));
  body.push(text(Wc - 14, 124, clean(repo?.pushedAt).slice(0, 10) || "undated", { size: 6.6, fill: p.muted, anchor: "end" }));
  body.push(text(14, 138, `${clean(repo?.language, "mixed")} · ${formatCompact(Number(repo?.stars) || 0)} stars`, { size: 6.2, fill: p.muted }));
  return `${open(Wc, H, `${name}: selected work ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Index — 880 x 264, still */
export function renderIndex(profile = {}, theme = "zen", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "INDEX · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Everything I write in", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "SHARE", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 98 + i * 24;
    body.push(text(PAD, y, `0${i + 1}`, { size: 6.4, fill: p.accent }));
    body.push(text(PAD + 28, y, ellipsise(clean(l.name), 150, 10.5).text, { size: 10.5, family: SERIF, fill: p.ink }));
    body.push(line(212, y - 3, 212 + (520 * pct) / 100, y - 3, p.ink, 'stroke-width="1.2" opacity="0.55"'));
    body.push(text(W - PAD, y, `${pct}%`, { size: 9.5, family: SERIF, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 130, "index empty", { size: 11, family: SERIF, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} entries · ${grouped(yearTotal(profile))} contributions behind them`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} index: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Dated log — 880 x 288, still */
export function renderDated(profile = {}, theme = "zen", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, page(p, { H, label: "LOG · LAST 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "A dated record of the year", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "2026", { size: 6, fill: p.muted, spacing: 1.8, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "no entries", { size: 10, family: SERIF, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    body.push(rect(46 + col * 15 + 2, 96 + row * 15 + 2, 11, 11, lvl ? levelFill(p.empty, p.ink, lvl) : p.empty, lvl ? 'opacity="0.9"' : `stroke="${p.rule}"`));
  }));
  body.push(text(46, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(46 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(478, 88, 478, 236, p.rule));
  [["CURRENT STREAK", `${num(profile, "streak")} days`], ["BEST STREAK", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(502, 108 + i * 44, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(502, 129 + i * 44, v, { size: 17, family: SERIF, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 days · every cell a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} log: 26 weeks, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const SET_PAGE_PANELS = [
  ["page", renderPage, W, 430],
  ["now", renderNow, W, 156],
  ["work", renderWork, 420, 148, true],
  ["index", renderIndex, W, 264],
  ["dated", renderDated, W, 288],
];
