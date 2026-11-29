/**
 * Collection AM — Atlas Plate.
 * Structure from the project-map reference: a topographic map hero, a legend
 * strip, four markers, an elevation panel, a survey log. Still world.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, path, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#eee9da", 0.9) : mix(c.surface, "#0a0d0b", 0.93),
    panel: light ? "#fffdf4" : mix(c.panel, "#121812", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.26 : 0.2),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

/* 1. Sheet — 880 x 430, still */
export function renderSheet(profile = {}, theme = "ocean", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const repos = reposOf(profile).slice(0, 4);
  const body = [GUARD, page(p, { H, label: "ATLAS PLATE · SHEET 01", handle: handleOf(profile) })];

  body.push(rect(24, 44, 832, 344, "none", `stroke="${p.rule}"`));
  [0, 1, 2, 3, 4, 5, 6].forEach((i) => {
    body.push(`<ellipse cx="330" cy="230" rx="${70 + i * 44}" ry="${48 + i * 30}" fill="none" stroke="${i === 0 ? p.accent : p.ink}" stroke-width="${i === 0 ? 1.4 : 0.8}" opacity="${i === 0 ? 0.9 : 0.35}" transform="rotate(-14 330 230)"/>`);
  });
  [0, 1, 2, 3].forEach((i) => {
    body.push(`<ellipse cx="640" cy="150" rx="${30 + i * 26}" ry="${22 + i * 18}" fill="none" stroke="${p.ink}" stroke-width="0.8" opacity="0.3" transform="rotate(18 640 150)"/>`);
  });
  body.push(line(PAD, 210, 820, 210, p.rule, 'stroke-dasharray="4 6" opacity="0.5"'));

  repos.forEach((repo, i) => {
    const marks = [[300, 190], [420, 262], [246, 300], [560, 118]];
    const [x, y] = marks[i];
    body.push(circle(x, y, 9, "none", `stroke="${i % 2 ? p.second : p.accent}" stroke-width="1.4"`));
    body.push(circle(x, y, 3.4, i % 2 ? p.second : p.accent));
    body.push(text(x + 14, y + 3, ellipsise(clean(repo.name), 120, 8).text, { size: 8, fill: p.ink }));
  });

  // Cartouche.
  body.push(rect(620, 250, 214, 118, p.panel, 'rx="2"'));
  body.push(rect(620, 250, 214, 118, "none", `stroke="${p.ink}"`));
  body.push(line(620, 278, 834, 278, p.ink));
  body.push(text(630, 268, "SHEET 01 · 1:26,000", { size: 5.6, fill: p.muted, spacing: 1.2 }));
  body.push(text(630, 296, "NAME", { size: 5.2, fill: p.muted, spacing: 1.2 }));
  body.push(text(630, 312, ellipsise(nameOf(profile).toUpperCase(), 190, 11).text, { size: 11, fontFamily: SANS, fill: p.ink }));
  body.push(text(630, 332, "SURVEYOR", { size: 5.2, fill: p.muted, spacing: 1.2 }));
  body.push(text(630, 346, handleOf(profile), { size: 8, fill: p.ink }));
  body.push(text(630, 360, `${clean(profile?.location, "UNLISTED QUADRANT").toUpperCase()}`, { size: 5.6, fill: p.muted, spacing: 0.8 }));

  // Scale and north arrow.
  body.push(line(PAD + 12, 366, PAD + 92, 366, p.ink, 'stroke-width="2"'));
  body.push(line(PAD + 12, 362, PAD + 12, 370, p.ink));
  body.push(line(PAD + 52, 362, PAD + 52, 370, p.ink));
  body.push(line(PAD + 92, 362, PAD + 92, 370, p.ink));
  body.push(text(PAD + 12, 380, "0", { size: 5.6, fill: p.muted }));
  body.push(text(PAD + 88, 380, "26 W", { size: 5.6, fill: p.muted }));
  body.push(path(`M${PAD + 140} 352 l7 20 l-7 -5 l-7 5 Z`, `fill="${p.ink}"`));
  body.push(text(PAD + 140, 386, "N", { size: 6, fill: p.muted, anchor: "middle" }));

  body.push(text(600, 60, "SURVEYED FROM PUBLIC RECORDS", { size: 5.8, fill: p.muted, spacing: 1.4, anchor: "end" }));
  body.push(text(PAD, 414, `${yearTotal(profile)} CONTOURS · ${num(profile, "totalRepos")} MARKERS · ${langsOf(profile).length} TERRAINS`, { size: 6, fill: p.muted, spacing: 1.2 }));
  body.push(text(W - PAD, 414, `github.com/${handleOf(profile)}`, { size: 6.4, fill: p.muted, anchor: "end" }));
  return `${open(W, H, `${nameOf(profile)} atlas plate: ${yearTotal(profile)} contributions, ${num(profile, "totalRepos")} markers, ${langsOf(profile).length} terrains, ${clean(profile?.location, "unlisted")}`)}${body.join("")}</svg>`;
}

