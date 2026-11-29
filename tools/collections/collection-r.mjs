/**
 * Collection R — Broadcast Set.
 *
 * Structure ported from the Retro TV reference: a CRT hero, a channel identity
 * strip, four channel cards, a signal panel and a transmission log. The
 * reference put the profile "on TV"; here the broadcast is the data: the set is
 * tuned to the current streak, the programme is the pinned work, and the
 * schedule is real counts.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#efe7d8", 0.88) : mix(c.surface, "#0b0906", 0.9),
    room: light ? mix(c.surface, "#efe7d8", 0.88) : mix(c.surface, "#0b0906", 0.9),
    shell: light ? "#f6eddc" : mix(c.panel, "#171310", 0.5),
    screen: light ? "#fdf8ec" : mix(c.panel, "#08120c", 0.62),
    ink: c.ink,
    muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.24 : 0.18),
    accent: c.accent,
    second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

const MOTION = `<style>.tv-sweep{animation:tvsweep 7s linear infinite}.tv-flick{animation:tvflick 9s steps(1,end) infinite}.tv-live{animation:tvlive 2.4s ease-in-out infinite}
@keyframes tvsweep{0%{transform:translateY(-260px)}100%{transform:translateY(0px)}}
@keyframes tvflick{0%,88%,100%{opacity:1}89%{opacity:.72}91%{opacity:.94}93%{opacity:.6}}
@keyframes tvlive{0%,100%{opacity:1}50%{opacity:.25}}</style>`;

const scan = (id, p) =>
  `<defs><pattern id="${id}" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.4" fill="${p.ink}" opacity="0.06"/></pattern></defs>`;

/* ------------------------------------------------------------------ *
 * 1. Set — hero (880 x 450)
 * ------------------------------------------------------------------ */
