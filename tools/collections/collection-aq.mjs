/**
 * Collection AQ — Cap Tip.
 * Structure from the signature-cap-tip reference: a small signature card, a
 * thank-you strip, four notes, a short list, a quiet log. Still world.
 */
import { tokensFor, W, PAD, MONO, SANS, SERIF, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, path, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#f7f4ec", 0.94) : mix(c.surface, "#0b0b09", 0.93),
    panel: light ? "#fffef9" : mix(c.panel, "#141412", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.2 : 0.18),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.05 : 0.1),
  };
}

/* 1. Card — 880 x 360, still */
export function renderSignature(profile = {}, theme = "zen", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 360;
  const body = [GUARD, page(p, { H, label: "A SMALL SIGNATURE", handle: handleOf(profile) })];
  body.push(text(W / 2, 128, ellipsise(nameOf(profile), 700, 46).text, { size: 46, family: SERIF, weight: 700, fill: p.ink, anchor: "middle" }));
  body.push(line(W / 2 - 90, 148, W / 2 + 90, 148, p.accent, 'stroke-width="1.4"'));
  body.push(text(W / 2, 172, ellipsise(clean(profile?.bio, "thanks for stopping by"), 620, 11).text, { size: 11, family: SERIF, fill: p.muted, anchor: "middle" }));

  // A cap, drawn small.
  body.push(path("M356 232 q44 -30 88 0 q-8 22 -44 22 q-36 0 -44 -22 Z", `fill="${p.ink}" opacity="0.9"`));
  body.push(path("M444 232 q40 0 52 10 q-30 8 -52 2 Z", `fill="${p.accent}"`));
  body.push(text(W / 2, 276, "SMALL SIGNATURE · BIG THANKS", { size: 6.2, fill: p.muted, spacing: 2.4, anchor: "middle" }));

  [["CONTRIBUTIONS", grouped(yearTotal(profile))], ["REPOSITORIES", `${num(profile, "totalRepos")}`], ["STARS", formatCompact(num(profile, "totalStars"))], ["STREAK", `${num(profile, "streak")} d`]].forEach(([k, v], i) => {
    const x = 140 + i * 200;
    body.push(text(x, 312, k, { size: 5.4, fill: p.muted, spacing: 1.4, anchor: "middle" }));
    body.push(text(x, 332, v, { size: 14, family: SERIF, weight: 700, fill: i === 0 ? p.accent : p.ink, anchor: "middle" }));
  });
  return `${open(W, H, `${nameOf(profile)}: signature card. ${yearTotal(profile)} contributions, ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${num(profile, "streak")} day streak`)}${body.join("")}</svg>`;
}

/* 2. Thanks — 880 x 156, still */
export function renderThanks(profile = {}, theme = "zen", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no note"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "THANK YOU", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 260, 17).text, { size: 17, family: SERIF, weight: 700, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 92 + i * 12, r, { size: 10, family: SERIF, fill: p.muted })));
  body.push(text(PAD, 132, `${clean(profile?.location, "unlisted")} · ${clean(repo.name, "—")}`, { size: 8, fill: p.muted }));
  [["FOLLOWERS", formatCompact(num(profile, "followers"))], ["FOLLOWING", `${num(profile, "following")}`], ["BEST", `${num(profile, "bestStreak")}d`], ["LANGS", `${langsOf(profile).length}`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.6, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 98, v, { size: 13, family: SERIF, fill: i === 0 ? p.accent : p.ink }));
  });
  body.push(text(350, 130, `${yearTotal(profile)} contributions · thanks for reading`, { size: 7.6, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)}: thanks note. ${clean(profile?.bio, "no bio")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, best ${num(profile, "bestStreak")} days`)}${body.join("")}</svg>`;
}

/* 3. Note — 420 x 148, still */
export function renderNote(repo = {}, index = 0, theme = "zen", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no note"), 330, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="3"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(text(14, 28, `NOTE ${String(index + 1).padStart(2, "0")}`, { size: 5.6, fill: p.muted, spacing: 1.4 }));
  body.push(line(14, 36, Wc - 14, 36, p.rule));
  body.push(text(14, 62, ellipsise(name, 380, 18).text, { size: 18, family: SERIF, weight: 700, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(14, 80 + i * 12, r, { size: 9.5, family: SERIF, fill: p.muted })));
  body.push(text(14, 118, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 9.5, family: SERIF, fill: p.ink }));
  body.push(text(96, 118, ellipsise(clean(repo?.language, "mixed"), 120, 8).text, { size: 8, fill: p.muted }));
  body.push(text(Wc - 14, 118, clean(repo?.pushedAt).slice(0, 10) || "undated", { size: 6.4, fill: p.muted, anchor: "end" }));
  body.push(text(14, 136, `with thanks · note ${index + 1} of 4`, { size: 6, fill: p.muted }));
  return `${open(Wc, H, `${name}: note ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Short list — 880 x 264, still */
export function renderShortList(profile = {}, theme = "zen", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "WHAT I WRITE IN", handle: handleOf(profile) })];
  body.push(text(PAD, 74, "A short list", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    body.push(text(PAD, 108 + i * 22, ellipsise(clean(l.name), 300, 11).text, { size: 11, family: SERIF, fill: p.ink }));
    body.push(text(W - PAD, 108 + i * 22, `${pct}%`, { size: 10, family: SERIF, fill: p.muted, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "nothing yet", { size: 11, family: SERIF, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `kept short · ${grouped(yearTotal(profile))} contributions behind it`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} short list: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Quiet log — 880 x 288, still */
export function renderQuiet(profile = {}, theme = "zen", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, page(p, { H, label: "THE QUIET PART", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "The quiet part of the year", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "26 WEEKS", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "all quiet", { size: 10, family: SERIF, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    body.push(rect(46 + col * 15 + 2, 96 + row * 15 + 2, 11, 11, lvl ? levelFill(p.empty, p.accent, lvl) : p.empty, lvl ? 'opacity="0.85"' : `stroke="${p.rule}"`));
  }));
  body.push(text(44, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT STREAK", `${num(profile, "streak")} days`], ["BEST STREAK", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(504, 127 + i * 44, v, { size: 17, family: SERIF, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 days · every cell a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} quiet log: 26 weeks, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const CAP_TIP_PANELS = [
  ["signature", renderSignature, W, 360],
  ["thanks", renderThanks, W, 156],
  ["note", renderNote, 420, 148, true],
  ["short-list", renderShortList, W, 264],
  ["quiet", renderQuiet, W, 288],
];
