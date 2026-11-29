/**
 * Collection AR — Serpentine.
 * Structure from the snake-trail reference: a grid hero with a real trail,
 * a score strip, four pickups, a growth panel, a trail log. Motion: the snake.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, weekTotals, mix, rect, circle, line, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#edf2ea", 0.92) : mix(c.surface, "#060a07", 0.93),
    panel: light ? "#ffffff" : mix(c.panel, "#0b130d", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.22 : 0.16),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

/* 1. Trail — 880 x 430, animated */
export function renderTrail(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const cell = 30, x0 = 40, y0 = 110;
  const nodes = totals.map((v, i) => [x0 + (i % 20) * cell + 15, y0 + Math.floor(i / 20) * 60 + 15]);
  const body = [GUARD, `<style>.sr-flow{animation:srflow 5s linear infinite}@keyframes srflow{to{stroke-dashoffset:-180}}.sr-food{animation:srfood 2.6s ease-in-out infinite}@keyframes srfood{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}</style>`, page(p, { H, label: "SERPENTINE · RUN 01", handle: handleOf(profile) })];

  for (let col = 0; col < 20; col += 1) for (let row = 0; row < 3; row += 1) {
    body.push(rect(x0 + col * cell, y0 + row * 60, cell, cell, "none", `stroke="${p.rule}" opacity="0.35"`));
  }
  if (nodes.length > 1) {
    const d = nodes.map((q) => q.join(",")).join(" ");
    body.push(`<polyline points="${d}" fill="none" stroke="${p.second}" stroke-width="9" stroke-linejoin="round" opacity="0.35"/>`);
    body.push(`<polyline points="${d}" fill="none" stroke="${p.accent}" stroke-width="3" stroke-linecap="round" stroke-dasharray="14 60" class="sr-flow"/>`);
  }
  totals.forEach((v, i) => {
    const [x, y] = nodes[i];
    body.push(circle(x, y, 5 + (v / max) * 4, i === totals.length - 1 ? p.accent : mix(p.second, p.accent, 0.3)));
  });
  if (!totals.length) body.push(text(PAD, 200, "no trail yet", { size: 10, fill: p.muted }));

  // Food: pinned repositories.
  reposOf(profile).slice(0, 4).forEach((repo, i) => {
    const x = 620 + (i % 2) * 110;
    const y = 130 + Math.floor(i / 2) * 90;
    body.push(`<g class="sr-food">${circle(x, y, 9, p.second)}${circle(x, y, 3, p.panel)}</g>`);
    body.push(text(x + 16, y + 3, ellipsise(clean(repo.name), 100, 7).text, { size: 7, fill: p.muted }));
  });

  body.push(text(PAD, 80, ellipsise(nameOf(profile), 460, 26).text, { size: 26, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 80, `${grouped(yearTotal(profile))} PTS · ${num(profile, "streak")} RUN`, { size: 6.4, fill: p.muted, spacing: 1.6, anchor: "end" }));

  body.push(line(PAD, 372, W - PAD, 372, p.rule));
  [[`${grouped(yearTotal(profile))}`, "SCORE"], [`${num(profile, "streak")} d`, "CURRENT RUN"], [`${num(profile, "bestStreak")} d`, "LONGEST"], [`${num(profile, "totalRepos")}`, "SNACKS"]].forEach(([v, k], i) => {
    const x = PAD + i * 204;
    body.push(text(x, 396, v, { size: 17, fontFamily: SANS, fill: i === 0 ? p.accent : p.ink }));
    body.push(text(x, 412, k, { size: 6, fill: p.muted, spacing: 1.3 }));
  });
  body.push(text(W - PAD, 412, "28 CELLS WIDE · 182 DAYS LONG", { size: 5.8, fill: p.muted, spacing: 1.2, anchor: "end" }));
  return `${open(W, H, `${nameOf(profile)} serpentine: ${yearTotal(profile)} points, ${num(profile, "streak")} day run, longest ${num(profile, "bestStreak")}, ${num(profile, "totalRepos")} snacks`)}${body.join("")}</svg>`;
}

/* 2. Score — 880 x 156, still */
export function renderScore(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no run notes"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "SCORE STRIP", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 260, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 92 + i * 12, r, { size: 10, fill: p.muted })));
  body.push(text(PAD, 132, `${clean(profile?.location, "unlisted grid")} · ${clean(repo.name, "no snack")}`, { size: 8, fill: p.muted }));
  [["SCORE", grouped(yearTotal(profile))], ["RUN", `${num(profile, "streak")}`], ["LONGEST", `${num(profile, "bestStreak")}`], ["FANS", `${formatCompact(num(profile, "followers"))}`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.6, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 98, v, { size: 13, fontFamily: SANS, fill: i === 0 ? p.accent : p.ink }));
  });
  body.push(text(350, 130, `${langsOf(profile).length} lanes · following ${num(profile, "following")}`, { size: 7.6, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} score: ${yearTotal(profile)} points, ${num(profile, "streak")} day run, longest ${num(profile, "bestStreak")}, ${num(profile, "followers")} fans, ${clean(profile?.bio, "no bio")}`)}${body.join("")}</svg>`;
}

/* 3. Snack — 420 x 148, still */
export function renderSnack(repo = {}, index = 0, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no snack note"), 320, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="5"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(circle(36, 44, 12, index % 2 ? p.second : p.accent));
  body.push(circle(36, 44, 4, p.panel));
  body.push(text(54, 28, `SNACK ${String(index + 1).padStart(2, "0")}`, { size: 5.8, fill: p.muted, spacing: 1.5 }));
  body.push(text(54, 54, ellipsise(name, 320, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(54, 72 + i * 12, r, { size: 9.5, fill: p.muted })));
  body.push(line(12, 106, Wc - 12, 106, p.rule));
  body.push(text(12, 124, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 10, fontFamily: SANS, fill: p.ink }));
  body.push(text(100, 124, ellipsise(clean(repo?.language, "mixed"), 120, 8).text, { size: 8, fill: p.muted }));
  body.push(text(Wc - 12, 124, clean(repo?.pushedAt).slice(0, 10) || "uncaught", { size: 6.4, fill: p.muted, anchor: "end" }));
  body.push(text(12, 138, `+${formatCompact(Number(repo?.forks) || 0)} forks · snack ${index + 1} of 4`, { size: 6.2, fill: p.muted }));
  return `${open(Wc, H, `${name}: snack ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Growth — 880 x 264, still */
export function renderGrowth(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "GROWTH · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "How the snake grew", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "SHARE", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 98 + i * 24;
    body.push(text(PAD, y + 10, ellipsise(clean(l.name), 130, 10).text, { size: 10, fill: p.ink }));
    const seg = Math.max(1, Math.round((pct / 100) * 12));
    for (let s = 0; s < seg; s += 1) body.push(rect(184 + s * 44, y, 32, 12, s === 0 ? p.accent : p.second, 'rx="3" opacity="0.85"'));
    body.push(text(W - PAD, y + 10, `${pct}%`, { size: 9.5, fontFamily: SANS, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "no growth recorded", { size: 11, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} segments · every segment a real share`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} growth: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Trail log — 880 x 288, still */
export function renderTrailLog(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, `<style>.sn-cell{animation:sncell 5.5s ease-in-out infinite}@keyframes sncell{0%,100%{opacity:.5}50%{opacity:1}}</style>`, page(p, { H, label: "TRAIL LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Every cell the snake crossed", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "GRID 01", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "grid empty", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    body.push(rect(46 + col * 15 + 2, 96 + row * 15 + 2, 11, 11, lvl ? levelFill(p.empty, p.accent, lvl) : p.empty, lvl ? (lvl === 4 ? 'rx="2" class="sn-cell"' : 'rx="2"') : `rx="2" stroke="${p.rule}"`));
  }));
  body.push(text(44, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT RUN", `${num(profile, "streak")} days`], ["LONGEST RUN", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(504, 127 + i * 44, v, { size: 17, fontFamily: SANS, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 cells · every cell a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} trail log: 26 weeks, ${num(profile, "streak")} day run, longest ${num(profile, "bestStreak")}, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const SERPENTINE_PANELS = [
  ["trail", renderTrail, W, 430],
  ["score", renderScore, W, 156],
  ["snack", renderSnack, 420, 148, true],
  ["growth", renderGrowth, W, 264],
  ["trail-log", renderTrailLog, W, 288],
];
