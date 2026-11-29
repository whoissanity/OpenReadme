/**
 * Collection Y — Weather Window.
 *
 * Structure ported from the Living Scene reference: a window hero, a windowsill
 * identity strip, four seed packets, a garden-bed panel and a plot log. The
 * reference showed the sky over a location; here the sky is a drawing, not a
 * live feed, and every plant on the sill is a language with its real share.
 * Nothing claims to be real-time weather.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, path, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#f2eee6", 0.9) : mix(c.surface, "#0a0b09", 0.9),
    room: light ? mix(c.surface, "#f2eee6", 0.9) : mix(c.surface, "#0a0b09", 0.9),
    frame: light ? "#fbf7ee" : mix(c.panel, "#16180f", 0.55),
    ink: c.ink,
    muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.22 : 0.18),
    accent: c.accent,
    second: c["accent-2"],
    skyA: light ? mix(c.surface, "#cfe3ef", 0.6) : mix(c.surface, "#132338", 0.55),
    skyB: light ? mix(c.surface, "#f6dfc6", 0.7) : mix(c.surface, "#221a2c", 0.5),
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

const MOTION = `<style>.ww-cloud{animation:wwcloud 38s linear infinite}.ww-sway{animation:wwsway 7s ease-in-out infinite}.ww-sun{animation:wwsun 9s ease-in-out infinite}
@keyframes wwcloud{to{transform:translateX(-260px)}}
@keyframes wwsway{0%,100%{transform:rotate(-1.4deg)}50%{transform:rotate(1.4deg)}}
@keyframes wwsun{0%,100%{opacity:.55}50%{opacity:1}}</style>`;

const plant = (x, base, h, p, i) => {
  const leaf = i % 2 ? p.second : p.accent;
  const parts = [
    line(x, base, x, base - h, mix(p.ink, leaf, 0.45), 'stroke-width="2"'),
    path(`M${x} ${base - h * 0.55} q-14 -8 -20 4 q12 8 20 -4 Z`, `fill="${leaf}" opacity="0.85"`),
    path(`M${x} ${base - h * 0.72} q14 -8 20 4 q-12 8 -20 -4 Z`, `fill="${leaf}" opacity="0.7"`),
  ];
  if (h > 54) parts.push(circle(x, base - h, 5, leaf, 'opacity="0.9"'));
  return parts.join("");
};

/* ------------------------------------------------------------------ *
 * 1. Window — hero (880 x 470)
 * ------------------------------------------------------------------ */
