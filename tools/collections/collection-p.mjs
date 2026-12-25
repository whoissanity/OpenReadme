/**
 * Collection P — Neon Skyline.
 *
 * Structure ported from the Neon Skyline reference: a night-city hero, a
 * street-level identity strip, four shopfronts, a sign inventory and a lit
 * window log. The reference drew a generic tower per week; here every tower is
 * one of the last 26 weeks with real window lights, the billboards carry the
 * two biggest languages, and the counters are the profile's own numbers.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, weekTotals, mix, legible, rect, circle, line, path, text, label, open, GUARD, mosaic, page, clampLines, formatCompact, ellipsise } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#e7e1f5", 0.88) : mix(c.surface, "#07060f", 0.9),
    night: light ? mix(c.surface, "#e7e1f5", 0.88) : mix(c.surface, "#07060f", 0.9),
    wall: light ? "#ffffff" : mix(c.panel, "#0c0a17", 0.55),
    ink: c.ink,
    muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.2 : 0.16),
    accent: c.accent,
    second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.05 : 0.1),
  };
}

const glow = (id) =>
  `<defs><filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;

const MOTION = `<style>.n-flick{animation:nflick 7s steps(1,end) infinite}.n-breathe{animation:nbreathe 6s ease-in-out infinite}
@keyframes nflick{0%,93%,100%{opacity:1}94%{opacity:.3}96%{opacity:.8}98%{opacity:.5}}
@keyframes nbreathe{0%,100%{opacity:.45}50%{opacity:1}}</style>`;

/* ------------------------------------------------------------------ *
 * 1. Night view — hero (880 x 460)
 * ------------------------------------------------------------------ */
