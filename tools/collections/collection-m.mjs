/**
 * Collection M — Reef Tank.
 *
 * Structure ported from the Aquarium reference: tank hero, about plaque, four
 * specimen tags, a water-chemistry panel and a gravel-bed log. Fish are the
 * pinned repositories, sized by real star counts; the weed bed and the gravel
 * cells are the contribution data. The reference made the tank a picture; here
 * every object carries a figure.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, path, text, label, open, GUARD, mosaic, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#dceef1", 0.7) : mix(c.surface, "#03121c", 0.78),
    panel: light ? "#ffffff" : mix(c.panel, "#07202c", 0.5),
    ink: c.ink,
    muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.16 : 0.16),
    accent: c.accent,
    second: c["accent-2"],
    waterTop: mix(c.panel, c.accent, light ? 0.26 : 0.2),
    waterBottom: mix(light ? "#cfe6ea" : c.surface, c["accent-2"], light ? 0.2 : 0.16),
    sand: mix(light ? "#f4ead2" : c.panel, c["accent-2"], light ? 0.4 : 0.24),
    plant: mix(c["accent-2"], light ? "#0f5c46" : c.ink, light ? 0.35 : 0.12),
    empty: mix(c.panel, c.ink, light ? 0.08 : 0.1),
  };
}

/** One fish: body, tail, fin, eye. Size comes from the repo's stars. */
function fish(x, y, size, dir, colour, eye) {
  const s = size / 20;
  const tail = dir > 0 ? -1 : 1;
  return (
    `<g transform="translate(${x} ${y}) scale(${dir * s} ${s})">` +
    path("M-20 0 C-12 -11 10 -12 20 0 C10 12 -12 11 -20 0 Z", `fill="${colour}"`) +
    path(`M${18 * tail} 0 L${30 * tail} -9 L${28 * tail} 0 L${30 * tail} 9 Z`, `fill="${colour}" opacity="0.85"`) +
    path("M-2 -9 C4 -19 12 -16 12 -8 Z", `fill="${colour}" opacity="0.65"`) +
    circle(-11, -2, 2.1, eye) +
    `</g>`
  );
}

/* ------------------------------------------------------------------ *
 * 1. Tank — hero (880 x 460)
 * ------------------------------------------------------------------ */
