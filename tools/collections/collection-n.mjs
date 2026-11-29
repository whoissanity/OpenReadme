/**
 * Collection N — Tape Deck.
 *
 * Structure ported from the Mixtape reference: cassette hero, liner strip, a
 * track list, language "sides" and a tape-counter log. Track titles are pinned
 * repositories, the play count is stars, and the tape holes are 26 weeks of
 * real contributions. The reference printed a decorative cassette; here the
 * reels, the counter wheels and the holes all carry profile data.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor, W, PAD, MONO, SANS, SERIF, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, path, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#f2ecdf", 0.8) : mix(c.surface, "#141210", 0.82),
    panel: light ? "#ffffff" : mix(c.panel, "#201d19", 0.55),
    shell: light ? mix(c.panel, "#d8cfc0", 0.55) : mix(c.panel, "#2a2622", 0.5),
    label: light ? mix("#fbf3e2", c.surface, 0.06) : mix("#f6ecd4", c.panel, 0.06),
    labelInk: "#2a2218",
    labelMuted: "#6d604c",
    ink: c.ink,
    muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.2 : 0.18),
    accent: c.accent,
    second: c["accent-2"],
    empty: mix(c.panel, c.ink, light ? 0.08 : 0.1),
  };
}

/** Cassette reel: rim, hub and four spokes, spun by CSS on the hero only. */
function reel(cx, cy, r, p, cls, delay, reverse = false) {
  const spokes = [0, 45, 90, 135].map((a) =>
    `<line x1="${cx - r + 8}" y1="${cy}" x2="${cx + r - 8}" y2="${cy}" stroke="${p.labelMuted}" stroke-width="2.4" opacity="0.55" transform="rotate(${a} ${cx} ${cy})"/>`,
  );
  return (
    `<g class="${cls}" style="animation-delay:${delay}s;${reverse ? "animation-direction:reverse;" : ""}">` +
    circle(cx, cy, r, p.shell, `stroke="${p.labelMuted}" stroke-width="1.4"`) +
    circle(cx, cy, r * 0.72, "none", `stroke="${p.labelMuted}" stroke-width="1" opacity="0.5"`) +
    spokes.join("") +
    circle(cx, cy, r * 0.3, p.label, `stroke="${p.labelMuted}" stroke-width="1.4"`) +
    circle(cx, cy, 3, p.labelMuted) +
    `</g>`
  );
}

/** Mechanical counter: one dark wheel per character. */
function wheels(x, y, value, p) {
  return Array.from(String(value).replace(/,/g, ""))
    .map((ch, i) =>
      ch === ","
        ? text(x + i * 21, y + 19, ",", { size: 15, fill: p.ink })
        : rect(x + i * 21, y, 18, 26, p.panel, `rx="3" stroke="${p.rule}"`) +
          text(x + i * 21 + 9, y + 19, ch, { size: 15, fill: p.ink, family: MONO, anchor: "middle" }),
    )
    .join("");
}

/* ------------------------------------------------------------------ *
 * 1. Cassette — hero (880 x 470)
 * ------------------------------------------------------------------ */
