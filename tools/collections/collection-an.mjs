/**
 * Collection AN — Deep Field.
 * Structure from the repo-galaxy reference: a spiral-field hero, an observation
 * strip, four nebula cards, a magnitude panel, a star log. Motion: slow spin.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#eef0fa", 0.9) : mix(c.surface, "#05040c", 0.95),
    panel: light ? "#ffffff" : mix(c.panel, "#0d0a1c", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.24 : 0.16),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.05 : 0.12),
  };
}

/* 1. Field — 880 x 430, animated */
export function renderField(profile = {}, theme = "midnight", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const repos = reposOf(profile).slice(0, 4);
  const cx = 560, cy = 226;
  const body = [GUARD, `<style>.df-spin{animation:dfspin 70s linear infinite;transform-origin:${cx}px ${cy}px}@keyframes dfspin{to{transform:rotate(360deg)}}.df-tw{animation:dftw 5s ease-in-out infinite}@keyframes dftw{0%,100%{opacity:.3}50%{opacity:1}}</style>`, page(p, { H, label: "DEEP FIELD · EXPOSURE 26", handle: handleOf(profile) })];

  for (let i = 0; i < 60; i += 1) {
    const x = 30 + ((i * 149.3) % 820);
    const y = 40 + ((i * 83.7) % 340);
    body.push(circle(x, y, i % 11 === 0 ? 1.4 : 0.8, p.muted, i % 7 === 0 ? 'class="df-tw"' : 'opacity="0.5"'));
  }
  body.push(`<g class="df-spin">`);
  for (let arm = 0; arm < 3; arm += 1) {
    for (let t = 0; t < 34; t += 1) {
      const a = t * 0.16 + arm * 2.094;
      const r = 18 + t * 7.2;
      const x = cx + r * Math.cos(a);
      const y = cy + r * 0.52 * Math.sin(a);
      body.push(circle(x, y, 0.8 + (t % 4) * 0.5, arm === 0 ? p.accent : p.second, `opacity="${0.25 + (34 - t) / 60}"`));
    }
  }
  body.push(`</g>`);
  body.push(circle(cx, cy, 12, p.accent, 'opacity="0.18"'));
  body.push(circle(cx, cy, 5, p.accent));

  repos.forEach((repo, i) => {
    const marks = [[430, 120], [690, 150], [620, 320], [800, 260]];
    const [x, y] = marks[i];
    body.push(circle(x, y, 5, p.ink));
    body.push(circle(x, y, 9, "none", `stroke="${p.accent}" opacity="0.4"`));
    body.push(text(x + 12, y + 3, ellipsise(clean(repo.name), 110, 8).text, { size: 8, fill: p.ink }));
  });

  body.push(text(PAD, 84, ellipsise(nameOf(profile), 420, 27).text, { size: 27, fontFamily: SANS, fill: p.ink }));
  body.push(text(PAD, 104, "DEEP FIELD · 26 WEEKS OF EXPOSURE", { size: 6.2, fill: p.muted, spacing: 1.8 }));
  body.push(text(PAD, 128, ellipsise(clean(profile?.bio, "a field, photographed"), 360, 10).text, { size: 10, fill: p.muted }));

  body.push(line(PAD, 372, W - PAD, 372, p.rule));
  [[`${grouped(yearTotal(profile))}`, "PHOTONS THIS YEAR"], [`${num(profile, "totalRepos")}`, "OBJECTS"], [`${formatCompact(num(profile, "totalStars"))}`, "MAGNITUDES"], [`${num(profile, "streak")} d`, "OPEN SHUTTER"]].forEach(([v, k], i) => {
    const x = PAD + i * 204;
    body.push(text(x, 398, v, { size: 18, fontFamily: SANS, fill: i === 0 ? p.accent : p.ink }));
    body.push(text(x, 412, k, { size: 6, fill: p.muted, spacing: 1.3 }));
  });
  return `${open(W, H, `${nameOf(profile)} deep field: ${yearTotal(profile)} contributions, ${num(profile, "totalRepos")} objects, ${num(profile, "totalStars")} magnitudes, ${num(profile, "streak")} day open shutter`)}${body.join("")}</svg>`;
}

