/**
 * Collection AI — The Commons.
 * Structure from the open-source reference: a library-shelf hero, a borrower
 * card, four book cards, a shelf index, a checkout ledger. Still world.
 */
import { tokensFor, W, PAD, MONO, SANS, SERIF, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#eee9dc", 0.9) : mix(c.surface, "#0a0d09", 0.93),
    panel: light ? "#fffdf5" : mix(c.panel, "#141a12", 0.5),
    wood: light ? mix(c.accent, "#b99a6b", 0.6) : mix(c.panel, c.accent, 0.3),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.24 : 0.18),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

/* 1. Shelves — 880 x 430, still */
export function renderShelves(profile = {}, theme = "forest", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const repos = reposOf(profile).slice(0, 4);
  const langs = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "THE COMMONS · OPEN SHELF", handle: handleOf(profile) })];

  body.push(text(PAD, 76, ellipsise(nameOf(profile), 420, 26).text, { size: 26, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 76, "BORROWED BY EVERYONE · RETURNED BY NOBODY", { size: 6, fill: p.muted, spacing: 1.4, anchor: "end" }));

  const shelf = (y, labels, colours) => {
    body.push(rect(PAD, y, 640, 10, p.wood, 'rx="2"'));
    let x = PAD + 10;
    labels.forEach((label, i) => {
      const w = 30 + ((i * 13) % 24);
      const h = 54 + ((i * 17) % 26);
      const col = colours[i % colours.length];
      body.push(rect(x, y - h, w, h, col, 'rx="2" opacity="0.9"'));
      body.push(text(x + w / 2, y - 8, ellipsise(label, 62, 7).text, { size: 7, family: SERIF, fill: p.paper, anchor: "middle", style: `transform="rotate(-90 ${x + w / 2} ${y - 8})"` }));
      x += w + 6;
    });
  };
  shelf(180, repos.map((r) => clean(r.name, "untitled").slice(0, 12)), [p.accent, p.second, mix(p.accent, p.second, 0.5), mix(p.ink, p.wood, 0.4)]);
  shelf(330, langs.map((l) => clean(l.name).slice(0, 10)), [p.second, p.accent, mix(p.wood, p.ink, 0.3), mix(p.accent, p.ink, 0.3)]);
  body.push(text(PAD, 206, "WORK", { size: 5.6, fill: p.muted, spacing: 1.8 }));
  body.push(text(PAD, 356, "LANGUAGES", { size: 5.6, fill: p.muted, spacing: 1.8 }));

  body.push(line(700, 100, 700, 360, p.rule));
  body.push(text(724, 112, "PLAQUE", { size: 5.8, fill: p.muted, spacing: 1.6 }));
  body.push(text(724, 138, "OPEN ACCESS", { size: 11, family: SERIF, fill: p.ink }));
  body.push(text(724, 156, `${clean(profile?.location, "unlisted branch")}`, { size: 8, fill: p.muted }));
  body.push(text(724, 190, `${grouped(yearTotal(profile))}`, { size: 22, family: SERIF, weight: 700, fill: p.accent }));
  body.push(text(724, 204, "CHECKOUTS THIS YEAR", { size: 5.6, fill: p.muted, spacing: 1.2 }));
  body.push(text(724, 234, `${formatCompact(num(profile, "totalStars"))} stars`, { size: 9, family: SERIF, fill: p.ink }));
  body.push(text(724, 250, `${num(profile, "totalRepos")} volumes`, { size: 9, family: SERIF, fill: p.ink }));
  body.push(text(724, 266, `${num(profile, "streak")} day streak`, { size: 9, family: SERIF, fill: p.ink }));
  body.push(text(724, 292, `${num(profile, "followers")} members`, { size: 8, fill: p.muted }));
  body.push(text(724, 308, `${num(profile, "following")} borrowed`, { size: 8, fill: p.muted }));

  body.push(line(PAD, 386, W - PAD, 386, p.rule));
  body.push(text(PAD, 408, `${num(profile, "bestStreak")} day best run · all volumes free to read`, { size: 7, fill: p.muted }));
  body.push(text(W - PAD, 408, `github.com/${handleOf(profile)}`, { size: 7, fill: p.muted, anchor: "end" }));
  return `${open(W, H, `${nameOf(profile)} open shelf: ${num(profile, "totalRepos")} volumes, ${yearTotal(profile)} checkouts, ${num(profile, "totalStars")} stars, ${num(profile, "streak")} day streak, ${clean(profile?.location, "unlisted")}`)}${body.join("")}</svg>`;
}

