/**
 * Collection W — Deck of Weeks.
 *
 * Structure ported from the Year in Slides reference: a title-slide hero, an
 * agenda strip, four slide thumbnails, a chart slide and a slide-sorter log.
 * The reference presented a year; here the deck is 26 weekly totals, the title
 * slide is the real contribution count, and every figure is the profile's.
 *
 * This is a deliberately still world: a presentation holds its slides.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor, W, PAD, MONO, SANS, SERIF, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, weekTotals, mix, rect, circle, line, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#e8e9e2", 0.92) : mix(c.surface, "#0a0b0a", 0.9),
    desk: light ? mix(c.surface, "#e8e9e2", 0.92) : mix(c.surface, "#0a0b0a", 0.9),
    slide: light ? "#fffefa" : mix(c.panel, "#15171a", 0.5),
    ink: c.ink,
    muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.2 : 0.16),
    accent: c.accent,
    second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.05 : 0.1),
  };
}

const CHROME = (x, y, w, p, index, count = 5) => [
  text(x + 22, y + 24, `${String(index).padStart(2, "0")} / ${String(count).padStart(2, "0")}`, { size: 6.2, fill: p.muted, spacing: 1.6 }),
  text(x + w - 22, y + 24, "A YEAR IN REVIEW", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }),
];

/* ------------------------------------------------------------------ *
 * 1. Title slide — hero (880 x 470)
 * ------------------------------------------------------------------ */