/* 2. Observation — 880 x 156, still */
export function renderObserve(profile = {}, theme = "midnight", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no observation note"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "OBSERVATION · NIGHT 01", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 260, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 92 + i * 12, r, { size: 10, fill: p.muted })));
  body.push(text(PAD, 132, `${clean(profile?.location, "unlisted sky")} · ${clean(repo.name, "no subject")}`, { size: 8, fill: p.muted }));
  [["OBJECTS", `${num(profile, "totalRepos")}`], ["MAGNITUDE", `${formatCompact(num(profile, "totalStars"))}`], ["FILTERS", `${langsOf(profile).length}`], ["WATCHERS", `${formatCompact(num(profile, "followers"))}`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.6, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 98, v, { size: 13, fontFamily: SANS, fill: i === 1 ? p.accent : p.ink }));
  });
  body.push(text(350, 130, `best exposure ${num(profile, "bestStreak")} days · ${num(profile, "following")} following`, { size: 7.6, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} observation: ${clean(profile?.bio, "no bio")}, ${num(profile, "totalRepos")} objects, magnitude ${num(profile, "totalStars")}, ${langsOf(profile).length} filters, ${num(profile, "followers")} watchers`)}${body.join("")}</svg>`;
}

/* 3. Nebula — 420 x 148, still */
export function renderNebula(repo = {}, index = 0, theme = "midnight", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no plate note"), 320, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="8"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `rx="8" stroke="${p.rule}"`)];
  for (let i = 0; i < 4; i += 1) body.push(circle(42, 66, 10 + i * 7, index % 2 ? p.second : p.accent, 'opacity="0.1"'));
  body.push(circle(42, 66, 4, p.accent));
  body.push(text(74, 30, `PLATE ${String(index + 1).padStart(2, "0")}`, { size: 5.8, fill: p.muted, spacing: 1.5 }));
  body.push(text(Wc - 14, 30, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 100, 5.6).text, { size: 5.6, fill: p.muted, spacing: 1.2, anchor: "end" }));
  body.push(text(74, 56, ellipsise(name, 320, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(74, 74 + i * 12, r, { size: 9.5, fill: p.muted })));
  body.push(line(14, 106, Wc - 14, 106, p.rule));
  body.push(text(14, 124, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 10, fontFamily: SANS, fill: p.ink }));
  body.push(text(100, 124, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8.5, fill: p.muted }));
  body.push(text(Wc - 14, 124, clean(repo?.pushedAt).slice(0, 10) || "undated", { size: 6.4, fill: p.muted, anchor: "end" }));
  body.push(text(14, 138, `object ${index + 1} · ${clean(repo?.language, "mixed")}`, { size: 6.2, fill: p.muted }));
  return `${open(Wc, H, `${name}: plate ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Magnitudes — 880 x 264, still */
export function renderMagnitude(profile = {}, theme = "midnight", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "MAGNITUDES · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Brightness by filter", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "SHARE", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 98 + i * 24;
    body.push(circle(PAD + 5, y + 6, 2 + (pct / 100) * 6, i % 2 ? p.second : p.accent));
    body.push(text(PAD + 24, y + 10, ellipsise(clean(l.name), 140, 10).text, { size: 10, fill: p.ink }));
    body.push(line(200, y + 6, 720, y + 6, p.rule, 'opacity="0.4"'));
    body.push(rect(200, y, Math.max(3, (520 * pct) / 100), 11, i === 0 ? p.accent : p.second, 'opacity="0.8"'));
    body.push(text(W - PAD, y + 10, `${pct}%`, { size: 9.5, fontFamily: SANS, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "no filters measured", { size: 11, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} filters · every magnitude a real share`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} magnitudes: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Star log — 880 x 288, animated */
export function renderStarLog(profile = {}, theme = "midnight", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, `<style>.df-cell{animation:dfc 5.5s ease-in-out infinite}@keyframes dfc{0%,100%{opacity:.45}50%{opacity:1}}</style>`, page(p, { H, label: "STAR LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "One star per night, by exposure", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "FIELD 01", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "empty field", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    const x = 46 + col * 15 + 4;
    const y = 100 + row * 15 + 4;
    body.push(circle(x, y, lvl ? 1.6 + lvl * 1.2 : 1.2, lvl ? levelFill(p.empty, p.accent, lvl) : p.rule, lvl === 4 ? 'class="df-cell"' : ""));
  }));
  body.push(text(44, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT STREAK", `${num(profile, "streak")} days`], ["BEST STREAK", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(504, 127 + i * 44, v, { size: 17, fontFamily: SANS, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 stars · every star a real night", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} star log: 26 weeks, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const DEEP_FIELD_PANELS = [
  ["field", renderField, W, 430],
  ["observe", renderObserve, W, 156],
  ["nebula", renderNebula, 420, 148, true],
  ["magnitude", renderMagnitude, W, 264],
  ["star-log", renderStarLog, W, 288],
];
