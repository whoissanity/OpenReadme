/**
 * Collection AV — Fetch Card.
 * Structure from the neofetch reference: a spec card with a baked portrait,
 * key/value rows, four package cards, a disk panel, a calendar log.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill, mosaic } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#eef2ee", 0.93) : mix(c.surface, "#050807", 0.94),
    panel: light ? "#ffffff" : mix(c.panel, "#0a130e", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.22 : 0.16),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

/* 1. Fetch — 880 x 430, animated */
export function renderFetch(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const grid = profile?.avatarMosaic;
  const langs = langsOf(profile).slice(0, 3);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, `<style>.fx-cur{animation:fxcur 1.1s steps(1,end) infinite}@keyframes fxcur{0%,49%{opacity:1}50%,100%{opacity:0}}</style>`, page(p, { H, label: "FETCH · PROFILE", handle: handleOf(profile) })];
  body.push(`<defs><clipPath id="fx-av"><rect x="${PAD}" y="86" width="224" height="224" rx="6"/></clipPath></defs>`);

  body.push(rect(PAD, 86, 224, 224, p.empty, 'rx="6"'));
  body.push(mosaic(grid, { x: PAD, y: 86, cell: 8, clipId: "fx-av" }));
  body.push(rect(PAD, 86, 224, 224, "none", `rx="6" stroke="${p.rule}"`));
  body.push(text(PAD, 330, ellipsise(nameOf(profile), 220, 18).text, { size: 18, family: SANS, fill: p.ink }));
  body.push(text(PAD, 348, ellipsise(clean(profile?.bio, "no description"), 220, 8.6).text, { size: 8.6, fill: p.muted }));
  body.push(text(PAD, 364, `@${handleOf(profile)} · ${clean(profile?.location, "unlisted")}`, { size: 7.4, fill: p.muted }));

  body.push(text(288, 100, `${handleOf(profile)}@github`, { size: 10, family: SANS, weight: 700, fill: p.accent }));
  body.push(line(288, 108, 288 + 200, 108, p.rule));
  const rows = [
    ["role", ellipsise(clean(profile?.role, "builder"), 320, 9.2).text],
    ["repos", `${num(profile, "totalRepos")} pinned ${reposOf(profile).length}`],
    ["stars", `${grouped(num(profile, "totalStars"))} earned`],
    ["followers", `${grouped(num(profile, "followers"))} · following ${num(profile, "following")}`],
    ["contributions", `${grouped(yearTotal(profile))} this year`],
    ["streak", `${num(profile, "streak")} days · best ${num(profile, "bestStreak")}`],
    ["languages", langs.length ? langs.map((l) => `${clean(l.name)} ${pctOf(l, all)}%`).join(" · ") : "none declared"],
  ];
  rows.forEach(([k, v], i) => {
    body.push(text(288, 130 + i * 24, k, { size: 8, family: SANS, weight: 700, fill: p.second }));
    body.push(text(378, 130 + i * 24, v, { size: 9, fill: p.ink }));
  });
  body.push(rect(288, 306, 8, 11, p.accent, 'class="fx-cur"'));
  body.push(text(288, 332, "highest contribution day · 2026 · public data only", { size: 6.8, fill: p.muted }));
  body.push(text(288, 348, `${langsOf(profile).length} languages · ${num(profile, "bestStreak")} day best run · read-only`, { size: 6.8, fill: p.muted }));

  body.push(line(PAD, 384, W - PAD, 384, p.rule));
  body.push(text(PAD, 404, "one card · every value read from github", { size: 6.6, fill: p.muted, spacing: 0.4 }));
  body.push(text(W - PAD, 404, `fetched ${clean(profile?.fetchedAt, "today")}`, { size: 6.6, fill: p.muted, anchor: "end" }));
  return `${open(W, H, `${nameOf(profile)} fetch card: ${num(profile, "totalRepos")} repos, ${num(profile, "totalStars")} stars, ${yearTotal(profile)} contributions, ${num(profile, "followers")} followers, ${num(profile, "streak")} day streak`)}${body.join("")}</svg>`;
}

