/**
 * Collection AB — Northern Band.
 * Structure from the aurora-signal reference: sky hero, field-note strip, four
 * star logs, a spectrum panel, a sky log. All-art redrawn.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, path, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#eef1f8", 0.9) : mix(c.surface, "#04070d", 0.93),
    panel: light ? "#ffffff" : mix(c.panel, "#0b1220", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.24 : 0.16),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.05 : 0.12),
  };
}

/* 1. Sky — 880 x 430 */
export function renderSky(profile = {}, theme = "aurora", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const langs = langsOf(profile).slice(0, 4);
  const body = [GUARD, `<style>.nb-band{animation:nbband 12s ease-in-out infinite}.nb-star{animation:nbstar 5s ease-in-out infinite}@keyframes nbband{0%,100%{opacity:.45;transform:translateY(2px)}50%{opacity:.95;transform:translateY(-3px)}}@keyframes nbstar{0%,100%{opacity:.3}50%{opacity:1}}</style>`, page(p, { H, label: "NORTHERN BAND · LAT 35.4", handle: handleOf(profile) })];

  for (let i = 0; i < 40; i += 1) {
    const x = 40 + ((i * 137.5) % 800);
    const y = 60 + ((i * 91.7) % 210);
    body.push(circle(x, y, i % 8 === 0 ? 1.4 : 0.9, p.muted, i % 7 === 0 ? 'class="nb-star"' : 'opacity="0.55"'));
  }
  // Three aurora ribbons, each a filled curve.
  [[0.1, 0.55, p.second], [0.22, 0.8, p.accent], [0.36, 0.35, mix(p.accent, p.second, 0.5)]].forEach(([at, op, fill], i) => {
    body.push(`<path d="M32 ${210 + i * 26} C150 ${140 + i * 20} 300 ${230 + i * 14} 440 ${178 + i * 18} S720 ${120 + i * 26} 848 ${196 + i * 16} L848 ${262 + i * 20} C700 ${220 + i * 22} 520 ${268 + i * 12} 360 ${238 + i * 20} S120 ${240 + i * 18} 32 ${276 + i * 22} Z" fill="${fill}" opacity="${op}" class="nb-band" style="animation-delay:-${i * 2}s"/>`);
  });
  // Ground.
  body.push(path("M32 330 q120 -34 240 0 q120 30 260 -6 q140 -30 316 6 v54 H32 Z", `fill="${mix(p.ink, p.empty, 0.45)}"`));

  body.push(text(PAD, 84, "THE NORTHERN BAND", { size: 6.4, fill: p.muted, spacing: 3 }));
  body.push(text(PAD, 130, ellipsise(nameOf(profile), 520, 30).text, { size: 30, fontFamily: SANS, fill: p.ink }));
  body.push(text(PAD, 152, ellipsise(clean(profile?.bio, "a signal from the north"), 560, 10.5).text, { size: 10.5, fill: p.muted }));
  body.push(text(W - PAD, 130, `${clean(profile?.location, "UNLISTED").toUpperCase()}`, { size: 7, fill: p.second, spacing: 1.8, anchor: "end" }));

  langs.forEach((l, i) => {
    const x = 96 + i * 200;
    body.push(text(x, 366, ellipsise(clean(l.name), 120, 9).text, { size: 9, fill: p.ink }));
    body.push(text(x, 382, `${pctOf(l, langsOf(profile).slice(0, 6))}% of the band`, { size: 7, fill: p.muted }));
  });
  body.push(text(W - PAD, 382, `${grouped(yearTotal(profile))} observations`, { size: 8, fill: p.muted, anchor: "end" }));
  body.push(text(W - PAD, 366, `${num(profile, "streak")} night streak`, { size: 8, fill: p.accent, anchor: "end" }));
  return `${open(W, H, `${nameOf(profile)} northern band: ${yearTotal(profile)} observations this year, ${num(profile, "streak")} night streak, ${num(profile, "totalRepos")} repositories, ${clean(profile?.location, "unlisted")}`)}${body.join("")}</svg>`;
}