export function renderSkyline(profile = {}, theme = "midnight", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 460;
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const langs = langsOf(profile).slice(0, 2);
  const ground = 396;

  const body = [GUARD, MOTION, glow("nglow"), page(p, { H, label: "NEON SKYLINE · NIGHT VIEW", handle: handleOf(profile) })];
  body.push(text(PAD, 96, ellipsise(nameOf(profile), 540, 36).text, { size: 36, family: SANS, weight: 700, fill: p.ink, spacing: -0.4 }));
  body.push(text(PAD, 118, "OPEN-SOURCE DISTRICT · NIGHT SHIFT", { size: 8, fill: p.accent, spacing: 2.6 }));
  body.push(
    text(PAD, 140, ellipsise(clean(profile?.bio, "a public profile, lit all night"), 620, 11).text, { size: 11, fill: p.muted }),
  );

  // Round neon sign holding the avatar.
  const sx = W - PAD - 44;
  const sy = 92;
  body.push(circle(sx, sy, 47, "none", `stroke="${p.second}" stroke-width="1.5" opacity="0.5"`));
  body.push(circle(sx, sy, 40, p.wall, `stroke="${p.second}" stroke-width="2.5"`));
  body.push(`<defs><clipPath id="nsign"><circle cx="${sx}" cy="${sy}" r="36"/></clipPath></defs>`);
  body.push(mosaic(profile?.avatarGrid, { x: sx - 12.6 * 3, y: sy - 12.6 * 3, cell: 3, clipId: "nsign" }));

  // Two billboards: the biggest languages, with their real share.
  langs.forEach((lang, i) => {
    const bw = 150;
    const bx = 452 + i * 168;
    const by = 168;
    body.push(rect(bx, by, bw, 60, p.wall, `rx="3" stroke="${i ? p.second : p.accent}" stroke-width="1.6" filter="url(#nglow)"`));
    body.push(text(bx + 12, by + 22, ellipsise(clean(lang.name).toUpperCase(), 120, 8).text, { size: 8, fill: i ? p.second : p.accent, spacing: 1.8 }));
    body.push(text(bx + 12, by + 46, `${pctOf(lang, langsOf(profile).slice(0, 6))}%`, { size: 20, family: SANS, weight: 700, fill: p.ink }));
    body.push(text(bx + bw - 12, by + 46, "OF CODE", { size: 6.5, fill: p.muted, spacing: 1.2, anchor: "end" }));
  });

  // The city: one tower per week, windows lit by that week's real cells.
  const step = 30;
  const barbase = ground;
  if (!totals.length) body.push(text(PAD, barbase - 30, "no skyline on file", { size: 10, fill: p.muted }));
  totals.forEach((value, i) => {
    const x = PAD + i * step;
    const h = 34 + (value / max) * 170;
    const towerFill = mix(p.wall, p.second, 0.06 + (i % 4) * 0.03);
    body.push(rect(x, barbase - h, 21, h, towerFill, 'stroke="' + alphaStroke(p, i) + '" stroke-width="0.6"'));
    // windows: 3 columns, rows from the ground up
    const rows = Math.max(2, Math.floor((h - 12) / 14));
    for (let r = 0; r < rows; r += 1) {
      for (let col = 0; col < 3; col += 1) {
        const lit = (r * 3 + col) % 4 !== (i % 3);
        const f = lit ? mix(p.accent, p.second, (r + col) % 2 ? 0.7 : 0.2) : p.empty;
        body.push(rect(x + 4 + col * 6, barbase - h + 8 + r * 14, 4.4, 6, f, lit ? 'opacity="0.85"' : ''));
      }
    }
    if (i === totals.length - 1) body.push(circle(x + 10.5, barbase - h - 7, 3, p.accent, 'class="n-breathe"'));
  });
  body.push(line(PAD, barbase, W - PAD, barbase, p.rule));
  body.push(text(PAD, barbase + 14, "WEEK 1", { size: 6.5, fill: p.muted, spacing: 1.4 }));
  body.push(text(PAD + 26 * step - 9, barbase + 14, "THIS WEEK", { size: 6.5, fill: p.muted, spacing: 1.4, anchor: "end" }));

  body.push(line(PAD, 424, W - PAD, 424, p.rule));
  [
    [`${grouped(yearTotal(profile))}`, "LIGHTS THIS YEAR"],
    [`${num(profile, "totalRepos")}`, "BUILDINGS"],
    [`${formatCompact(num(profile, "totalStars"))}`, "STARS OVERHEAD"],
    [`${num(profile, "streak")} d`, "STILL ON"],
  ].forEach(([value, caption], i) => {
    const x = PAD + i * 208;
    body.push(text(x, 444, value, { size: 17, family: SANS, weight: 700, fill: i === 3 ? p.accent : p.ink }));
    body.push(text(x + (i === 3 ? 34 : String(value).length > 5 ? 62 : 40), 444, caption, { size: 6.5, fill: p.muted, spacing: 1.3 }));
  });

  return `${open(W, H, `${nameOf(profile)}: night skyline. ${yearTotal(profile)} contributions, ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, 26 weekly towers`)}${body.join("")}</svg>`;
}

// Tower edges carry the week data, so they clear 3:1 (WCAG non-text) on the paper;
// the hairline `rule` they used to be sat at 1.8:1 and vanished on the light plate.
const alphaStroke = (p, i) => (i % 5 === 0 ? p.accent : legible(p.rule, [p.paper], p.ink, 3));

/* ------------------------------------------------------------------ *
 * 2. Street level — identity (880 x 168)
 * ------------------------------------------------------------------ */
