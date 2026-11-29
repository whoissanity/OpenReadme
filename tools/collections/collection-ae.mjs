/**
 * Collection AE — Grid District.
 * Structure from the contribution-city reference: isometric district hero,
 * plot-plan strip, four parcels, a zoning panel, a block log. Redrawn art.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, weekTotals, mix, rect, circle, line, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#e9edf2", 0.9) : mix(c.surface, "#070a10", 0.93),
    panel: light ? "#ffffff" : mix(c.panel, "#0d131c", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.22 : 0.16),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.13),
  };
}

/* 1. District — 880 x 430 */
export function renderDistrict(profile = {}, theme = "midnight", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const base = 330;
  const body = [GUARD, `<style>.gd-tower{animation:gdt 7s ease-in-out infinite}@keyframes gdt{0%,100%{opacity:.55}50%{opacity:1}}</style>`, page(p, { H, label: "GRID DISTRICT · BLOCK PLAN", handle: handleOf(profile) })];

  for (let i = 0; i < 26; i += 1) body.push(line(PAD + i * 30, 120, PAD + i * 30, base + 18, p.rule, 'opacity="0.25"'));
  for (let y = 120; y <= base + 18; y += 30) body.push(line(PAD, y, W - PAD, y, p.rule, 'opacity="0.25"'));

  if (!totals.length) body.push(text(PAD, base - 30, "district unbuilt", { size: 10, fill: p.muted }));
  totals.forEach((v, i) => {
    const x = PAD + i * 30 + 2;
    const h = 18 + (v / max) * 150;
    const face = mix(p.panel, p.accent, 0.05 + (i % 5) * 0.02);
    body.push(rect(x, base - h, 18, h, face, 'stroke="' + p.rule + '" stroke-width="0.5"'));
    body.push(`<polygon points="${x},${base - h} ${x + 8},${base - h - 7} ${x + 26},${base - h - 7} ${x + 18},${base - h}" fill="${mix(p.second, p.ink, 0.35)}"/>`);
    body.push(`<polygon points="${x + 18},${base - h} ${x + 26},${base - h - 7} ${x + 26},${base - 7} ${x + 18},${base}" fill="${mix(p.ink, p.panel, 0.5)}"/>`);
    const floors = Math.max(1, Math.floor((h - 10) / 16));
    for (let f = 0; f < floors; f += 1) {
      for (let wcol = 0; wcol < 2; wcol += 1) {
        const lit = (f + wcol + i) % 3 !== 0;
        body.push(rect(x + 4 + wcol * 7, base - h + 6 + f * 16, 4, 5, lit ? p.accent : p.empty, lit ? 'opacity="0.8"' : ""));
      }
    }
  });
  body.push(line(PAD, base + 20, W - PAD, base + 20, p.ink, 'stroke-width="1"'));

  body.push(text(PAD, 78, ellipsise(nameOf(profile), 480, 26).text, { size: 26, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 78, "DISTRICT 01 · 26 BLOCKS", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  body.push(text(PAD, 96, `${clean(profile?.location, "an unlisted district")} · ${langsOf(profile).length} zones`, { size: 8, fill: p.muted }));

  body.push(text(PAD - 20, base - 120, "N", { size: 6.4, fill: p.muted }));
  body.push(line(PAD - 20, base - 112, PAD - 20, base - 96, p.muted));
  body.push(line(700, 120, 700, base + 18, p.rule, 'opacity="0.5"'));

  [["THIS YEAR", grouped(yearTotal(profile))], ["BLOCKS", `${num(profile, "totalRepos")}`], ["STARS", formatCompact(num(profile, "totalStars"))], ["STREAK", `${num(profile, "streak")} d`]].forEach(([k, v], i) => {
    const x = PAD + i * 204;
    body.push(text(x, 380, k, { size: 5.8, fill: p.muted, spacing: 1.4 }));
    body.push(text(x, 402, v, { size: 17, fontFamily: SANS, fill: i === 0 ? p.accent : p.ink }));
  });
  body.push(text(W - PAD, 402, `best ${num(profile, "bestStreak")} days`, { size: 8, fill: p.muted, anchor: "end" }));
  return `${open(W, H, `${nameOf(profile)} district: ${yearTotal(profile)} contributions as 26 blocks, ${num(profile, "totalRepos")} parcels, ${num(profile, "totalStars")} stars, ${num(profile, "streak")} day streak`)}${body.join("")}</svg>`;
}

/* 2. Plot plan — 880 x 156 */
export function renderPlan(profile = {}, theme = "midnight", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no plan filed"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "PLOT PLAN · PARCEL 01", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 270, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 92 + i * 12, r, { size: 10, fill: p.muted })));
  body.push(text(PAD, 132, `${clean(profile?.location, "unlisted")} · ${num(profile, "followers")} residents`, { size: 8, fill: p.muted }));
  [["PARCELS", `${num(profile, "totalRepos")}`], ["ZONES", `${langsOf(profile).length}`], ["LEAD", clean(repo.name, "—")], ["FOLLOWING", `${num(profile, "following")}`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.8, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 96, ellipsise(v, 112, 11).text, { size: 11, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(350, 132, `${formatCompact(num(profile, "totalStars"))} stars · best ${num(profile, "bestStreak")} days`, { size: 8, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} plot plan: ${clean(profile?.bio, "no bio")}, ${num(profile, "totalRepos")} parcels, ${clean(profile?.location, "unlisted")}, ${num(profile, "followers")} residents`)}${body.join("")}</svg>`;
}

/* 3. Parcel — 420 x 148 */
export function renderParcel(repo = {}, index = 0, theme = "midnight", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no parcel notes"), 330, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="4"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(rect(12, 12, 58, 58, p.empty, 'rx="2"'));
  body.push(rect(20, 40, 14, 22, index % 2 ? p.second : p.accent));
  body.push(rect(38, 26, 12, 36, mix(p.ink, p.panel, 0.4)));
  body.push(rect(54, 46, 10, 16, p.second));
  body.push(text(80, 30, `PARCEL ${String(index + 1).padStart(2, "0")}`, { size: 5.8, fill: p.muted, spacing: 1.5 }));
  body.push(text(80, 54, ellipsise(name, 300, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(80, 72 + i * 12, r, { size: 9.5, fill: p.muted })));
  body.push(line(12, 104, Wc - 12, 104, p.rule));
  body.push(text(12, 122, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 130, 7).text, { size: 7, fill: p.accent, spacing: 1.2 }));
  body.push(text(Wc - 12, 122, `★ ${formatCompact(Number(repo?.stars) || 0)} · ${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8, fill: p.muted, anchor: "end" }));
  body.push(text(12, 138, clean(repo?.pushedAt).slice(0, 10) || "unplotted", { size: 6.2, fill: p.muted, opacity: 0.7 }));
  return `${open(Wc, H, `${name}: parcel ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Zoning — 880 x 264 */
export function renderZoning(profile = {}, theme = "midnight", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "ZONING · LANGUAGE USE", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "How the district is zoned", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "AREA", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 94 + i * 25;
    body.push(text(PAD, y + 11, ellipsise(clean(l.name), 130, 10).text, { size: 10, fill: p.ink }));
    body.push(rect(176, y + 2, Math.max(4, (566 * pct) / 100), 12, i === 0 ? p.accent : i % 2 ? p.second : mix(p.accent, p.second, 0.5), 'opacity="0.85"'));
    body.push(text(W - PAD, y + 11, `${pct}%`, { size: 9.5, fontFamily: SANS, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "no zoning filed", { size: 11, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} zones · measured from public code`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} zoning: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Block log — 880 x 288 */
export function renderBlocks(profile = {}, theme = "midnight", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, `<style>.gd-cell{animation:gdc 6s ease-in-out infinite}@keyframes gdc{0%,100%{opacity:.5}50%{opacity:1}}</style>`, page(p, { H, label: "BLOCK LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "One block per day, height by activity", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "PLOT 01", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  body.push(rect(34, 88, 402, 122, p.empty, 'rx="4" opacity="0.6"'));
  if (!weeks.length) body.push(text(PAD, 150, "empty lots", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    const x = 46 + col * 15;
    const y = 100 + row * 15;
    body.push(rect(x, y + 10 - (lvl ? 4 + lvl * 2 : 3), 10, lvl ? 4 + lvl * 2 : 3, lvl ? levelFill(p.empty, p.accent, lvl) : p.empty, lvl === 4 ? 'class="gd-cell"' : ""));
  }));
  body.push(text(46, 224, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(46 + 26 * 15, 224, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT STREAK", `${num(profile, "streak")} days`], ["BEST STREAK", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.4, fill: p.muted, spacing: 1.5 }));
    body.push(text(504, 127 + i * 44, v, { size: 18, fontFamily: SANS, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 lots · every lot a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} block log: 26 weeks, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const GRID_DISTRICT_PANELS = [
  ["district", renderDistrict, W, 430],
  ["plan", renderPlan, W, 156],
  ["parcel", renderParcel, 420, 148, true],
  ["zoning", renderZoning, W, 264],
  ["blocks", renderBlocks, W, 288],
];
