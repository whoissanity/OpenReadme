/**
 * Collection O — Data Broadsheet.
 *
 * Structure ported from the Data Story reference: a masthead with a lead chart,
 * a profile page, four clippings, a language chart and a printed year-in-cells
 * page. The reference was a chart pack with a headline; this keeps the editorial
 * page but sets it as one newspaper: rules, columns, serif decks, folios, and a
 * halftone portrait instead of a photo.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor, W, PAD, MONO, SANS, SERIF, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, weekTotals, mix, rect, circle, line, path, text, label, open, GUARD, mosaic, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#efe6d3", 0.82) : mix(c.surface, "#12100e", 0.86),
    panel: light ? "#fff9ec" : mix(c.panel, "#1b1815", 0.6),
    ink: c.ink,
    muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.32 : 0.28),
    accent: light ? mix(c.accent, "#8f1d16", 0.4) : mix(c.accent, "#ffd7cf", 0.12),
    second: c["accent-2"],
    empty: mix(c.panel, c.ink, light ? 0.07 : 0.09),
  };
}

/** Halftone portrait: the mosaic grid as a duotone block. */
function halftone(profile, { x, y, size, p, id }) {
  const cell = size / 28;
  return [
    `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${size}" height="${size}"/></clipPath></defs>`,
    rect(x, y, size, size, p.empty),
    mosaic(profile?.avatarGrid, { x, y, cell, clipId: id }),
    rect(x, y, size, size, "none", `stroke="${p.rule}"`),
  ].join("");
}

/* ------------------------------------------------------------------ *
 * 1. Masthead — hero (880 x 360)
 * ------------------------------------------------------------------ */
export function renderMasthead(profile = {}, theme = "satan", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 360;
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);

  const body = [GUARD, page(p, { H, label: "PROFILE · THE YEAR IN DATA", handle: handleOf(profile), radius: 4 })];
  body.push(line(PAD, 50, W - PAD, 50, p.ink, 'stroke-width="2"'));
  body.push(line(PAD, 56, W - PAD, 56, p.rule));
  body.push(text(PAD, 74, "ONE PROFILE, SET IN NUMBERS", { size: 7.5, fill: p.muted, spacing: 2.2 }));
  body.push(text(W - PAD, 74, "EDITION 01", { size: 7.5, fill: p.muted, spacing: 2.2, anchor: "end" }));
  body.push(text(PAD, 128, ellipsise(nameOf(profile), 600, 42).text, { size: 42, family: SERIF, weight: 700, fill: p.ink }));
  body.push(
    text(PAD, 152, ellipsise(clean(profile?.bio, "a public profile, measured"), 620, 12.5).text, { size: 12.5, family: SERIF, fill: p.muted }),
  );
  body.push(line(PAD, 168, W - PAD, 168, p.ink, 'stroke-width="0.8"'));

  body.push(halftone(profile, { x: W - PAD - 96, y: 90, size: 96, p, id: "halftone" }));

  // Lead chart: 26 real weekly totals.
  const base = 300;
  const top = 200;
  body.push(text(PAD, 192, "THE LEAD · CONTRIBUTIONS BY WEEK", { size: 7, fill: p.muted, spacing: 1.8 }));
  totals.forEach((value, i) => {
    const h = Math.max(2, (value / max) * (base - top));
    body.push(rect(PAD + i * 21, base - h, 13, h, i === totals.length - 1 ? p.accent : p.ink, 'opacity="0.78"'));
  });
  if (!totals.length) body.push(text(PAD, base - 8, "no activity on file", { size: 10, fill: p.muted }));
  body.push(line(PAD, base, PAD + 26 * 21 - 8, base, p.rule));
  body.push(text(PAD, base + 16, "26 WEEKS AGO", { size: 6.5, fill: p.muted, spacing: 1.4 }));
  body.push(text(PAD + 26 * 21 - 8, base + 16, "THIS WEEK", { size: 6.5, fill: p.muted, spacing: 1.4, anchor: "end" }));

  // Right rail: the numbers that lead the story.
  body.push(line(620, 192, 620, 322, p.rule));
  body.push(text(644, 200, "BY THE NUMBERS", { size: 7, fill: p.muted, spacing: 1.8 }));
  const facts = [
    [`${grouped(yearTotal(profile))}`, "contribution days this year"],
    [`${num(profile, "totalRepos")}`, "public repositories"],
    [`${formatCompact(num(profile, "totalStars"))}`, "stars across them"],
  ];
  facts.forEach(([value, caption], i) => {
    const y = 230 + i * 34;
    body.push(text(644, y, value, { size: 21, family: SERIF, weight: 700, fill: i === 0 ? p.accent : p.ink }));
    body.push(text(644, y + 12, caption, { size: 7, fill: p.muted }));
  });

  body.push(line(PAD, 330, W - PAD, 330, p.rule));
  body.push(text(PAD, 346, "drawn only from public profile data", { size: 7.5, family: SERIF, fill: p.muted, style: 'font-style="italic"' }));

  return `${open(W, H, `${nameOf(profile)}: the year in data. ${yearTotal(profile)} contributions, ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 2. Profile page — identity strip (880 x 200)
 * ------------------------------------------------------------------ */
