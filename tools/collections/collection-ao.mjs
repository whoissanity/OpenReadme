/**
 * Collection AO — Spotlight.
 * Structure from the showcase reference: a lit-stage hero, a playbill strip,
 * four programme cards, a cast panel, a stage log. Motion: light sweep.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, path, text, label, open, GUARD, mosaic, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#f2eee6", 0.9) : mix(c.surface, "#0a0806", 0.94),
    panel: light ? "#fffdf6" : mix(c.panel, "#161210", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.26 : 0.2),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

/* 1. Stage — 880 x 430, animated */
export function renderStage(profile = {}, theme = "satan", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const body = [GUARD, `<style>.sp-sweep{animation:spsweep 9s ease-in-out infinite;transform-origin:620px 24px}@keyframes spsweep{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}.sp-lamp{animation:splamp 4s ease-in-out infinite}@keyframes splamp{0%,100%{opacity:.35}50%{opacity:.7}}</style>`, page(p, { H, label: "SPOTLIGHT · ONE NIGHT ONLY", handle: handleOf(profile) })];

  body.push(rect(24, 40, 832, 300, p.empty, 'rx="4"'));
  for (let i = 0; i < 8; i += 1) body.push(rect(40 + i * 104, 40, 52, 300, p.panel, 'opacity="0.35"'));
  body.push(line(PAD, 302, W - PAD, 302, p.ink, 'stroke-width="1.4"'));

  // Light cone.
  body.push(`<g class="sp-sweep"><polygon points="600,34 700,34 780,308 340,308" fill="${p.accent}" opacity="0.13"/></g>`);
  body.push(circle(650, 40, 12, p.accent, 'class="sp-lamp"'));

  // Subject.
  body.push(`<defs><clipPath id="sp"><circle cx="440" cy="200" r="60"/></clipPath></defs>`);
  body.push(circle(440, 200, 62, p.accent, 'opacity="0.12"'));
  body.push(circle(440, 200, 60, p.panel));
  body.push(mosaic(profile?.avatarGrid, { x: 440 - 21.4 * 2.8, y: 200 - 21.4 * 2.8, cell: 2.8, clipId: "sp" }));
  body.push(circle(440, 200, 60, "none", `stroke="${p.accent}" stroke-width="1.6"`));
  body.push(`<ellipse cx="440" cy="306" rx="120" ry="14" fill="${p.accent}" opacity="0.12"/>`);

  body.push(text(W / 2, 84, ellipsise(nameOf(profile).toUpperCase(), 700, 30).text, { size: 30, fontFamily: SANS, weight: 700, fill: p.ink, spacing: 2.4, anchor: "middle" }));
  body.push(text(W / 2, 104, "IN THE SPOTLIGHT · 26 WEEKS", { size: 6, fill: p.accent, spacing: 2.4, anchor: "middle" }));
  body.push(text(W / 2, 338, ellipsise(clean(profile?.bio, "one night, one profile"), 640, 10.5).text, { size: 10.5, fill: p.muted, anchor: "middle" }));
  body.push(text(W / 2, 360, `${clean(profile?.location, "an unlisted stage")} · ${langsOf(profile).length} acts`, { size: 8, fill: p.muted, anchor: "middle" }));

  body.push(line(PAD, 388, W - PAD, 388, p.rule));
  [["PERFORMANCES", `${num(profile, "totalRepos")}`], ["APPLAUSE", `${formatCompact(num(profile, "followers"))}`], ["STARS", `${formatCompact(num(profile, "totalStars"))}`], ["ENCODES", grouped(yearTotal(profile))]].forEach(([k, v], i) => {
    const x = PAD + i * 204;
    body.push(text(x, 408, k, { size: 5.8, fill: p.muted, spacing: 1.4 }));
    body.push(text(x, 426, v, { size: 13, fontFamily: SANS, fill: i === 3 ? p.accent : p.ink }));
  });
  return `${open(W, H, `${nameOf(profile)} in the spotlight: ${yearTotal(profile)} contributions, ${num(profile, "totalRepos")} performances, ${num(profile, "followers")} applause, ${num(profile, "totalStars")} stars`)}${body.join("")}</svg>`;
}