export function renderWindow(profile = {}, theme = "spring", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 470;
  const x = 44;
  const y = 40;
  const w = 596;
  const h = 322;
  const langs = langsOf(profile).slice(0, 4);
  const all = langsOf(profile).slice(0, 6);

  const body = [GUARD, MOTION, `<defs><linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.skyA}"/><stop offset="1" stop-color="${p.skyB}"/></linearGradient><clipPath id="wpane"><rect x="${x + 12}" y="${y + 12}" width="${w - 24}" height="${h - 24}"/></clipPath></defs>`, page(p, { H, label: "WEATHER WINDOW · STATION 01", handle: handleOf(profile) })];

  body.push(rect(x, y, w, h, p.frame, 'rx="4"'));
  body.push(rect(x + 12, y + 12, w - 24, h - 24, "url(#wsky)"));
  body.push(`<g clip-path="url(#wpane)">`);
  body.push(circle(392, 130, 34, p.accent, 'opacity="0.85" class="ww-sun"'));
  body.push(circle(392, 130, 48, p.accent, 'opacity="0.12"'));
  body.push(`<g class="ww-cloud" opacity="0.5">${rect(70, 96, 92, 16, "#ffffff", 'rx="8"')}${rect(96, 84, 58, 18, "#ffffff", 'rx="9"')}</g>`);
  body.push(`<g class="ww-cloud" opacity="0.35" style="animation-duration:52s">${rect(300, 158, 110, 14, "#ffffff", 'rx="7"')}${rect(330, 148, 56, 16, "#ffffff", 'rx="8"')}</g>`);
  // Distant hills.
  body.push(path(`M${x + 12} ${y + h - 34} q90 -52 190 0 q80 -40 170 6 q84 -34 224 4 v${28} h-${w - 24} Z`, `fill="${mix(p.second, p.ink, 0.45)}" opacity="0.5"`));
  body.push(path(`M${x + 12} ${y + h - 18} q130 -30 250 0 q120 -22 322 2 v${16} h-${w - 24} Z`, `fill="${mix(p.accent, p.ink, 0.6)}" opacity="0.4"`));
  body.push(`</g>`);

  // Mullions.
  body.push(rect(x + w / 2 - 5, y + 12, 10, h - 24, p.frame));
  body.push(rect(x + 12, y + h / 2 - 4, w - 24, 8, p.frame));
  body.push(rect(x, y, w, h, "none", `stroke="${p.ink}" stroke-width="1.2" opacity="0.25"`));
  body.push(rect(x + 6, y + 6, w - 12, h - 12, "none", `stroke="${p.rule}"`));

  // Name etched on the glass.
  body.push(text(x + 26, y + 46, ellipsise(nameOf(profile), 300, 20).text, { size: 20, family: SANS, weight: 700, fill: p.ink, opacity: 0.9 }));
  body.push(text(x + 26, y + 64, `${clean(profile?.location, "an unlisted place").toUpperCase()}`, { size: 6.4, fill: p.ink, spacing: 1.8, opacity: 0.7 }));

  // Sill with plants.
  body.push(rect(x - 10, y + h, w + 20, 20, p.frame, 'rx="2"'));
  body.push(rect(x - 10, y + h, w + 20, 20, "none", `stroke="${p.rule}"`));
  const potY = y + h + 20;
  langs.forEach((lang, i) => {
    const pct = pctOf(lang, all);
    const px = x + 78 + i * 128;
    const ph = 20 + pct * 1.15;
    body.push(`<g class="ww-sway" style="transform-origin:${px}px ${potY}px">${plant(px, potY - 14, ph, p, i)}</g>`);
    body.push(rect(px - 20, potY - 14, 40, 26, i % 2 ? mix(p.second, p.ink, 0.25) : mix(p.accent, p.ink, 0.3), 'rx="3"'));
    body.push(text(px, potY + 24, ellipsise(clean(lang.name), 80, 7).text, { size: 7, fill: p.muted, anchor: "middle" }));
    body.push(text(px, potY + 35, `${pct}%`, { size: 6.4, fill: p.muted, anchor: "middle" }));
  });

  // Station readout.
  const sx = 686;
  body.push(text(sx, 60, "STATION LOG", { size: 6.4, fill: p.muted, spacing: 2 }));
  body.push(line(sx, 70, W - PAD, 70, p.rule));
  [
    ["SEASON", `${grouped(yearTotal(profile))} commits`],
    ["SUNLIGHT", `${num(profile, "streak")} day streak`],
    ["RECORD", `${num(profile, "bestStreak")} day best`],
    ["VISITORS", `${formatCompact(num(profile, "followers"))}`],
    ["SPECIES", `${langsOf(profile).length} languages`],
    ["PLOTS", `${num(profile, "totalRepos")} repos`],
  ].forEach(([key, value], i) => {
    const ry = 96 + i * 40;
    body.push(text(sx, ry, key, { size: 5.8, fill: p.muted, spacing: 1.4 }));
    body.push(text(sx, ry + 18, value, { size: 12, family: SANS, weight: 700, fill: i === 1 ? p.accent : p.ink }));
  });
  body.push(text(sx, 350, "a drawn sky,", { size: 8, fill: p.muted, style: 'font-style="italic"' }));
  body.push(text(sx, 362, "honest numbers.", { size: 8, fill: p.muted, style: 'font-style="italic"' }));

  body.push(line(PAD, 412, W - PAD, 412, p.rule));
  body.push(text(PAD, 434, "every plant a language, every seed a day", { size: 7, fill: p.muted, spacing: 0.6 }));
  body.push(text(W - PAD, 434, `github.com/${handleOf(profile)}`, { size: 7, fill: p.muted, anchor: "end" }));

  return `${open(W, H, `${nameOf(profile)}: weather window. ${clean(profile?.location, "unlisted")}, ${yearTotal(profile)} contributions this year, ${num(profile, "streak")} day streak, best ${num(profile, "bestStreak")}, ${langsOf(profile).length} languages`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 2. Sill — identity (880 x 160), static
 * ------------------------------------------------------------------ */
export function renderSill(profile = {}, theme = "spring", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 160;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no notes from the sill"), 250, 10, 2);

  const body = [GUARD, page(p, { H, label: "WINDOWSILL · WHO WATERS THIS", handle: handleOf(profile) })];
  body.push(rect(PAD, 54, 8, 92, p.accent, 'rx="4" opacity="0.7"'));
  body.push(text(PAD + 22, 76, ellipsise(nameOf(profile), 250, 17).text, { size: 17, family: SANS, weight: 700, fill: p.ink }));
  bio.forEach((row, i) => body.push(text(PAD + 22, 94 + i * 12, row, { size: 10, fill: p.muted })));
  body.push(text(PAD + 22, 132, `${clean(profile?.location, "unlisted garden")} · ${handleOf(profile)}`, { size: 8.5, fill: p.muted }));

  [
    ["WATERED", `${grouped(yearTotal(profile))}`],
    ["IN FLOWER", `${clean(repo.name, "—")}`],
    ["VISITORS", `${formatCompact(num(profile, "followers"))}`],
    ["FOLLOWING", `${num(profile, "following")}`],
  ].forEach(([key, value], i) => {
    const x = 336 + i * 136;
    body.push(line(x - 16, 54, x - 16, 146, p.rule));
    body.push(text(x, 76, key, { size: 5.8, fill: p.muted, spacing: 1.4 }));
    body.push(text(x, 96, ellipsise(value, 118, 10).text, { size: 10, fill: i === 1 ? p.accent : p.ink }));
    body.push(text(x, 118, i === 0 ? "contributions" : i === 1 ? clean(repo.language, "mixed") : i === 2 ? "followers" : "following", { size: 7, fill: p.muted }));
  });
  body.push(text(336, 144, `best streak ${num(profile, "bestStreak")} days · ${langsOf(profile).length} species`, { size: 7, fill: p.muted }));

  return `${open(W, H, `${nameOf(profile)} windowsill: ${clean(profile?.bio, "no bio")}, ${clean(profile?.location, "unlisted garden")}, ${yearTotal(profile)} contributions, ${num(profile, "followers")} followers, ${num(profile, "following")} following`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. Seed packet (420 x 152)
 * ------------------------------------------------------------------ */
export function renderPacket(repo = {}, index = 0, theme = "spring", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420;
  const H = 152;
  const name = clean(repo?.name, "untitled");
  const stars = Number(repo?.stars) || 0;
  const lines = clampLines(clean(repo?.description, "no growing notes"), 226, 9, 2);

  const body = [
    GUARD,
    rect(0.5, 0.5, Wc - 1, H - 1, p.frame, 'rx="3"'),
    rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`),
    rect(12, 12, 96, 128, p.empty, 'rx="2"'),
    path(`M12 22 L60 12 L108 22`, `fill="none" stroke="${p.rule}"`),
    line(12, 22, 108, 22, p.rule),
    text(60, 44, "SEEDS", { size: 5.6, fill: p.muted, spacing: 1.6, anchor: "middle" }),
    circle(60, 78, 22, mix(p.accent, p.empty, 0.25)),
    circle(60, 78, 22, "none", `stroke="${p.accent}" stroke-dasharray="2 3"`),
    circle(60, 78, 7, p.second),
    text(60, 116, clean(repo?.language, "MIXED").slice(0, 10).toUpperCase(), { size: 5.4, fill: p.muted, spacing: 0.8, anchor: "middle" }),
    text(60, 132, `${String(index + 1).padStart(2, "0")} / 04`, { size: 5.2, fill: p.muted, anchor: "middle" }),
    text(124, 40, ellipsise(name, 260, 15).text, { size: 15, family: SANS, weight: 700, fill: p.ink }),
    text(124, 56, `PACKET ${String(index + 1).padStart(2, "0")} · SOW IN PUBLIC`, { size: 5.6, fill: p.muted, spacing: 1.2 }),
  ];
  lines.forEach((row, i) => body.push(text(124, 76 + i * 12, row, { size: 9, fill: p.muted })));
  body.push(line(124, 104, Wc - 14, 104, p.rule, 'stroke-dasharray="2 3"'));
  body.push(text(124, 122, "GERMINATION", { size: 5.4, fill: p.muted, spacing: 1.2 }));
  body.push(text(124, 138, `★ ${formatCompact(stars)} seeds`, { size: 10, family: SANS, weight: 700, fill: p.accent }));
  body.push(text(Wc - 14, 138, `${formatCompact(Number(repo?.forks) || 0)} shared`, { size: 8, fill: p.muted, anchor: "end" }));

  return `${open(Wc, H, `${name}: seed packet ${index + 1}, ${clean(repo?.language, "mixed")}, ${stars} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 4. Garden bed — skills (880 x 280)
 * ------------------------------------------------------------------ */
export function renderBed(profile = {}, theme = "spring", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 280;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const base = 208;

  const body = [GUARD, MOTION, page(p, { H, label: "GARDEN BED · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 74, "Planted by share of code", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 74, "SHARE OF BED", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  body.push(line(PAD, base, W - PAD, base, p.rule, 'stroke-width="1.2"'));

  const span = 640;
  let cursor = PAD;
  langs.forEach((lang, i) => {
    const pct = pctOf(lang, all);
    const bw = Math.max(pct ? 24 : 0, (span * pct) / 100);
    const px = cursor + bw / 2;
    const ph = 26 + pct * 1.05;
    body.push(`<g class="ww-sway" style="transform-origin:${px}px ${base}px">${plant(px, base - 2, ph, p, i)}</g>`);
    body.push(rect(cursor, base, bw - 6, 10, mix(i % 2 ? p.second : p.accent, p.ink, 0.35), 'rx="2" opacity="0.7"'));
    body.push(text(px, base + 26, ellipsise(clean(lang.name), 90, 8.5).text, { size: 8.5, fill: p.ink, anchor: "middle" }));
    body.push(text(px, base + 40, `${pct}%`, { size: 7.4, fill: p.muted, anchor: "middle" }));
    cursor += bw;
  });
  if (!langs.length) body.push(text(PAD, base - 30, "nothing planted yet", { size: 11, fill: p.muted }));

  body.push(line(PAD, 262, W - PAD, 262, p.rule));
  body.push(text(PAD, 276, `${langs.length} rows · ${grouped(yearTotal(profile))} days of watering`, { size: 6.6, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)} garden bed: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "nothing planted"}, ${langsOf(profile).length} languages, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 5. Plot log — activity (880 x 300)
 * ------------------------------------------------------------------ */
export function renderPlot(profile = {}, theme = "spring", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 300;
  const weeks = weekRows(profile);
  const step = 15;
  const x0 = 44;
  const y0 = 104;

  const body = [GUARD, `<style>.ww-seed{animation:wwseed 5.5s ease-in-out infinite}@keyframes wwseed{0%,100%{opacity:.45}50%{opacity:1}}</style>`, page(p, { H, label: "PLOT LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "One plot per day, growth by activity", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "PLOT 01", { size: 6.2, fill: p.muted, spacing: 1.6, anchor: "end" }));
  body.push(rect(x0 - 10, y0 - 10, 26 * step + 8, 7 * step + 12, mix(p.empty, p.second, 0.12), 'rx="6"'));

  if (!weeks.length) body.push(text(x0, y0 + 40, "fallow ground", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => {
    week.forEach((level, row) => {
      const x = x0 + col * step + 4;
      const y = y0 + row * step + 4;
      if (!level) {
        body.push(circle(x + 3, y + 4, 1.3, p.muted, 'opacity="0.4"'));
        return;
      }
      const h = 3 + level * 2.2;
      body.push(line(x + 2.5, y + 9, x + 2.5, y + 9 - h, level > 2 ? p.accent : p.second, 'stroke-width="1.6"'));
      body.push(circle(x + 2.5, y + 8 - h, 2.1, level > 2 ? p.accent : p.second, level === 4 ? 'class="ww-seed"' : 'opacity="0.85"'));
    });
  });
  body.push(text(x0, y0 + 7 * step + 16, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(x0 + 26 * step, y0 + 7 * step + 16, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));

  body.push(line(486, 88, 486, 240, p.rule));
  [
    ["CURRENT STREAK", `${num(profile, "streak")} days`],
    ["BEST STREAK", `${num(profile, "bestStreak")} days`],
    ["THIS YEAR", `${grouped(yearTotal(profile))}`],
  ].forEach(([key, value], i) => {
    const y = 108 + i * 44;
    body.push(text(510, y, key, { size: 6.4, fill: p.muted, spacing: 1.6 }));
    body.push(text(510, y + 21, value, { size: 18, family: SANS, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(line(PAD, 262, W - PAD, 262, p.rule));
  body.push(text(PAD, 278, "26 weeks · 182 plots · every plot a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)}: plot log, 26 weeks of contributions as seedlings, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const WEATHER_WINDOW_PANELS = [
  ["window", renderWindow, W, 470],
  ["sill", renderSill, W, 160],
  ["packet", renderPacket, 420, 152, true],
  ["bed", renderBed, W, 280],
  ["plot", renderPlot, W, 300],
];
