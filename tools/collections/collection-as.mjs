/**
 * Collection AS — Star Run.
 * Structure from the space-shooter reference: a formation hero, a pilot strip,
 * four ship cards, a weapon panel, a formation log. Motion: lasers.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, path, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#eef0f8", 0.9) : mix(c.surface, "#05060e", 0.95),
    panel: light ? "#ffffff" : mix(c.panel, "#0d1020", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.24 : 0.16),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.05 : 0.12),
  };
}

/* 1. Formation — 880 x 430, animated */
export function renderFormation(profile = {}, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const totals = weekRows(profile);
  const body = [GUARD, `<style>.st-laser{animation:stlaser 1.8s linear infinite}@keyframes stlaser{to{stroke-dashoffset:-120}}.st-foe{animation:stfoe 5s ease-in-out infinite}@keyframes stfoe{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}</style>`, page(p, { H, label: "STAR RUN · WAVE 01", handle: handleOf(profile) })];

  for (let i = 0; i < 50; i += 1) {
    body.push(circle(30 + ((i * 151) % 820), 40 + ((i * 89) % 300), i % 9 === 0 ? 1.4 : 0.8, p.muted, 'opacity="0.55"'));
  }
  // Enemy formation: 26 real weeks, four rows.
  const cells = weekRows(profile).flat();
  const cols = 13;
  cells.slice(0, 26).forEach((level, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = 120 + col * 48;
    const y = 96 + row * 44;
    body.push(rect(x, y, 22, 16, level > 2 ? p.accent : p.second, `rx="3" opacity="${level ? 0.9 : 0.3}"`));
    body.push(text(x + 11, y + 12, `${level}`, { size: 6, fill: p.panel, anchor: "middle" }));
  });
  body.push(`<g class="st-foe"><rect x="0" y="0" width="0" height="0"/></g>`);

  // Player.
  body.push(path("M440 330 l16 26 l-32 0 Z", `fill="${p.ink}"`));
  body.push(rect(432, 352, 16, 6, p.accent, 'rx="2"'));
  body.push(line(440, 330, 440, 250, p.accent, 'stroke-width="2" stroke-dasharray="6 10" class="st-laser"'));
  body.push(line(424, 340, 396, 276, p.accent, 'stroke-width="1.4" stroke-dasharray="5 12" class="st-laser" style="animation-delay:-.4s"'));
  body.push(line(456, 340, 484, 276, p.accent, 'stroke-width="1.4" stroke-dasharray="5 12" class="st-laser" style="animation-delay:-.9s"'));

  body.push(text(PAD, 78, ellipsise(nameOf(profile), 420, 24).text, { size: 24, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 78, `SCORE ${grouped(yearTotal(profile))}`, { size: 6.4, fill: p.accent, spacing: 1.6, anchor: "end" }));
  body.push(text(W - PAD, 96, `${num(profile, "streak")} day streak · wave 26`, { size: 7.2, fill: p.muted, anchor: "end" }));

  body.push(line(PAD, 386, W - PAD, 386, p.rule));
  [[`${num(profile, "totalRepos")}`, "FOES"], [`${num(profile, "bestStreak")} d`, "BEST WAVE"], [`${formatCompact(num(profile, "totalStars"))}`, "STARS BANKED"], [`${num(profile, "followers")}`, "PILOTS"]].forEach(([v, k], i) => {
    const x = PAD + i * 204;
    body.push(text(x, 410, v, { size: 15, fontFamily: SANS, fill: i === 1 ? p.accent : p.ink }));
    body.push(text(x, 424, k, { size: 5.8, fill: p.muted, spacing: 1.3 }));
  });
  return `${open(W, H, `${nameOf(profile)} star run: score ${yearTotal(profile)}, ${num(profile, "totalRepos")} foes, best wave ${num(profile, "bestStreak")} days, ${num(profile, "followers")} pilots`)}${body.join("")}</svg>`;
}

/* 2. Pilot — 880 x 156, still */
export function renderPilot(profile = {}, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no flight log"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "PILOT CARD", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 260, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 92 + i * 12, r, { size: 10, fill: p.muted })));
  body.push(text(PAD, 132, `${clean(profile?.location, "unlisted sector")} · ${clean(repo.name, "no flagship")}`, { size: 8, fill: p.muted }));
  [["FOES", `${num(profile, "totalRepos")}`], ["WAVE", `${num(profile, "bestStreak")}`], ["POWER", `${langsOf(profile).length}`], ["CREW", `${formatCompact(num(profile, "followers"))}`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.6, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 98, v, { size: 13, fontFamily: SANS, fill: i === 1 ? p.accent : p.ink }));
  });
  body.push(text(350, 130, `${grouped(yearTotal(profile))} score · ${num(profile, "streak")} day run`, { size: 7.6, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} pilot card: ${clean(profile?.bio, "no bio")}, ${num(profile, "totalRepos")} foes, wave ${num(profile, "bestStreak")}, ${num(profile, "followers")} crew`)}${body.join("")}</svg>`;
}

/* 3. Ship — 420 x 148, still */
export function renderShip(repo = {}, index = 0, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no flight note"), 300, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="6"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(path(`M42 90 l14 -26 l14 26 Z`, `fill="${index % 2 ? p.second : p.accent}"`));
  body.push(rect(50, 90, 12, 5, p.ink, 'rx="2"'));
  body.push(text(76, 30, `SHIP ${String(index + 1).padStart(2, "0")}`, { size: 5.8, fill: p.muted, spacing: 1.5 }));
  body.push(text(Wc - 14, 30, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 100, 5.6).text, { size: 5.6, fill: p.muted, spacing: 1.2, anchor: "end" }));
  body.push(text(76, 56, ellipsise(name, 320, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(76, 74 + i * 12, r, { size: 9.5, fill: p.muted })));
  body.push(line(14, 106, Wc - 14, 106, p.rule));
  body.push(text(14, 124, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 10, fontFamily: SANS, fill: p.ink }));
  body.push(text(100, 124, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8.5, fill: p.muted }));
  body.push(text(Wc - 14, 124, clean(repo?.pushedAt).slice(0, 10) || "in dock", { size: 6.4, fill: p.muted, anchor: "end" }));
  body.push(text(14, 138, `${clean(repo?.language, "mixed")} · ship ${index + 1} of 4`, { size: 6.2, fill: p.muted }));
  return `${open(Wc, H, `${name}: ship ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Weapons — 880 x 264, still */