export function renderSet(profile = {}, theme = "retro", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 450;
  const handle = handleOf(profile);
  const bio = clampLines(clean(profile?.bio, "a profile, broadcast live"), 420, 11, 2);

  const body = [GUARD, MOTION, scan("tvs", p), page(p, { H, label: "BROADCAST SET · CH 03", handle })];

  // Cabinet.
  body.push(rect(24, 40, 588, 320, p.shell, 'rx="20"'));
  body.push(rect(24, 40, 588, 320, "none", `rx="20" stroke="${p.rule}" stroke-width="1.4"`));
  body.push(rect(52, 66, 456, 268, p.screen, 'rx="14"'));
  body.push(rect(52, 66, 456, 268, "none", `rx="14" stroke="${p.ink}" stroke-width="2" opacity="0.55"`));
  body.push(rect(52, 66, 456, 268, p.ink, 'rx="14"'));
  body.push(rect(52, 66, 456, 268, "url(#tvs)", 'rx="14"'));

  // Screen content.
  body.push(`<g class="tv-flick">`);
  body.push(text(72, 94, "CH 03 · NIGHT SERVICE", { size: 6.8, fill: p.accent, spacing: 1.8 }));
  body.push(circle(464, 90, 3.4, p.accent, 'class="tv-live"'));
  body.push(text(452, 93, "ON AIR", { size: 6.5, fill: p.muted, spacing: 1.2, anchor: "end" }));
  body.push(text(72, 152, ellipsise(nameOf(profile), 380, 38).text, { size: 38, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(72, 176, ellipsise(clean(profile?.bio, "no programme notes"), 400, 10.5).text, { size: 10.5, fill: p.muted }));
  bio.slice(1).forEach((row, i) => body.push(text(72, 192 + i * 14, row, { size: 10.5, fill: p.muted })));

  // Colour bars at the foot of the picture.
  const bars = 8;
  for (let i = 0; i < bars; i += 1) {
    const shade = mix(p.accent, p.second, i / (bars - 1));
    body.push(rect(72 + i * 52, 244, 51, 26, shade, 'opacity="0.7"'));
  }
  body.push(text(72, 288, `LIVE FROM ${clean(profile?.location, "AN UNLISTED STUDIO").toUpperCase()}`, { size: 6.8, fill: p.muted, spacing: 1.6 }));
  body.push(`</g>`);

  // Scan sweep, clipped to the picture.
  body.push(`<defs><clipPath id="tvscreen"><rect x="52" y="66" width="456" height="268" rx="14"/></clipPath></defs>`);
  body.push(`<g clip-path="url(#tvscreen)">${rect(52, 66, 456, 30, "#ffffff", 'opacity="0.07" class="tv-sweep"')}</g>`);

  // Control panel.
  body.push(circle(680, 118, 46, p.empty));
  body.push(circle(680, 118, 46, "none", `stroke="${p.rule}"`));
  body.push(circle(680, 118, 34, "none", `stroke="${p.muted}" stroke-dasharray="1 6"`));
  body.push(text(680, 124, "03", { size: 20, family: SANS, weight: 700, fill: p.accent, anchor: "middle" }));
  body.push(text(680, 84, "TUNED", { size: 6.2, fill: p.muted, spacing: 1.4, anchor: "middle" }));
  [0, 1, 2].forEach((i) => {
    body.push(circle(680, 196 + i * 34, 9, p.empty));
    body.push(circle(680, 196 + i * 34, 9, "none", `stroke="${p.rule}"`));
    body.push(line(680, 196 + i * 34, 680 + (i === 1 ? 6 : -4), 190 + i * 34, p.muted, 'stroke-width="1.6"'));
  });
  body.push(text(680, 300, `${num(profile, "streak")} DAY RUN`, { size: 6.5, fill: p.muted, spacing: 1.4, anchor: "middle" }));

  // Speaker grille.
  body.push(rect(W - PAD - 104, 216, 104, 120, p.empty, 'rx="8"'));
  for (let r = 0; r < 6; r += 1) {
    for (let col = 0; col < 4; col += 1) body.push(circle(W - PAD - 92 + col * 24, 232 + r * 18, 2.2, p.muted, 'opacity="0.5"'));
  }

  // Feet.
  body.push(rect(88, 360, 76, 12, p.shell, 'rx="4"'));
  body.push(rect(470, 360, 76, 12, p.shell, 'rx="4"'));

  body.push(line(PAD, 396, W - PAD, 396, p.rule));
  [
    [`${grouped(yearTotal(profile))}`, "VIEWS THIS YEAR"],
    [`${num(profile, "totalRepos")}`, "EPISODES"],
    [`${formatCompact(num(profile, "totalStars"))}`, "STARS IN THE CAST"],
    [`${num(profile, "followers")}`, "SUBSCRIBERS"],
  ].forEach(([value, caption], i) => {
    const x = PAD + i * 208;
    body.push(text(x, 420, value, { size: 17, family: SANS, weight: 700, fill: i === 0 ? p.accent : p.ink }));
    body.push(text(x, 434, caption, { size: 6.4, fill: p.muted, spacing: 1.3 }));
  });

  return `${open(W, H, `${nameOf(profile)} on air: ${yearTotal(profile)} contributions this year, ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 2. Schedule — identity (880 x 164), static
 * ------------------------------------------------------------------ */
export function renderSchedule(profile = {}, theme = "retro", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 164;
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const bio = clampLines(clean(profile?.bio, "no notes for tonight"), 210, 10, 2);

  const body = [GUARD, page(p, { H, label: "TONIGHT'S SCHEDULE", handle: handleOf(profile) })];
  body.push(line(PAD, 56, W - PAD, 56, p.ink, 'stroke-width="1.2"'));
  const cols = [
    ["NOW", ellipsise(clean(repos[0]?.name, "no programme"), 150, 11).text, clean(repos[0]?.language, "mixed")],
    ["NEXT", ellipsise(clean(repos[1]?.name, "to be announced"), 150, 11).text, clean(repos[1]?.language, "mixed")],
    ["LATE", ellipsise(clean(repos[2]?.name, "sign-off"), 150, 11).text, clean(repos[2]?.language, "mixed")],
  ];
  cols.forEach(([slot, name, lang], i) => {
    const x = 354 + i * 172;
    body.push(text(x, 76, slot, { size: 6.5, fill: i === 0 ? p.accent : p.muted, spacing: 1.8 }));
    body.push(text(x, 96, name, { size: 11, fill: p.ink }));
    body.push(text(x, 114, ellipsise(lang, 150, 8.5).text, { size: 8.5, fill: p.muted }));
  });
  body.push(line(354, 56, 354, 148, p.rule));
  body.push(line(526, 56, 526, 148, p.rule));
  body.push(line(698, 56, 698, 148, p.rule));

  body.push(text(PAD, 76, ellipsise(nameOf(profile), 280, 17).text, { size: 17, family: SANS, weight: 700, fill: p.ink }));
  bio.forEach((row, i) => body.push(text(PAD, 94 + i * 13, row, { size: 10, fill: p.muted })));
  body.push(text(PAD, 128, `${num(profile, "following")} following · ${num(profile, "bestStreak")} day best run`, { size: 8.5, fill: p.muted }));
  body.push(text(PAD, 146, handle, { size: 7.5, fill: p.accent, spacing: 1 }));

  return `${open(W, H, `${nameOf(profile)}: tonight's schedule. Now ${clean(repos[0]?.name, "no programme")}, next ${clean(repos[1]?.name, "to be announced")}, ${num(profile, "following")} following, ${num(profile, "bestStreak")} day best streak`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. Channel card (420 x 152)
 * ------------------------------------------------------------------ */
export function renderChannel(repo = {}, index = 0, theme = "retro", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420;
  const H = 152;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no programme notes"), 246, 9.5, 2);
  const stars = Math.min(5, Math.max(0, Math.round(Math.log10((Number(repo?.stars) || 0) + 1) * 1.6)));

  const body = [
    GUARD,
    rect(0.5, 0.5, Wc - 1, H - 1, p.shell, 'rx="8"'),
    rect(0.5, 0.5, Wc - 1, H - 1, "none", `rx="8" stroke="${p.rule}"`),
    rect(14, 14, 66, 124, p.screen, 'rx="6"'),
    text(47, 46, `CH`, { size: 6.5, fill: p.muted, spacing: 1.4, anchor: "middle" }),
    text(47, 78, `${String(index + 3).padStart(2, "0")}`, { size: 26, family: SANS, weight: 700, fill: p.accent, anchor: "middle" }),
    text(47, 122, "UHF", { size: 6, fill: p.muted, spacing: 1, anchor: "middle" }),
    text(96, 34, ellipsise(name, 210, 16).text, { size: 16, family: SANS, weight: 700, fill: p.ink }),
    text(Wc - 16, 34, `RERUN ${index + 1}`, { size: 6, fill: p.muted, spacing: 1.2, anchor: "end" }),
  ];
  lines.forEach((row, i) => body.push(text(96, 52 + i * 12, row, { size: 9.5, fill: p.muted })));
  body.push(line(96, 84, Wc - 16, 84, p.rule, 'stroke-dasharray="2 3"'));
  for (let i = 0; i < 5; i += 1) body.push(circle(100 + i * 12, 96, 3, i < stars ? p.accent : p.empty));
  body.push(text(Wc - 16, 99, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 8.5, fill: p.ink, anchor: "end" }));
  body.push(text(96, 118, ellipsise(clean(repo?.language, "mixed").toUpperCase(), 130, 7).text, { size: 7, fill: p.muted, spacing: 1.4 }));
  body.push(text(Wc - 16, 118, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8, fill: p.muted, anchor: "end" }));
  body.push(text(96, 134, clean(repo?.pushedAt).slice(0, 10) || "off air", { size: 6.5, fill: p.muted, opacity: 0.7 }));
  body.push(circle(Wc - 26, 132, 2.6, p.second, 'class="tv-live"'));

  return `${open(Wc, H, `${name}: channel ${index + 3}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 4. Signal — skills (880 x 280)
 * ------------------------------------------------------------------ */
export function renderSignal(profile = {}, theme = "retro", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 280;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const base = 214;
  const top = 96;

  const body = [GUARD, page(p, { H, label: "SIGNAL STRENGTH · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 76, "Six signals, measured at the aerial", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 76, "STRENGTH", { size: 6.8, fill: p.muted, spacing: 1.6, anchor: "end" }));
  for (let i = 0; i <= 4; i += 1) {
    const y = top + ((base - top) / 4) * i;
    body.push(line(PAD, y, W - PAD, y, p.rule, 'opacity="0.45"'));
  }

  const width = 118;
  const gap = 22;
  langs.forEach((lang, i) => {
    const pct = pctOf(lang, all);
    const x = PAD + 44 + i * (width + gap);
    const h = Math.max(4, ((base - top) * pct) / 100);
    for (let r = 0; r < 10; r += 1) {
      const seg = (base - top) / 10;
      const lit = r * 10 < pct;
      body.push(rect(x, base - (r + 1) * seg + 3, width, seg - 6, lit ? (i === 0 ? p.accent : mix(p.accent, p.second, 0.3 + i * 0.1)) : p.empty, 'rx="1" opacity="' + (lit ? 0.9 : 1) + '"'));
    }
    body.push(text(x + width / 2, 230, ellipsise(clean(lang.name), 110, 9).text, { size: 9, fill: p.ink, anchor: "middle" }));
    body.push(text(x + width / 2, 244, `${pct}%`, { size: 8.5, fill: p.muted, anchor: "middle" }));
  });
  if (!langs.length) body.push(text(PAD, 150, "no signal detected", { size: 11, fill: p.muted }));

  body.push(line(PAD, 258, W - PAD, 258, p.rule));
  body.push(text(PAD, 272, `${langs.length} channels · ${hint(profile)}`, { size: 7, fill: p.muted, spacing: 0.6 }));

  return `${open(W, H, `${nameOf(profile)}: signal strengths, ${langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ")}`)}${body.join("")}</svg>`;
}

const hint = (profile) => `${langsOf(profile).length} languages in total · ${num(profile, "totalRepos")} episodes`;

/* ------------------------------------------------------------------ *
 * 5. Transmissions — activity (880 x 300)
 * ------------------------------------------------------------------ */
export function renderTransmission(profile = {}, theme = "retro", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 300;
  const weeks = weekRows(profile);
  const step = 15;
  const x0 = 44;
  const y0 = 104;

  const body = [GUARD, MOTION, scan("trs", p), page(p, { H, label: "TRANSMISSIONS · 26 WEEKS", handle: handleOf(profile) })];
  body.push(rect(x0 - 8, y0 - 8, 26 * step + 4, 7 * step + 4, p.screen, 'rx="3"'));
  body.push(rect(x0 - 8, y0 - 8, 26 * step + 4, 7 * step + 4, "none", `rx="3" stroke="${p.rule}"`));
  body.push(text(PAD, 74, "Every day logged as airtime", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 74, "SIGNAL LOG", { size: 6.8, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!weeks.length) body.push(text(x0 + 6, y0 + 44, "dead air", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => {
    week.forEach((level, row) => {
      body.push(rect(x0 + col * step + 3, y0 + row * step + 3, 9, 9, level ? mix(p.empty, level > 2 ? p.accent : p.second, 0.25 + level * 0.17) : p.empty, level ? "" : `stroke="${p.rule}"`));
    });
  });
  // Sweep line detail, clipped to the grid box.
  body.push(rect(x0 - 8, y0 - 8, 26 * step + 4, 7 * step + 4, p.accent, 'opacity="0.08"'));
  body.push(rect(x0 - 8, y0 - 8, 26 * step + 4, 7 * step + 4, "url(#trs)", 'rx="3" opacity="0.5"'));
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
  body.push(text(PAD, 278, "26 weeks · 182 transmissions · every cell a real day", { size: 7, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)}: transmission log, 26 weeks of contributions, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const BROADCAST_SET_PANELS = [
  ["set", renderSet, W, 450],
  ["schedule", renderSchedule, W, 164],
  ["channel", renderChannel, 420, 152, true],
  ["signal", renderSignal, W, 280],
  ["transmission", renderTransmission, W, 300],
];
