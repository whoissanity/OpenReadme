/**
 * Collection V — High Score.
 *
 * Structure ported from the Arcade Cabinet reference: a cabinet screen hero, a
 * player-select strip, four high-score rows, a power-up panel and a level map.
 * The reference played a game over a contribution graph; here the course is the
 * 26 weekly totals, the coins are real pinned repositories, and the score is the
 * year's contribution count.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, weekTotals, mix, rect, circle, line, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#eee8f6", 0.9) : mix(c.surface, "#07060c", 0.92),
    room: light ? mix(c.surface, "#eee8f6", 0.9) : mix(c.surface, "#07060c", 0.92),
    bezel: light ? "#ffffff" : mix(c.panel, "#12101c", 0.5),
    screen: light ? "#fbf7ee" : mix(c.panel, "#050810", 0.7),
    ink: c.ink,
    muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.24 : 0.18),
    accent: c.accent,
    second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.14),
  };
}

const MOTION = `<style>.ac-coin{animation:accoin 3.6s ease-in-out infinite}.ac-start{animation:acstart 1.6s steps(1,end) infinite}.ac-run{animation:acrun 5s ease-in-out infinite}
@keyframes accoin{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes acstart{0%,49%{opacity:1}50%,100%{opacity:.15}}
@keyframes acrun{0%,100%{transform:translateY(0)}40%{transform:translateY(-6px)}}</style>`;

const sprite = (x, y, p) => [
  rect(x, y, 14, 12, p.accent, 'rx="2"'),
  rect(x + 3, y + 3, 3, 3, p.screen),
  rect(x + 9, y + 3, 3, 3, p.screen),
  rect(x - 3, y + 12, 7, 4, p.second),
  rect(x + 10, y + 12, 7, 4, p.second),
];

/* ------------------------------------------------------------------ *
 * 1. Cabinet screen — hero (880 x 460)
 * ------------------------------------------------------------------ */
