/**
 * Collection Z — Type in Motion.
 * Structure from the animated-frontend reference: poster hero, colophon strip,
 * four plates, a type-scale panel, a press-run log. All-art redrawn.
 */
import { tokensFor, W, PAD, MONO, SANS, SERIF, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekTotals, mix, rect, circle, line, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#f4f0e6", 0.9) : mix(c.surface, "#0b0a0d", 0.92),
    plate: light ? "#fffdf6" : mix(c.panel, "#15131a", 0.5),
    ink: c.ink,
    muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.3 : 0.2),
    accent: c.accent,
    second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

const band = (p, x, y, w, h, labelText, offset = 0) =>
  `${rect(x, y, w, h, p.accent, 'opacity="0.9"')}${text(x + 12 - offset, y + h - 13, labelText, { size: 13, family: SANS, weight: 700, fill: p.paper, spacing: 1.2 })}`;

/* 1. Poster — 880 x 430 */
export function renderPoster(profile = {}, theme = "dracula", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const langs = langsOf(profile).slice(0, 4);
  const body = [GUARD, `<style>.tm-marquee{animation:tmrun 26s linear infinite}@keyframes tmrun{to{transform:translateX(-880px)}}</style>`, page(p, { H, label: "TYPE IN MOTION · POSTER 01", handle: handleOf(profile) })];

  body.push(text(PAD, 78, "A PROFILE, SET IN TYPE", { size: 7, fill: p.muted, spacing: 3 }));
  const first = nameOf(profile).split(" ")[0] || "Your";
  const rest = nameOf(profile).split(" ").slice(1).join(" ") || "Name";
  body.push(text(PAD - 3, 190, ellipsise(first.toUpperCase(), 800, 84).text, { size: 84, family: SANS, weight: 700, fill: p.ink, spacing: -2 }));
  body.push(text(PAD - 3, 268, ellipsise(rest.toUpperCase(), 800, 84).text, { size: 84, family: SANS, weight: 700, fill: p.accent, spacing: -2 }));
  body.push(text(PAD, 296, ellipsise(clean(profile?.bio, "one line, set large"), 600, 11).text, { size: 11, fill: p.muted }));

  body.push(line(PAD, 316, W - PAD, 316, p.ink, 'stroke-width="1"'));
  [
    [`${grouped(yearTotal(profile))}`, "CONTRIBUTIONS"],
    [`${num(profile, "totalRepos")}`, "REPOSITORIES"],
    [`${formatCompact(num(profile, "totalStars"))}`, "STARS"],
    [`${num(profile, "streak")} d`, "STREAK"],
  ].forEach(([v, k], i) => {
    const x = PAD + i * 200;
    body.push(text(x, 350, v, { size: 22, family: SANS, weight: 700, fill: i === 0 ? p.accent : p.ink }));
    body.push(text(x, 366, k, { size: 6.4, fill: p.muted, spacing: 1.6 }));
  });
  body.push(text(W - PAD, 350, "SET IN PUBLIC", { size: 8, fill: p.muted, spacing: 2, anchor: "end" }));
  body.push(text(W - PAD, 366, `github.com/${handleOf(profile)}`, { size: 8, fill: p.muted, anchor: "end" }));

  body.push(`<defs><clipPath id="tmb"><rect x="0" y="392" width="${W}" height="30"/></clipPath></defs>`);
  const strip = langs.map((l) => `${clean(l.name).toUpperCase()} ${pctOf(l, langsOf(profile).slice(0, 6))}%`).join("  ·  ") || "NO LANGUAGES DECLARED";
  body.push(`<g clip-path="url(#tmb)"><g class="tm-marquee">${band(p, PAD, 396, 820, 24, strip)}${band(p, PAD + 880, 396, 820, 24, strip)}</g></g>`);

  return `${open(W, H, `${nameOf(profile)} poster: ${yearTotal(profile)} contributions, ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${num(profile, "streak")} day streak`)}${body.join("")}</svg>`;
}

