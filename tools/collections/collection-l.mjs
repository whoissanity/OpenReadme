/**
 * Collection L — Quest Sheet.
 *
 * Structure ported from the Character Sheet reference: one tall sheet, a quest
 * strip, an inventory panel and an adventure log. The reference rolls six
 * attributes from the profile; this keeps the sheet but prints the real figures
 * (repos, stars, followers, following, contributions, languages) instead of a
 * conversion, and turns the four repo cards into item cards on parchment.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor, W, PAD, MONO, SANS, SERIF, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, path, text, label, open, GUARD, mosaic, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#f0e4cc", 0.84) : mix(c.surface, "#171009", 0.82),
    panel: light ? "#fffaf0" : mix(c.panel, "#241809", 0.62),
    ink: c.ink,
    muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.26 : 0.2),
    accent: c.accent,
    second: c["accent-2"],
    empty: mix(c.panel, c.ink, light ? 0.08 : 0.1),
  };
}

/** A faint ruled page under the ink — the sheet's paper tell. */
function rules(p, x, y, w, rows, gap, opacity = 0.4) {
  const out = [];
  for (let i = 0; i < rows; i += 1) out.push(line(x, y + i * gap, x + w, y + i * gap, p.rule, `opacity="${opacity}"`));
  return out.join("");
}

/* ------------------------------------------------------------------ *
 * 1. The sheet — hero (880 x 470)
 * ------------------------------------------------------------------ */
