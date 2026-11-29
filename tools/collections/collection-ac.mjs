/**
 * Collection AC — Race Board.
 * Structure from the bar-chart-race reference: race hero, timing strip, four
 * entrants, a lane board, a lap log. All-art redrawn.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekTotals, mix, rect, circle, line, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#f5efe4", 0.92) : mix(c.surface, "#0d0906", 0.9),
    panel: light ? "#fffdf7" : mix(c.panel, "#1a130d", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.24 : 0.18),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.13),
  };
}

/* 1. Race — 880 x 430 */
export function renderRace(profile = {}, theme = "summer", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, `<style>.rc-go{animation:rcgo 6s cubic-bezier(.2,.7,.2,1) infinite alternate}@keyframes rcgo{from{transform:translateX(0)}to{transform:translateX(var(--go))}}</style>`, page(p, { H, label: "RACE BOARD · LAP 26", handle: handleOf(profile) })];

  body.push(text(PAD, 76, ellipsise(nameOf(profile), 460, 24).text, { size: 24, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 76, `${num(profile, "streak")} DAY STREAK · ${grouped(yearTotal(profile))} CONTRIBUTIONS`, { size: 6.2, fill: p.muted, spacing: 1.4, anchor: "end" }));

  for (let i = 0; i < 6; i += 1) {
    const y = 116 + i * 38;
    const pct = langs[i] ? pctOf(langs[i], all) : 0;
    body.push(line(PAD, y + 20, W - PAD, y + 20, p.rule, 'opacity="0.5"'));
    body.push(text(PAD, y + 10, `${i + 1}.`, { size: 7, fill: p.muted }));
    body.push(text(PAD + 20, y + 10, ellipsise(clean(langs[i]?.name, "—"), 120, 10.5).text, { size: 10.5, fill: langs[i] ? p.ink : p.muted }));
    body.push(rect(178, y - 1, 600, 14, p.empty, 'rx="7"'));
    const to = Math.max(2, 588 * (pct / 100));
    body.push(rect(178, y - 1, to + 6, 14, langs[i] ? (i === 0 ? p.accent : p.second) : p.empty, 'rx="7" opacity="0.85"'));
    if (langs[i]) {
      body.push(`<circle cx="184" cy="${y + 6}" r="6" fill="${p.ink}" class="rc-go" style="--go:${to}px;animation-delay:-${i * 0.4}s"/>`);
    }
    body.push(text(W - PAD, y + 10, `${pct}%`, { size: 9.5, fontFamily: SANS, fill: p.ink, anchor: "end" }));
  }
  if (!langs.length) body.push(text(PAD, 170, "no runners entered", { size: 10, fill: p.muted }));

  body.push(line(PAD, 366, W - PAD, 366, p.rule));
  [[`${grouped(yearTotal(profile))}`, "LAPS THIS YEAR"], [`${num(profile, "bestStreak")}`, "BEST RUN"], [`${num(profile, "totalRepos")}`, "ENTRIES"], [`${formatCompact(num(profile, "totalStars"))}`, "STARS"]].forEach(([v, k], i) => {
    const x = PAD + i * 204;
    body.push(text(x, 392, v, { size: 18, fontFamily: SANS, fill: i === 0 ? p.accent : p.ink }));
    body.push(text(x, 406, k, { size: 6.2, fill: p.muted, spacing: 1.3 }));
  });
  return `${open(W, H, `${nameOf(profile)} race board: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} laps this year, best run ${num(profile, "bestStreak")} days`)}${body.join("")}</svg>`;
}