/* 2. Colophon — 880 x 156 */
export function renderColophon(profile = {}, theme = "dracula", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no statement"), 280, 10, 2);
  const body = [GUARD, page(p, { H, label: "COLOPHON", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 300, 18).text, { size: 18, family: SANS, weight: 700, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 94 + i * 13, r, { size: 10, fill: p.muted })));
  body.push(text(PAD, 136, `${clean(profile?.location, "unlisted")} · ${handleOf(profile)}`, { size: 8, fill: p.muted }));
  [
    ["SET IN", "SANS"],
    ["CURRENTLY", ellipsise(clean(repo.name, "—"), 116, 9).text],
    ["FOLLOWERS", formatCompact(num(profile, "followers"))],
    ["FOLLOWING", `${num(profile, "following")}`],
  ].forEach(([k, v], i) => {
    const x = 348 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.8, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 96, v, { size: 12, family: SANS, weight: 700, fill: i === 0 ? p.accent : p.ink }));
  });
  body.push(text(348, 134, `${langsOf(profile).length} languages · best ${num(profile, "bestStreak")} days`, { size: 8, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} colophon: ${clean(profile?.bio, "no bio")}, ${clean(profile?.location, "unlisted")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following`)}${body.join("")}</svg>`;
}

/* 3. Plate — 420 x 148 */
export function renderPlate(repo = {}, index = 0, theme = "dracula", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no copy"), 344, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.plate, 'rx="2"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`), rect(12, 12, 84, 6, index % 2 ? p.second : p.accent)];
  body.push(text(12, 36, `PLATE ${String(index + 1).padStart(2, "0")}`, { size: 6, fill: p.muted, spacing: 1.6 }));
  body.push(text(12, 68, ellipsise(name.toUpperCase(), 380, 24).text, { size: 24, family: SANS, weight: 700, fill: p.ink, spacing: -0.6 }));
  lines.forEach((r, i) => body.push(text(12, 88 + i * 12, r, { size: 9.5, fill: p.muted })));
  body.push(line(12, 112, Wc - 12, 112, p.rule));
  body.push(text(12, 132, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 130, 7).text, { size: 7, fill: p.accent, spacing: 1.4 }));
  body.push(text(Wc - 12, 132, `★ ${formatCompact(Number(repo?.stars) || 0)} · ${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8, fill: p.muted, anchor: "end" }));
  return `${open(Wc, H, `${name}: plate ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Type scale — 880 x 264 */
export function renderScale(profile = {}, theme = "dracula", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "TYPE SCALE · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Six sizes, one specimen", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "SHARE", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 92 + i * 26;
    body.push(text(PAD, y + 12, ellipsise(clean(l.name), 150, 10.5).text, { size: 10.5, family: SANS, fill: p.ink }));
    body.push(rect(184, y + 3, Math.max(2, (560 * pct) / 100), 12, i === 0 ? p.accent : i % 2 ? p.second : p.ink, 'opacity="0.85"'));
    body.push(text(W - PAD, y + 12, `${pct}%`, { size: 10, family: SANS, weight: 700, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "no specimen", { size: 11, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} sizes · measured from public code`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} type scale: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Press run — 880 x 288, still */
export function renderPress(profile = {}, theme = "dracula", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const body = [GUARD, `<style>.tm-bar{animation:tmpulse 5s ease-in-out infinite}@keyframes tmpulse{0%,100%{opacity:.55}50%{opacity:1}}</style>`, page(p, { H, label: "PRESS RUN · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Twenty-six impressions", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "EDITION 2026", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!totals.length) body.push(text(PAD, 140, "press idle", { size: 10, fill: p.muted }));
  totals.forEach((v, i) => {
    const h = 4 + (v / max) * 96;
    body.push(rect(PAD + i * 24, 214 - h, 14, h, i === totals.length - 1 ? p.accent : p.ink, i === totals.length - 1 ? 'class="tm-bar" opacity="0.8"' : 'opacity="0.8"'));
  });
  body.push(line(PAD, 216, PAD + 26 * 24 - 10, 216, p.rule));
  body.push(text(PAD, 232, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(PAD + 26 * 24 - 10, 232, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  [["STREAK", `${num(profile, "streak")} d`], ["BEST", `${num(profile, "bestStreak")} d`], ["YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(700 + 0, 100 + i * 44, k, { size: 6, fill: p.muted, spacing: 1.4 }));
    body.push(text(700, 120 + i * 44, v, { size: 17, family: SANS, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 268, "26 weeks · 182 impressions · every bar a real week", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} press run: 26 weeks, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const TYPE_IN_MOTION_PANELS = [
  ["poster", renderPoster, W, 430],
  ["colophon", renderColophon, W, 156],
  ["plate", renderPlate, 420, 148, true],
  ["scale", renderScale, W, 264],
  ["press", renderPress, W, 288],
];