/* 2. Playbill — 880 x 156, still */
export function renderPlaybill(profile = {}, theme = "satan", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no playbill copy"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "PLAYBILL", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 260, 18).text, { size: 18, fontFamily: SANS, weight: 700, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 94 + i * 12, r, { size: 10, fill: p.muted })));
  body.push(text(PAD, 134, `${clean(profile?.location, "unlisted theatre")} · ${clean(repo.name, "no lead role")}`, { size: 8, fill: p.muted }));
  [["ACTS", `${langsOf(profile).length}`], ["SEATS", `${formatCompact(num(profile, "followers"))}`], ["BEST", `${num(profile, "bestStreak")}d`], ["RUN", `${num(profile, "streak")}d`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.6, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 98, v, { size: 13, fontFamily: SANS, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(350, 130, `${num(profile, "totalRepos")} performances · ${num(profile, "following")} following`, { size: 7.6, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} playbill: ${clean(profile?.bio, "no bio")}, ${langsOf(profile).length} acts, ${num(profile, "followers")} seats, best ${num(profile, "bestStreak")} days, ${clean(profile?.location, "unlisted theatre")}`)}${body.join("")}</svg>`;
}

/* 3. Programme — 420 x 148, still */
export function renderProgramme(repo = {}, index = 0, theme = "satan", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no programme note"), 330, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="2"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(text(14, 26, `ACT ${String(index + 1).padStart(2, "0")}`, { size: 5.8, fill: p.muted, spacing: 1.5 }));
  body.push(text(Wc - 14, 26, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 100, 5.6).text, { size: 5.6, fill: p.muted, spacing: 1.2, anchor: "end" }));
  body.push(line(14, 34, Wc - 14, 34, p.ink, 'stroke-width="0.8"'));
  body.push(text(14, 62, ellipsise(name, 380, 19).text, { size: 19, fontFamily: SANS, weight: 700, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(14, 80 + i * 12, r, { size: 9.5, fill: p.muted })));
  body.push(text(14, 116, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 10, fontFamily: SANS, fill: p.accent }));
  body.push(text(100, 116, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8.5, fill: p.muted }));
  body.push(text(Wc - 14, 116, clean(repo?.pushedAt).slice(0, 10) || "undated", { size: 6.4, fill: p.muted, anchor: "end" }));
  body.push(text(14, 134, `${clean(repo?.language, "mixed")} · act ${index + 1} of 4`, { size: 6.2, fill: p.muted }));
  return `${open(Wc, H, `${name}: programme ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Cast — 880 x 264, still */
export function renderCast(profile = {}, theme = "satan", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "CAST · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Cast, in order of billing", { size: 15, fontFamily: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "SHARE", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 98 + i * 24;
    body.push(text(PAD, y + 10, `0${i + 1}`, { size: 6.6, fill: p.accent }));
    body.push(text(PAD + 26, y + 10, ellipsise(clean(l.name), 140, 10).text, { size: 10, fill: p.ink }));
    body.push(line(210, y + 7, 210 + (500 * pct) / 100, y + 7, i % 2 ? p.second : p.accent, 'stroke-width="4" opacity="0.8"'));
    body.push(text(W - PAD, y + 10, `${pct}%`, { size: 9.5, fontFamily: SANS, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "no cast billed", { size: 11, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} players · ${grouped(yearTotal(profile))} encores`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} cast: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Stage log — 880 x 288, still */
export function renderStageLog(profile = {}, theme = "satan", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, `<style>.sp-cell{animation:spcell 5.5s ease-in-out infinite}@keyframes spcell{0%,100%{opacity:.55}50%{opacity:1}}</style>`, page(p, { H, label: "STAGE LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Every night the lights were on", { size: 15, fontFamily: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "RUN 01", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "dark stage", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    body.push(circle(50 + col * 15, 104 + row * 15, lvl ? 2.4 + lvl * 0.9 : 1.6, lvl ? levelFill(p.empty, p.accent, lvl) : p.empty, lvl ? (lvl === 4 ? 'class="sp-cell"' : "") : `stroke="${p.rule}"`));
  }));
  body.push(text(44, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT RUN", `${num(profile, "streak")} days`], ["BEST RUN", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(504, 127 + i * 44, v, { size: 17, fontFamily: SANS, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 nights · every light a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} stage log: 26 weeks, ${num(profile, "streak")} day run, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const SPOTLIGHT_PANELS = [
  ["stage", renderStage, W, 430],
  ["playbill", renderPlaybill, W, 156],
  ["programme", renderProgramme, 420, 148, true],
  ["cast", renderCast, W, 264],
  ["stage-log", renderStageLog, W, 288],
];
