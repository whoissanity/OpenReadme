/**
 * Collection S — Market Tape.
 *
 * Structure ported from the Stock Ticker reference: a chart hero, a holdings
 * identity strip, four listings, a sector allocation panel and a trading log.
 * The reference priced a profile; here the price series is the 26 weekly
 * contribution totals, the candles are real week-over-week moves, and nothing
 * is projected or invented.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, weekTotals, mix, rect, circle, line, path, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#edf2e8", 0.9) : mix(c.surface, "#060b07", 0.9),
    desk: light ? mix(c.surface, "#edf2e8", 0.9) : mix(c.surface, "#060b07", 0.9),
    panel: light ? "#ffffff" : mix(c.panel, "#0b130d", 0.55),
    ink: c.ink,
    muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.2 : 0.16),
    up: light ? mix(c.accent, "#0f6b3a", 0.55) : mix(c.accent, "#7be3a3", 0.35),
    down: light ? mix(c["accent-2"], "#8a1f1f", 0.5) : mix(c["accent-2"], "#ff9a9a", 0.4),
    accent: c.accent,
    second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

const tickerOf = (handle) => String(handle || "you").replace(/[^a-z0-9]/gi, "").slice(0, 6).toUpperCase() || "YOU";

const changeOf = (totals) => {
  if (totals.length < 2) return 0;
  const prev = totals[totals.length - 2] || 0;
  const last = totals[totals.length - 1] || 0;
  if (!prev) return last ? 100 : 0;
  return ((last - prev) / prev) * 100;
};

/* ------------------------------------------------------------------ *
 * 1. Chart — hero (880 x 470)
 * ------------------------------------------------------------------ */