/* 2. System — 880 x 156, still */
export function renderSystem(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const body = [GUARD, page(p, { H, label: "SYSTEM INFO", handle: handleOf(profile) })];
  body.push(text(PAD, 70, `${handleOf(profile)}@github`, { size: 9, family: SANS, weight: 700, fill: p.accent }));
  body.push(line(PAD, 78, PAD + 240, 78, p.rule));
  body.push(text(PAD, 96, `OS ............ ${clean(profile?.role, "builder")}`, { size: 8.6, fill: p.ink }));
  body.push(text(PAD, 110, `Shell ......... ${clean(repo.name, "bash")}`, { size: 8.6, fill: p.ink }));
  body.push(text(PAD, 124, `Uptime ........ ${num(profile, "streak")} days (best ${num(profile, "bestStreak")})`, { size: 8.6, fill: p.ink }));
  body.push(text(PAD, 138, `Packages ...... ${num(profile, "totalRepos")} repos, ${langsOf(profile).length} languages`, { size: 8.6, fill: p.ink }));
  [["STARS", formatCompact(num(profile, "totalStars"))], ["FOLLOWERS", formatCompact(num(profile, "followers"))], ["YEAR", grouped(yearTotal(profile))], ["LOC", clean(profile?.location, "—")]].forEach(([k, v], i) => {
    const x = 400 + i * 120;
    body.push(line(x - 12, 58, x - 12, 134, p.rule));
    body.push(text(x, 76, k, { size: 5.6, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 98, ellipsise(v, 108, 11).text, { size: 11, family: SANS, fill: i === 0 ? p.accent : p.ink }));
  });
  body.push(text(400, 126, `${num(profile, "following")} following · fetched ${clean(profile?.fetchedAt, "today")}`, { size: 7.2, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} system info: ${clean(profile?.role, "builder")}, ${num(profile, "totalRepos")} repos, ${num(profile, "totalStars")} stars, ${num(profile, "followers")} followers, ${num(profile, "streak")} day streak`)}${body.join("")}</svg>`;
}

/* 3. Package — 420 x 148, still */
export function renderPackage(repo = {}, index = 0, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no package notes"), 330, 9, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="4"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(text(12, 26, `pkg`, { size: 6.6, fill: p.muted, spacing: 1.4 }));
  body.push(text(Wc - 12, 26, `#${index + 1}`, { size: 6.6, fill: p.muted, anchor: "end" }));
  body.push(line(12, 34, Wc - 12, 34, p.rule));
  body.push(text(12, 58, ellipsise(name, 380, 16).text, { size: 16, family: SANS, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(12, 76 + i * 12, r, { size: 9, fill: p.muted })));
  body.push(text(12, 108, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 10, family: SANS, fill: p.ink }));
  body.push(text(96, 108, `⬇ ${formatCompact(Number(repo?.forks) || 0)}`, { size: 8.6, fill: p.muted }));
  body.push(text(Wc - 12, 108, ellipsise(clean(repo?.language, "mixed").toUpperCase(), 90, 6).text, { size: 6, fill: p.muted, spacing: 1.1, anchor: "end" }));
  body.push(text(12, 126, `updated ${clean(repo?.pushedAt).slice(0, 10) || "unknown"}`, { size: 6.2, fill: p.muted }));
  body.push(text(12, 140, `package ${index + 1} of 4 · installed`, { size: 6.2, fill: p.muted }));
  return `${open(Wc, H, `${name}: package ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Disk — 880 x 264, still */
export function renderDiskUsage(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "DISK · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Usage by language", { size: 15, family: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "SIZE", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 98 + i * 24;
    body.push(text(PAD, y + 10, `/${ellipsise(clean(l.name), 110, 9).text}`, { size: 9, fill: p.ink }));
    body.push(rect(188, y, 460, 11, p.empty, 'rx="3"'));
    body.push(rect(188, y, Math.max(4, (460 * pct) / 100), 11, i === 0 ? p.accent : p.second, 'rx="3" opacity="0.85"'));
    body.push(text(W - PAD, y + 10, `${pct}%`, { size: 9, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "no usage recorded", { size: 11, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} directories · ${grouped(yearTotal(profile))} writes this year`, { size: 6.4, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} disk usage: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Calendar — 880 x 288, still */
export function renderFetchLog(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, `<style>.fx-cell{animation:fxcell 5.5s ease-in-out infinite}@keyframes fxcell{0%,100%{opacity:.5}50%{opacity:1}}</style>`, page(p, { H, label: "CALENDAR · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "The calendar", { size: 15, family: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "26 WEEKS", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "no entries", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    body.push(rect(46 + col * 15 + 2, 96 + row * 15 + 2, 11, 11, lvl ? levelFill(p.empty, p.accent, lvl) : p.empty, lvl ? (lvl === 4 ? 'class="fx-cell"' : "") : `stroke="${p.rule}"`));
  }));
  body.push(text(44, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT STREAK", `${num(profile, "streak")} days`], ["BEST STREAK", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(504, 127 + i * 44, v, { size: 17, family: SANS, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 cells · every cell a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} calendar: 26 weeks, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const FETCH_CARD_PANELS = [
  ["fetch", renderFetch, W, 430],
  ["system", renderSystem, W, 156],
  ["package", renderPackage, 420, 148, true],
  ["disk", renderDiskUsage, W, 264],
  ["fetch-log", renderFetchLog, W, 288],
];
