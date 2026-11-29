/**
 * Collection AD — Silver Frame.
 * Structure from the cinematic reference: a widescreen editorial hero, a
 * credits strip, four frame cards, a print panel, a shoot log. Still world.
 */
import { tokensFor, W, PAD, MONO, SANS, SERIF, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekTotals, mix, rect, circle, line, text, label, open, GUARD, mosaic, page, clampLines, formatCompact, ellipsise } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#eeebe6", 0.92) : mix(c.surface, "#0a0a0a", 0.94),
    panel: light ? "#fbf9f4" : mix(c.panel, "#151515", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.28 : 0.22),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

/* 1. Frame — 880 x 430, still */
export function renderFrame(profile = {}, theme = "minimal", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const body = [GUARD, page(p, { H, label: "SILVER FRAME · A PROFILE", handle: handleOf(profile) })];
  body.push(`<defs><clipPath id="sf"><rect x="36" y="72" width="352" height="286"/></clipPath></defs>`);
  body.push(rect(36, 72, 352, 286, p.empty));
  body.push(mosaic(profile?.avatarGrid, { x: 36, y: 72, cell: 286 / 28, clipId: "sf" }));
  body.push(rect(36, 72, 352, 286, p.ink, 'opacity="0.18"'));
  body.push(rect(36, 72, 352, 286, "none", `stroke="${p.rule}"`));
  body.push(text(36, 378, "STILL 01 · THE SUBJECT", { size: 6, fill: p.muted, spacing: 1.8 }));

  body.push(text(420, 96, "AN EDITORIAL PROFILE", { size: 6.4, fill: p.muted, spacing: 2.6 }));
  body.push(text(418, 156, ellipsise(nameOf(profile), 420, 34).text, { size: 34, family: SERIF, weight: 700, fill: p.ink }));
  body.push(line(420, 170, W - PAD, 170, p.ink, 'stroke-width="0.8"'));
  const bio = clampLines(clean(profile?.bio, "no statement on record"), 400, 11, 3);
  bio.forEach((r, i) => body.push(text(420, 196 + i * 16, r, { size: 11, family: SERIF, fill: p.muted, style: 'font-style="italic"' })));
  body.push(text(420, 268, `${clean(profile?.location, "unlisted")} · ${langsOf(profile).length} languages`, { size: 8, fill: p.muted, spacing: 0.8 }));
  body.push(text(420, 290, `${num(profile, "followers")} followers · ${num(profile, "following")} following`, { size: 8, fill: p.muted }));

  body.push(line(420, 312, W - PAD, 312, p.rule));
  [[`${grouped(yearTotal(profile))}`, "CONTRIBUTIONS"], [`${num(profile, "totalRepos")}`, "REPOSITORIES"], [`${formatCompact(num(profile, "totalStars"))}`, "STARS"], [`${num(profile, "streak")} d`, "STREAK"]].forEach(([v, k], i) => {
    const x = 420 + i * 108;
    body.push(text(x, 340, v, { size: 16, family: SERIF, weight: 700, fill: i === 0 ? p.accent : p.ink }));
    body.push(text(x, 354, k, { size: 5.8, fill: p.muted, spacing: 1.3 }));
  });
  body.push(text(PAD, 404, `github.com/${handleOf(profile)}`, { size: 7.5, fill: p.muted, spacing: 0.6 }));
  body.push(text(W - PAD, 404, `BEST RUN ${num(profile, "bestStreak")} DAYS`, { size: 6.4, fill: p.muted, spacing: 1.6, anchor: "end" }));
  return `${open(W, H, `${nameOf(profile)}: editorial profile. ${yearTotal(profile)} contributions, ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${num(profile, "followers")} followers, ${clean(profile?.location, "unlisted")}`)}${body.join("")}</svg>`;
}

