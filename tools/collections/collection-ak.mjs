/**
 * Collection AK — Build Log.
 * Structure from the oss-builder reference: a blueprint elevation hero, a spec
 * table, four part cards, a bill of materials, an assembly schedule. Still.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, path, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#e9eef2", 0.9) : mix(c.surface, "#061018", 0.93),
    panel: light ? "#ffffff" : mix(c.panel, "#0a1822", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.24 : 0.2),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

/* 1. Elevation — 880 x 430, still */
export function renderElevation(profile = {}, theme = "ocean", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const repos = reposOf(profile).slice(0, 4);
  const body = [GUARD, page(p, { H, label: "BUILD LOG · ELEVATION A", handle: handleOf(profile) })];
  body.push(rect(24, 44, 848, 344, "none", `stroke="${p.rule}"`));
  for (let x = 32; x < 872; x += 16) body.push(line(x, 388, x, 392, p.rule));

  // Structure: one floor per pinned module.
  const bx = 90, bw = 340, ground = 330;
  body.push(line(bx - 30, ground, bx + bw + 30, ground, p.ink, 'stroke-width="1.4"'));
  for (let i = 0; i < 5; i += 1) body.push(line(bx - 26 + i * 12, ground + 8, bx - 20 + i * 12, ground + 2, p.muted));
  const floors = Math.max(1, repos.length);
  const fh = 170 / floors;
  repos.forEach((repo, i) => {
    const y = ground - (i + 1) * fh;
    body.push(rect(bx, y, bw, fh, "none", `stroke="${p.ink}" stroke-width="1.2"`));
    for (let wcol = 0; wcol < 4; wcol += 1) {
      body.push(rect(bx + 14 + wcol * 82, y + fh * 0.3, 62, fh * 0.4, i % 2 ? p.accent : p.second, 'opacity="0.16"'));
    }
    body.push(text(bx + 8, y + 12, ellipsise(clean(repo.name, "—"), 150, 8).text, { size: 8, fill: p.muted, spacing: 0.8 }));
  });
  if (!repos.length) body.push(text(bx, ground - 60, "no modules specified", { size: 10, fill: p.muted }));
  body.push(path(`M${bx} ${ground - floors * fh} l${bw / 2} -34 l${bw / 2} 34`, `fill="none" stroke="${p.ink}" stroke-width="1.2"`));

  // Dimension lines.
  body.push(line(bx, 74, bx + bw, 74, p.muted, 'stroke-dasharray="3 3"'));
  body.push(line(bx, 70, bx, 78, p.muted));
  body.push(line(bx + bw, 70, bx + bw, 78, p.muted));
  body.push(text(bx + bw / 2, 68, `${num(profile, "totalRepos")} MODULES`, { size: 6, fill: p.muted, spacing: 1.4, anchor: "middle" }));
  body.push(line(470, ground, 470, ground - floors * fh, p.muted, 'stroke-dasharray="3 3"'));
  body.push(text(478, ground - floors * fh / 2, "26 WEEKS", { size: 6, fill: p.muted, spacing: 1.4, style: `transform="rotate(-90 478 ${ground - floors * fh / 2})"` }));

  // Title block.
  body.push(rect(628, 252, 216, 118, p.panel));
  body.push(rect(628, 252, 216, 118, "none", `stroke="${p.ink}"`));
  body.push(line(628, 282, 844, 282, p.ink));
  body.push(line(628, 310, 844, 310, p.rule));
  body.push(line(736, 282, 736, 370, p.rule));
  body.push(text(638, 270, "PROJECT", { size: 5.4, fill: p.muted, spacing: 1.4 }));
  body.push(text(638, 300, ellipsise(nameOf(profile).toUpperCase(), 180, 12).text, { size: 12, fontFamily: SANS, weight: 700, fill: p.ink }));
  body.push(text(638, 326, "DRAWN", { size: 5, fill: p.muted, spacing: 1.2 }));
  body.push(text(638, 342, handleOf(profile), { size: 8, fill: p.ink }));
  body.push(text(746, 326, "SCALE", { size: 5, fill: p.muted, spacing: 1.2 }));
  body.push(text(746, 342, "26 W / 1 Y", { size: 7.4, fill: p.ink }));
  body.push(text(638, 360, `${langsOf(profile).length} TRADES`, { size: 6, fill: p.muted }));
  body.push(text(746, 360, "SHEET A-01", { size: 6, fill: p.accent }));

  body.push(text(PAD, 408, `${yearTotal(profile)} CONTRIBUTIONS · ${num(profile, "totalStars")} STARS · ${clean(profile?.location, "UNLISTED SITE").toUpperCase()}`, { size: 6.2, fill: p.muted, spacing: 1.4 }));
  body.push(text(W - PAD, 408, `github.com/${handleOf(profile)}`, { size: 6.6, fill: p.muted, anchor: "end" }));
  return `${open(W, H, `${nameOf(profile)} build log elevation: ${num(profile, "totalRepos")} modules, ${yearTotal(profile)} contributions, ${num(profile, "totalStars")} stars, ${langsOf(profile).length} trades`)}${body.join("")}</svg>`;
}