export function renderTank(profile = {}, theme = "ocean", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 460;
  const light = variant === "light";
  const repos = reposOf(profile).slice(0, 4);
  const strongest = Math.max(1, ...repos.map((r) => Number(r.stars) || 0));
  const cell = 3.4;

  const body = [GUARD, page(p, { H, label: "REEF TANK · 40 L", handle: handleOf(profile) })];
  body.push(
    `<style>.rise{animation:rise 7s linear infinite}@keyframes rise{0%{transform:translateY(0);opacity:0}12%{opacity:.7}100%{transform:translateY(-230px);opacity:0}}` +
      `.sway{animation:sway 5.5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:bottom center}@keyframes sway{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}` +
      `.shimmer{animation:shimmer 11s ease-in-out infinite}@keyframes shimmer{0%,100%{opacity:.12}50%{opacity:.3}}</style>`,
  );

  const gx = 262;
  const gy = 64;
  const gw = 586;
  const gh = 316;
  body.push(`<defs><linearGradient id="water" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0%" stop-color="${p.waterTop}"/><stop offset="100%" stop-color="${p.waterBottom}"/></linearGradient>` +
    `<clipPath id="tank"><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="5"/></clipPath></defs>`);
  body.push(rect(gx, gy, gw, gh, "url(#water)", 'rx="5"'));
  body.push(`<g clip-path="url(#tank)">`);

  // Caustics.
  [0, 1, 2].forEach((i) => {
    const y = gy + 40 + i * 46;
    body.push(
      path(
        `M${gx - 20} ${y} q70 -18 140 0 t140 0 t140 0 t140 0 t140 0`,
        `fill="none" stroke="${light ? "#ffffff" : p.accent}" stroke-width="1.3" opacity="${0.22 - i * 0.05}" class="shimmer"`,
      ),
    );
  });

  // Sand bed and plants.
  body.push(path(`M${gx} ${gy + gh - 44} q90 -12 180 0 t200 0 t206 0 V${gy + gh} H${gx} Z`, `fill="${p.sand}"`));
  const plantCount = Math.min(6, Math.max(2, langsOf(profile).length));
  for (let i = 0; i < plantCount; i += 1) {
    const x = gx + 48 + i * ((gw - 110) / Math.max(1, plantCount - 1));
    const h = 62 + ((i * 37) % 44);
    body.push(
      `<g class="sway" style="animation-delay:${(i * 0.6).toFixed(1)}s">` +
        path(`M${x} ${gy + gh - 46} C${x - 14} ${gy + gh - 46 - h * 0.45} ${x + 16} ${gy + gh - 46 - h * 0.7} ${x - 4} ${gy + gh - 46 - h}`, `fill="none" stroke="${p.plant}" stroke-width="4" stroke-linecap="round" opacity="0.8"`) +
        path(`M${x + 2} ${gy + gh - 60} C${x + 22} ${gy + gh - 84} ${x + 12} ${gy + gh - 96} ${x + 20} ${gy + gh - 104}`, `fill="none" stroke="${p.plant}" stroke-width="2.4" stroke-linecap="round" opacity="0.6"`) +
        `</g>`,
    );
  }

  // Fish: one per pinned repository, radius from the real star count.
  repos.forEach((repo, i) => {
    const size = 15 + Math.round((Math.sqrt(Number(repo.stars) || 0) / Math.sqrt(strongest)) * 17);
    const x = gx + 150 + ((i * 137) % (gw - 240));
    const y = gy + 96 + ((i * 71) % 118);
    body.push(fish(x, y, size, i % 2 ? -1 : 1, i % 3 === 0 ? p.accent : i % 3 === 1 ? p.ink : p.second, p.waterBottom));
    body.push(text(x, y + size + 12, ellipsise(clean(repo.name, ""), 90, 7).text, { size: 7, fill: p.ink, anchor: "middle", opacity: 0.72 }));
  });
  if (!repos.length) body.push(text(gx + 40, gy + 150, "the tank is empty — no pinned repositories", { size: 10.5, fill: p.ink, opacity: 0.6 }));

  // Bubbles, one loop each with its own delay.
  for (let i = 0; i < 7; i += 1) {
    const x = gx + 40 + i * 76;
    body.push(circle(x, gy + gh - 30 - (i % 3) * 8, 2 + (i % 3), light ? "#ffffff" : p.accent, `opacity="0.5" class="rise" style="animation-delay:${(i * 0.9).toFixed(1)}s"`));
  }
  body.push(`</g>`);
  body.push(rect(gx, gy, gw, gh, "none", `stroke="${p.rule}" rx="5"`));
  body.push(rect(gx + 1.5, gy + 1.5, gw - 3, 26, "#ffffff", 'opacity="0.05" rx="4"'));
  body.push(line(gx + 10, gy + 8, gx + 10, gy + gh - 10, "#ffffff", 'opacity="0.18"'));
  body.push(line(gx + 14, gy + 8, gx + 14, gy + 120, "#ffffff", 'opacity="0.12"'));

  // Left column: the keeper's label.
  body.push(`<defs><clipPath id="keeper"><circle cx="140" cy="140" r="46"/></clipPath></defs>`);
  body.push(circle(140, 140, 49, p.panel, `stroke="${p.rule}"`));
  body.push(mosaic(profile?.avatarGrid, { x: 140 - 14 * cell, y: 140 - 14 * cell, cell, clipId: "keeper" }));
  body.push(circle(140, 140, 46, "none", `stroke="${p.accent}" stroke-width="2"`));
  body.push(text(140, 208, "TANK KEEPER", { size: 7, fill: p.muted, spacing: 1.8, anchor: "middle" }));
  body.push(text(PAD, 252, ellipsise(nameOf(profile), 210, 23).text, { size: 23, family: SANS, weight: 700, fill: p.ink }));
  const langs = langsOf(profile);
  body.push(text(PAD, 272, langs.length ? `${langs[0].name} water` : "unfiltered", { size: 9.5, fill: p.muted }));
  body.push(text(PAD, 300, `${grouped(yearTotal(profile))}`, { size: 26, family: SANS, weight: 700, fill: p.accent }));
  body.push(text(PAD, 316, "CONTRIBUTIONS THIS YEAR", { size: 6.8, fill: p.muted, spacing: 1.3 }));
  body.push(text(PAD, 348, `${num(profile, "totalRepos")} fish in the tank`, { size: 9.5, fill: p.ink }));
  body.push(text(PAD, 366, `${formatCompact(num(profile, "totalStars"))} stars of light`, { size: 9.5, fill: p.muted }));

  // Foot strip.
  body.push(line(PAD, 398, W - PAD, 398, p.rule));
  const facts = [
    ["CURRENT STREAK", `${num(profile, "streak")} days`],
    ["BEST STREAK", `${num(profile, "bestStreak")} days`],
    ["FOLLOWERS", formatCompact(num(profile, "followers"))],
    ["LANGUAGES", `${langs.length}`],
  ];
  facts.forEach(([caption, value], i) => {
    const x = PAD + i * 208;
    body.push(text(x, 424, value, { size: 16, family: SANS, weight: 700, fill: p.ink }));
    body.push(text(x, 440, caption, { size: 6.8, fill: p.muted, spacing: 1.3 }));
  });

  return `${open(W, H, `${nameOf(profile)}'s reef tank: ${repos.length} pinned repositories as fish, ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${yearTotal(profile)} contributions this year, ${num(profile, "streak")} day streak`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 2. Tank plaque — identity strip (880 x 166)
 * ------------------------------------------------------------------ */
export function renderPlaque(profile = {}, theme = "ocean", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 166;
  const cell = 2.4;

  const body = [GUARD, page(p, { H, label: "TANK PLAQUE", handle: handleOf(profile) })];
  body.push(rect(PAD, 50, 588, 92, p.panel, `rx="4" stroke="${p.rule}"`));
  [[46, 46], [618, 46], [46, 146], [618, 146]].forEach(([x, y]) => body.push(circle(x, y, 3.4, p.rule)));
  body.push(text(PAD + 20, 74, nameOf(profile), { size: 19, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(PAD + 20, 96, ellipsise(clean(profile?.bio, "no note left on the tank"), 520, 11).text, { size: 11, fill: p.muted }));
  body.push(text(PAD + 20, 120, [clean(profile?.location, "location unknown"), `${num(profile, "totalRepos")} repositories`, `${formatCompact(num(profile, "totalStars"))} stars`].join("  ·  "), { size: 9, fill: p.muted }));

  body.push(`<defs><clipPath id="port"><circle cx="770" cy="100" r="38"/></clipPath></defs>`);
  body.push(circle(770, 100, 41, p.waterTop, `stroke="${p.rule}"`));
  body.push(mosaic(profile?.avatarGrid, { x: 770 - 14 * cell, y: 100 - 14 * cell, cell, clipId: "port" }));
  body.push(circle(770, 100, 38, "none", `stroke="${p.accent}"`));
  body.push(text(770, 152, `${num(profile, "followers")} watching`, { size: 7.5, fill: p.muted, anchor: "middle", spacing: 0.6 }));

  return `${open(W, H, `${nameOf(profile)}: tank plaque, ${clean(profile?.location, "no location")}, ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. Specimen tag (420 x 152), four of them
 * ------------------------------------------------------------------ */
export function renderSpecimen(repo = {}, index = 0, theme = "ocean", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420;
  const H = 152;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no description yet"), 300, 10, 2);

  const body = [
    GUARD,
    rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="10"'),
    rect(0.5, 0.5, Wc - 1, H - 1, "none", `rx="10" stroke="${p.rule}"`),
    rect(0, 0, Wc, 5, p.accent, 'rx="2"'),
    circle(22, 30, 5, p.paper, `stroke="${p.rule}"`),
    path(`M27 30 q18 10 34 4`, `fill="none" stroke="${p.rule}" stroke-width="1.4"`),
    text(40, 27, `SPECIMEN ${String(index + 1).padStart(2, "0")}`, { size: 7, fill: p.muted, spacing: 1.8 }),
    text(Wc - 20, 27, ellipsise(clean(repo?.language, "mixed").toUpperCase(), 110, 7).text, { size: 7, fill: p.muted, spacing: 1.4, anchor: "end" }),
    // Watermark silhouette of a fish.
    fish(Wc - 62, 92, 34, -1, p.accent, p.panel),
    text(20, 60, ellipsise(name, 270, 16).text, { size: 16, family: SANS, weight: 700, fill: p.ink }),
  ];
  lines.forEach((row, i) => body.push(text(20, 80 + i * 13, row, { size: 10, fill: p.muted })));
  body.push(line(20, 111, Wc - 20, 111, p.rule, 'stroke-dasharray="2 4"'));
  body.push(circle(26, 130, 4, clean(repo?.languageColor, p.second)));
  body.push(text(38, 134, ellipsise(clean(repo?.language, "mixed"), 96, 9).text, { size: 9, fill: p.ink }));
  body.push(text(Wc - 20, 134, `★ ${formatCompact(Number(repo?.stars) || 0)} · ${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 9, fill: p.muted, anchor: "end" }));
  body.push(text(20, 146, "tagged at the surface", { size: 6.5, fill: p.muted, opacity: 0.7 }));

  return `${open(Wc, H, `${name}: ${clean(repo?.language, "mixed")} specimen tag ${index + 1}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 4. Water chemistry — skills (880 x 288)
 * ------------------------------------------------------------------ */
export function renderChemistry(profile = {}, theme = "ocean", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const langs = langsOf(profile).slice(0, 6);

  const body = [GUARD, page(p, { H, label: "WATER CHEMISTRY · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 78, "each tube holds one language's share", { size: 11, fill: p.muted }));

  const tubeH = 112;
  const tubeY = 100;
  langs.forEach((lang, i) => {
    const pct = pctOf(lang, langs);
    const x = 44 + i * 136;
    const w = 44;
    const fillH = Math.max(4, (tubeH - 10) * (pct / 100));
    body.push(`<defs><clipPath id="tube${i}"><rect x="${x}" y="${tubeY}" width="${w}" height="${tubeH}" rx="8"/></clipPath></defs>`);
    body.push(rect(x, tubeY, w, tubeH, p.paper, `rx="8" stroke="${p.rule}"`));
    body.push(`<g clip-path="url(#tube${i})">` + rect(x + 2, tubeY + tubeH - fillH, w - 4, fillH, i % 2 ? p.second : p.accent, 'opacity="0.8"') + `</g>`);
    body.push(line(x + 6, tubeY + 10, x + 6, tubeY + tubeH - 12, "#ffffff", 'opacity="0.25"'));
    body.push(text(x + w / 2, tubeY + tubeH - fillH - 8, `${pct}%`, { size: 8.5, fill: p.ink, anchor: "middle", family: SANS, weight: 700 }));
    body.push(text(x, 244, ellipsise(clean(lang.name), 120, 10.5).text, { size: 10.5, fill: p.ink }));
    body.push(text(x, 260, `${Math.round(Number(lang.percentage) || 0)} raw`, { size: 7.5, fill: p.muted }));
  });
  if (!langs.length) body.push(text(PAD, 140, "no readings yet", { size: 11, fill: p.muted }));

  return `${open(W, H, `${nameOf(profile)}: water chemistry, ${langs.map((l) => `${l.name} ${pctOf(l, langs)}%`).join(", ")}`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 5. Gravel bed — activity (880 x 288)
 * ------------------------------------------------------------------ */
export function renderGravel(profile = {}, theme = "ocean", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const light = variant === "light";
  const weeks = weekRows(profile);
  const step = 16;
  const x0 = 40;
  const y0 = 104;

  const body = [GUARD, page(p, { H, label: "GRAVEL BED · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 78, "one pebble per day; darker gravel is a busier day", { size: 11, fill: p.muted }));
  body.push(`<style>.drift{animation:drift 7s linear infinite}@keyframes drift{to{stroke-dashoffset:-26}}</style>`);
  body.push(path(`M${x0 - 10} ${y0 - 10} q70 -8 140 0 t140 0 t150 0`, `fill="none" stroke="${p.accent}" stroke-width="1.4" opacity="0.5" stroke-dasharray="6 10" class="drift"`));

  weeks.forEach((week, col) => {
    week.forEach((level, row) => {
      const fill = levelFill(p.empty, light ? p.second : p.accent, level);
      body.push(
        path(
          `M${x0 + col * step} ${y0 + row * step} q7 -6 13 0 q1 7 -6 8 q-8 0 -7 -8 Z`,
          `fill="${fill}"${level === 0 ? ` stroke="${p.rule}"` : ""}`,
        ),
      );
    });
  });

  body.push(text(x0, y0 + 7 * step + 14, "WEEKS 1–26 · EVERY CELL IS REAL", { size: 7, fill: p.muted, spacing: 1.4 }));

  // Water-test column: streak, best, year.
  body.push(line(510, 90, 510, 240, p.rule));
  const facts = [
    ["CURRENT STREAK", `${num(profile, "streak")} days`],
    ["BEST STREAK", `${num(profile, "bestStreak")} days`],
    ["THIS YEAR", `${grouped(yearTotal(profile))}`],
  ];
  facts.forEach(([key, value], i) => {
    const y = 110 + i * 42;
    body.push(text(538, y, key, { size: 7.5, fill: p.muted, spacing: 1.6 }));
    body.push(text(538, y + 20, value, { size: 16, family: SANS, weight: 700, fill: i === 0 ? p.accent : p.ink }));
  });
  body.push(text(538, 236, "less", { size: 7, fill: p.muted }));
  [0, 1, 2, 3, 4].forEach((level, i) => {
    body.push(
      path(`M${574 + i * 16} ${230} q6 -5 11 0 q1 6 -5 7 q-7 0 -6 -7 Z`, `fill="${levelFill(p.empty, light ? p.second : p.accent, level)}"${level === 0 ? ` stroke="${p.rule}"` : ""}`),
    );
  });
  body.push(text(664, 236, "more", { size: 7, fill: p.muted }));

  return `${open(W, H, `${nameOf(profile)}: gravel bed, 26 weeks of contributions, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best streak, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const REEF_TANK_PANELS = [
  ["tank", renderTank, W, 460],
  ["plaque", renderPlaque, W, 166],
  ["specimen", renderSpecimen, 420, 152, true],
  ["chemistry", renderChemistry, W, 288],
  ["gravel", renderGravel, W, 288],
];