export function renderDeck(profile = {}, theme = "zen", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 470;
  const x = 32;
  const y = 46;
  const w = 700;
  const h = 394;
  const langs = langsOf(profile).slice(0, 3);

  const body = [GUARD, page(p, { H, label: "DECK OF WEEKS · 5 SLIDES", handle: handleOf(profile) })];
  // Stacked slides behind.
  body.push(rect(x + 30, y - 14, w - 60, h, p.slide, `rx="4" opacity="0.35" stroke="${p.rule}"`));
  body.push(rect(x + 14, y - 7, w - 28, h, p.slide, 'rx="4" opacity="0.65"'));
  body.push(rect(x, y, w, h, p.slide, 'rx="4"'));
  body.push(rect(x, y, w, h, "none", `rx="4" stroke="${p.rule}"`));

  body.push(...CHROME(x, y, w, p, 1));
  body.push(line(x + 22, y + 34, x + w - 22, y + 34, p.rule));

  body.push(text(x + 22, y + 118, ellipsise(nameOf(profile), 520, 34).text, { size: 34, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(x + 22, y + 142, ellipsise(clean(profile?.bio, "a profile, in five slides"), 600, 11).text, { size: 11, family: SERIF, fill: p.muted }));
  body.push(text(x + 22, y + 282, `${grouped(yearTotal(profile))}`, { size: 62, family: SERIF, weight: 700, fill: p.accent }));
  body.push(text(x + 26, y + 302, "CONTRIBUTIONS THIS YEAR", { size: 7, fill: p.muted, spacing: 2 }));

  // Right column of the slide: the smaller numbers.
  [
    ["REPOSITORIES", `${num(profile, "totalRepos")}`],
    ["STARS", `${formatCompact(num(profile, "totalStars"))}`],
    ["STREAK", `${num(profile, "streak")} days`],
    ["BEST", `${num(profile, "bestStreak")} days`],
  ].forEach(([key, value], i) => {
    const ry = y + 150 + i * 44;
    body.push(text(x + 420, ry, key, { size: 6.2, fill: p.muted, spacing: 1.6 }));
    body.push(text(x + 420, ry + 22, value, { size: 19, family: SERIF, weight: 700, fill: p.ink }));
  });

  body.push(line(x + 22, y + h - 46, x + w - 22, y + h - 46, p.rule));
  body.push(text(x + 22, y + h - 24, langs.length ? langs.map((l) => clean(l.name).toUpperCase()).join(" · ") : "NO LANGUAGES DECLARED", { size: 6.4, fill: p.muted, spacing: 1.6 }));
  body.push(text(x + w - 22, y + h - 24, `github.com/${handleOf(profile)}`, { size: 6.4, fill: p.muted, spacing: 0.6, anchor: "end" }));

  // Deck notes in the margin.
  body.push(text(752, 78, "SLIDE NOTES", { size: 6.2, fill: p.muted, spacing: 1.6 }));
  body.push(line(752, 88, W - PAD, 88, p.rule));
  body.push(text(752, 112, "One deck,", { size: 11, family: SERIF, fill: p.ink }));
  body.push(text(752, 128, "five slides,", { size: 11, family: SERIF, fill: p.ink }));
  body.push(text(752, 144, "26 weeks.", { size: 11, family: SERIF, fill: p.ink }));
  body.push(text(752, 176, "No speaker", { size: 8, fill: p.muted }));
  body.push(text(752, 188, "notes needed:", { size: 8, fill: p.muted }));
  body.push(text(752, 206, "the numbers", { size: 8, fill: p.muted }));
  body.push(text(752, 218, "do the talking.", { size: 8, fill: p.muted }));
  body.push(circle(760, 250, 3, p.accent));
  body.push(text(772, 253, "LIVE FILE", { size: 5.8, fill: p.muted, spacing: 1.2 }));

  return `${open(W, H, `${nameOf(profile)}: title slide. ${yearTotal(profile)} contributions this year, ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 2. Agenda — identity (880 x 160), static
 * ------------------------------------------------------------------ */
export function renderAgenda(profile = {}, theme = "zen", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 160;
  const repo = reposOf(profile)[0] || {};

  const body = [GUARD, page(p, { H, label: "AGENDA · THREE NUMBERS", handle: handleOf(profile) })];
  body.push(text(PAD, 74, "Tonight's agenda", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(PAD, 92, ellipsise(clean(profile?.bio, "a short deck about a long year"), 300, 9.5).text, { size: 9.5, family: SERIF, fill: p.muted }));

  [
    ["01", "THE WORK", `${num(profile, "totalRepos")} repositories`, `${clean(repo.name, "no lead project")} leads`],
    ["02", "THE TOOLS", `${langsOf(profile).length} languages`, clean(langsOf(profile)[0]?.name, "undeclared")],
    ["03", "THE YEAR", `${grouped(yearTotal(profile))} contributions`, `${num(profile, "streak")} day streak`],
  ].forEach(([n, title, value, sub], i) => {
    const x = 370 + i * 168;
    body.push(line(x - 20, 56, x - 20, 144, p.rule));
    body.push(text(x, 74, n, { size: 7, fill: p.accent, spacing: 1.6 }));
    body.push(text(x, 92, title, { size: 6.2, fill: p.muted, spacing: 1.6 }));
    body.push(text(x, 116, value, { size: 12, family: SERIF, weight: 700, fill: p.ink }));
    body.push(text(x, 134, sub, { size: 8, family: SERIF, fill: p.muted }));
  });
  body.push(text(PAD, 140, `${num(profile, "following")} following · ${formatCompact(num(profile, "followers"))} in the room`, { size: 7.5, fill: p.muted }));

  return `${open(W, H, `${nameOf(profile)} agenda: ${num(profile, "totalRepos")} repositories, ${langsOf(profile).length} languages, ${yearTotal(profile)} contributions, ${num(profile, "streak")} day streak, ${num(profile, "following")} following, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. Slide thumbnail (420 x 152)
 * ------------------------------------------------------------------ */
export function renderSlideCard(repo = {}, index = 0, theme = "zen", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420;
  const H = 152;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no slide notes"), 360, 9, 2);
  const stars = Number(repo?.stars) || 0;

  const body = [
    GUARD,
    rect(0.5, 0.5, Wc - 1, H - 1, p.slide, 'rx="4"'),
    rect(0.5, 0.5, Wc - 1, H - 1, "none", `rx="4" stroke="${p.rule}"`),
    rect(12, 10, Wc - 24, 92, p.empty, 'rx="2"'),
    text(24, 30, `${String(index + 2).padStart(2, "0")} / 05`, { size: 6, fill: p.muted, spacing: 1.4 }),
    text(Wc - 24, 30, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 100, 5.8).text, { size: 5.8, fill: p.muted, spacing: 1.2, anchor: "end" }),
    text(24, 62, ellipsise(name, 320, 18).text, { size: 18, family: SERIF, weight: 700, fill: p.ink }),
  ];
  lines.forEach((row, i) => body.push(text(24, 78 + i * 12, row, { size: 9, family: SERIF, fill: p.muted })));
  body.push(rect(12, 10, 3, 92, p.accent));
  body.push(text(24, 124, `SLIDE ${index + 2}`, { size: 5.8, fill: p.muted, spacing: 1.4 }));
  body.push(text(24, 138, `${formatCompact(stars)} stars · ${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8, fill: p.ink }));
  body.push(text(Wc - 14, 138, clean(repo?.pushedAt).slice(0, 10) || "undated", { size: 6.5, fill: p.muted, anchor: "end" }));

  return `${open(Wc, H, `${name}: slide ${index + 2}, ${clean(repo?.language, "mixed")}, ${stars} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 4. Chart slide — skills (880 x 280), static
 * ------------------------------------------------------------------ */
export function renderChartSlide(profile = {}, theme = "zen", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 280;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const x0 = 186;
  const span = 556;

  const body = [GUARD, page(p, { H, label: "SLIDE 04 · WHERE THE WORK GOES", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Where the work goes", { size: 16, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "SHARE OF CODE", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  for (let i = 0; i <= 4; i += 1) {
    const x = x0 + (span / 4) * i;
    body.push(line(x, 92, x, 226, p.rule, 'opacity="0.5"'));
    body.push(text(x, 242, `${i * 25}%`, { size: 6.2, fill: p.muted, anchor: "middle" }));
  }
  langs.forEach((lang, i) => {
    const pct = pctOf(lang, all);
    const y = 104 + i * 21;
    body.push(text(PAD, y + 9, ellipsise(clean(lang.name), 130, 10).text, { size: 10, family: SERIF, fill: p.ink }));
    body.push(rect(x0, y, Math.max(pct ? 3 : 0, (span * pct) / 100), 10, i === 0 ? p.accent : i < 3 ? p.second : p.muted, 'opacity="0.85"'));
    body.push(text(W - PAD, y + 9, `${pct}%`, { size: 9.5, family: SERIF, weight: 700, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 130, "no chart data", { size: 11, family: SERIF, fill: p.muted }));
  body.push(line(PAD, 258, W - PAD, 258, p.rule));
  body.push(text(PAD, 272, `source: public language totals · ${langs.length} slices`, { size: 6.6, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)} chart slide: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages declared"}, ${langsOf(profile).length} languages, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 5. Slide sorter — activity (880 x 300), static
 * ------------------------------------------------------------------ */
export function renderSorter(profile = {}, theme = "zen", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 300;
  const weeks = weekRows(profile);
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const x0 = 44;
  const y0 = 100;

  const body = [GUARD, page(p, { H, label: "SLIDE SORTER · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Every week, sorted by weight", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "SORTER", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));

  if (!weeks.length) body.push(text(x0, y0 + 40, "no slides yet", { size: 10, family: SERIF, fill: p.muted }));
  weeks.forEach((week, col) => {
    const total = week.reduce((a, b) => a + b, 0);
    const x = x0 + col * 15;
    const h = 26 + (total / max) * 78;
    body.push(rect(x, y0 + 104 - h, 11, h, total ? levelFill(p.empty, p.accent, Math.min(4, Math.ceil((total / max) * 4))) : p.empty, `rx="1" ${total ? "" : `stroke="${p.rule}"`}`));
  });
  body.push(line(x0, y0 + 104, x0 + 26 * 15 - 4, y0 + 104, p.rule));
  body.push(text(x0, y0 + 122, "WEEK 1", { size: 6.2, fill: p.muted, spacing: 1.3 }));
  body.push(text(x0 + 26 * 15 - 4, y0 + 122, "WEEK 26", { size: 6.2, fill: p.muted, spacing: 1.3, anchor: "end" }));

  body.push(line(486, 88, 486, 244, p.rule));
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
  body.push(text(PAD, 278, "26 slides · 182 cells · every bar a real week", { size: 6.6, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)}: slide sorter of 26 weeks, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const DECK_OF_WEEKS_PANELS = [
  ["deck", renderDeck, W, 470],
  ["agenda", renderAgenda, W, 160],
  ["slide-card", renderSlideCard, 420, 152, true],
  ["chart-slide", renderChartSlide, W, 280],
  ["sorter", renderSorter, W, 300],
];