/* 2. Borrower card — 880 x 156, still */
export function renderCardStrip(profile = {}, theme = "forest", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no borrower note"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "BORROWER CARD", handle: handleOf(profile) })];
  body.push(rect(PAD, 52, 268, 90, p.panel, 'rx="5"'));
  body.push(rect(PAD, 52, 268, 90, "none", `rx="5" stroke="${p.rule}"`));
  body.push(text(PAD + 12, 72, `NO. ${String(yearTotal(profile)).padStart(4, "0")}`, { size: 6, fill: p.muted, spacing: 1.4 }));
  body.push(text(PAD + 12, 94, ellipsise(nameOf(profile), 220, 15).text, { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD + 12, 110 + i * 11, r, { size: 9, family: SERIF, fill: p.muted })));
  body.push(text(PAD + 12, 136, `${clean(profile?.location, "unlisted")} · member`, { size: 7.4, fill: p.muted }));
  [["VOLUMES", `${num(profile, "totalRepos")}`], ["CHECKED OUT", `${formatCompact(num(profile, "followers"))}`], ["LEAD", ellipsise(clean(repo.name, "—"), 100, 10).text], ["BEST", `${num(profile, "bestStreak")}d`]].forEach(([k, v], i) => {
    const x = 336 + i * 138;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.6, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 98, v, { size: 12, family: SERIF, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(336, 130, `${langsOf(profile).length} sections · ${num(profile, "following")} borrowed`, { size: 7.6, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} borrower card: ${clean(profile?.bio, "no bio")}, ${num(profile, "totalRepos")} volumes, ${num(profile, "followers")} checkouts, best ${num(profile, "bestStreak")} days`)}${body.join("")}</svg>`;
}

/* 3. Book — 420 x 148, still */
export function renderBook(repo = {}, index = 0, theme = "forest", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no jacket copy"), 286, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="2"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(rect(12, 12, 8, 124, index % 2 ? p.second : p.accent, 'rx="1"'));
  body.push(text(32, 32, `VOL. ${String(index + 1).padStart(2, "0")}`, { size: 5.8, fill: p.muted, spacing: 1.5 }));
  body.push(text(Wc - 12, 32, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 100, 5.6).text, { size: 5.6, fill: p.muted, spacing: 1.2, anchor: "end" }));
  body.push(line(32, 40, Wc - 12, 40, p.rule));
  body.push(text(32, 70, ellipsise(name, 340, 19).text, { size: 19, family: SERIF, weight: 700, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(32, 88 + i * 12, r, { size: 9.5, family: SERIF, fill: p.muted })));
  body.push(text(32, 124, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 10, family: SERIF, fill: p.ink }));
  body.push(text(112, 124, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8.5, fill: p.muted }));
  body.push(text(Wc - 12, 124, clean(repo?.pushedAt).slice(0, 10) || "undated", { size: 6.4, fill: p.muted, anchor: "end" }));
  body.push(text(32, 138, `open shelf · ${clean(repo?.language, "mixed")}`, { size: 6.2, fill: p.muted }));
  return `${open(Wc, H, `${name}: volume ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Shelf index — 880 x 264, still */
export function renderShelfIndex(profile = {}, theme = "forest", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "SHELF INDEX · SECTIONS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "How the shelf is divided", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "SHARE", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 96 + i * 24;
    body.push(text(PAD, y + 10, ellipsise(clean(l.name), 140, 10).text, { size: 10, family: SERIF, fill: p.ink }));
    const bw = Math.max(3, (540 * pct) / 100);
    body.push(rect(196, y, bw, 12, i % 2 ? p.second : p.accent, 'opacity="0.85"'));
    for (let s = 1; s < Math.floor(bw / 14); s += 1) body.push(line(196 + s * 14, y + 1, 196 + s * 14, y + 11, p.panel, 'opacity="0.6"'));
    body.push(text(W - PAD, y + 10, `${pct}%`, { size: 9.5, family: SERIF, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "shelf empty", { size: 11, family: SERIF, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} sections · ${grouped(yearTotal(profile))} checkouts behind them`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} shelf index: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} checkouts`)}${body.join("")}</svg>`;
}

/* 5. Checkout ledger — 880 x 288, still */
export function renderLedger(profile = {}, theme = "forest", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, page(p, { H, label: "CHECKOUT LEDGER · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Every day the shelf was open", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "LEDGER 01", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "no entries", { size: 10, family: SERIF, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    body.push(rect(44 + col * 15 + 2, 96 + row * 15 + 2, 11, 11, lvl ? levelFill(p.empty, p.accent, lvl) : p.empty, lvl ? "" : `stroke="${p.rule}"`));
  }));
  body.push(text(44, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT STREAK", `${num(profile, "streak")} days`], ["BEST STREAK", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(504, 127 + i * 44, v, { size: 17, family: SERIF, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 entries · every entry a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} checkout ledger: 26 weeks, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const COMMONS_PANELS = [
  ["shelves", renderShelves, W, 430],
  ["borrower", renderCardStrip, W, 156],
  ["book", renderBook, 420, 148, true],
  ["index", renderShelfIndex, W, 264],
  ["ledger", renderLedger, W, 288],
];
