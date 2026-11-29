/**
 * Collection K — Night Line.
 *
 * Structure ported from the Commit Metro reference: a service map hero, a
 * departure-board identity strip, four station cards, a frequency panel and a
 * ridership log. The reference names one metro line per language; here each
 * line's *length* is that language's real share, stations are real pinned
 * repositories, and the counters are the profile's own numbers.
 *
 * Fiction: the profile is a small night network. One interchange (you), five
 * lines (your languages), one roundel per fact.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekTotals, mix, rect, circle, line, path, text, label, open, GUARD, mosaic, page, clampLines, formatCompact, ellipsise } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#e6efe9", 0.8) : mix(c.surface, "#04120c", 0.74),
    board: light ? "#ffffff" : mix(c.panel, "#06180f", 0.5),
    ink: c.ink,
    muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.16 : 0.14),
    accent: c.accent,
    second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.09),
  };
}

const routes = (p) => [p.accent, p.second, mix(p.accent, p.second, 0.55), mix(p.accent, p.ink, 0.45), mix(p.second, p.ink, 0.5)];

/* ------------------------------------------------------------------ *
 * 1. Service map — hero (880 x 500)
 * ------------------------------------------------------------------ */
export function renderMap(profile = {}, theme = "forest", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 500;
  const handle = handleOf(profile);
  const name = nameOf(profile);
  const langs = langsOf(profile).slice(0, 5);
  const repos = reposOf(profile);
  const colours = routes(p);
  const totals = weekTotals(profile);

  const body = [GUARD, page(p, { H, label: "NIGHT LINE · SERVICE MAP", handle })];
  body.push(text(PAD, 88, ellipsise(name, 520, 32).text, { size: 32, family: SANS, weight: 700, fill: p.ink }));
  body.push(
    text(PAD, 110, langs.length ? `${langs[0].name}${langs[1] ? ` · ${langs[1].name}` : ""} · open-source network` : "open-source network", {
      size: 10.5,
      fill: p.muted,
      spacing: 0.6,
    }),
  );

  // Interchange: the profile itself, ringed like a station.
  const ix = 152;
  const iy = 302;
  body.push(
    `<style>.pulse{animation:pulse 6s ease-in-out infinite}@keyframes pulse{0%,100%{opacity:.1}50%{opacity:.4}}` +
      `.train{animation:train 9s linear infinite}@keyframes train{to{stroke-dashoffset:-140}}</style>`,
  );
  body.push(circle(ix, iy, 54, p.accent, 'class="pulse" opacity="0.1"'));
  body.push(circle(ix, iy, 44, p.board, `stroke="${p.accent}" stroke-width="3"`));
  body.push(`<defs><clipPath id="hub"><circle cx="${ix}" cy="${iy}" r="40"/></clipPath></defs>`);
  const cell = 2.8;
  body.push(mosaic(profile?.avatarGrid, { x: ix - 14 * cell, y: iy - 14 * cell, cell, clipId: "hub" }));
  body.push(circle(ix, iy, 40, "none", `stroke="${p.rule}"`));
  body.push(text(ix, iy + 66, "INTERCHANGE", { size: 7.5, fill: p.muted, spacing: 1.8, anchor: "middle" }));

  // Five routes. y is fixed; the straight run ends at a length set by the
  // language's real percentage, so the map is the data.
  const geometry = [
    { y: 170, start: 310, bend: 236, x0: 244 },
    { y: 236, start: 316, bend: 262, x0: 236 },
    { y: 302, start: 200, bend: 0, x0: 0 },
    { y: 368, start: 316, bend: 342, x0: 236 },
    { y: 434, start: 310, bend: 368, x0: 244 },
  ];
  langs.forEach((lang, i) => {
    const g = geometry[i];
    const pct = pctOf(lang, langs);
    const end = Math.min(792, 330 + pct * 11.4);
    const d = g.bend
      ? `M${ix} ${iy} H${g.x0} L${g.start} ${g.y} H${end}`
      : `M${ix} ${iy} H${end}`;
    body.push(path(d, `fill="none" stroke="${colours[i]}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"`));
    body.push(path(d, `fill="none" stroke="${p.paper}" stroke-width="2.4" stroke-linecap="round" opacity="0.35"`));
    if (i === 0) {
      body.push(
        path(d, `fill="none" stroke="${p.ink}" stroke-width="4" stroke-dasharray="8 132" stroke-linecap="round" class="train" opacity="0.8"`),
      );
    }
    // Stations along the straight run.
    const steps = Math.max(1, Math.floor((end - g.start) / 62));
    for (let s = 1; s <= steps; s += 1) {
      const x = g.start + ((end - g.start) / (steps + 1)) * s;
      body.push(circle(x, g.y, 4.6, p.paper, `stroke="${colours[i]}" stroke-width="2.4"`));
      const repo = repos[i * 2 + s - 1];
      if (i < 2 && s <= 2 && repo) {
        body.push(text(x, g.y - 14, ellipsise(clean(repo.name, ""), 96, 8).text, { size: 8, fill: p.muted, anchor: "middle" }));
      }
    }
    body.push(circle(end, g.y, 7.5, colours[i]));
    body.push(circle(end, g.y, 7.5, "none", `stroke="${p.paper}" stroke-width="2"`));
    body.push(
      text(end, g.y - 16, `${ellipsise(clean(lang.name), 120, 9).text} ${pct}%`, {
        size: 9,
        fill: p.ink,
        anchor: "end",
        spacing: 0.4,
      }),
    );
  });
  if (!langs.length) body.push(text(PAD, 240, "no language data yet", { size: 11, fill: p.muted }));

  // Ridership roundels along the foot.
  body.push(line(PAD, 458, W - PAD, 458, p.rule, 'stroke-dasharray="2 6"'));
  const facts = [
    [`${num(profile, "totalRepos")}`, "REPOSITORIES"],
    [`${formatCompact(num(profile, "totalStars"))}`, "STARS"],
    [`${grouped(yearTotal(profile))}`, "RIDES THIS YEAR"],
    [`${num(profile, "streak")} days`, "CURRENT STREAK"],
  ];
  facts.forEach(([value, caption], i) => {
    const x = PAD + i * 160;
    body.push(circle(x + 7, 480, 4, i === 2 ? p.accent : p.second));
    body.push(text(x + 20, 484, value, { size: 15, family: SANS, weight: 700, fill: p.ink }));
    body.push(text(x + 20, 496, caption, { size: 6.5, fill: p.muted, spacing: 1.2 }));
  });
  if (totals.length) body.push(text(W - PAD, 496, `${totals.length} weeks of service`, { size: 7, fill: p.muted, anchor: "end" }));

  return `${open(W, H, `${name}: service map. ${langs.map((l) => `${l.name} ${pctOf(l, langs)}%`).join(", ")}; ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 2. Departure board — identity strip (880 x 166)
 * ------------------------------------------------------------------ */
export function renderBoard(profile = {}, theme = "forest", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 166;
  const langs = langsOf(profile);
  const repo = reposOf(profile)[0] || {};
  const cell = 2.5;

  const body = [GUARD, page(p, { H, label: "DEPARTURE BOARD", handle: handleOf(profile) })];
  body.push(`<defs><clipPath id="face"><circle cx="70" cy="100" r="34"/></clipPath></defs>`);
  body.push(circle(70, 100, 37, p.board, `stroke="${p.rule}"`));
  body.push(mosaic(profile?.avatarGrid, { x: 70 - 14 * cell, y: 100 - 14 * cell, cell, clipId: "face" }));
  body.push(circle(70, 100, 34, "none", `stroke="${p.accent}" stroke-width="2"`));

  body.push(text(124, 78, ellipsise(nameOf(profile), 420, 20).text, { size: 20, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(124, 100, ellipsise(clean(profile?.bio, "building in public, one commit at a time"), 500, 11.5).text, { size: 11.5, fill: p.muted }));
  const meta = [clean(profile?.location), `${num(profile, "following")} following`, `${num(profile, "totalRepos")} repositories`, `${formatCompact(num(profile, "totalStars"))} stars`]
    .filter(Boolean)
    .join("  ·  ");
  body.push(text(124, 124, meta, { size: 9.5, fill: p.muted, spacing: 0.3 }));
  body.push(line(124, 138, 616, 138, p.rule, 'stroke-dasharray="2 5"'));

  // Right-hand board: the most recent project, as the next service.
  body.push(line(648, 52, 648, 140, p.rule));
  body.push(text(672, 60, "NOW BOARDING", { size: 7.5, fill: p.muted, spacing: 2 }));
  body.push(text(672, 84, ellipsise(clean(repo.name, "no pinned repos"), 156, 14).text, { size: 14, family: SANS, weight: 700, fill: p.ink }));
  if (repo.name) {
    body.push(circle(678, 102, 4, clean(repo.languageColor, p.accent)));
    body.push(text(690, 106, ellipsise(clean(repo.language, "mixed"), 110, 9).text, { size: 9, fill: p.muted }));
    body.push(text(672, 126, `★ ${formatCompact(Number(repo.stars) || 0)} · ${formatCompact(Number(repo.forks) || 0)} forks`, { size: 9.5, fill: p.muted }));
  } else {
    body.push(text(672, 106, `${langs.length} languages on file`, { size: 9.5, fill: p.muted }));
  }

  return `${open(W, H, `${nameOf(profile)}: departure board, ${clean(profile?.location, "no location")}, ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. Station card (420 x 160), four of them
 * ------------------------------------------------------------------ */
export function renderStation(repo = {}, index = 0, theme = "forest", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420;
  const H = 160;
  const langs = [p.accent, p.second, mix(p.accent, p.second, 0.55), mix(p.accent, p.ink, 0.45)];
  const colour = langs[index % 4];
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no description yet"), 348, 10.2, 2);

  const body = [
    GUARD,
    rect(0.5, 0.5, Wc - 1, H - 1, p.board, 'rx="12"'),
    rect(0.5, 0.5, Wc - 1, H - 1, "none", `rx="12" stroke="${p.rule}"`),
    rect(0, 0, 9, H, colour, 'rx="4"'),
    text(24, 28, `STATION ${String(index + 1).padStart(2, "0")}`, { size: 7.5, fill: p.muted, spacing: 2 }),
    text(Wc - 20, 28, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 130, 7.5).text, { size: 7.5, fill: p.muted, spacing: 1.8, anchor: "end" }),
    line(24, 38, Wc - 20, 38, p.rule, 'stroke-dasharray="2 5"'),
    text(24, 64, ellipsise(name, 340, 17).text, { size: 17, family: SANS, weight: 700, fill: p.ink }),
  ];
  lines.forEach((row, i) => body.push(text(24, 84 + i * 14, row, { size: 10.2, fill: p.muted })));
  body.push(line(24, 116, Wc - 20, 116, p.rule));
  body.push(circle(30, 134, 4, clean(repo?.languageColor, colour)));
  body.push(text(42, 138, ellipsise(clean(repo?.language, "mixed"), 100, 9.5).text, { size: 9.5, fill: p.ink }));
  body.push(text(Wc - 20, 138, `★ ${formatCompact(Number(repo?.stars) || 0)} · ${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 9.5, fill: p.muted, anchor: "end" }));
  body.push(text(Wc - 20, 152, clean(repo?.pushedAt).slice(0, 10) || "never pushed", { size: 7, fill: p.muted, anchor: "end", opacity: 0.7 }));

  return `${open(Wc, H, `${name}: ${clean(repo?.language, "mixed")} repository on station ${index + 1}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 4. Frequency — skills (880 x 288)
 * ------------------------------------------------------------------ */
export function renderFrequency(profile = {}, theme = "forest", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const langs = langsOf(profile).slice(0, 6);
  const colours = routes(p);

  const body = [GUARD, page(p, { H, label: "SERVICE FREQUENCY · 6 LINES", handle: handleOf(profile) })];
  body.push(text(PAD, 82, "share of track by language", { size: 11, fill: p.muted }));
  if (!langs.length) body.push(text(PAD, 128, "no language data yet", { size: 11, fill: p.muted }));

  langs.forEach((lang, i) => {
    const pct = pctOf(lang, langs);
    const y = 122 + i * 27;
    const end = 170 + pct * 12.5;
    body.push(text(PAD, y + 4, ellipsise(clean(lang.name), 108, 10.5).text, { size: 10.5, fill: p.ink }));
    body.push(line(170, y, 170 + 640, y, p.rule, 'stroke-dasharray="1 7"'));
    body.push(line(170, y, end, y, colours[i % colours.length], 'stroke-width="4" stroke-linecap="round"'));
    for (let x = 170 + 52; x < end - 8; x += 52) body.push(circle(x, y, 2.6, p.paper, `stroke="${p.accent}" stroke-width="0"`));
    body.push(circle(end, y, 5.5, colours[i % colours.length]));
    body.push(text(W - PAD, y + 4, `${pct}%`, { size: 11, fill: p.ink, anchor: "end", family: SANS, weight: 700 }));
  });

  body.push(text(PAD, H - 18, "length is the real share, not a ranking", { size: 9, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)}: service frequency, ${langs.map((l) => `${l.name} ${pctOf(l, langs)}%`).join(", ")}`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 5. Ridership — activity (880 x 288)
 * ------------------------------------------------------------------ */
export function renderRidership(profile = {}, theme = "forest", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);

  const body = [GUARD, page(p, { H, label: "RIDERSHIP · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 82, "rides per week, counted from the grid", { size: 11, fill: p.muted }));

  const base = 238;
  const top = 130;
  body.push(line(PAD, base, 720, base, p.rule));
  if (!totals.length) body.push(text(PAD, base - 10, "no activity recorded", { size: 11, fill: p.muted }));
  totals.forEach((value, i) => {
    const h = Math.max(2, (value / max) * (base - top));
    const x = PAD + i * 26;
    body.push(rect(x, base - h, 18, h, mix(p.empty, p.accent, 0.3 + (value / max) * 0.7), 'rx="3"'));
    if (i % 5 === 0) body.push(text(x + 9, base + 13, String(i + 1).padStart(2, "0"), { size: 7, fill: p.muted, anchor: "middle" }));
  });
  body.push(text(PAD, base + 30, "26 WEEKS AGO", { size: 7, fill: p.muted, spacing: 1.5 }));
  body.push(text(720, base + 30, "NOW", { size: 7, fill: p.muted, spacing: 1.5, anchor: "end" }));
  body.push(`<style>.now{animation:now 2.4s steps(1) infinite}@keyframes now{0%,49%{opacity:1}50%,100%{opacity:.2}}</style>`);
  body.push(circle(690, base + 26, 3, p.accent, 'class="now"'));

  // Counters, each a real figure.
  const facts = [
    ["CURRENT STREAK", `${num(profile, "streak")} days`, p.accent],
    ["BEST STREAK", `${num(profile, "bestStreak")} days`, p.ink],
    ["THIS YEAR", `${grouped(yearTotal(profile))}`, p.ink],
  ];
  body.push(line(756, 108, 756, base + 20, p.rule));
  facts.forEach(([caption, value, fill], i) => {
    const y = 132 + i * 46;
    body.push(text(780, y, caption, { size: 7, fill: p.muted, spacing: 1.4 }));
    body.push(text(780, y + 20, value, { size: 17, family: SANS, weight: 700, fill }));
  });

  return `${open(W, H, `${nameOf(profile)}: ridership, 26 weeks of contributions, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best streak, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const NIGHT_LINE_PANELS = [
  ["map", renderMap, W, 500],
  ["board", renderBoard, W, 166],
  ["station", renderStation, 420, 160, true],
  ["frequency", renderFrequency, W, 288],
  ["ridership", renderRidership, W, 288],
];
