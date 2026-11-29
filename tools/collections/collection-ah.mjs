/**
 * Collection AH — Issue One.
 * Structure from the magazine reference: a magazine cover hero, a masthead
 * strip, four article cards, a contents panel, an issue log. Still world.
 */
import { tokensFor, W, PAD, MONO, SANS, SERIF, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekTotals, mix, rect, circle, line, path, text, label, open, GUARD, mosaic, page, clampLines, formatCompact, ellipsise } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#f2ece4", 0.9) : mix(c.surface, "#0b0908", 0.93),
    panel: light ? "#fffbf4" : mix(c.panel, "#171210", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.26 : 0.2),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

/* 1. Cover — 880 x 430, still */
export function renderCover(profile = {}, theme = "satan", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const langs = langsOf(profile).slice(0, 3);
  const body = [GUARD, page(p, { H, label: "ISSUE ONE · COVER", handle: handleOf(profile) })];

  body.push(text(PAD, 72, "ISSUE", { size: 30, family: SERIF, weight: 700, fill: p.ink, spacing: 6 }));
  body.push(text(PAD, 90, "ONE · 2026", { size: 7, fill: p.accent, spacing: 2.4 }));
  body.push(line(PAD, 100, 500, 100, p.ink, 'stroke-width="2"'));

  // Cover portrait.
  body.push(`<defs><clipPath id="iv"><rect x="560" y="64" width="288" height="250"/></clipPath></defs>`);
  body.push(rect(560, 64, 288, 250, p.empty));
  body.push(mosaic(profile?.avatarGrid, { x: 560, y: 64, cell: 250 / 28, clipId: "iv" }));
  body.push(rect(560, 64, 288, 250, p.accent, 'opacity="0.14"'));
  body.push(rect(560, 64, 288, 250, "none", `stroke="${p.rule}"`));

  body.push(text(PAD - 4, 196, ellipsise(nameOf(profile).toUpperCase(), 520, 46).text, { size: 46, family: SERIF, weight: 700, fill: p.ink, spacing: -1 }));
  body.push(text(PAD, 218, ellipsise(clean(profile?.bio, "the year, in one issue"), 470, 11).text, { size: 11, family: SERIF, fill: p.muted, style: 'font-style="italic"' }));

  body.push(text(PAD, 250, `${grouped(yearTotal(profile))}`, { size: 44, family: SERIF, weight: 700, fill: p.accent }));
  body.push(text(PAD, 266, "CONTRIBUTIONS THIS YEAR", { size: 6.4, fill: p.muted, spacing: 2 }));

  body.push(line(PAD, 288, 520, 288, p.rule));
  langs.forEach((l, i) => {
    body.push(text(PAD, 306 + i * 20, `0${i + 1}  ${clean(l.name).toUpperCase()}`, { size: 7.6, fill: p.ink, spacing: 1 }));
    body.push(text(500, 306 + i * 20, `${pctOf(l, langsOf(profile).slice(0, 6))}%`, { size: 7.6, fill: p.muted, anchor: "end" }));
  });
  body.push(text(PAD, 380, `THE ${clean(profile?.location, "UNLISTED").toUpperCase()} ISSUE`, { size: 7.4, fill: p.muted, spacing: 2 }));
  body.push(text(PAD, 398, `${num(profile, "totalRepos")} PAGES · ${num(profile, "streak")} DAY STREAK`, { size: 6.4, fill: p.muted, spacing: 1.4 }));

  // Barcode.
  for (let i = 0; i < 22; i += 1) body.push(rect(700 + i * 6, 340, i % 3 ? 2 : 4, 34, p.ink));
  body.push(text(W - PAD, 388, "ISSUE 01 · 2026", { size: 5.6, fill: p.muted, spacing: 1.2, anchor: "end" }));
  return `${open(W, H, `${nameOf(profile)} magazine cover: ${yearTotal(profile)} contributions this year, ${num(profile, "totalRepos")} pages, ${num(profile, "streak")} day streak, ${langs.length} languages`)}${body.join("")}</svg>`;
}