/* 2. Timing — 880 x 156 */
export function renderTiming(profile = {}, theme = "summer", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no timing notes"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "TIMING STRIP", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 280, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 92 + i * 12, r, { size: 10, fill: p.muted })));
  body.push(text(PAD, 132, `${clean(profile?.location, "unlisted track")} · ${clean(repo.name, "no lead entry")}`, { size: 8, fill: p.muted }));
  [["POSITION", "1"], ["ENTRIES", `${num(profile, "totalRepos")}`], ["FOLLOWERS", `${formatCompact(num(profile, "followers"))}`], ["BEST LAP", `${num(profile, "bestStreak")}d`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.8, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 98, v, { size: 14, fontFamily: SANS, fill: i === 0 ? p.accent : p.ink }));
  });
  body.push(text(350, 130, `${langsOf(profile).length} runners · ${grouped(yearTotal(profile))} laps logged`, { size: 8, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} timing strip: ${clean(profile?.bio, "no bio")}, ${num(profile, "totalRepos")} entries, ${num(profile, "followers")} followers, best lap ${num(profile, "bestStreak")} days`)}${body.join("")}</svg>`;
}

/* 3. Entrant — 420 x 148 */
export function renderEntrant(repo = {}, index = 0, theme = "summer", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no entry notes"), 330, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="4"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(rect(12, 12, 44, 44, index % 2 ? p.second : p.accent, 'rx="2"'));
  body.push(text(34, 42, `${index + 1}`, { size: 22, fontFamily: SANS, fill: p.paper, anchor: "middle" }));
  body.push(text(68, 30, `ENTRANT ${String(index + 1).padStart(2, "0")}`, { size: 5.8, fill: p.muted, spacing: 1.5 }));
  body.push(text(68, 54, ellipsise(name, 320, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(68, 72 + i * 12, r, { size: 9.5, fill: p.muted })));
  body.push(line(12, 104, Wc - 12, 104, p.rule));
  body.push(text(12, 122, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 140, 7).text, { size: 7, fill: p.accent, spacing: 1.3 }));
  body.push(text(Wc - 12, 122, `★ ${formatCompact(Number(repo?.stars) || 0)} · ${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8, fill: p.muted, anchor: "end" }));
  body.push(text(12, 138, clean(repo?.pushedAt).slice(0, 10) || "not raced", { size: 6.2, fill: p.muted, opacity: 0.7 }));
  return `${open(Wc, H, `${name}: entrant ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Lane board — 880 x 264 */
export function renderBoard(profile = {}, theme = "summer", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "LANE BOARD · SHARE OF CODE", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "The board after 26 weeks", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "SHARE", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 94 + i * 25;
    body.push(text(PAD, y + 12, ellipsise(clean(l.name), 130, 10).text, { size: 10, fill: p.ink }));
    body.push(line(180, y + 8, 740, y + 8, p.rule, 'stroke-width="1"'));
    body.push(rect(180, y + 3, Math.max(3, (560 * pct) / 100), 11, i === 0 ? p.accent : i % 2 ? p.second : p.ink, 'opacity="0.85"'));
    body.push(text(W - PAD, y + 12, `${pct}%`, { size: 9.5, fontFamily: SANS, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "lane board empty", { size: 11, fill: p.muted }));
  body.push(text(PAD, 258, `${langs.length} runners · measured from public code`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} lane board: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} laps`)}${body.join("")}</svg>`;
}

/* 5. Lap log — 880 x 288, still */
export function renderLaps(profile = {}, theme = "summer", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const body = [GUARD, `<style>.rc-bar{animation:rcbar 4.5s ease-in-out infinite}@keyframes rcbar{0%,100%{opacity:.45}50%{opacity:1}}</style>`, page(p, { H, label: "LAP LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Twenty-six laps, timed", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "LAP 26", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!totals.length) body.push(text(PAD, 150, "no laps timed", { size: 10, fill: p.muted }));
  totals.forEach((v, i) => {
    const h = 4 + (v / max) * 100;
    body.push(rect(PAD + i * 24, 210 - h, 14, h, i === totals.length - 1 ? p.accent : i % 2 ? p.second : p.ink, i === totals.length - 1 ? 'class="rc-bar" opacity="0.82"' : 'opacity="0.82"'));
  });
  body.push(line(PAD, 212, PAD + 26 * 24 - 10, 212, p.rule));
  body.push(text(PAD, 228, "LAP 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(PAD + 26 * 24 - 10, 228, "LAP 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(700, 92, 700, 236, p.rule));
  [["CURRENT STREAK", `${num(profile, "streak")} days`], ["BEST STREAK", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(724, 112 + i * 42, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(724, 132 + i * 42, v, { size: 16, fontFamily: SANS, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 258, "26 laps · 182 days · every bar a real week", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} lap log: 26 weeks, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const RACE_BOARD_PANELS = [
  ["race", renderRace, W, 430],
  ["timing", renderTiming, W, 156],
  ["entrant", renderEntrant, 420, 148, true],
  ["board", renderBoard, W, 264],
  ["laps", renderLaps, W, 288],
];