export function renderWeapons(profile = {}, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "WEAPONS · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Weapons online", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "CHARGE", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 98 + i * 24;
    body.push(text(PAD, y + 10, ellipsise(clean(l.name), 130, 10).text, { size: 10, fill: p.ink }));
    body.push(rect(184, y, 460, 12, p.empty, 'rx="6"'));
    body.push(rect(184, y, Math.max(4, (460 * pct) / 100), 12, i === 0 ? p.accent : p.second, 'rx="6"'));
    body.push(text(W - PAD, y + 10, `${pct}%`, { size: 9.5, fontFamily: SANS, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "no weapons online", { size: 11, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} weapons · every charge a real share`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} weapons: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Formation log — 880 x 288, still */
export function renderFormationLog(profile = {}, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, `<style>.st-cell{animation:stc 6s ease-in-out infinite}@keyframes stc{0%,100%{opacity:.45}50%{opacity:1}}</style>`, page(p, { H, label: "FORMATION LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Waves cleared", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "WAVE 26", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "no waves", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    body.push(rect(46 + col * 15 + 2, 96 + row * 15 + 2, 11, 11, lvl ? levelFill(p.empty, p.accent, lvl) : p.empty, lvl ? `class="${lvl === 4 ? "st-cell" : ""}"` : `stroke="${p.rule}"`));
  }));
  body.push(text(44, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT STREAK", `${num(profile, "streak")} days`], ["BEST WAVE", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(504, 127 + i * 44, v, { size: 17, fontFamily: SANS, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 waves · every wave a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} formation log: 26 weeks, ${num(profile, "streak")} day streak, best wave ${num(profile, "bestStreak")}, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const STAR_RUN_PANELS = [
  ["formation", renderFormation, W, 430],
  ["pilot", renderPilot, W, 156],
  ["ship", renderShip, 420, 148, true],
  ["weapons", renderWeapons, W, 264],
  ["formation-log", renderFormationLog, W, 288],
];