/* 2. Legend — 880 x 156, still */
export function renderLegend(profile = {}, theme = "ocean", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no survey notes"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "LEGEND", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 260, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 92 + i * 12, r, { size: 10, fill: p.muted })));
  body.push(text(PAD, 132, `${clean(profile?.location, "unlisted quadrant")} · ${clean(repo.name, "no peak")}`, { size: 8, fill: p.muted }));
  [["ELEVATION", `${formatCompact(num(profile, "totalStars"))}`], ["MARKERS", `${num(profile, "totalRepos")}`], ["TERRAINS", `${langsOf(profile).length}`], ["TRAVELLERS", `${formatCompact(num(profile, "followers"))}`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.6, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 98, v, { size: 13, fontFamily: SANS, fill: i === 0 ? p.accent : p.ink }));
  });
  body.push(text(350, 130, `best run ${num(profile, "bestStreak")} days · ${num(profile, "following")} following`, { size: 7.6, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} legend: ${clean(profile?.bio, "no bio")}, elevation ${num(profile, "totalStars")}, ${num(profile, "totalRepos")} markers, ${langsOf(profile).length} terrains, ${num(profile, "followers")} travellers`)}${body.join("")}</svg>`;
}

/* 3. Marker — 420 x 148, still */
export function renderMarker(repo = {}, index = 0, theme = "ocean", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no marker notes"), 300, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="3"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  for (let i = 0; i < 3; i += 1) body.push(`<ellipse cx="44" cy="66" rx="${12 + i * 8}" ry="${9 + i * 6}" fill="none" stroke="${p.ink}" stroke-width="0.7" opacity="0.35"/>`);
  body.push(circle(44, 66, 3, index % 2 ? p.second : p.accent));
  body.push(text(14, 26, `MARKER ${String(index + 1).padStart(2, "0")}`, { size: 5.8, fill: p.muted, spacing: 1.5 }));
  body.push(text(Wc - 14, 26, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 100, 5.6).text, { size: 5.6, fill: p.muted, spacing: 1.2, anchor: "end" }));
  body.push(text(80, 44, ellipsise(name, 320, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(80, 62 + i * 12, r, { size: 9.5, fill: p.muted })));
  body.push(line(14, 104, Wc - 14, 104, p.rule));
  body.push(text(14, 122, `ELEV ★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 9.5, fill: p.ink }));
  body.push(text(150, 122, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8.5, fill: p.muted }));
  body.push(text(Wc - 14, 122, clean(repo?.pushedAt).slice(0, 10) || "unsurveyed", { size: 6.4, fill: p.muted, anchor: "end" }));
  body.push(text(14, 138, `quadrant ${index + 1} · ${clean(repo?.language, "mixed")}`, { size: 6.2, fill: p.muted }));
  return `${open(Wc, H, `${name}: marker ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Elevation — 880 x 264, still */
export function renderContours(profile = {}, theme = "ocean", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "ELEVATION PROFILE", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Elevation by terrain", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "SHARE", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 98 + i * 24;
    body.push(text(PAD, y + 13, ellipsise(clean(l.name), 140, 10).text, { size: 10, fill: p.ink }));
    body.push(line(196, y + 19, 196 + Math.max(4, (520 * pct) / 100), y + 19, i === 0 ? p.accent : p.ink, `stroke-width="${2 + (pct / 100) * 10}" opacity="0.75"`));
    body.push(text(W - PAD, y + 13, `${pct}%`, { size: 9.5, fontFamily: SANS, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "no terrain surveyed", { size: 11, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} terrains · every height a real share`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} elevation profile: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Survey log — 880 x 288, still */
export function renderSurvey(profile = {}, theme = "ocean", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, page(p, { H, label: "SURVEY LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Twenty-six weeks of ground covered", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "PLATE 01", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "no ground surveyed", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    const shade = lvl ? levelFill(p.empty, p.accent, lvl) : p.empty;
    body.push(rect(44 + col * 15 + 2, 96 + row * 15 + 2, 11, 11, shade, lvl ? "" : `stroke="${p.rule}"`));
    if (lvl === 4) body.push(line(47 + col * 15, 107 + row * 15, 52 + col * 15, 99 + row * 15, p.panel));
  }));
  body.push(text(44, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT STREAK", `${num(profile, "streak")} days`], ["BEST STREAK", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(504, 127 + i * 44, v, { size: 17, fontFamily: SANS, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 readings · every reading a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} survey log: 26 weeks, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const ATLAS_PLATE_PANELS = [
  ["sheet", renderSheet, W, 430],
  ["legend", renderLegend, W, 156],
  ["marker", renderMarker, 420, 148, true],
  ["contours", renderContours, W, 264],
  ["survey", renderSurvey, W, 288],
];