export function renderTape(profile = {}, theme = "summer", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 470;
  const langs = langsOf(profile);
  const repos = reposOf(profile);

  const body = [GUARD, page(p, { H, label: "TAPE DECK · SIDE A", handle: handleOf(profile) })];
  body.push(
    `<style>.reel{animation:spin 7s linear infinite;transform-box:fill-box;transform-origin:center}@keyframes spin{to{transform:rotate(360deg)}}` +
      `.cap{animation:cap 2.6s steps(1) infinite}@keyframes cap{0%,49%{opacity:1}50%,100%{opacity:.2}}</style>`,
  );

  // Shell.
  body.push(rect(48, 64, 584, 344, p.shell, 'rx="18"'));
  body.push(rect(48.5, 64.5, 583, 343, "none", `rx="18" stroke="${p.rule}"`));
  [[72, 88], [608, 88], [72, 384], [608, 384]].forEach(([x, y]) => {
    body.push(circle(x, y, 3.6, p.paper, `stroke="${p.rule}"`));
    body.push(line(x - 2.4, y, x + 2.4, y, p.rule));
  });

  // Label.
  body.push(rect(72, 88, 536, 182, p.label, 'rx="4"'));
  body.push(rect(72, 88, 536, 182, "none", `stroke="${p.labelMuted}" opacity="0.3"`));
  body.push(text(92, 116, "SIDE A", { size: 8, fill: p.labelMuted, spacing: 2.6, weight: 700 }));
  body.push(text(588, 116, `${repos.length} PINNED TRACKS`, { size: 8, fill: p.labelMuted, spacing: 1.8, anchor: "end" }));
  body.push(text(92, 148, ellipsise(nameOf(profile), 470, 26).text, { size: 26, family: SERIF, weight: 700, fill: p.labelInk }));
  body.push(
    text(92, 168, langs.length ? `${langs[0].name} · ${langs[1] ? `${langs[1].name} · ` : ""}github.com/${handleOf(profile)}` : `github.com/${handleOf(profile)}`, {
      size: 9,
      fill: p.labelMuted,
      spacing: 0.5,
    }),
  );
  body.push(line(92, 182, 588, 182, p.labelMuted, 'opacity="0.4" stroke-dasharray="2 4"'));
  const labelFacts = [
    ["TRACKS", `${repos.length}`],
    ["PLAYS", formatCompact(num(profile, "totalStars"))],
    ["YEAR", grouped(yearTotal(profile))],
    ["STREAK", `${num(profile, "streak")}d`],
  ];
  labelFacts.forEach(([key, value], i) => {
    const x = 92 + i * 126;
    body.push(text(x, 206, key, { size: 7, fill: p.labelMuted, spacing: 1.6 }));
    body.push(text(x, 230, value, { size: 17, family: SERIF, weight: 700, fill: p.labelInk }));
  });
  // Label stripes.
  [0, 1, 2, 3].forEach((i) => body.push(rect(92 + i * 10, 244, 5, 12, i % 2 ? p.accent : p.second, 'opacity="0.55"')));
  body.push(text(588, 254, clean(profile?.location, "recorded live"), { size: 8, fill: p.labelMuted, anchor: "end" }));

  // Window and reels.
  body.push(rect(110, 288, 460, 92, p.paper, 'rx="10"'));
  body.push(rect(110, 288, 460, 92, "none", `rx="10" stroke="${p.rule}"`));
  body.push(path("M196 306 C250 292 430 292 484 306", `fill="none" stroke="${p.labelMuted}" stroke-width="3" opacity="0.35"`));
  body.push(reel(196, 334, 34, p, "reel", 0));
  body.push(reel(484, 334, 34, p, "reel", 0, true));
  body.push(line(230, 324, 450, 324, p.labelMuted, 'stroke-width="1.4" opacity="0.4"'));
  body.push(circle(622, 334, 5, p.accent, 'class="cap"'));

  // Deck column.
  body.push(text(668, 96, "DECK METER", { size: 8, fill: p.muted, spacing: 2 }));
  body.push(text(668, 132, `${grouped(yearTotal(profile))}`, { size: 30, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(668, 148, "CONTRIBUTIONS THIS YEAR", { size: 6.8, fill: p.muted, spacing: 1.3 }));
  const rows = [
    ["REPOSITORIES", `${num(profile, "totalRepos")}`],
    ["STARS", formatCompact(num(profile, "totalStars"))],
    ["FOLLOWERS", formatCompact(num(profile, "followers"))],
    ["BEST STREAK", `${num(profile, "bestStreak")} days`],
  ];
  rows.forEach(([key, value], i) => {
    const y = 186 + i * 30;
    body.push(text(668, y, key, { size: 7, fill: p.muted, spacing: 1.2 }));
    body.push(text(848, y, value, { size: 12, family: SANS, weight: 700, fill: p.ink, anchor: "end" }));
    body.push(line(668, y + 7, 848, y + 7, p.rule, 'opacity="0.5"'));
  });

  // Level meter: one bar per language, height is its real share.
  body.push(text(668, 322, "LEVELS", { size: 7, fill: p.muted, spacing: 1.4 }));
  const maxPct = Math.max(1, ...langs.slice(0, 6).map((lang) => pctOf(lang, langs)));
  langs.slice(0, 6).forEach((lang, i) => {
    const h = Math.max(6, (46 * pctOf(lang, langs)) / maxPct);
    body.push(rect(668 + i * 28, 388 - h, 18, h, i % 2 ? p.second : p.accent, 'rx="2" opacity="0.8"'));
  });
  body.push(line(666, 390, 846, 390, p.rule));

  return `${open(W, H, `${nameOf(profile)}'s tape deck: ${repos.length} pinned tracks, ${num(profile, "totalStars")} stars, ${yearTotal(profile)} contributions this year, ${num(profile, "streak")} day streak`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 2. Liner notes — identity strip (880 x 166)
 * ------------------------------------------------------------------ */
export function renderLiner(profile = {}, theme = "summer", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 166;

  const body = [GUARD, page(p, { H, label: "LINER NOTES · REAR COVER", handle: handleOf(profile) })];
  body.push(rect(PAD, 46, W - PAD * 2, 4, p.shell));
  body.push(text(PAD, 76, ellipsise(nameOf(profile), 420, 21).text, { size: 21, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(PAD, 98, ellipsise(clean(profile?.bio, "no liner notes on this copy"), 520, 11).text, { size: 11, fill: p.muted }));
  body.push(
    text(PAD, 122, [clean(profile?.location, "location unlisted"), `recorded live at github.com/${handleOf(profile)}`].join("  ·  "), {
      size: 9,
      fill: p.muted,
    }),
  );
  body.push(text(PAD, 146, `${num(profile, "totalRepos")} releases  ·  ${formatCompact(num(profile, "totalStars"))} plays  ·  ${num(profile, "followers")} listeners`, { size: 9, fill: p.ink, opacity: 0.8 }));

  // Stamp.
  body.push(rect(660, 52, 188, 84, "none", `stroke="${p.accent}" stroke-width="2" rx="4" transform="rotate(-3 754 94)"`));
  body.push(text(754, 84, "SIDE A / SIDE B", { size: 10, fill: p.accent, spacing: 1.6, anchor: "middle", weight: 700 }));
  body.push(text(754, 106, `${langsOf(profile).length} LANGUAGES ON TAPE`, { size: 7, fill: p.accent, spacing: 1.2, anchor: "middle" }));
  body.push(text(754, 124, "NO FAST-FORWARD", { size: 6.5, fill: p.muted, spacing: 1.2, anchor: "middle" }));

  return `${open(W, H, `${nameOf(profile)}: liner notes, ${clean(profile?.location, "no location")}, ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. Track card (420 x 152), four of them
 * ------------------------------------------------------------------ */
export function renderTrack(repo = {}, index = 0, theme = "summer", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420;
  const H = 152;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no description yet"), 306, 10, 2);

  const body = [
    GUARD,
    rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="10"'),
    rect(0.5, 0.5, Wc - 1, H - 1, "none", `rx="10" stroke="${p.rule}"`),
    rect(20, 20, 42, 42, p.shell, 'rx="6"'),
    text(41, 47, String(index + 1).padStart(2, "0"), { size: 17, family: SERIF, weight: 700, fill: p.ink, anchor: "middle" }),
    text(76, 30, `SIDE ${index < 2 ? "A" : "B"} · TRACK ${String(index + 1).padStart(2, "0")}`, { size: 6.8, fill: p.muted, spacing: 1.4 }),
    text(76, 52, ellipsise(name, 300, 16).text, { size: 16, family: SANS, weight: 700, fill: p.ink }),
  ];
  lines.forEach((row, i) => body.push(text(76, 70 + i * 13, row, { size: 10, fill: p.muted })));
  body.push(line(20, 102, Wc - 20, 102, p.rule, 'stroke-dasharray="2 4"'));
  body.push(circle(26, 122, 4, clean(repo?.languageColor, p.second)));
  body.push(text(38, 126, ellipsise(clean(repo?.language, "mixed"), 92, 9).text, { size: 9, fill: p.ink }));
  body.push(text(184, 126, `★ ${formatCompact(Number(repo?.stars) || 0)} plays`, { size: 9, fill: p.muted }));
  body.push(text(Wc - 20, 126, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 9, fill: p.muted, anchor: "end" }));
  body.push(text(20, 143, clean(repo?.pushedAt).slice(0, 10) || "unreleased", { size: 6.8, fill: p.muted, opacity: 0.75 }));
  body.push(text(Wc - 20, 143, `${index % 2 === 0 ? "33 RPM" : "45 RPM"}`, { size: 6.8, fill: p.muted, anchor: "end", spacing: 1 }));

  return `${open(Wc, H, `${name}: track ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 4. Tracklist — skills (880 x 288)
 * ------------------------------------------------------------------ */
export function renderTracklist(profile = {}, theme = "summer", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const langs = langsOf(profile).slice(0, 6);

  const body = [GUARD, page(p, { H, label: "SIDE A · TRACKLIST", handle: handleOf(profile) })];
  body.push(text(PAD, 78, "six tracks, one for each language", { size: 11, fill: p.muted }));
  if (!langs.length) body.push(text(PAD, 128, "the tape is blank", { size: 11, fill: p.muted }));

  langs.forEach((lang, i) => {
    const pct = pctOf(lang, langs);
    const y = 110 + i * 26;
    const end = 232 + pct * 12;
    body.push(text(PAD, y + 4, String(i + 1).padStart(2, "0"), { size: 9, fill: p.muted }));
    body.push(text(PAD + 30, y + 4, ellipsise(clean(lang.name), 120, 11).text, { size: 11, family: SERIF, fill: p.ink }));
    body.push(line(170, y + 8, end, y + 8, i % 2 ? p.second : p.accent, 'stroke-width="3" stroke-linecap="round"'));
    body.push(line(170, y + 8, 232 + 41 * 12, y + 8, p.rule, 'stroke-dasharray="1 6"'));
    body.push(text(W - PAD, y + 4, `${pct}%`, { size: 11, fill: p.ink, anchor: "end", family: SANS, weight: 700 }));
  });

  body.push(text(PAD, H - 18, "play time is each language's real share", { size: 9, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)}: tracklist, ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, langs)}%`).join(", ") : "no language tracks on file"}`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 5. Tape counter — activity (880 x 288)
 * ------------------------------------------------------------------ */
export function renderCounter(profile = {}, theme = "summer", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);

  const body = [GUARD, page(p, { H, label: "TAPE COUNTER · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 78, "one sprocket hole per day", { size: 11, fill: p.muted }));

  body.push(`<style>.rec{animation:rec 2s steps(1) infinite}@keyframes rec{0%,49%{opacity:1}50%,100%{opacity:.15}}</style>`);
  body.push(circle(PAD + 484, 110, 3.5, p.accent, 'class="rec"'));
  body.push(rect(PAD, 100, 470, 120, p.shell, 'rx="10"'));
  body.push(rect(PAD, 100, 470, 120, "none", `rx="10" stroke="${p.rule}"`));
  weeks.forEach((week, col) => {
    week.forEach((level, row) => {
      body.push(
        rect(PAD + 14 + col * 17, 116 + row * 15, 9, 11, levelFill(p.empty, p.accent, level), `rx="4"${level === 0 ? ` stroke="${p.rule}"` : ""}`),
      );
    });
  });
  body.push(text(PAD + 14, 236, "WEEK 1", { size: 6.8, fill: p.muted, spacing: 1.4 }));
  body.push(text(PAD + 456, 236, "WEEK 26", { size: 6.8, fill: p.muted, spacing: 1.4, anchor: "end" }));

  const facts = [
    ["CURRENT STREAK", `${num(profile, "streak")}`, "days"],
    ["BEST STREAK", `${num(profile, "bestStreak")}`, "days"],
    ["THIS YEAR", grouped(yearTotal(profile)), "contributions"],
  ];
  facts.forEach(([key, value, unit], i) => {
    const y = 104 + i * 54;
    body.push(text(548, y, key, { size: 7.2, fill: p.muted, spacing: 1.5 }));
    body.push(wheels(548, y + 8, value, p));
    body.push(text(548 + String(value).replace(/,/g, "").length * 21 + 6, y + 27, unit, { size: 7.5, fill: p.muted }));
  });

  return `${open(W, H, `${nameOf(profile)}: tape counter, 26 weeks of contributions, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best streak, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const TAPE_DECK_PANELS = [
  ["tape", renderTape, W, 470],
  ["liner", renderLiner, W, 166],
  ["track", renderTrack, 420, 152, true],
  ["tracklist", renderTracklist, W, 288],
  ["counter", renderCounter, W, 288],
];