export function renderSheet(profile = {}, theme = "autumn", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 470;
  const name = nameOf(profile);
  const langs = langsOf(profile);
  const cell = 6;

  const body = [GUARD, page(p, { H, label: "QUEST SHEET · PUBLIC ROLL", handle: handleOf(profile) })];
  body.push(text(W - PAD, 34, "SHEET 01", { size: 8.5, fill: p.muted, spacing: 2.4, anchor: "end" }));
  body.push(text(PAD, 92, ellipsise(name, 560, 30).text, { size: 30, family: SERIF, weight: 700, fill: p.ink }));
  body.push(
    text(PAD, 114, langs.length ? `${langs[0].name} main · ${langs[1] ? `${langs[1].name} offhand` : "solo line"}` : "unaligned", {
      size: 10,
      fill: p.muted,
      spacing: 0.5,
    }),
  );

  // Portrait box with a double rule, like a printed sheet.
  const px = PAD;
  const py = 134;
  body.push(rect(px, py, 190, 190, p.panel, 'rx="3"'));
  body.push(rect(px, py, 190, 190, "none", `rx="3" stroke="${p.rule}"`));
  body.push(rect(px + 6, py + 6, 178, 178, "none", `stroke="${p.rule}" opacity="0.6"`));
  body.push(`<defs><clipPath id="portrait"><rect x="${px + 11}" y="${py + 11}" width="168" height="168"/></clipPath></defs>`);
  body.push(rect(px + 11, py + 11, 168, 168, p.empty));
  body.push(mosaic(profile?.avatarGrid, { x: px + 11, y: py + 11, cell, clipId: "portrait" }));

  const facts = [
    ["CLASS", langs.length ? clean(langs[0].name, "unknown") : "unknown"],
    ["ORIGIN", clean(profile?.location, "unrecorded")],
    ["AUDIENCE", `${formatCompact(num(profile, "followers"))} followers`],
  ];
  facts.forEach(([key, value], i) => {
    const y = 350 + i * 26;
    body.push(text(px, y, key, { size: 7.5, fill: p.muted, spacing: 1.8 }));
    body.push(text(px + 92, y, ellipsise(value, 132, 10.5).text, { size: 10.5, fill: p.ink }));
    body.push(line(px, y + 6, px + 190, y + 6, p.rule, 'opacity="0.5"'));
  });

  // Attribute table — real numbers, no stat conversion.
  const ax = 250;
  body.push(text(ax, 140, "ATTRIBUTES", { size: 8.5, fill: p.muted, spacing: 2.4 }));
  body.push(line(ax, 148, W - PAD, 148, p.rule));
  const rows = [
    ["REPOSITORIES", `${num(profile, "totalRepos")}`, "public"],
    ["STARS", `${formatCompact(num(profile, "totalStars"))}`, "earned"],
    ["FOLLOWERS", `${formatCompact(num(profile, "followers"))}`, "watching"],
    ["FOLLOWING", `${formatCompact(num(profile, "following"))}`, "reading"],
    ["CONTRIBUTIONS", `${grouped(yearTotal(profile))}`, "this year"],
    ["LANGUAGES", `${langs.length}`, "in use"],
  ];
  rows.forEach(([key, value, note], i) => {
    const y = 174 + i * 31;
    body.push(text(ax, y, key, { size: 8, fill: p.muted, spacing: 1.6 }));
    body.push(text(ax + 310, y + 2, value, { size: 15, family: SANS, weight: 700, fill: p.ink, anchor: "end" }));
    body.push(text(W - PAD, y, note, { size: 8.5, fill: p.muted, anchor: "end" }));
    body.push(line(ax, y + 9, W - PAD, y + 9, p.rule, 'opacity="0.45"'));
  });

  // Saving throws: the three counters every sheet in the set carries.
  body.push(text(ax, 372, "SAVING THROWS", { size: 8, fill: p.muted, spacing: 2 }));
  const saves = [
    ["STREAK", `${num(profile, "streak")} days`],
    ["BEST", `${num(profile, "bestStreak")} days`],
    ["YEAR", `${grouped(yearTotal(profile))}`],
  ];
  saves.forEach(([key, value], i) => {
    body.push(text(ax + i * 146, 396, key, { size: 7, fill: p.muted, spacing: 1.4 }));
    body.push(text(ax + i * 146, 414, value, { size: 13, family: SANS, weight: 700, fill: i === 0 ? p.accent : p.ink }));
  });

  // Wax seal.
  body.push(circle(770, 388, 38, p.panel, `stroke="${p.accent}" stroke-width="2.5"`));
  body.push(circle(770, 388, 31, "none", `stroke="${p.accent}" stroke-dasharray="2 4" opacity="0.8"`));
  body.push(text(770, 384, "OPEN", { size: 9, fill: p.accent, spacing: 2.4, anchor: "middle", weight: 700 }));
  body.push(text(770, 398, "SOURCE", { size: 9, fill: p.accent, spacing: 2.4, anchor: "middle", weight: 700 }));

  body.push(text(PAD, 436, `signed, ${name}`, { size: 13, family: SERIF, fill: p.ink, style: 'font-style="italic"' }));
  body.push(text(W - PAD, 436, `witnessed by ${num(profile, "totalRepos")} repositories`, { size: 8.5, fill: p.muted, anchor: "end" }));

  return `${open(W, H, `${name}'s quest sheet: ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${yearTotal(profile)} contributions this year, ${langs.length} languages`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 2. Quest log — identity strip (880 x 166)
 * ------------------------------------------------------------------ */
export function renderQuests(profile = {}, theme = "autumn", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 166;

  const body = [GUARD, page(p, { H, label: "QUEST LOG", handle: handleOf(profile) })];
  const rows = [
    ["MAIN QUEST", clean(profile?.bio, "no quest recorded yet")],
    ["TRAVEL", [clean(profile?.location), `github.com/${handleOf(profile)}`].filter(Boolean).join("  ·  ")],
    [
      "PARTY",
      `${num(profile, "followers")} followers  ·  ${num(profile, "following")} following  ·  ${num(profile, "totalRepos")} repositories  ·  ${formatCompact(num(profile, "totalStars"))} stars`,
    ],
  ];
  rows.forEach(([key, value], i) => {
    const y = 62 + i * 34;
    body.push(rect(PAD, y - 10, 13, 13, "none", `stroke="${p.rule}" rx="2"`));
    body.push(path(`M${PAD + 3} ${y - 4} l3 3.5 l6 -7`, `fill="none" stroke="${i === 0 ? p.accent : p.muted}" stroke-width="1.7" stroke-linecap="round"`));
    body.push(text(PAD + 26, y, key, { size: 7.5, fill: p.muted, spacing: 1.8 }));
    body.push(text(PAD + 116, y, ellipsise(value, 540, 11).text, { size: 11, fill: p.ink }));
  });

  // Reward box: the reputation the profile actually has.
  body.push(rect(704, 50, 144, 92, p.panel, `rx="3" stroke="${p.rule}"`));
  body.push(text(720, 70, "REPUTATION", { size: 7, fill: p.muted, spacing: 1.6 }));
  body.push(text(720, 96, `${formatCompact(num(profile, "totalStars"))}`, { size: 22, family: SERIF, weight: 700, fill: p.accent }));
  body.push(text(720, 114, "stars earned", { size: 8.5, fill: p.muted }));
  body.push(text(720, 132, `${langsOf(profile).length} proficiencies`, { size: 8.5, fill: p.muted }));

  return `${open(W, H, `${nameOf(profile)}: quest log. ${clean(profile?.bio, "no bio")} ${clean(profile?.location, "no location")}, ${num(profile, "followers")} followers, ${num(profile, "totalRepos")} repositories`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. Item card (420 x 168), four of them
 * ------------------------------------------------------------------ */
export function renderItem(repo = {}, index = 0, theme = "autumn", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420;
  const H = 168;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no description yet"), 330, 10.2, 2);

  const body = [
    GUARD,
    rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="4"'),
    rect(0.5, 0.5, Wc - 1, H - 1, "none", `rx="4" stroke="${p.rule}"`),
    rect(9.5, 9.5, Wc - 19, H - 19, "none", `stroke="${p.rule}" opacity="0.5"`),
    // Folded corner.
    path(`M${Wc - 34} 1 L${Wc - 1} 34 L${Wc - 1} 1 Z`, `fill="${p.paper}" stroke="${p.rule}"`),
    text(24, 30, `ITEM ${String(index + 1).padStart(2, "0")}`, { size: 7.5, fill: p.muted, spacing: 2 }),
    text(Wc - 44, 30, ellipsise(clean(repo?.language, "mixed").toUpperCase(), 120, 7.5).text, { size: 7.5, fill: p.muted, spacing: 1.6, anchor: "end" }),
    text(24, 64, ellipsise(name, 330, 17).text, { size: 17, family: SERIF, weight: 700, fill: p.ink }),
  ];
  lines.forEach((row, i) => body.push(text(24, 86 + i * 14, row, { size: 10.2, fill: p.muted })));
  body.push(line(24, 120, Wc - 56, 120, p.rule, 'stroke-dasharray="3 4"'));
  body.push(circle(30, 140, 4, clean(repo?.languageColor, p.accent)));
  body.push(text(42, 144, ellipsise(clean(repo?.language, "mixed"), 110, 9.5).text, { size: 9.5, fill: p.ink }));
  body.push(text(Wc - 24, 144, `★ ${formatCompact(Number(repo?.stars) || 0)} · ${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 9.5, fill: p.muted, anchor: "end" }));
  body.push(text(24, 158, "EQUIPPED", { size: 6.5, fill: p.muted, spacing: 1.6, opacity: 0.8 }));
  body.push(text(Wc - 24, 158, clean(repo?.pushedAt).slice(0, 10) || "never pushed", { size: 7, fill: p.muted, anchor: "end", opacity: 0.75 }));

  return `${open(Wc, H, `${name}: ${clean(repo?.language, "mixed")} item card, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 4. Inventory — skills (880 x 220)
 * ------------------------------------------------------------------ */