export function renderChart(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 470;
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const change = changeOf(totals);
  const up = change >= 0;
  const symbol = tickerOf(handleOf(profile));
  const repos = reposOf(profile).slice(0, 4);

  const body = [GUARD, `<style>.mk-tape{animation:mkt 26s linear infinite}@keyframes mkt{to{transform:translateX(-816px)}}</style>`, page(p, { H, label: "MARKET TAPE · WEEKLY CLOSE", handle: handleOf(profile) })];

  body.push(text(PAD, 78, `${symbol} · OPEN-SOURCE`, { size: 7.5, fill: p.muted, spacing: 2.2 }));
  body.push(text(PAD, 122, ellipsise(nameOf(profile), 520, 34).text, { size: 34, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(PAD, 146, `${grouped(yearTotal(profile))} contributions`, { size: 11, fill: p.muted }));
  body.push(text(PAD + 158, 146, `· ${num(profile, "totalRepos")} held · ${formatCompact(num(profile, "totalStars"))} stars`, { size: 11, fill: p.muted }));
  body.push(text(W - PAD, 112, `${up ? "+" : ""}${change.toFixed(1)}%`, { size: 26, family: SANS, weight: 700, fill: up ? p.up : p.down, anchor: "end" }));
  body.push(text(W - PAD, 132, "WEEK OVER WEEK", { size: 6.5, fill: p.muted, spacing: 1.4, anchor: "end" }));

  // Candles: open = previous week's total, close = this week's. No invented wicks.
  const base = 330;
  const top = 186;
  const cw = 20;
  const gap = 2;
  const scale = (v) => base - (v / max) * (base - top);
  for (let i = 0; i <= 3; i += 1) {
    const y = top + ((base - top) / 3) * i;
    body.push(line(PAD, y, PAD + 26 * (cw + gap) - gap, y, p.rule, 'opacity="0.4"'));
    body.push(text(PAD - 6, y + 3, `${Math.round((max / 3) * (3 - i))}`, { size: 6, fill: p.muted, anchor: "end" }));
  }
  if (!totals.length) body.push(text(PAD + 8, base - 16, "no trading history", { size: 10, fill: p.muted }));
  totals.forEach((value, i) => {
    const x = PAD + i * (cw + gap);
    if (i === 0) {
      body.push(rect(x + 3, scale(value), cw - 6, base - scale(value), p.up, 'opacity="0.45"'));
      return;
    }
    const prev = totals[i - 1];
    const y1 = scale(prev);
    const y2 = scale(value);
    const rising = value >= prev;
    body.push(rect(x + 3, Math.min(y1, y2), cw - 6, Math.max(2, Math.abs(y2 - y1)), rising ? p.up : p.down, `opacity="${rising ? 0.85 : 0.8}"`));
  });
  body.push(line(PAD, base, PAD + 26 * (cw + gap) - gap, base, p.ink, 'stroke-width="1"'));
  body.push(text(PAD, base + 16, "WEEK 1", { size: 6.4, fill: p.muted, spacing: 1.3 }));
  body.push(text(PAD + 26 * (cw + gap) - gap, base + 16, "WEEK 26", { size: 6.4, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(text(PAD, 182, "CONTRIBUTIONS PER WEEK · CANDLE = CHANGE ON THE WEEK", { size: 6.6, fill: p.muted, spacing: 1.4 }));

  // Tape: real repositories, scrolling, clipped.
  const tapeY = 372;
  body.push(rect(PAD, tapeY, W - PAD * 2, 26, p.panel, 'rx="2"'));
  body.push(`<defs><clipPath id="mkclip"><rect x="${PAD + 1}" y="${tapeY + 1}" width="${W - PAD * 2 - 2}" height="24"/></clipPath></defs>`);
  const strip = (offset) =>
    Array.from({ length: 4 }, (_, i) => {
      const repo = repos[i] || {};
      const x = PAD + 12 + i * 204 + offset;
      return `${text(x, tapeY + 17, ellipsise(clean(repo.name, "—").toUpperCase(), 120, 9).text, { size: 9, fill: p.ink, spacing: 0.8 })}${text(x + 130, tapeY + 17, `★ ${formatCompact(Number(repo.stars) || 0)}`, { size: 8.5, fill: p.up })}${text(x + 178, tapeY + 17, `${formatCompact(Number(repo.forks) || 0)}`, { size: 8.5, fill: p.muted, anchor: "end" })}`;
    }).join("");
  body.push(`<g clip-path="url(#mkclip)"><g class="mk-tape">${strip(0)}${strip(816)}</g></g>`);

  body.push(line(PAD, 416, W - PAD, 416, p.rule));
  [
    [`${num(profile, "streak")} d`, "OPEN STREAK"],
    [`${num(profile, "bestStreak")} d`, "ALL-TIME HIGH"],
    [`${grouped(yearTotal(profile))}`, "YEAR VOLUME"],
    [`${num(profile, "followers")}`, "HOLDERS"],
  ].forEach(([value, caption], i) => {
    const x = PAD + i * 208;
    body.push(text(x, 440, value, { size: 17, family: SANS, weight: 700, fill: i === 1 ? p.up : p.ink }));
    body.push(text(x, 454, caption, { size: 6.4, fill: p.muted, spacing: 1.3 }));
  });

  return `${open(W, H, `${nameOf(profile)}: ${symbol} weekly contribution chart, ${yearTotal(profile)} this year, ${change.toFixed(1)} percent week over week, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 2. Holdings — identity (880 x 160), static
 * ------------------------------------------------------------------ */
export function renderHoldings(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 160;
  const symbol = tickerOf(handleOf(profile));
  const bio = clampLines(clean(profile?.bio, "no prospectus filed"), 280, 10, 2);

  const body = [GUARD, page(p, { H, label: "HOLDINGS · POSITION REPORT", handle: handleOf(profile) })];
  body.push(rect(PAD, 54, 258, 88, p.panel, 'rx="3"'));
  body.push(rect(PAD, 54, 258, 88, "none", `rx="3" stroke="${p.rule}"`));
  body.push(text(PAD + 14, 76, symbol, { size: 22, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(PAD + 14, 94, "PUBLIC · OPEN SOURCE", { size: 6.4, fill: p.muted, spacing: 1.4 }));
  body.push(text(PAD + 14, 118, ellipsise(nameOf(profile), 160, 11).text, { size: 11, fill: p.ink }));
  body.push(text(PAD + 14, 133, ellipsise(clean(profile?.location, "unlisted exchange"), 200, 8).text, { size: 8, fill: p.muted }));

  const cols = [
    ["HOLDINGS", `${num(profile, "totalRepos")} repos`, ""],
    ["MARKET CAP", `${formatCompact(num(profile, "totalStars"))} stars`, ""],
    ["VOLUME", `${grouped(yearTotal(profile))} commits`, ""],
    ["HOLDERS", `${formatCompact(num(profile, "followers"))}`, `${num(profile, "following")} following`],
  ];
  cols.forEach(([key, value, sub], i) => {
    const x = 330 + i * 138;
    body.push(text(x, 72, key, { size: 6.4, fill: p.muted, spacing: 1.6 }));
    body.push(text(x, 98, value, { size: 14, family: SANS, weight: 700, fill: i === 2 ? p.up : p.ink }));
    if (sub) body.push(text(x, 114, sub, { size: 7.5, fill: p.muted }));
  });
  body.push(line(330, 54, 330, 142, p.rule));
  body.push(text(330, 138, bio.join(" ").slice(0, 120), { size: 9, fill: p.muted }));
  body.push(text(330, 152, "figures from public GitHub data · no projections", { size: 6.5, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)} holdings: ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${yearTotal(profile)} contributions, ${num(profile, "followers")} followers, ${num(profile, "following")} following`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. Listing — card (420 x 152)
 * ------------------------------------------------------------------ */
export function renderListing(repo = {}, index = 0, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420;
  const H = 152;
  const name = clean(repo?.name, "untitled");
  const symbol = tickerOf(name);
  const stars = Number(repo?.stars) || 0;
  const forks = Number(repo?.forks) || 0;
  const lines = clampLines(clean(repo?.description, "no prospectus"), 258, 9.5, 2);

  const body = [
    GUARD,
    rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="3"'),
    rect(0.5, 0.5, Wc - 1, H - 1, "none", `rx="3" stroke="${p.rule}"`),
    rect(14, 14, 78, 78, p.empty, 'rx="2"'),
    text(53, 44, symbol.slice(0, 4), { size: 17, family: SANS, weight: 700, fill: p.accent, anchor: "middle" }),
    text(53, 62, "LISTED", { size: 5.6, fill: p.muted, spacing: 1.2, anchor: "middle" }),
    text(53, 80, clean(repo?.language, "MIXED").slice(0, 9).toUpperCase(), { size: 5.4, fill: p.muted, spacing: 0.6, anchor: "middle" }),
    text(104, 34, ellipsise(name, 230, 15).text, { size: 15, family: SANS, weight: 700, fill: p.ink }),
    text(Wc - 16, 34, `№ ${String(index + 1).padStart(2, "0")}`, { size: 6.2, fill: p.muted, spacing: 1.2, anchor: "end" }),
  ];
  lines.forEach((row, i) => body.push(text(104, 50 + i * 12, row, { size: 9.5, fill: p.muted })));
  body.push(line(14, 104, Wc - 14, 104, p.rule));
  body.push(text(14, 122, `★ ${formatCompact(stars)}`, { size: 11, family: SANS, weight: 700, fill: p.up }));
  body.push(text(96, 122, `${formatCompact(forks)} volume`, { size: 8.5, fill: p.muted }));
  body.push(text(Wc - 14, 122, clean(repo?.pushedAt).slice(0, 10) || "no close", { size: 7, fill: p.muted, anchor: "end" }));
  body.push(text(14, 140, `52W · ${clean(repo?.language, "mixed")} · ${formatCompact(stars)} cap`, { size: 6.6, fill: p.muted, spacing: 0.6 }));

  return `${open(Wc, H, `${name}: listing ${index + 1}, ${clean(repo?.language, "mixed")}, ${stars} stars, ${forks} forks`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 4. Sectors — skills (880 x 280)
 * ------------------------------------------------------------------ */
export function renderSectors(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 280;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const x0 = 176;
  const span = 566;

  const body = [GUARD, page(p, { H, label: "SECTOR ALLOCATION · LANGUAGE", handle: handleOf(profile) })];
  body.push(text(PAD, 76, "Where the portfolio is weighted", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 76, "WEIGHT", { size: 6.8, fill: p.muted, spacing: 1.6, anchor: "end" }));
  for (let i = 0; i <= 4; i += 1) {
    const x = x0 + (span / 4) * i;
    body.push(line(x, 96, x, 228, p.rule, 'opacity="0.4"'));
    body.push(text(x, 244, `${i * 25}%`, { size: 6.4, fill: p.muted, anchor: "middle" }));
  }
  langs.forEach((lang, i) => {
    const pct = pctOf(lang, all);
    const y = 108 + i * 21;
    body.push(text(PAD, y + 10, ellipsise(clean(lang.name), 120, 10).text, { size: 10, fill: p.ink }));
    body.push(rect(x0, y, Math.max(pct ? 4 : 0, (span * pct) / 100), 11, i % 2 ? p.up : mix(p.up, p.accent, 0.4), 'rx="1" opacity="0.85"'));
    body.push(text(W - PAD, y + 9, `${pct}%`, { size: 9.5, family: SANS, weight: 700, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 130, "no sectors filed", { size: 11, fill: p.muted }));

  body.push(line(PAD, 258, W - PAD, 258, p.rule));
  body.push(text(PAD, 272, `${langs.length} sectors · measured from public code`, { size: 7, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)}: language sector allocation, ${langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ")}`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 5. Trading log — activity (880 x 320)
 * ------------------------------------------------------------------ */
export function renderTapeLog(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 320;
  const weeks = weekRows(profile);
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const step = 15;
  const x0 = 44;
  const y0 = 96;

  const body = [GUARD, `<style>.mk-pulse{animation:mkp 4s ease-in-out infinite}@keyframes mkp{0%,100%{opacity:.2}50%{opacity:.9}}</style>`, page(p, { H, label: "TRADING LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 70, "Every day that cleared", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 70, "SETTLED", { size: 6.8, fill: p.muted, spacing: 1.6, anchor: "end" }));

  if (!weeks.length) body.push(text(x0, y0 + 40, "no trades on file", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => {
    week.forEach((level, row) => {
      const shade = level === 0 ? p.empty : mix(p.empty, level > 2 ? p.up : p.accent, 0.28 + level * 0.17);
      body.push(rect(x0 + col * step + 3, y0 + row * step + 3, 9, 9, shade, level ? "" : `stroke="${p.rule}"`));
    });
  });
  body.push(text(x0, y0 + 7 * step + 18, "WEEK 1", { size: 6.4, fill: p.muted, spacing: 1.3 }));
  body.push(text(x0 + 26 * step - 4, y0 + 7 * step + 18, "WEEK 26", { size: 6.4, fill: p.muted, spacing: 1.3, anchor: "end" }));

  // Volume bars, one per week.
  const vbase = 250;
  totals.forEach((value, i) => {
    const h = Math.max(2, (value / max) * 40);
    body.push(rect(x0 + i * step + 3, vbase - h, 9, h, i === totals.length - 1 ? p.up : p.muted, `opacity="${i === totals.length - 1 ? 1 : 0.4}"`));
  });
  body.push(text(x0, vbase + 14, "weekly volume", { size: 6.4, fill: p.muted, spacing: 1.2 }));

  body.push(line(486, 84, 486, 236, p.rule));
  [
    ["CURRENT STREAK", `${num(profile, "streak")} days`],
    ["BEST STREAK", `${num(profile, "bestStreak")} days`],
    ["THIS YEAR", `${grouped(yearTotal(profile))}`],
  ].forEach(([key, value], i) => {
    const y = 104 + i * 44;
    body.push(text(510, y, key, { size: 6.8, fill: p.muted, spacing: 1.6 }));
    body.push(text(510, y + 21, value, { size: 18, family: SANS, weight: 700, fill: i === 2 ? p.up : p.ink }));
  });
  body.push(circle(510, 246, 3, p.up, 'class="mk-pulse"'));
  body.push(text(520, 249, "market open · 26 weeks logged", { size: 7, fill: p.muted }));

  body.push(line(PAD, 284, W - PAD, 284, p.rule));
  body.push(text(PAD, 300, "26 weeks · 182 sessions · every cell a real day", { size: 7, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)}: 26 week trading log, ${yearTotal(profile)} contributions this year, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best`)}${body.join("")}</svg>`;
}

export const MARKET_TAPE_PANELS = [
  ["chart", renderChart, W, 470],
  ["holdings", renderHoldings, W, 160],
  ["listing", renderListing, 420, 152, true],
  ["sectors", renderSectors, W, 280],
  ["tape-log", renderTapeLog, W, 320],
];