/* 2. Masthead — 880 x 156, still */
export function renderMasthead(profile = {}, theme = "satan", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no editor's letter"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "MASTHEAD", handle: handleOf(profile) })];
  body.push(text(PAD, 76, ellipsise(nameOf(profile), 260, 18).text, { size: 18, family: SERIF, weight: 700, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 94 + i * 12, r, { size: 10, family: SERIF, fill: p.muted })));
  body.push(text(PAD, 134, `${clean(profile?.location, "unlisted desk")} · editor`, { size: 8, fill: p.muted }));
  [["EDITOR", clean(profile?.handle ?? profile?.username, "—")], ["PAGES", `${num(profile, "totalRepos")}`], ["READERS", `${formatCompact(num(profile, "followers"))}`], ["FOLLOWING", `${num(profile, "following")}`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.8, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 98, ellipsise(v, 112, 12).text, { size: 12, family: SERIF, weight: 700, fill: i === 0 ? p.accent : p.ink }));
  });
  body.push(text(350, 130, `lead story: ${clean(repo.name, "none")} · ${langsOf(profile).length} sections`, { size: 7.6, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} masthead: ${clean(profile?.bio, "no bio")}, editor ${clean(profile?.handle ?? profile?.username, "unknown")}, ${num(profile, "totalRepos")} pages, ${num(profile, "followers")} readers`)}${body.join("")}</svg>`;
}

/* 3. Article — 420 x 148, still */
export function renderArticle(repo = {}, index = 0, theme = "satan", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no standfirst"), 300, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="2"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(text(14, 44, `${String(index + 1).padStart(2, "0")}`, { size: 26, family: SERIF, weight: 700, fill: p.accent }));
  body.push(text(56, 26, "FEATURE", { size: 5.6, fill: p.muted, spacing: 1.6 }));
  body.push(text(Wc - 14, 26, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 100, 5.6).text, { size: 5.6, fill: p.muted, spacing: 1.2, anchor: "end" }));
  body.push(text(56, 52, ellipsise(name, 340, 18).text, { size: 18, family: SERIF, weight: 700, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(56, 70 + i * 12, r, { size: 9.5, family: SERIF, fill: p.muted })));
  body.push(line(14, 100, Wc - 14, 100, p.rule));
  body.push(text(14, 118, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 10, family: SERIF, fill: p.ink }));
  body.push(text(96, 118, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8.5, fill: p.muted }));
  body.push(text(Wc - 14, 118, clean(repo?.pushedAt).slice(0, 10) || "undated", { size: 6.4, fill: p.muted, anchor: "end" }));
  body.push(text(14, 136, `page ${index + 2} · ${clean(repo?.language, "mixed")}`, { size: 6.2, fill: p.muted }));
  return `${open(Wc, H, `${name}: article ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Contents — 880 x 264, still */
export function renderContents(profile = {}, theme = "satan", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "CONTENTS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "In this issue", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "SHARE", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 100 + i * 24;
    body.push(text(PAD, y, `0${i + 1}`, { size: 7, fill: p.accent }));
    body.push(text(PAD + 28, y, ellipsise(clean(l.name), 150, 10.5).text, { size: 10.5, family: SERIF, fill: p.ink }));
    body.push(line(216, y - 3, 700, y - 3, p.rule, 'stroke-dasharray="1 3" opacity="0.7"'));
    body.push(text(W - PAD, y, `${pct}%`, { size: 9.5, family: SERIF, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 130, "contents empty", { size: 11, family: SERIF, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} sections · ${grouped(yearTotal(profile))} contributions edited in`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} contents: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Issue log — 880 x 288, still */
export function renderIssues(profile = {}, theme = "satan", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const body = [GUARD, page(p, { H, label: "ISSUE LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Twenty-six issues, one per week", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "VOL. 26", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!totals.length) body.push(text(PAD, 150, "no issues printed", { size: 10, family: SERIF, fill: p.muted }));
  totals.forEach((v, i) => {
    const h = 8 + (v / max) * 84;
    body.push(rect(PAD + i * 24, 108 + (92 - h), 14, h, i === totals.length - 1 ? p.accent : p.ink, 'opacity="0.8"'));
    body.push(text(PAD + i * 24 + 7, 218, `${i + 1}`, { size: 4.8, fill: p.muted, anchor: "middle" }));
  });
  body.push(line(PAD, 208, PAD + 26 * 24 - 10, 208, p.rule));
  body.push(line(700, 92, 700, 236, p.rule));
  [["CURRENT STREAK", `${num(profile, "streak")} days`], ["BEST STREAK", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(700, 112 + i * 42, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(700, 132 + i * 42, v, { size: 16, family: SERIF, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 issues · 182 days · every bar a real week", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} issue log: 26 weeks, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const ISSUE_ONE_PANELS = [
  ["cover", renderCover, W, 430],
  ["masthead", renderMasthead, W, 156],
  ["article", renderArticle, 420, 148, true],
  ["contents", renderContents, W, 264],
  ["issues", renderIssues, W, 288],
];