/* 2. Credits — 880 x 156, still */
export function renderCreditsStrip(profile = {}, theme = "minimal", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no synopsis"), 280, 9.5, 2);
  const body = [GUARD, page(p, { H, label: "CREDITS", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 280, 17).text, { size: 17, family: SERIF, weight: 700, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 92 + i * 12, r, { size: 9.5, family: SERIF, fill: p.muted })));
  body.push(text(PAD, 132, `${clean(profile?.location, "unlisted location")} · ${clean(repo.name, "no lead")}`, { size: 8, fill: p.muted }));
  [["DIRECTOR", clean(profile?.handle ?? profile?.username, "—")], ["RUNTIME", "26 weeks"], ["RELEASE", `${clean(repo.pushedAt).slice(0, 4) || "2026"}`], ["AUDIENCE", `${formatCompact(num(profile, "followers"))}`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.6, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 96, ellipsise(v, 112, 10).text, { size: 10, family: SERIF, fill: i === 0 ? p.accent : p.ink }));
  });
  body.push(text(350, 132, `${langsOf(profile).length} departments · ${num(profile, "totalRepos")} productions`, { size: 7.6, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} credits: ${clean(profile?.bio, "no synopsis")}, ${clean(profile?.location, "unlisted location")}, ${num(profile, "followers")} audience, ${num(profile, "totalRepos")} productions`)}${body.join("")}</svg>`;
}

/* 3. Frame card — 420 x 148, still */
export function renderStill(repo = {}, index = 0, theme = "minimal", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no caption"), 340, 9, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="2"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(rect(12, 12, 396, 62, p.empty));
  body.push(rect(12, 12, 396, 62, p.ink, 'opacity="0.16"'));
  body.push(line(12, 43, 408, 43, p.ink, 'opacity="0.25"'));
  body.push(text(22, 30, `FRAME ${String(index + 1).padStart(2, "0")}`, { size: 5.6, fill: p.muted, spacing: 1.5 }));
  body.push(text(398, 30, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 100, 5.6).text, { size: 5.6, fill: p.muted, spacing: 1.2, anchor: "end" }));
  body.push(text(22, 66, ellipsise(name, 360, 15).text, { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(22, 86 + i * 12, r, { size: 9, family: SERIF, fill: p.muted })));
  body.push(text(22, 126, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 10, family: SERIF, fill: p.accent }));
  body.push(text(100, 126, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8.5, fill: p.muted }));
  body.push(text(398, 126, clean(repo?.pushedAt).slice(0, 10) || "unscreened", { size: 6.5, fill: p.muted, anchor: "end" }));
  return `${open(Wc, H, `${name}: frame ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. In print — 880 x 264, still */
export function renderPrint(profile = {}, theme = "minimal", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "IN PRINT · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Departments, by screen time", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "SHARE", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 96 + i * 24;
    body.push(text(PAD, y + 11, ellipsise(clean(l.name), 140, 10).text, { size: 10, family: SERIF, fill: p.ink }));
    body.push(line(190, y + 7, 190 + Math.max(3, (550 * pct) / 100), y + 7, i === 0 ? p.accent : p.ink, `stroke-width="${i === 0 ? 7 : 4}" opacity="0.8"`));
    body.push(text(W - PAD, y + 11, `${pct}%`, { size: 9.5, family: SERIF, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "no departments", { size: 11, family: SERIF, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} departments · ${grouped(yearTotal(profile))} days on set`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} in print: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Shoot log — 880 x 288, still */
export function renderShoot(profile = {}, theme = "minimal", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const body = [GUARD, page(p, { H, label: "SHOOT LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Every week that made the cut", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "26 WEEKS", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!totals.length) body.push(text(PAD, 150, "no footage", { size: 10, family: SERIF, fill: p.muted }));
  totals.forEach((v, i) => {
    const h = 10 + (v / max) * 90;
    body.push(rect(PAD + i * 24, 108, 14, 100, p.empty, 'rx="1"'));
    body.push(rect(PAD + i * 24, 108 + (100 - h), 14, h, i === totals.length - 1 ? p.accent : p.ink, 'opacity="0.7"'));
  });
  body.push(text(PAD, 224, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(PAD + 26 * 24 - 10, 224, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(700, 92, 700, 236, p.rule));
  [["CURRENT STREAK", `${num(profile, "streak")} days`], ["BEST STREAK", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(700, 112 + i * 42, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(700, 132 + i * 42, v, { size: 16, family: SERIF, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 258, "26 weeks · 182 days · every frame a real week", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} shoot log: 26 weeks, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const SILVER_FRAME_PANELS = [
  ["frame", renderFrame, W, 430],
  ["credits", renderCreditsStrip, W, 156],
  ["still", renderStill, 420, 148, true],
  ["print", renderPrint, W, 264],
  ["shoot", renderShoot, W, 288],
];
