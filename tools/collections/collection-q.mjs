/**
 * Collection Q — Orbit Chart.
 *
 * Structure ported from the Solar System reference: an orbital hero, an
 * observatory identity strip, four planet plaques, a spectral class panel and
 * a starfield log. The reference's planets are languages; here the orbit radius
 * and the planet size are that language's real share, the moons are real pinned
 * repositories, and the star count is the profile's own.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor, W, PAD, MONO, SANS, SERIF, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, path, text, label, open, GUARD, mosaic, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#eef0fa", 0.9) : mix(c.surface, "#05070f", 0.92),
    space: light ? mix(c.surface, "#eef0fa", 0.9) : mix(c.surface, "#05070f", 0.92),
    panel: light ? "#ffffff" : mix(c.panel, "#0a0e1a", 0.5),
    ink: c.ink,
    muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.22 : 0.16),
    accent: c.accent,
    second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.05 : 0.1),
  };
}

const MOTION = `<style>.o-dash{animation:odash 14s linear infinite}.o-twinkle{animation:otwinkle 5s ease-in-out infinite}
@keyframes odash{to{stroke-dashoffset:-800}}
@keyframes otwinkle{0%,100%{opacity:.25}50%{opacity:1}}</style>`;

const spark = (i) => {
  const x = ((i * 137.508) % 1) * 816 + 32;
  const y = ((i * 83.13) % 1) * 300 + 40;
  return { x, y };
};

/* ------------------------------------------------------------------ *
 * 1. Orbits — hero (880 x 480)
 * ------------------------------------------------------------------ */