/* 2. Field notes — 880 x 156 */
export function renderField(profile = {}, theme = "aurora", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no field notes"), 280, 10, 2);
  const body = [GUARD, page(p, { H, label: "FIELD NOTES · SESSION 01", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 280, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 92 + i * 12, r, { size: 10, fill: p.muted })));
  body.push(text(PAD, 132, `${num(profile, "followers")} following the band · ${num(profile, "following")} followed`, { size: 8, fill: p.muted }));
  [["SITE", clean(profile?.location, "unlisted")], ["TARGET", clean(repo.name, "—")], ["CLASSES", `${langsOf(profile).length}`], ["BEST", `${num(profile, "bestStreak")}d`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.8, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 96, ellipsise(v, 112, 11).text, { size: 11, fill: i === 0 ? p.accent : p.ink }));
  });
  body.push(text(350, 132, `${formatCompact(num(profile, "totalStars"))} stars catalogued · ${num(profile, "totalRepos")} objects`, { size: 8, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} field notes: ${clean(profile?.bio, "no bio")}, site ${clean(profile?.location, "unlisted")}, target ${clean(repo.name, "none")}, ${num(profile, "followers")} followers, ${num(profile, "bestStreak")} day best`)}${body.join("")}</svg>`;
}

/* 3. Star log — 420 x 148 */
export function renderStar(repo = {}, index = 0, theme = "aurora", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no reading"), 330, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="10"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `rx="10" stroke="${p.rule}"`)];
  body.push(circle(38, 44, 12, index % 2 ? p.second : p.accent, 'opacity="0.2"'));
  body.push(circle(38, 44, 5, index % 2 ? p.second : p.accent));
  body.push(text(60, 30, `OBJECT ${String(index + 1).padStart(2, "0")}`, { size: 5.8, fill: p.muted, spacing: 1.6 }));
  body.push(text(60, 56, ellipsise(name, 300, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(60, 74 + i * 12, r, { size: 9.5, fill: p.muted })));
  body.push(line(14, 104, Wc - 14, 104, p.rule));
  body.push(text(14, 122, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 120, 7).text, { size: 7, fill: p.accent, spacing: 1.2 }));
  body.push(text(Wc - 14, 122, `★ ${formatCompact(Number(repo?.stars) || 0)} · ${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8, fill: p.muted, anchor: "end" }));
  body.push(text(14, 138, clean(repo?.pushedAt).slice(0, 10) || "undated", { size: 6.2, fill: p.muted, opacity: 0.7 }));
  return `${open(Wc, H, `${name}: star log ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Spectrum — 880 x 264 */
export function renderBands(profile = {}, theme = "aurora", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "BAND SPECTRUM · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "What the band is made of", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "SHARE", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 94 + i * 25;
    body.push(text(PAD, y + 12, ellipsise(clean(l.name), 130, 10).text, { size: 10, fill: p.ink }));
    body.push(path(`M180 ${y + 3} h${Math.max(4, (560 * pct) / 100)} q0 12 -10 12 h-${Math.max(4, (560 * pct) / 100) - 10} Z`, `fill="${i === 0 ? p.accent : i % 2 ? p.second : mix(p.accent, p.second, 0.5)}" opacity="0.85"`));
    body.push(text(W - PAD, y + 12, `${pct}%`, { size: 9.5, fontFamily: SANS, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "no bands measured", { size: 11, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} bands · read from public code`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} band spectrum: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ") : "no languages"}, ${yearTotal(profile)} observations`)}${body.join("")}</svg>`;
}

/* 5. Sky log — 880 x 288 */
export function renderNightLog(profile = {}, theme = "aurora", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, `<style>.nb-cell{animation:nbcell 6s ease-in-out infinite}@keyframes nbcell{0%,100%{opacity:.55}50%{opacity:1}}</style>`, page(p, { H, label: "SKY LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Twenty-six weeks of night sky", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "LAT 35.4", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "no clear nights", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    const x = 44 + col * 15;
    const y = 96 + row * 15;
    body.push(rect(x + 2, y + 2, 11, 11, lvl ? levelFill(p.empty, p.accent, lvl) : p.empty, lvl ? `class="${lvl === 4 ? "nb-cell" : ""}"` : `stroke="${p.rule}"`));
  }));
  body.push(text(44, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT", `${num(profile, "streak")} nights`], ["BEST", `${num(profile, "bestStreak")} nights`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.4, fill: p.muted, spacing: 1.5 }));
    body.push(text(504, 127 + i * 44, v, { size: 18, fontFamily: SANS, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 nights · every cell a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} sky log: 26 weeks, ${num(profile, "streak")} night streak, ${num(profile, "bestStreak")} best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const NORTHERN_BAND_PANELS = [
  ["sky", renderSky, W, 430],
  ["field", renderField, W, 156],
  ["star", renderStar, 420, 148, true],
  ["bands", renderBands, W, 264],
  ["night-log", renderNightLog, W, 288],
];