/* 2. Spec — 880 x 156, still */
export function renderSpec(profile = {}, theme = "ocean", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no specification note"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "SPECIFICATION", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 260, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 92 + i * 12, r, { size: 10, fill: p.muted })));
  body.push(text(PAD, 132, `site ${clean(profile?.location, "unlisted")} · lead ${clean(repo.name, "—")}`, { size: 8, fill: p.muted }));
  [["MODULES", `${num(profile, "totalRepos")}`], ["TRADES", `${langsOf(profile).length}`], ["STARS", `${formatCompact(num(profile, "totalStars"))}`], ["CREW", `${num(profile, "followers")}`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.6, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 98, v, { size: 13, fontFamily: SANS, fill: i === 0 ? p.accent : p.ink }));
  });
  body.push(text(350, 130, `best run ${num(profile, "bestStreak")} days · ${num(profile, "following")} following`, { size: 7.6, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} specification: ${clean(profile?.bio, "no bio")}, ${num(profile, "totalRepos")} modules, ${langsOf(profile).length} trades, ${num(profile, "totalStars")} stars, ${num(profile, "followers")} crew`)}${body.join("")}</svg>`;
}

/* 3. Part — 420 x 148, still */
export function renderPart(repo = {}, index = 0, theme = "ocean", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no part notes"), 300, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="2"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(rect(14, 14, 56, 56, "none", `stroke="${p.ink}"`));
  body.push(rect(24, 24, 36, 36, index % 2 ? p.second : p.accent, 'opacity="0.25"'));
  body.push(line(24, 24, 60, 60, p.ink, 'stroke-width="0.8"'));
  body.push(line(60, 24, 24, 60, p.ink, 'stroke-width="0.8"'));
  body.push(text(84, 30, `PART ${String(index + 1).padStart(2, "0")}`, { size: 5.8, fill: p.muted, spacing: 1.5 }));
  body.push(text(84, 54, ellipsise(name, 300, 16).text, { size: 16, fontFamily: SANS, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(84, 72 + i * 12, r, { size: 9.5, fill: p.muted })));
  body.push(line(14, 104, Wc - 14, 104, p.rule));
  body.push(text(14, 122, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 120, 6.6).text, { size: 6.6, fill: p.accent, spacing: 1.2 }));
  body.push(text(14, 138, `★ ${formatCompact(Number(repo?.stars) || 0)} · ${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8.5, fill: p.ink }));
  body.push(text(Wc - 14, 138, clean(repo?.pushedAt).slice(0, 10) || "unscheduled", { size: 6.2, fill: p.muted, anchor: "end" }));
  return `${open(Wc, H, `${name}: part ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Materials — 880 x 264, still */
export function renderMaterials(profile = {}, theme = "ocean", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "BILL OF MATERIALS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Quantities, by trade", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "SHARE", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 96 + i * 24;
    body.push(text(PAD, y + 10, "■", { size: 8, fill: i % 2 ? p.second : p.accent }));
    body.push(text(PAD + 18, y + 10, ellipsise(clean(l.name), 140, 10).text, { size: 10, fill: p.ink }));
    body.push(rect(196, y, Math.max(3, (520 * pct) / 100), 11, "none", `stroke="${p.ink}" stroke-width="0.8"`));
    for (let h = 196; h < 716; h += 12) body.push(line(h, y, h, y + 11, p.rule, 'opacity="0.35"'));
    body.push(rect(196, y, Math.max(3, (520 * pct) / 100), 11, i === 0 ? p.accent : p.second, 'opacity="0.4"'));
    body.push(text(W - PAD, y + 10, `${pct}%`, { size: 9.5, fontFamily: SANS, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "no materials listed", { size: 11, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} trades · ${grouped(yearTotal(profile))} hours on site`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} bill of materials: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Schedule — 880 x 288, still */
export function renderSchedule(profile = {}, theme = "ocean", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, page(p, { H, label: "ASSEMBLY SCHEDULE · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Assembly, day by day", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "no work scheduled", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    body.push(rect(44 + col * 15 + 2, 96 + row * 15 + 2, 11, 11, lvl ? levelFill(p.empty, p.accent, lvl) : p.empty, lvl ? 'opacity="0.9"' : `stroke="${p.rule}"`));
  }));
  body.push(text(44, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT STREAK", `${num(profile, "streak")} days`], ["BEST STREAK", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(504, 127 + i * 44, v, { size: 17, fontFamily: SANS, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 days · every cell a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} assembly schedule: 26 weeks, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const BUILD_LOG_PANELS = [
  ["elevation", renderElevation, W, 430],
  ["spec", renderSpec, W, 156],
  ["part", renderPart, 420, 148, true],
  ["materials", renderMaterials, W, 264],
  ["schedule", renderSchedule, W, 288],
];