export function renderInventory(profile = {}, theme = "autumn", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 220;
  const langs = langsOf(profile).slice(0, 6);

  const body = [GUARD, page(p, { H, label: "INVENTORY · EQUIPPED", handle: handleOf(profile) })];
  body.push(text(PAD, 78, "six slots, six languages", { size: 11, fill: p.muted }));
  if (!langs.length) body.push(text(PAD, 120, "no items equipped", { size: 11, fill: p.muted }));

  langs.forEach((lang, i) => {
    const pct = pctOf(lang, langs);
    const x = PAD + i * 138;
    body.push(rect(x, 100, 62, 62, p.paper, `rx="3" stroke="${p.rule}"`));
    body.push(rect(x + 4, 158 - (50 * pct) / 100, 54, (50 * pct) / 100, levelFill(p.empty, p.accent, 1 + Math.round(pct / 25)), 'opacity="0.85"'));
    body.push(text(x + 31, 140, Array.from(clean(lang.name, "?"))[0].toUpperCase(), { size: 24, family: SERIF, weight: 700, fill: p.ink, anchor: "middle" }));
    body.push(text(x, 180, ellipsise(clean(lang.name), 122, 10.5).text, { size: 10.5, fill: p.ink }));
    body.push(text(x, 196, `${pct}%`, { size: 9.5, fill: p.muted, family: SANS }));
  });

  return `${open(W, H, `${nameOf(profile)}: inventory, ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, langs)}%`).join(", ") : "no languages equipped"}`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 5. Adventure log — activity (880 x 264)
 * ------------------------------------------------------------------ */
