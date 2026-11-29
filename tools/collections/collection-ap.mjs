/**
 * Collection AP — Relay.
 * Structure from the signal-run reference: a baton-pass hero, a split strip,
 * four leg cards, a splits panel, a lap log. Motion: baton travel.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, weekTotals, mix, rect, circle, line, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#eef2ec", 0.92) : mix(c.surface, "#050a07", 0.93),
    panel: light ? "#ffffff" : mix(c.panel, "#0a140e", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.24 : 0.17),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

/* 1. Relay — 880 x 430, animated */
export function renderRelay(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const pts = totals.map((v, i) => [48 + i * 30, 264 - Math.sin(i * 0.6) * 34 - (v / max) * 60]);
  const body = [GUARD, `<style>.rl-run{animation:rlrun 6s linear infinite}@keyframes rlrun{to{stroke-dashoffset:-240}}</style>`, page(p, { H, label: "RELAY · LEG ONE", handle: handleOf(profile) })];

  for (let x = PAD; x < W - PAD; x += 40) body.push(line(x, 110, x, 330, p.rule, 'opacity="0.25"'));
  for (let y = 110; y <= 330; y += 44) body.push(line(PAD, y, W - PAD, y, p.rule, 'opacity="0.25"'));

  body.push(rect(PAD, 320, 40, 14, p.accent, 'rx="3"'));
  body.push(text(PAD + 20, 348, "START", { size: 5.6, fill: p.muted, spacing: 1.4, anchor: "middle" }));
  body.push(rect(W - PAD - 40, 320, 40, 14, p.second, 'rx="3"'));
  body.push(text(W - PAD - 20, 348, "FINISH", { size: 5.6, fill: p.muted, spacing: 1.4, anchor: "middle" }));

  if (pts.length > 1) {
    const d = pts.map((q) => q.join(",")).join(" ");
    body.push(`<polyline points="${d}" fill="none" stroke="${p.second}" stroke-width="2" opacity="0.5"/>`);
    body.push(`<polyline points="${d}" fill="none" stroke="${p.accent}" stroke-width="3" stroke-linecap="round" stroke-dasharray="16 220" class="rl-run"/>`);
  }
  totals.forEach((v, i) => {
    const [x, y] = pts[i];
    body.push(circle(x, y, 2.6 + (v / max) * 3, i === totals.length - 1 ? p.accent : p.second));
    if (i % 5 === 0) body.push(text(x, 376, `L${i + 1}`, { size: 5.4, fill: p.muted, anchor: "middle" }));
  });
  if (!totals.length) body.push(text(PAD, 220, "no baton passed", { size: 10, fill: p.muted }));

  body.push(text(PAD, 80, ellipsise(nameOf(profile), 460, 26).text, { size: 26, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 80, `${langsOf(profile).length} RUNNERS · 26 LEGS`, { size: 6, fill: p.muted, spacing: 1.4, anchor: "end" }));
  body.push(text(W - PAD, 100, `${num(profile, "streak")} day streak`, { size: 8, fill: p.accent, anchor: "end" }));

  body.push(line(PAD, 392, W - PAD, 392, p.rule));
  [[`${grouped(yearTotal(profile))}`, "TOTAL LEGS"], [`${num(profile, "bestStreak")}`, "BEST LEG"], [`${num(profile, "totalRepos")}`, "BATONS"], [`${formatCompact(num(profile, "followers"))}`, "CROWD"]].forEach(([v, k], i) => {
    const x = PAD + i * 204;
    body.push(text(x, 414, v, { size: 15, fontFamily: SANS, fill: i === 0 ? p.accent : p.ink }));
    body.push(text(x, 426, k, { size: 5.8, fill: p.muted, spacing: 1.3 }));
  });
  return `${open(W, H, `${nameOf(profile)} relay: ${yearTotal(profile)} contributions across 26 legs, best leg ${num(profile, "bestStreak")} days, ${num(profile, "totalRepos")} batons, ${num(profile, "followers")} crowd`)}${body.join("")}</svg>`;
}

/* 2. Splits — 880 x 156, still */
export function renderSplits(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no split notes"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "SPLIT STRIP", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 260, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 92 + i * 12, r, { size: 10, fill: p.muted })));
  body.push(text(PAD, 132, `${clean(profile?.location, "unlisted track")} · ${clean(repo.name, "no baton")}`, { size: 8, fill: p.muted }));
  [["LEGS", `${num(profile, "totalRepos")}`], ["RUNNERS", `${langsOf(profile).length}`], ["BEST", `${num(profile, "bestStreak")}d`], ["CROWD", `${formatCompact(num(profile, "followers"))}`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.6, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 98, v, { size: 13, fontFamily: SANS, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(350, 130, `following ${num(profile, "following")} · ${yearTotal(profile)} legs this year`, { size: 7.6, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} splits: ${clean(profile?.bio, "no bio")}, ${num(profile, "totalRepos")} legs, ${langsOf(profile).length} runners, best ${num(profile, "bestStreak")} days, ${num(profile, "followers")} crowd`)}${body.join("")}</svg>`;
}

/* 3. Leg — 420 x 148, still */
export function renderLeg(repo = {}, index = 0, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no leg notes"), 320, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="5"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(rect(12, 12, 8, 124, index % 2 ? p.second : p.accent, 'rx="4"'));
  body.push(text(32, 30, `LEG ${String(index + 1).padStart(2, "0")}`, { size: 5.8, fill: p.muted, spacing: 1.5 }));
  body.push(text(Wc - 14, 30, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 100, 5.6).text, { size: 5.6, fill: p.muted, spacing: 1.2, anchor: "end" }));
  body.push(text(32, 58, ellipsise(name, 330, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(32, 76 + i * 12, r, { size: 9.5, fill: p.muted })));
  body.push(line(12, 106, Wc - 12, 106, p.rule));
  body.push(text(12, 124, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 10, fontFamily: SANS, fill: p.ink }));
  body.push(text(100, 124, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8.5, fill: p.muted }));
  body.push(text(Wc - 12, 124, clean(repo?.pushedAt).slice(0, 10) || "unrun", { size: 6.4, fill: p.muted, anchor: "end" }));
  body.push(text(12, 138, `${clean(repo?.language, "mixed")} · leg ${index + 1} of 4`, { size: 6.2, fill: p.muted }));
  return `${open(Wc, H, `${name}: leg ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Splits panel — 880 x 264, still */
export function renderSplitsPanel(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "SPLITS · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Six runners, one baton", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "SHARE", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 98 + i * 24;
    body.push(text(PAD, y + 10, ellipsise(clean(l.name), 130, 10).text, { size: 10, fill: p.ink }));
    body.push(line(180, y + 6, 180 + Math.max(4, (540 * pct) / 100), y + 6, i === 0 ? p.accent : i % 2 ? p.second : p.ink, 'stroke-width="6" opacity="0.8"'));
    body.push(circle(180 + Math.max(4, (540 * pct) / 100), y + 6, 3.4, p.ink));
    body.push(text(W - PAD, y + 10, `${pct}%`, { size: 9.5, fontFamily: SANS, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "no runners", { size: 11, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} runners · every split a real share`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} splits: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Lap log — 880 x 288, animated */
export function renderLapLog(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, `<style>.rl-cell{animation:rlc 6s ease-in-out infinite}@keyframes rlc{0%,100%{opacity:.5}50%{opacity:1}}</style>`, page(p, { H, label: "LAP LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Every lap on the clock", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "LAP 26", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "no laps timed", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    body.push(rect(44 + col * 15 + 2, 96 + row * 15 + 2, 11, 11, lvl ? levelFill(p.empty, p.accent, lvl) : p.empty, lvl ? `class="${lvl === 4 ? "rl-cell" : ""}"` : `stroke="${p.rule}"`));
  }));
  body.push(text(44, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT STREAK", `${num(profile, "streak")} days`], ["BEST STREAK", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(504, 127 + i * 44, v, { size: 17, fontFamily: SANS, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 laps · every lap a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} lap log: 26 weeks, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const RELAY_PANELS = [
  ["relay", renderRelay, W, 430],
  ["splits", renderSplits, W, 156],
  ["leg", renderLeg, 420, 148, true],
  ["splits-panel", renderSplitsPanel, W, 264],
  ["lap-log", renderLapLog, W, 288],
];