export function renderProfilePage(profile = {}, theme = "satan", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 200;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no statement on file"), 236, 12.5, 3);

  const body = [GUARD, page(p, { H, label: "PROFILE · PAGE TWO", handle: handleOf(profile), radius: 4 })];
  body.push(line(PAD, 64, W - PAD, 64, p.ink, 'stroke-width="1.4"'));
  body.push(line(300, 64, 300, 176, p.rule));
  body.push(line(620, 64, 620, 176, p.rule));

  body.push(text(PAD, 88, ellipsise(nameOf(profile), 250, 22).text, { size: 22, family: SERIF, weight: 700, fill: p.ink }));
  bio.forEach((row, i) => body.push(text(PAD, 112 + i * 17, row, { size: 12.5, family: SERIF, fill: p.muted })));
  body.push(text(PAD, 172, `github.com/${handleOf(profile)}`, { size: 8, fill: p.muted, spacing: 0.4 }));

  body.push(text(324, 88, "BASED", { size: 7, fill: p.muted, spacing: 1.8 }));
  body.push(text(324, 106, ellipsise(clean(profile?.location, "unlisted"), 260, 12).text, { size: 12, fill: p.ink }));
  body.push(text(324, 130, "CURRENTLY", { size: 7, fill: p.muted, spacing: 1.8 }));
  body.push(text(324, 148, ellipsise(clean(repo.name, "no pinned repository"), 260, 12).text, { size: 12, fill: p.ink }));
  body.push(text(324, 170, repo.name ? `${clean(repo.language, "mixed")} · ★ ${formatCompact(Number(repo.stars) || 0)}` : "profile only", { size: 8.5, fill: p.muted }));

  body.push(text(644, 88, "AUDIENCE", { size: 7, fill: p.muted, spacing: 1.8 }));
  body.push(text(644, 112, `${formatCompact(num(profile, "followers"))}`, { size: 26, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(724, 112, `followers`, { size: 8, fill: p.muted }));
  body.push(text(644, 138, `${num(profile, "following")} following · ${langsOf(profile).length} languages`, { size: 8.5, fill: p.muted }));
  body.push(text(644, 162, `${num(profile, "streak")} day streak · best ${num(profile, "bestStreak")}`, { size: 8.5, fill: p.muted }));

  return `${open(W, H, `${nameOf(profile)}: profile. ${clean(profile?.bio, "no bio")} Based in ${clean(profile?.location, "an unlisted place")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. Clipping (420 x 152), four of them
 * ------------------------------------------------------------------ */
export function renderClipping(repo = {}, index = 0, theme = "satan", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420;
  const H = 152;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no description yet"), 360, 10.5, 2);

  const body = [
    GUARD,
    rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="2"'),
    rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`),
    path(`M${Wc - 56} ${H - 1} L${Wc - 34} ${H - 12} L${Wc - 14} ${H - 1} Z`, `fill="${p.paper}"`),
    text(18, 26, `NO. ${String(index + 1).padStart(2, "0")}`, { size: 7, fill: p.muted, spacing: 1.8 }),
    text(Wc - 18, 26, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 120, 7).text, { size: 7, fill: p.muted, spacing: 1.6, anchor: "end" }),
    line(18, 34, Wc - 18, 34, p.ink, 'stroke-width="1.2"'),
    text(18, 60, ellipsise(name, 340, 18).text, { size: 18, family: SERIF, weight: 700, fill: p.ink }),
  ];
  lines.forEach((row, i) => body.push(text(18, 80 + i * 14, row, { size: 10.5, family: SERIF, fill: p.muted })));
  body.push(line(18, 112, 300, 112, p.rule, 'stroke-dasharray="2 3"'));
  body.push(circle(24, 130, 3.5, clean(repo?.languageColor, p.second)));
  body.push(text(34, 133, ellipsise(clean(repo?.language, "mixed"), 90, 8.5).text, { size: 8.5, fill: p.ink }));
  body.push(text(300, 133, `★ ${formatCompact(Number(repo?.stars) || 0)} · ${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8.5, fill: p.muted, anchor: "end" }));
  body.push(text(Wc - 18, 143, clean(repo?.pushedAt).slice(0, 10) || "unfiled", { size: 6.5, fill: p.muted, anchor: "end", opacity: 0.7 }));

  return `${open(Wc, H, `${name}: clipping ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 4. Rhythm — skills (880 x 284)
 * ------------------------------------------------------------------ */
export function renderRhythm(profile = {}, theme = "satan", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 284;
  const langs = langsOf(profile).slice(0, 6);

  const body = [GUARD, page(p, { H, label: "THE RHYTHM · LANGUAGES", handle: handleOf(profile), radius: 4 })];
  body.push(line(PAD, 54, W - PAD, 54, p.ink, 'stroke-width="1.2"'));
  body.push(text(PAD, 76, "Where the work goes, by language", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 76, "SHARE OF CODE", { size: 6.8, fill: p.muted, spacing: 1.6, anchor: "end" }));

  const x0 = 150;
  const span = 640;
  for (let i = 0; i <= 5; i += 1) {
    const x = x0 + (span / 5) * i;
    body.push(line(x, 96, x, 236, p.rule, 'stroke-dasharray="1 5" opacity="0.7"'));
    body.push(text(x, 250, `${i * 20}%`, { size: 6.5, fill: p.muted, anchor: "middle" }));
  }
  langs.forEach((lang, i) => {
    const pct = pctOf(lang, langs);
    const y = 110 + i * 23;
    body.push(text(PAD, y + 8, ellipsise(clean(lang.name), 110, 11).text, { size: 11, family: SERIF, fill: p.ink }));
    body.push(rect(x0, y, Math.max(pct ? 4 : 0, (span * pct) / 100), 13, i === 0 ? p.accent : i % 2 ? p.second : p.ink, 'opacity="0.8"'));
    body.push(text(W - PAD, y + 10, `${pct}%`, { size: 10, family: SANS, weight: 700, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 140, "no language column filed", { size: 11, family: SERIF, fill: p.muted }));

  body.push(line(PAD, 262, W - PAD, 262, p.rule));
  body.push(text(PAD, 276, `six columns, ${langs.length} filed`, { size: 7, fill: p.muted, spacing: 0.8 }));

  return `${open(W, H, `${nameOf(profile)}: language rhythm, ${langs.map((l) => `${l.name} ${pctOf(l, langs)}%`).join(", ")}`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 5. Year in cells — activity (880 x 330)
 * ------------------------------------------------------------------ */
export function renderLedger(profile = {}, theme = "satan", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 330;
  const weeks = weekRows(profile);
  const step = 15;
  const x0 = 48;
  const y0 = 116;

  const body = [GUARD, page(p, { H, label: "THE YEAR IN CELLS · 26 WEEKS", handle: handleOf(profile), radius: 4 })];
  body.push(line(PAD, 54, W - PAD, 54, p.ink, 'stroke-width="1.2"'));
  body.push(text(PAD, 78, "Every day of the last half-year, printed once", { size: 16, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 78, "FIG. 4", { size: 7, fill: p.muted, spacing: 1.8, anchor: "end" }));

  // Printed grid rules under the cells.
  for (let col = 0; col <= 26; col += 1) body.push(line(x0 + col * step, y0, x0 + col * step, y0 + 7 * step, p.rule, 'opacity="0.45"'));
  for (let row = 0; row <= 7; row += 1) body.push(line(x0, y0 + row * step, x0 + 26 * step, y0 + row * step, p.rule, 'opacity="0.45"'));
  if (!weeks.length) body.push(text(x0 + 8, y0 + 40, "no activity on file", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => {
    week.forEach((level, row) => {
      body.push(rect(x0 + col * step + 2, y0 + row * step + 2, 11, 11, levelFill(p.empty, p.accent, level), level ? "" : `stroke="${p.rule}"`));
    });
  });

  body.push(text(x0, y0 + 7 * step + 16, "WEEK 1", { size: 6.5, fill: p.muted, spacing: 1.4 }));
  body.push(text(x0 + 26 * step, y0 + 7 * step + 16, "WEEK 26", { size: 6.5, fill: p.muted, spacing: 1.4, anchor: "end" }));

  body.push(line(510, 96, 510, 268, p.rule));
  const facts = [
    ["CURRENT STREAK", `${num(profile, "streak")} days`],
    ["BEST STREAK", `${num(profile, "bestStreak")} days`],
    ["THIS YEAR", `${grouped(yearTotal(profile))}`],
  ];
  facts.forEach(([key, value], i) => {
    const y = 118 + i * 48;
    body.push(text(538, y, key, { size: 7, fill: p.muted, spacing: 1.6 }));
    body.push(text(538, y + 24, value, { size: 20, family: SERIF, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });

  // Paper legend.
  body.push(text(538, 282, "LIGHT", { size: 6.5, fill: p.muted, spacing: 1.2 }));
  [0, 1, 2, 3, 4].forEach((level, i) => body.push(rect(576 + i * 15, 274, 10, 10, levelFill(p.empty, p.accent, level), level ? "" : `stroke="${p.rule}"`)));
  body.push(text(658, 282, "HEAVY", { size: 6.5, fill: p.muted, spacing: 1.2 }));

  body.push(line(PAD, 300, W - PAD, 300, p.rule));
  body.push(text(PAD, 316, "26 weeks · 182 cells · every cell a real day", { size: 7, fill: p.muted, spacing: 0.6 }));

  return `${open(W, H, `${nameOf(profile)}: the year in cells, 26 weeks of contributions, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best streak, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const DATA_BROADSHEET_PANELS = [
  ["masthead", renderMasthead, W, 360],
  ["profile", renderProfilePage, W, 200],
  ["clipping", renderClipping, 420, 152, true],
  ["rhythm", renderRhythm, W, 284],
  ["ledger", renderLedger, W, 330],
];