export function renderCabinet(profile = {}, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 460;
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const repos = reposOf(profile).slice(0, 4);
  const level = Math.max(1, langsOf(profile).length);

  const body = [GUARD, MOTION, page(p, { H, label: "HIGH SCORE · PLAYER 1", handle: handleOf(profile) })];
  body.push(rect(56, 34, 768, 306, p.bezel, 'rx="16"'));
  body.push(rect(56, 34, 768, 306, "none", `rx="16" stroke="${p.rule}"`));
  body.push(rect(78, 54, 724, 266, p.screen, 'rx="8"'));
  body.push(rect(78, 54, 724, 266, "none", `rx="8" stroke="${p.accent}" stroke-width="1.2" opacity="0.5"`));

  body.push(text(96, 74, "1UP  001", { size: 6.4, fill: p.second, spacing: 1.6 }));
  body.push(text(96, 96, `${grouped(yearTotal(profile))}`, { size: 20, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(96, 110, "SCORE", { size: 5.8, fill: p.muted, spacing: 1.4 }));
  body.push(text(380, 74, `HI  ${num(profile, "bestStreak")} DAYS`, { size: 6.4, fill: p.accent, spacing: 1.6 }));
  body.push(text(380, 96, `${num(profile, "streak")}`, { size: 20, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(380, 110, "LIVES · STREAK", { size: 5.8, fill: p.muted, spacing: 1.4 }));
  body.push(text(W - 100, 74, `STAGE ${String(level).padStart(2, "0")}`, { size: 6.4, fill: p.muted, spacing: 1.6, anchor: "end" }));
  body.push(text(W - 100, 96, ellipsise(clean(profile?.location, "WORLD 1"), 200, 9).text, { size: 9, fill: p.second, anchor: "end" }));
  body.push(text(W - 100, 110, "WORLD", { size: 5.8, fill: p.muted, spacing: 1.4, anchor: "end" }));

  // Course: one platform per week, height from the real total.
  const base = 300;
  const top = 176;
  totals.forEach((value, i) => {
    const w = 24;
    const x = 100 + i * 26;
    const h = 8 + (value / max) * (base - top);
    body.push(rect(x, base - h, w - 4, h, i === totals.length - 1 ? p.accent : mix(p.screen, p.second, 0.3 + (i % 4) * 0.08), 'rx="2" opacity="0.9"'));
    if (value >= max * 0.8) body.push(circle(x + 10, base - h - 9, 3.4, p.accent, 'class="ac-coin"'));
  });
  if (!totals.length) body.push(text(100, base - 40, "no course loaded", { size: 10, fill: p.muted }));
  // Player on the last platform.
  const lastH = totals.length ? 8 + (totals[totals.length - 1] / max) * (base - top) : 20;
  body.push(`<g class="ac-run">${sprite(100 + (totals.length - 1) * 26 + 4, base - lastH - 18, p).join("")}</g>`);

  // Coins = pinned repos, labelled on the course.
  repos.forEach((repo, i) => {
    const x = 160 + i * 148;
    body.push(circle(x, 138, 5, p.accent, 'class="ac-coin"'));
    body.push(text(x + 10, 141, ellipsise(clean(repo.name, "—"), 110, 8).text, { size: 8, fill: p.ink }));
  });
  body.push(text(100, base + 14, "START", { size: 5.8, fill: p.muted, spacing: 1.4 }));
  body.push(text(100 + 26 * 26 - 6, base + 14, "NOW", { size: 5.8, fill: p.accent, spacing: 1.4, anchor: "end" }));
  body.push(text(W / 2, 330, "INSERT COIN · PRESS START", { size: 6.6, fill: p.muted, spacing: 2.2, anchor: "middle", opacity: 0.8, style: 'class="ac-start"' }));

  body.push(line(PAD, 372, W - PAD, 372, p.rule));
  [
    [`${num(profile, "totalRepos")}`, "COINS"],
    [`${formatCompact(num(profile, "totalStars"))}`, "STARS BANKED"],
    [`${num(profile, "followers")}`, "SPECTATORS"],
    [`${langsOf(profile).length}`, "POWER-UPS"],
  ].forEach(([value, caption], i) => {
    const x = PAD + i * 208;
    body.push(text(x, 398, value, { size: 17, family: SANS, weight: 700, fill: i === 0 ? p.accent : p.ink }));
    body.push(text(x, 412, caption, { size: 6.2, fill: p.muted, spacing: 1.3 }));
  });
  body.push(text(PAD, 440, "COURSE = 26 REAL WEEKS · NO CONTINUES USED", { size: 6.2, fill: p.muted, spacing: 1.4 }));

  return `${open(W, H, `${nameOf(profile)}: arcade screen. Score ${yearTotal(profile)} contributions, ${num(profile, "streak")} day streak, best ${num(profile, "bestStreak")}, stage ${level}, ${num(profile, "totalRepos")} coins`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 2. Player select — identity (880 x 160), static
 * ------------------------------------------------------------------ */
export function renderPlayer(profile = {}, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 160;
  const bio = clampLines(clean(profile?.bio, "no player bio"), 240, 10, 2);

  const body = [GUARD, page(p, { H, label: "PLAYER SELECT", handle: handleOf(profile) })];
  body.push(rect(PAD, 52, 84, 84, p.screen, 'rx="6"'));
  body.push(rect(PAD, 52, 84, 84, "none", `rx="6" stroke="${p.accent}" stroke-width="1.2"`));
  body.push(text(PAD + 42, 82, "P1", { size: 16, family: SANS, weight: 700, fill: p.accent, anchor: "middle" }));
  body.push(text(PAD + 42, 100, "READY", { size: 6, fill: p.second, spacing: 1.4, anchor: "middle" }));
  body.push(text(PAD + 42, 118, `${num(profile, "streak")}D`, { size: 9, fill: p.muted, anchor: "middle" }));

  body.push(text(140, 72, ellipsise(nameOf(profile), 300, 18).text, { size: 18, family: SANS, weight: 700, fill: p.ink }));
  bio.forEach((row, i) => body.push(text(140, 90 + i * 12, row, { size: 10, fill: p.muted })));
  body.push(text(140, 124, `${clean(profile?.location, "unlisted stage")} · ${clean(reposOf(profile)[0]?.name, "no main")}`, { size: 8.5, fill: p.second }));

  [
    ["LIVES", `${num(profile, "totalRepos")}`],
    ["HI-SCORE", `${num(profile, "bestStreak")}d`],
    ["CREDITS", `${formatCompact(num(profile, "followers"))}`],
    ["STAGE", `${langsOf(profile).length}`],
  ].forEach(([key, value], i) => {
    const x = 470 + i * 100;
    body.push(text(x, 72, key, { size: 5.8, fill: p.muted, spacing: 1.4 }));
    body.push(text(x, 100, value, { size: 17, family: SANS, weight: 700, fill: i === 1 ? p.accent : p.ink }));
    body.push(line(x, 112, x + 76, 112, p.rule));
  });
  body.push(text(470, 138, "press start · every figure from public data", { size: 6.6, fill: p.muted, spacing: 0.6 }));

  return `${open(W, H, `${nameOf(profile)}: player select. ${clean(profile?.bio, "no bio")}, ${clean(profile?.location, "unlisted stage")}, ${num(profile, "totalRepos")} lives, best ${num(profile, "bestStreak")} days, ${num(profile, "followers")} credits`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. High-score row (420 x 152)
 * ------------------------------------------------------------------ */
export function renderScoreRow(repo = {}, index = 0, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420;
  const H = 152;
  const name = clean(repo?.name, "untitled");
  const stars = Number(repo?.stars) || 0;
  const lines = clampLines(clean(repo?.description, "no stage notes"), 330, 9.5, 2);

  const body = [
    GUARD,
    rect(0.5, 0.5, Wc - 1, H - 1, p.bezel, 'rx="4"'),
    rect(0.5, 0.5, Wc - 1, H - 1, "none", `rx="4" stroke="${p.rule}"`),
    text(18, 28, `RANK ${String(index + 1).padStart(2, "0")}`, { size: 6.2, fill: index === 0 ? p.accent : p.muted, spacing: 1.6 }),
    text(Wc - 18, 28, `${formatCompact(stars)} PTS`, { size: 6.6, fill: p.muted, spacing: 1.2, anchor: "end" }),
    line(18, 36, Wc - 18, 36, p.rule),
    text(18, 68, ellipsise(name.toUpperCase(), 250, 20).text, { size: 20, family: SANS, weight: 700, fill: p.ink, spacing: 0.6 }),
    text(18, 84, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 120, 6.4).text, { size: 6.4, fill: p.second, spacing: 1.6 }),
  ];
  lines.forEach((row, i) => body.push(text(18, 102 + i * 12, row, { size: 9.5, fill: p.muted })));
  body.push(text(18, 136, `★ ${formatCompact(stars)}`, { size: 11, family: SANS, weight: 700, fill: p.accent }));
  body.push(text(96, 136, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8.5, fill: p.muted }));
  body.push(text(Wc - 18, 136, clean(repo?.pushedAt).slice(0, 10) || "no record", { size: 7, fill: p.muted, anchor: "end" }));

  return `${open(Wc, H, `${name}: rank ${index + 1}, ${clean(repo?.language, "mixed")}, ${stars} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 4. Power-ups — skills (880 x 280)
 * ------------------------------------------------------------------ */
export function renderPower(profile = {}, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 280;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);

  const body = [GUARD, page(p, { H, label: "POWER-UPS · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 74, "Six power-ups, charged by real code", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 74, "CHARGE", { size: 6.6, fill: p.muted, spacing: 1.6, anchor: "end" }));

  langs.forEach((lang, i) => {
    const pct = pctOf(lang, all);
    const y = 98 + i * 27;
    body.push(rect(PAD, y, 24, 18, i === 0 ? p.accent : i === 1 ? p.second : p.empty, 'rx="4"'));
    body.push(text(PAD + 12, y + 13, clean(lang.name).slice(0, 1).toUpperCase(), { size: 9, family: SANS, weight: 700, fill: i < 2 ? p.screen : p.muted, anchor: "middle" }));
    body.push(text(PAD + 36, y + 13, ellipsise(clean(lang.name), 130, 10.5).text, { size: 10.5, fill: p.ink }));
    for (let b = 0; b < 10; b += 1) {
      const lit = b * 10 < pct;
      body.push(rect(230 + b * 34, y + 2, 28, 14, lit ? (i === 0 ? p.accent : p.second) : p.empty, 'rx="2" opacity="' + (lit ? 0.9 : 1) + '"'));
    }
    body.push(text(W - PAD, y + 13, `${pct}%`, { size: 10, family: SANS, weight: 700, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 130, "no power-ups collected", { size: 11, fill: p.muted }));

  body.push(line(PAD, 258, W - PAD, 258, p.rule));
  body.push(text(PAD, 272, `${langs.length} power-ups · ${num(profile, "totalRepos")} coins to spend`, { size: 6.8, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)}: power-up charges, ${langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ")}`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 5. Level map — activity (880 x 300)
 * ------------------------------------------------------------------ */
export function renderLevel(profile = {}, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 300;
  const weeks = weekRows(profile);
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const x0 = 44;
  const y0 = 108;
  const step = 15;

  const body = [GUARD, MOTION, page(p, { H, label: "LEVEL MAP · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 76, "Every day is a tile you cleared", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 76, "WORLD 1-1", { size: 6.6, fill: p.muted, spacing: 1.6, anchor: "end" }));

  if (!weeks.length) body.push(text(x0, y0 + 40, "no tiles cleared", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => {
    week.forEach((level, row) => {
      const checker = (col + row) % 2 === 0;
      const y = y0 + row * step;
      const fill = level ? mix(p.screen, level > 2 ? p.accent : p.second, 0.25 + level * 0.18) : checker ? p.empty : mix(p.empty, p.screen, 0.45);
      body.push(rect(x0 + col * step + 1, y + 1, 12, 12, fill, level ? 'rx="2"' : `rx="2" stroke="${p.rule}" stroke-width="0.5"`));
    });
  });
  // A checkpoint per busy week.
  weeks.forEach((week, col) => {
    const total = week.reduce((a, b) => a + b, 0);
    if (total >= max * 0.8) body.push(circle(x0 + col * step + 7, y0 - 10, 3, p.accent, 'class="ac-coin"'));
  });
  body.push(text(x0, y0 + 7 * step + 16, "START", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(x0 + 26 * step, y0 + 7 * step + 16, "NOW", { size: 6, fill: p.accent, spacing: 1.3, anchor: "end" }));

  body.push(line(486, 90, 486, 244, p.rule));
  [
    ["CURRENT STREAK", `${num(profile, "streak")} days`],
    ["BEST STREAK", `${num(profile, "bestStreak")} days`],
    ["THIS YEAR", `${grouped(yearTotal(profile))}`],
  ].forEach(([key, value], i) => {
    const y = 110 + i * 44;
    body.push(text(510, y, key, { size: 6.6, fill: p.muted, spacing: 1.6 }));
    body.push(text(510, y + 21, value, { size: 18, family: SANS, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(line(PAD, 262, W - PAD, 262, p.rule));
  body.push(text(PAD, 278, "26 weeks · 182 tiles · no continues used", { size: 6.8, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)}: level map of 26 weeks of contributions, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const HIGH_SCORE_PANELS = [
  ["cabinet", renderCabinet, W, 460],
  ["player", renderPlayer, W, 160],
  ["score-row", renderScoreRow, 420, 152, true],
  ["power", renderPower, W, 280],
  ["level", renderLevel, W, 300],
];