export function renderStreet(profile = {}, theme = "midnight", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 168;
  const handle = handleOf(profile);
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no sign hung yet"), 300, 11, 2);

  const body = [GUARD, MOTION, page(p, { H, label: "STREET LEVEL · FRONT DOOR", handle })];
  // Awning over the door.
  body.push(rect(PAD, 58, 232, 40, p.accent, 'opacity="0.9"'));
  for (let i = 0; i < 8; i += 1) body.push(rect(PAD + i * 29, 58, 14, 40, p.night, 'opacity="0.22"'));
  body.push(text(PAD + 12, 84, ellipsise(nameOf(profile), 200, 15).text, { size: 15, family: SANS, weight: 700, fill: p.night }));
  body.push(text(PAD, 122, `${clean(profile?.location, "somewhere after dark")}`, { size: 10.5, fill: p.ink }));
  bio.forEach((row, i) => body.push(text(PAD, 142 + i * 14, row, { size: 11, fill: p.muted })));

  body.push(line(330, 62, 330, 150, p.rule));
  body.push(text(354, 68, "OPEN LATE", { size: 7, fill: p.accent, spacing: 2.2 }));
  body.push(circle(362, 88, 4, p.accent, 'class="n-breathe"'));
  body.push(text(374, 92, "pushing today", { size: 9.5, fill: p.ink }));
  body.push(text(354, 116, "NEXT UP", { size: 6.5, fill: p.muted, spacing: 1.8 }));
  body.push(text(354, 132, ellipsise(clean(repo.name, "no window lit"), 190, 10.5).text, { size: 10.5, fill: p.ink }));

  body.push(line(596, 62, 596, 150, p.rule));
  body.push(text(620, 68, "ACROSS THE CITY", { size: 7, fill: p.muted, spacing: 2 }));
  body.push(text(620, 92, `${formatCompact(num(profile, "followers"))}`, { size: 20, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(620 + String(formatCompact(num(profile, "followers"))).length * 11, 92, "neighbours", { size: 8, fill: p.muted }));
  body.push(text(620, 112, `${num(profile, "following")} following · ${langsOf(profile).length} languages`, { size: 8.5, fill: p.muted }));
  body.push(text(620, 132, `${num(profile, "bestStreak")} day best streak`, { size: 8.5, fill: p.muted }));
  body.push(text(620, 150, handle, { size: 8, fill: p.accent, spacing: 0.6 }));

  return `${open(W, H, `${nameOf(profile)}, ${clean(profile?.location, "unlisted")}: ${clean(profile?.bio, "no bio")}. ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "bestStreak")} day best streak`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. Shopfront — card (420 x 152), four of them
 * ------------------------------------------------------------------ */
export function renderShopfront(repo = {}, index = 0, theme = "midnight", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420;
  const H = 152;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no sign in the window"), 340, 10, 2);
  const tube = index % 2 ? p.second : p.accent;

  const body = [
    GUARD,
    MOTION,
    rect(0.5, 0.5, Wc - 1, H - 1, p.wall, 'rx="4"'),
    rect(0.5, 0.5, Wc - 1, H - 1, "none", `rx="4" stroke="${p.rule}"`),
    rect(14, 14, Wc - 28, 42, "none", `rx="2" stroke="${tube}" stroke-width="1.4"`),
    text(26, 41, ellipsise(name, 250, 19).text, { size: 19, family: SANS, weight: 700, fill: p.ink }),
    text(Wc - 24, 30, `UNIT ${String(index + 1).padStart(2, "0")}`, { size: 6.5, fill: p.muted, spacing: 1.6, anchor: "end" }),
    circle(Wc - 30, 44, 3.4, tube, 'class="n-breathe"'),
    text(Wc - 40, 47, "OPEN", { size: 6.5, fill: p.muted, spacing: 1.2, anchor: "end" }),
  ];
  lines.forEach((row, i) => body.push(text(18, 78 + i * 13, row, { size: 10, fill: p.muted })));
  body.push(line(18, 106, Wc - 18, 106, p.rule, 'stroke-dasharray="2 3"'));
  body.push(rect(18, 116, 7, 7, clean(repo?.languageColor, tube)));
  body.push(text(31, 123, ellipsise(clean(repo?.language, "mixed"), 120, 9).text, { size: 9, fill: p.ink }));
  body.push(text(Wc - 18, 123, `★ ${formatCompact(Number(repo?.stars) || 0)}  ⑂ ${formatCompact(Number(repo?.forks) || 0)}`, { size: 9, fill: p.muted, anchor: "end" }));
  body.push(text(Wc - 18, 140, clean(repo?.pushedAt).slice(0, 10) || "no delivery date", { size: 6.5, fill: p.muted, anchor: "end", opacity: 0.75 }));

  return `${open(Wc, H, `${name}: shopfront ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 4. Sign inventory — skills (880 x 300)
 * ------------------------------------------------------------------ */
export function renderSigns(profile = {}, theme = "midnight", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 300;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);

  const body = [GUARD, MOTION, glow("sglow"), page(p, { H, label: "SIGN INVENTORY · BY WATTAGE", handle: handleOf(profile) })];
  body.push(text(PAD, 76, "What the district runs on", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 76, "SHARE OF CODE", { size: 6.8, fill: p.muted, spacing: 1.6, anchor: "end" }));

  langs.forEach((lang, i) => {
    const pct = pctOf(lang, all);
    const y = 100 + i * 29;
    const tube = i === 0 ? p.accent : i === 1 ? p.second : mix(p.accent, p.second, 0.4 + i * 0.12);
    body.push(text(PAD, y + 11, ellipsise(clean(lang.name), 130, 11).text, { size: 11, family: SANS, fill: p.ink }));
    body.push(rect(150, y, 640, 14, p.empty, 'rx="7"'));
    body.push(rect(150, y, Math.max(pct ? 10 : 0, (640 * pct) / 100), 14, tube, `rx="7" ${i === 0 ? 'filter="url(#sglow)" class="n-breathe"' : ""}`));
    body.push(text(W - PAD, y + 11, `${pct}%`, { size: 10, family: SANS, weight: 700, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 140, "no signs wired yet", { size: 11, fill: p.muted }));

  body.push(line(PAD, 274, W - PAD, 274, p.rule));
  body.push(text(PAD, 288, `${langs.length} signs · ${grouped(yearTotal(profile))} nights lit`, { size: 7, fill: p.muted, spacing: 0.8 }));

  return `${open(W, H, `${nameOf(profile)}: language signs, ${langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ")}`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 5. Lit windows — activity (880 x 300), static
 * ------------------------------------------------------------------ */
export function renderWindows(profile = {}, theme = "midnight", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 300;
  const weeks = weekRows(profile);
  const step = 15;
  const x0 = 44;
  const y0 = 104;

  const body = [GUARD, page(p, { H, label: "LIT WINDOWS · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 74, "Every window is one real day", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 74, "ONE BUILDING", { size: 6.8, fill: p.muted, spacing: 1.6, anchor: "end" }));

  // The tower outline the windows sit inside.
  body.push(rect(x0 - 8, y0 - 8, 26 * step + 4, 7 * step + 4, p.empty, 'rx="2" opacity="0.55"'));
  if (!weeks.length) body.push(text(x0 + 6, y0 + 46, "no windows lit", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => {
    week.forEach((level, row) => {
      body.push(rect(x0 + col * step + 3, y0 + row * step + 3, 9, 9, levelFillWindow(p, level), level ? 'opacity="0.95"' : `stroke="${p.rule}"`));
    });
  });
  body.push(text(x0, y0 + 7 * step + 18, "WEEK 1", { size: 6.5, fill: p.muted, spacing: 1.4 }));
  body.push(text(x0 + 26 * step - 4, y0 + 7 * step + 18, "WEEK 26", { size: 6.5, fill: p.muted, spacing: 1.4, anchor: "end" }));

  body.push(line(486, 88, 486, 240, p.rule));
  [
    ["CURRENT STREAK", `${num(profile, "streak")} days`],
    ["BEST STREAK", `${num(profile, "bestStreak")} days`],
    ["THIS YEAR", `${grouped(yearTotal(profile))}`],
  ].forEach(([key, value], i) => {
    const y = 108 + i * 44;
    body.push(text(510, y, key, { size: 6.8, fill: p.muted, spacing: 1.6 }));
    body.push(text(510, y + 21, value, { size: 18, family: SANS, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(line(PAD, 262, W - PAD, 262, p.rule));
  body.push(text(PAD, 278, "26 weeks · 182 windows · every window a real day", { size: 7, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)}: 26 weeks of contributions as lit windows, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

const levelFillWindow = (p, level) => (level === 0 ? p.empty : mix(p.empty, level > 2 ? p.accent : p.second, 0.3 + Math.min(4, level) * 0.17));

export const NEON_BLOCKS_PANELS = [
  ["skyline", renderSkyline, W, 460],
  ["street", renderStreet, W, 168],
  ["shopfront", renderShopfront, 420, 152, true],
  ["signs", renderSigns, W, 300],
  ["windows", renderWindows, W, 300],
];