export function renderOrbits(profile = {}, theme = "aurora", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 480;
  const cx = 300;
  const cy = 268;
  const langs = langsOf(profile).slice(0, 5);
  const all = langsOf(profile).slice(0, 6);
  const repos = reposOf(profile).slice(0, 6);

  const body = [GUARD, MOTION, page(p, { H, label: "ORBIT CHART · SYSTEM VIEW", handle: handleOf(profile) })];

  // Background stars, deterministic.
  for (let i = 0; i < 46; i += 1) {
    const s = spark(i + 1);
    if (s.x > 600 && s.y < 150) continue;
    body.push(circle(s.x, s.y, i % 7 === 0 ? 1.5 : 0.9, p.muted, i % 9 === 0 ? 'class="o-twinkle"' : 'opacity="0.5"'));
  }

  body.push(text(PAD, 88, ellipsise(nameOf(profile), 420, 32).text, { size: 32, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(PAD, 110, "THE STAR AT THE CENTRE · FIVE ORBITS", { size: 8, fill: p.accent, spacing: 2.4 }));

  // Sun: the avatar, ringed.
  body.push(circle(cx, cy, 72, p.accent, 'opacity="0.08"'));
  body.push(circle(cx, cy, 58, "none", `stroke="${p.accent}" stroke-width="0.8" opacity="0.5" stroke-dasharray="2 5"`));
  body.push(`<defs><clipPath id="sun"><circle cx="${cx}" cy="${cy}" r="46"/></clipPath></defs>`);
  body.push(circle(cx, cy, 46, p.panel));
  body.push(mosaic(profile?.avatarGrid, { x: cx - 16 * 2.88, y: cy - 16 * 2.88, cell: 2.88, clipId: "sun" }));
  body.push(circle(cx, cy, 46, "none", `stroke="${p.accent}" stroke-width="2"`));

  // Orbits: radius grows with orbit index, planet size = language share.
  const radii = [86, 134, 182, 230, 278];
  radii.forEach((rx, i) => {
    const ry = rx * 0.36;
    body.push(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry.toFixed(1)}" fill="none" stroke="${p.rule}" stroke-width="0.9" opacity="0.75"/>`);
    if (i < 3) {
      body.push(
        `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry.toFixed(1)}" fill="none" stroke="${p.second}" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="5 800" class="o-dash" opacity="0.9"/>`,
      );
    }
  });

  langs.forEach((lang, i) => {
    const rx = radii[i] || 278;
    const ry = rx * 0.36;
    const angle = -2.2 + i * 0.62;
    const x = cx + rx * Math.cos(angle);
    const y = cy + ry * Math.sin(angle);
    const pct = pctOf(lang, all);
    const r = 4 + (pct / 100) * 16;
    body.push(circle(x, y, r + 4, p.accent, 'opacity="0.12"'));
    body.push(circle(x, y, r, i === 0 ? p.accent : mix(p.accent, p.second, 0.25 + i * 0.16)));
    if (pct > 10) body.push(circle(x, y, r * 0.4, p.space, 'opacity="0.35"'));
    body.push(text(x, y - r - 7, ellipsise(clean(lang.name), 110, 9).text, { size: 9, fill: p.ink }));
    body.push(text(x, y - r - 17, `${pct}%`, { size: 7, fill: p.muted, spacing: 0.8 }));
  });

  // Moons: pinned repositories on the outer orbit.
  repos.forEach((repo, i) => {
    const angle = 0.4 + i * 0.36;
    const rx = 302;
    const x = cx + rx * Math.cos(angle);
    const y = cy + rx * 0.36 * Math.sin(angle);
    body.push(circle(x, y, 2.2, p.second));
  });

  // Register on the right.
  body.push(text(620, 92, "ORBITAL REGISTER", { size: 7, fill: p.muted, spacing: 2 }));
  body.push(line(620, 100, W - PAD, 100, p.rule));
  langs.forEach((lang, i) => {
    const y = 124 + i * 28;
    body.push(circle(626, y - 3, 4, i === 0 ? p.accent : mix(p.accent, p.second, 0.25 + i * 0.16)));
    body.push(text(640, y, ellipsise(clean(lang.name), 130, 10).text, { size: 10, fill: p.ink }));
    body.push(text(W - PAD, y, `${pctOf(lang, all)}%`, { size: 9.5, fill: p.muted, anchor: "end" }));
  });
  body.push(line(620, 272, W - PAD, 272, p.rule));
  body.push(text(620, 292, "MOONS IN ORBIT", { size: 6.5, fill: p.muted, spacing: 1.8 }));
  repos.slice(0, 4).forEach((repo, i) => {
    body.push(text(620, 310 + i * 16, ellipsise(clean(repo.name, "unnamed"), 200, 9).text, { size: 9, fill: p.ink }));
    body.push(text(W - PAD, 310 + i * 16, `★ ${formatCompact(Number(repo.stars) || 0)}`, { size: 8, fill: p.muted, anchor: "end" }));
  });

  body.push(line(PAD, 420, W - PAD, 420, p.rule));
  body.push(text(PAD, 442, `${grouped(yearTotal(profile))}`, { size: 20, family: SANS, weight: 700, fill: p.accent }));
  body.push(text(PAD + 74, 442, "OBSERVATIONS THIS YEAR", { size: 6.8, fill: p.muted, spacing: 1.6 }));
  body.push(text(PAD + 260, 442, `${num(profile, "totalRepos")} moons`, { size: 11, fill: p.ink }));
  body.push(text(PAD + 360, 442, `${formatCompact(num(profile, "totalStars"))} stars catalogued`, { size: 11, fill: p.ink }));
  body.push(text(W - PAD, 442, clean(profile?.location, "unlisted sky"), { size: 8.5, fill: p.muted, anchor: "end" }));

  return `${open(W, H, `${nameOf(profile)}: orbit chart. Languages ${langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ")}; ${num(profile, "totalRepos")} repositories, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 2. Observation log — identity (880 x 164), static
 * ------------------------------------------------------------------ */
export function renderLog(profile = {}, theme = "aurora", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 164;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no observation recorded"), 300, 10.5, 2);

  const body = [GUARD, page(p, { H, label: "OBSERVATION LOG · SESSION 01", handle: handleOf(profile) })];
  body.push(line(PAD, 58, W - PAD, 58, p.rule));
  body.push(text(PAD, 84, ellipsise(nameOf(profile), 260, 20).text, { size: 20, family: SANS, weight: 700, fill: p.ink }));
  bio.forEach((row, i) => body.push(text(PAD, 104 + i * 15, row, { size: 10.5, fill: p.muted })));
  body.push(text(PAD, 146, `observer · ${handleOf(profile)}`, { size: 8, fill: p.accent, spacing: 1 }));

  body.push(line(386, 58, 386, 148, p.rule));
  body.push(text(410, 76, "SITE", { size: 6.5, fill: p.muted, spacing: 1.8 }));
  body.push(text(410, 94, ellipsise(clean(profile?.location, "unlisted"), 200, 11).text, { size: 11, fill: p.ink }));
  body.push(text(410, 116, "TARGET", { size: 6.5, fill: p.muted, spacing: 1.8 }));
  body.push(text(410, 134, ellipsise(clean(repo.name, "no target"), 200, 11).text, { size: 11, fill: p.ink }));

  body.push(line(646, 58, 646, 148, p.rule));
  body.push(text(670, 76, "APERTURE", { size: 6.5, fill: p.muted, spacing: 1.8 }));
  body.push(text(670, 96, `${formatCompact(num(profile, "followers"))}`, { size: 18, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(670, 114, `followers · ${num(profile, "following")} following`, { size: 8.5, fill: p.muted }));
  body.push(text(670, 136, `${langsOf(profile).length} classes · ${num(profile, "bestStreak")} day best`, { size: 8.5, fill: p.muted }));

  return `${open(W, H, `${nameOf(profile)}: observation log. ${clean(profile?.bio, "no bio")}. Site ${clean(profile?.location, "unlisted")}, target ${clean(repo.name, "none")}, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. Planet plaque — card (420 x 152)
 * ------------------------------------------------------------------ */
export function renderPlaque(repo = {}, index = 0, theme = "aurora", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420;
  const H = 152;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no surface detail"), 250, 9.5, 2);
  const tint = index % 2 ? p.second : p.accent;

  const body = [
    GUARD,
    rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="10"'),
    rect(0.5, 0.5, Wc - 1, H - 1, "none", `rx="10" stroke="${p.rule}"`),
    text(18, 26, `PLANET ${String(index + 1).padStart(2, "0")}`, { size: 6.5, fill: p.muted, spacing: 1.8 }),
    text(Wc - 18, 26, ellipsise(clean(repo?.language, "UNCLASSIFIED").toUpperCase(), 130, 6.5).text, { size: 6.5, fill: p.muted, spacing: 1.4, anchor: "end" }),
    line(18, 34, Wc - 18, 34, p.rule),
  ];
  // Planet glyph with its orbit arc.
  body.push(circle(48, 68, 20, tint, 'opacity="0.14"'));
  body.push(circle(48, 68, 13, tint));
  body.push(`<ellipse cx="48" cy="68" rx="24" ry="7" fill="none" stroke="${p.ink}" stroke-width="1" opacity="0.45" transform="rotate(-18 48 68)"/>`);
  body.push(text(84, 58, ellipsise(name, 200, 17).text, { size: 17, family: SANS, weight: 700, fill: p.ink }));
  lines.forEach((row, i) => body.push(text(84, 74 + i * 12, row, { size: 9.5, fill: p.muted })));
  body.push(line(18, 108, Wc - 18, 108, p.rule, 'stroke-dasharray="2 3"'));
  body.push(text(18, 126, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 10, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(96, 126, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 9, fill: p.muted }));
  body.push(text(Wc - 18, 126, clean(repo?.pushedAt).slice(0, 10) || "unlogged", { size: 7, fill: p.muted, anchor: "end" }));
  body.push(text(18, 142, `mass ${formatCompact(Number(repo?.stars) || 0)} ★ · orbit ${index + 1} of 4`, { size: 6.5, fill: p.muted, spacing: 0.6 }));

  return `${open(Wc, H, `${name}: planet ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 4. Spectral class — skills (880 x 280)
 * ------------------------------------------------------------------ */
export function renderSpectrum(profile = {}, theme = "aurora", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 280;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);

  const body = [GUARD, MOTION, page(p, { H, label: "SPECTRAL CLASS · LANGUAGE LINES", handle: handleOf(profile) })];
  body.push(text(PAD, 76, "Read the spectrum, not the label", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 76, "SHARE OF CODE", { size: 6.8, fill: p.muted, spacing: 1.6, anchor: "end" }));

  const x0 = 168;
  const span = 592;
  for (let i = 0; i <= 4; i += 1) {
    const x = x0 + (span / 4) * i;
    body.push(line(x, 94, x, 226, p.rule, 'stroke-dasharray="1 5" opacity="0.6"'));
    body.push(text(x, 240, `${i * 25}%`, { size: 6.5, fill: p.muted, anchor: "middle" }));
  }
  langs.forEach((lang, i) => {
    const pct = pctOf(lang, all);
    const y = 106 + i * 22;
    body.push(circle(142, y + 7, 3.4, i === 0 ? p.accent : mix(p.accent, p.second, 0.2 + i * 0.15)));
    body.push(text(PAD, y + 11, ellipsise(clean(lang.name), 100, 10).text, { size: 10, fill: p.ink }));
    body.push(rect(x0, y + 1, Math.max(pct ? 4 : 0, (span * pct) / 100), 12, i === 0 ? p.accent : mix(p.accent, p.second, 0.15 + i * 0.13), 'rx="6" opacity="0.85"'));
    body.push(text(W - PAD, y + 11, `${pct}%`, { size: 9.5, family: SANS, weight: 700, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 130, "no spectral lines detected", { size: 11, fill: p.muted }));

  body.push(line(PAD, 258, W - PAD, 258, p.rule));
  body.push(text(PAD, 272, `${langs.length} classes · measured, not estimated`, { size: 7, fill: p.muted, spacing: 0.6 }));

  return `${open(W, H, `${nameOf(profile)}: spectral classes, ${langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ")}`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 5. Starfield — activity (880 x 320)
 * ------------------------------------------------------------------ */
export function renderStarfield(profile = {}, theme = "aurora", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 320;
  const weeks = weekRows(profile);
  const step = 15;
  const x0 = 46;
  const y0 = 104;

  const body = [GUARD, MOTION, page(p, { H, label: "STARFIELD · LAST 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 74, "One star per day, brightness by activity", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 74, "MAGNITUDE", { size: 6.8, fill: p.muted, spacing: 1.6, anchor: "end" }));

  if (!weeks.length) body.push(text(x0, y0 + 40, "no stars recorded", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => {
    week.forEach((level, row) => {
      const x = x0 + col * step + 5;
      const y = y0 + row * step + 5;
      const r = level === 0 ? 1.3 : 1.8 + level * 1.15;
      body.push(circle(x, y, r, level ? (level > 2 ? p.accent : p.second) : p.rule, level ? `opacity="${0.45 + level * 0.13}"` : ""));
      if (level > 2) body.push(circle(x, y, r + 4, p.accent, 'opacity="0.1"'));
      if (level === 4 && (col + row) % 6 === 0) body.push(circle(x, y, r + 2, p.accent, 'class="o-twinkle" opacity="0.3"'));
    });
  });
  body.push(text(x0, y0 + 7 * step + 18, "WEEK 1", { size: 6.5, fill: p.muted, spacing: 1.4 }));
  body.push(text(x0 + 26 * step, y0 + 7 * step + 18, "WEEK 26", { size: 6.5, fill: p.muted, spacing: 1.4, anchor: "end" }));

  body.push(line(500, 88, 500, 246, p.rule));
  [
    ["CURRENT STREAK", `${num(profile, "streak")} days`],
    ["BEST STREAK", `${num(profile, "bestStreak")} days`],
    ["THIS YEAR", `${grouped(yearTotal(profile))}`],
  ].forEach(([key, value], i) => {
    const y = 106 + i * 46;
    body.push(text(524, y, key, { size: 6.8, fill: p.muted, spacing: 1.6 }));
    body.push(text(524, y + 22, value, { size: 19, family: SANS, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(line(PAD, 282, W - PAD, 282, p.rule));
  body.push(text(PAD, 298, "26 weeks · 182 stars · every magnitude a real day", { size: 7, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)}: starfield of 26 weeks of contributions, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const ORBIT_CHART_PANELS = [
  ["orbits", renderOrbits, W, 480],
  ["log", renderLog, W, 164],
  ["plaque", renderPlaque, 420, 152, true],
  ["spectrum", renderSpectrum, W, 280],
  ["starfield", renderStarfield, W, 320],
];
