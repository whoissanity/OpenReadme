/**
 * Collection AA — Trail Runner.
 * Structure from the arcade-trail reference: trail hero, HUD strip, four
 * checkpoints, a lane panel, a trail log. All-art redrawn.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, weekTotals, mix, rect, circle, line, path, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#eef1f7", 0.9) : mix(c.surface, "#070910", 0.93),
    panel: light ? "#ffffff" : mix(c.panel, "#0d1220", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.24 : 0.18),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.13),
  };
}

/* 1. Trail — 880 x 430 */
export function renderTrail(profile = {}, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const pts = totals.map((v, i) => [46 + i * 30, 268 - (v / max) * 108]);
  const body = [GUARD, `<style>.tr-run{animation:trrun 7s linear infinite}@keyframes trrun{to{stroke-dashoffset:-160}}.tr-bob{animation:trbob 3s ease-in-out infinite}@keyframes trbob{0%,100%{transform:translateY(1px)}50%{transform:translateY(-3px)}}</style>`, page(p, { H, label: "TRAIL RUNNER · COURSE 01", handle: handleOf(profile) })];

  for (let x = PAD; x < W - PAD; x += 40) body.push(line(x, 96, x, 330, p.rule, 'opacity="0.28"'));
  for (let y = 96; y <= 330; y += 39) body.push(line(PAD, y, W - PAD, y, p.rule, 'opacity="0.28"'));

  body.push(text(PAD, 78, ellipsise(nameOf(profile), 460, 26).text, { size: 26, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 78, "COURSE 01 · 26 CHECKPOINTS", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));

  if (pts.length > 1) body.push(`<polyline points="${pts.map((q) => q.join(",")).join(" ")}" fill="none" stroke="${p.second}" stroke-width="2" stroke-linejoin="round" opacity="0.55"/>`);
  if (pts.length > 1) body.push(`<polyline points="${pts.map((q) => q.join(",")).join(" ")}" fill="none" stroke="${p.accent}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="10 150" class="tr-run"/>`);
  totals.forEach((v, i) => {
    const [x, y] = pts[i];
    body.push(circle(x, y, 2.4 + (v / max) * 3, i === totals.length - 1 ? p.accent : p.second));
    if (i % 5 === 0) body.push(text(x, 348, `W${i + 1}`, { size: 5.6, fill: p.muted, anchor: "middle" }));
  });
  if (!totals.length) body.push(text(PAD, 200, "no trail yet", { size: 10, fill: p.muted }));
  const last = pts[pts.length - 1];
  if (last) {
    body.push(`<g class="tr-bob">${rect(last[0] - 5, last[1] - 14, 10, 12, p.ink, 'rx="2"')}${circle(last[0], last[1] - 18, 4, p.accent)}</g>`);
  }

  body.push(line(PAD, 368, W - PAD, 368, p.rule));
  [[`${grouped(yearTotal(profile))}`, "DISTANCE THIS YEAR"], [`${num(profile, "streak")} d`, "CURRENT RUN"], [`${num(profile, "bestStreak")} d`, "BEST RUN"], [`${num(profile, "totalRepos")}`, "CHECKPOINTS"]].forEach(([v, k], i) => {
    const x = PAD + i * 204;
    body.push(text(x, 394, v, { size: 18, family: SANS, weight: 700, fill: i === 1 ? p.accent : p.ink }));
    body.push(text(x, 408, k, { size: 6.2, fill: p.muted, spacing: 1.3 }));
  });
  return `${open(W, H, `${nameOf(profile)} trail: ${yearTotal(profile)} contributions over 26 checkpoints, ${num(profile, "streak")} day current run, best ${num(profile, "bestStreak")}, ${num(profile, "totalRepos")} checkpoints`)}${body.join("")}</svg>`;
}

/* 2. HUD — 880 x 156 */
export function renderHud(profile = {}, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no run notes"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "HUD · RUNNER CARD", handle: handleOf(profile) })];
  body.push(rect(PAD, 52, 92, 92, p.panel, 'rx="6"'));
  body.push(rect(PAD, 52, 92, 92, "none", `rx="6" stroke="${p.rule}"`));
  body.push(text(PAD + 46, 92, "P1", { size: 20, family: SANS, weight: 700, fill: p.accent, anchor: "middle" }));
  body.push(text(PAD + 46, 110, `${num(profile, "streak")}D RUN`, { size: 6.4, fill: p.second, spacing: 1.2, anchor: "middle" }));
  body.push(text(146, 74, ellipsise(nameOf(profile), 260, 17).text, { size: 17, family: SANS, weight: 700, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(146, 92 + i * 12, r, { size: 10, fill: p.muted })));
  body.push(text(146, 126, `${clean(profile?.location, "unlisted course")} · ${clean(repo.name, "no checkpoint")}`, { size: 8, fill: p.muted }));
  [["BEST", `${num(profile, "bestStreak")}d`], ["LAPS", `${num(profile, "totalRepos")}`], ["FANS", `${formatCompact(num(profile, "followers"))}`]].forEach(([k, v], i) => {
    const x = 470 + i * 118;
    body.push(text(x, 74, k, { size: 5.8, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 96, v, { size: 15, family: SANS, weight: 700, fill: i === 0 ? p.accent : p.ink }));
    body.push(line(x, 106, x + 96, 106, p.rule));
  });
  body.push(text(470, 134, `${langsOf(profile).length} lanes · ${grouped(yearTotal(profile))} over the year`, { size: 8, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} runner card: ${clean(profile?.bio, "no bio")}, ${clean(profile?.location, "unlisted course")}, best ${num(profile, "bestStreak")} days, ${num(profile, "totalRepos")} checkpoints, ${num(profile, "followers")} fans`)}${body.join("")}</svg>`;
}

/* 3. Checkpoint — 420 x 148 */
export function renderCheckpoint(repo = {}, index = 0, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no marker text"), 300, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="8"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `rx="8" stroke="${p.rule}"`)];
  body.push(circle(38, 38, 15, "none", `stroke="${p.accent}" stroke-width="1.4"`));
  body.push(text(38, 43, `${String(index + 1).padStart(2, "0")}`, { size: 10, family: SANS, weight: 700, fill: p.accent, anchor: "middle" }));
  body.push(text(64, 34, "CHECKPOINT", { size: 5.8, fill: p.muted, spacing: 1.6 }));
  body.push(text(Wc - 14, 34, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 100, 5.8).text, { size: 5.8, fill: p.muted, spacing: 1.2, anchor: "end" }));
  body.push(text(64, 60, ellipsise(name, 320, 17).text, { size: 17, family: SANS, weight: 700, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(64, 76 + i * 12, r, { size: 9.5, fill: p.muted })));
  body.push(line(14, 104, Wc - 14, 104, p.rule, 'stroke-dasharray="2 3"'));
  body.push(text(14, 122, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 11, family: SANS, weight: 700, fill: p.accent }));
  body.push(text(102, 122, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8.5, fill: p.muted }));
  body.push(text(Wc - 14, 122, clean(repo?.pushedAt).slice(0, 10) || "unmarked", { size: 7, fill: p.muted, anchor: "end" }));
  body.push(text(14, 138, `marker ${index + 1} of 4 · ${clean(repo?.language, "mixed")}`, { size: 6.2, fill: p.muted, spacing: 0.4 }));
  return `${open(Wc, H, `${name}: checkpoint ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Lanes — 880 x 264 */
export function renderLanes(profile = {}, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "LANES · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Six lanes, one finish line", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "DISTANCE", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 92 + i * 26;
    body.push(text(PAD, y + 11, ellipsise(clean(l.name), 130, 10).text, { size: 10, fill: p.ink }));
    body.push(rect(170, y + 2, 560, 12, p.empty, 'rx="6"'));
    body.push(rect(170, y + 2, Math.max(4, (560 * pct) / 100), 12, i === 0 ? p.accent : p.second, 'rx="6"'));
    body.push(circle(170 + Math.max(4, (560 * pct) / 100), y + 8, 3.4, p.ink));
    body.push(text(W - PAD, y + 11, `${pct}%`, { size: 9.5, family: SANS, weight: 700, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "no lanes open", { size: 11, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} lanes · every distance a real share`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} lanes: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Trail log — 880 x 288, still */
export function renderRunLog(profile = {}, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, `<style>.tr-cell{animation:trcell 6s ease-in-out infinite}@keyframes trcell{0%,100%{opacity:.5}50%{opacity:1}}</style>`, page(p, { H, label: "TRAIL LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Ground covered, week by week", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "LOG 01", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "no ground covered", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    body.push(rect(44 + col * 15 + 2, 96 + row * 15 + 2, 11, 11, lvl ? levelFill(p.empty, p.accent, lvl) : p.empty, lvl ? (lvl === 4 ? 'class="tr-cell"' : "") : `stroke="${p.rule}"`));
  }));
  body.push(text(44, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT RUN", `${num(profile, "streak")} days`], ["BEST RUN", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.4, fill: p.muted, spacing: 1.5 }));
    body.push(text(504, 127 + i * 44, v, { size: 18, family: SANS, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 days · every cell ground actually covered", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} trail log: 26 weeks of contributions, ${num(profile, "streak")} day current run, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const TRAIL_RUNNER_PANELS = [
  ["trail", renderTrail, W, 430],
  ["hud", renderHud, W, 156],
  ["checkpoint", renderCheckpoint, 420, 148, true],
  ["lanes", renderLanes, W, 264],
  ["run-log", renderRunLog, W, 288],
];