export function renderLog(profile = {}, theme = "autumn", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const weeks = weekRows(profile);
  const step = 17;
  const x0 = PAD;
  const y0 = 92;

  const body = [GUARD, page(p, { H, label: "ADVENTURE LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 74, "one mark per day, pressed in ink", { size: 11, fill: p.muted }));
  body.push(rect(x0 - 8, y0 - 8, 26 * step + 8, 7 * step - 4, "none", `stroke="${p.rule}"`));

  if (!weeks.length) body.push(text(x0, y0 + 30, "no quests recorded", { size: 11, fill: p.muted }));
  weeks.forEach((week, col) => {
    week.forEach((level, row) => {
      const cx = x0 + col * step + 7;
      const cy = y0 + row * step + 6;
      const fill = levelFill(p.empty, p.accent, level);
      body.push(path(`M${cx} ${cy - 6} l6 6 l-6 6 l-6 -6 Z`, `fill="${fill}"${level === 0 ? ` stroke="${p.rule}"` : ""}`));
    });
  });

  body.push(text(x0, y0 + 7 * step + 12, "WEEK 1", { size: 7, fill: p.muted, spacing: 1.4 }));
  body.push(text(x0 + 26 * step - 8, y0 + 7 * step + 12, "WEEK 26", { size: 7, fill: p.muted, spacing: 1.4, anchor: "end" }));

  // Log book column.
  body.push(line(520, 92, 520, 226, p.rule));
  const facts = [
    ["CURRENT STREAK", `${num(profile, "streak")} days`],
    ["BEST STREAK", `${num(profile, "bestStreak")} days`],
    ["THIS YEAR", `${grouped(yearTotal(profile))}`],
  ];
  facts.forEach(([key, value], i) => {
    const y = 112 + i * 42;
    body.push(text(548, y, key, { size: 7.5, fill: p.muted, spacing: 1.6 }));
    body.push(text(548, y + 20, value, { size: 16, family: SERIF, weight: 700, fill: i === 0 ? p.accent : p.ink }));
  });
  body.push(text(548, 224, "ink key", { size: 7, fill: p.muted, spacing: 1.4 }));
  [0, 1, 2, 3, 4].forEach((level, i) => {
    body.push(path(`M${620 + i * 16} 218 l5 5 l-5 5 l-5 -5 Z`, `fill="${levelFill(p.empty, p.accent, level)}"${level === 0 ? ` stroke="${p.rule}"` : ""}`));
  });
  body.push(text(704, 224, "more", { size: 7.5, fill: p.muted }));

  return `${open(W, H, `${nameOf(profile)}: adventure log, 26 weeks of contributions, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best streak, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const QUEST_SHEET_PANELS = [
  ["sheet", renderSheet, W, 470],
  ["quests", renderQuests, W, 166],
  ["item", renderItem, 420, 168, true],
  ["inventory", renderInventory, W, 220],
  ["log", renderLog, W, 264],
];
