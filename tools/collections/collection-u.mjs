/**
 * Collection U — Hatchling.
 *
 * Structure ported from the Code Pet reference: a handheld device hero, a care
 * card identity strip, four treat cards, an appetite panel and a growth log.
 * The reference fed a pet with commits; here the pet's mood is the current
 * streak against its own best, and every number on the device is the profile's
 * real figure. No invented levels or XP.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, path, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#f3efe2", 0.9) : mix(c.surface, "#100d09", 0.88),
    desk: light ? mix(c.surface, "#f3efe2", 0.9) : mix(c.surface, "#100d09", 0.88),
    shell: light ? "#fffdf6" : mix(c.panel, "#1a1610", 0.55),
    screen: light ? "#f2f6e9" : mix(c.panel, "#131a10", 0.55),
    ink: c.ink,
    muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.22 : 0.18),
    accent: c.accent,
    second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

const MOTION = `<style>.hp-bob{animation:hpbob 4.5s ease-in-out infinite}.hp-blink{animation:hpblink 6s steps(1,end) infinite;transform-origin:440px 196px}.hp-spark{animation:hpspark 3.4s ease-in-out infinite}
@keyframes hpbob{0%,100%{transform:translateY(2px)}50%{transform:translateY(-5px)}}
@keyframes hpblink{0%,92%,100%{transform:scaleY(1)}94%,96%{transform:scaleY(.08)}}
@keyframes hpspark{0%,100%{opacity:.2}50%{opacity:.9}}</style>`;

const mood = (profile) => {
  const best = num(profile, "bestStreak");
  const streak = num(profile, "streak");
  return best ? Math.round((streak / best) * 100) : 0;
};

/* ------------------------------------------------------------------ *
 * 1. Device — hero (880 x 450)
 * ------------------------------------------------------------------ */
export function renderDevice(profile = {}, theme = "spring", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 450;
  const level = Math.max(1, langsOf(profile).length);
  const m = mood(profile);
  const fed = yearTotal(profile);

  const body = [GUARD, MOTION, page(p, { H, label: "HATCHLING · DEVICE ONLINE", handle: handleOf(profile) })];

  // Shell.
  body.push(rect(148, 34, 584, 330, p.shell, 'rx="30"'));
  body.push(rect(148, 34, 584, 330, "none", `rx="30" stroke="${p.rule}" stroke-width="1.4"`));
  body.push(rect(180, 62, 520, 218, p.screen, 'rx="14"'));
  body.push(rect(180, 62, 520, 218, "none", `rx="14" stroke="${p.ink}" stroke-width="1.4" opacity="0.35"`));
  body.push(text(198, 84, "HATCHLING · v1.0", { size: 6.2, fill: p.muted, spacing: 1.8 }));
  body.push(text(682, 84, `LV ${level}`, { size: 6.2, fill: p.accent, spacing: 1.6, anchor: "end" }));

  // The pet, built from blocks.
  body.push(`<g class="hp-bob">`);
  body.push(rect(408, 118, 16, 22, p.second, 'rx="4"'));
  body.push(rect(456, 118, 16, 22, p.second, 'rx="4"'));
  body.push(rect(392, 136, 96, 78, p.accent, 'rx="20"'));
  body.push(rect(392, 172, 96, 42, p.accent, 'rx="16"'));
  body.push(rect(376, 170, 16, 22, p.second, 'rx="6"'));
  body.push(rect(488, 170, 16, 22, p.second, 'rx="6"'));
  body.push(rect(408, 206, 22, 12, p.second, 'rx="4"'));
  body.push(rect(450, 206, 22, 12, p.second, 'rx="4"'));
  body.push(`<g class="hp-blink">`);
  body.push(rect(412, 158, 12, 16, p.ink, 'rx="3"'));
  body.push(rect(456, 158, 12, 16, p.ink, 'rx="3"'));
  body.push(`</g>`);
  body.push(rect(410, 156, 4, 4, p.screen, 'rx="1"'));
  body.push(rect(454, 156, 4, 4, p.screen, 'rx="1"'));
  body.push(rect(430, 184, 20, 6, p.ink, 'rx="3"'));
  body.push(`</g>`);
  body.push(circle(440, 112, 2.4, p.accent, 'class="hp-spark"'));
  body.push(circle(500, 132, 2, p.accent, 'class="hp-spark"'));
  body.push(circle(382, 128, 2, p.accent, 'class="hp-spark"'));

  // Name plate under the pet.
  body.push(text(440, 244, ellipsise(clean(profile?.name, "your name"), 240, 11).text, { size: 11, family: SANS, weight: 700, fill: p.ink, anchor: "middle" }));
  body.push(text(440, 262, `hatched ${handleOf(profile)} · ${clean(profile?.location, "somewhere quiet")}`, { size: 7.2, fill: p.muted, anchor: "middle" }));

  // Three meters inside the bezel.
  const meter = (x, value, cap, fill) => [
    text(x, 296, cap, { size: 5.8, fill: p.muted, spacing: 1.2 }),
    rect(x, 302, 150, 8, p.empty, 'rx="4"'),
    rect(x, 302, Math.max(3, (150 * value) / 100), 8, fill, 'rx="4"'),
  ];
  body.push(...meter(198, m, "MOOD · OF BEST STREAK", p.accent));
  body.push(...meter(366, Math.min(100, Math.round((num(profile, "streak") / 30) * 100)), "RUN · 30 DAY GOAL", p.second));
  body.push(...meter(534, Math.min(100, Math.round((fed / 5000) * 100)), "FED · 5K THIS YEAR", mix(p.accent, p.second, 0.5)));

  // Buttons and D-pad.
  body.push(rect(196, 326, 56, 20, p.empty, 'rx="10"'));
  body.push(rect(196, 326, 22, 20, p.muted, 'rx="10" opacity="0.5"'));
  [0, 1, 2].forEach((i) => body.push(circle(640 + i * 26, 336, 7, i === 0 ? p.accent : p.empty, `stroke="${p.rule}"`)));
  body.push(circle(440, 340, 9, p.empty, `stroke="${p.rule}"`));

  body.push(line(PAD, 392, W - PAD, 392, p.rule));
  [
    [`${grouped(fed)}`, "CONTRIBUTIONS FED"],
    [`${num(profile, "streak")} d`, "CURRENT STREAK"],
    [`${num(profile, "bestStreak")} d`, "PERSONAL BEST"],
    [`${num(profile, "totalRepos")}`, "TOYS OWNED"],
  ].forEach(([value, caption], i) => {
    const x = PAD + i * 208;
    body.push(text(x, 416, value, { size: 17, family: SANS, weight: 700, fill: i === 1 ? p.accent : p.ink }));
    body.push(text(x, 430, caption, { size: 6.2, fill: p.muted, spacing: 1.3 }));
  });

  return `${open(W, H, `${nameOf(profile)}'s hatchling: level ${level}, mood ${m} percent of its best streak, ${fed} contributions fed, ${num(profile, "streak")} day streak, best ${num(profile, "bestStreak")} days`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 2. Care card — identity (880 x 160), static
 * ------------------------------------------------------------------ */
export function renderCare(profile = {}, theme = "spring", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 160;
  const langs = langsOf(profile);
  const bio = clampLines(clean(profile?.bio, "no care notes"), 250, 10, 2);

  const body = [GUARD, page(p, { H, label: "CARE CARD", handle: handleOf(profile) })];
  // Tag with a punched hole.
  body.push(rect(PAD, 52, 286, 90, p.shell, 'rx="8"'));
  body.push(rect(PAD, 52, 286, 90, "none", `rx="8" stroke="${p.rule}"`));
  body.push(circle(PAD + 22, 70, 6, p.desk, `stroke="${p.rule}"`));
  body.push(text(PAD + 40, 72, "OWNER", { size: 5.8, fill: p.muted, spacing: 1.5 }));
  body.push(text(PAD + 40, 90, ellipsise(nameOf(profile), 220, 16).text, { size: 16, family: SANS, weight: 700, fill: p.ink }));
  bio.forEach((row, i) => body.push(text(PAD + 14, 112 + i * 12, row, { size: 10, fill: p.muted })));

  [
    ["HABITAT", clean(profile?.location, "unlisted")],
    ["DIET", clean(langs[0]?.name, "anything")],
  ].forEach(([key, value], i) => {
    const x = 348 + i * 170;
    body.push(text(x, 70, key, { size: 5.8, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 88, ellipsise(value, 150, 11).text, { size: 11, fill: p.ink }));
  });
  body.push(text(348, 118, `${num(profile, "following")} following · ${num(profile, "followers")} visitors`, { size: 8, fill: p.muted }));
  body.push(text(348, 134, `${langs.length} tricks learned`, { size: 8, fill: p.muted }));

  body.push(line(690, 56, 690, 144, p.rule));
  body.push(text(712, 70, "TODAY", { size: 5.8, fill: p.muted, spacing: 1.5 }));
  body.push(text(712, 96, `${num(profile, "streak")}`, { size: 26, family: SANS, weight: 700, fill: p.accent }));
  body.push(text(712, 112, "day streak", { size: 8, fill: p.muted }));
  body.push(text(712, 134, `best ${num(profile, "bestStreak")}`, { size: 8, fill: p.muted }));

  return `${open(W, H, `${nameOf(profile)} care card: habitat ${clean(profile?.location, "unlisted")}, diet ${clean(langs[0]?.name, "anything")}, ${num(profile, "streak")} day streak, best ${num(profile, "bestStreak")}, ${num(profile, "followers")} visitors`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. Treat card (420 x 152)
 * ------------------------------------------------------------------ */
export function renderTreat(repo = {}, index = 0, theme = "spring", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420;
  const H = 152;
  const name = clean(repo?.name, "untitled");
  const stars = Number(repo?.stars) || 0;
  const lines = clampLines(clean(repo?.description, "no label"), 246, 9.5, 2);

  const body = [
    GUARD,
    rect(0.5, 0.5, Wc - 1, H - 1, p.shell, 'rx="12"'),
    rect(0.5, 0.5, Wc - 1, H - 1, "none", `rx="12" stroke="${p.rule}"`),
    text(18, 26, `TREAT ${String(index + 1).padStart(2, "0")}`, { size: 6.2, fill: p.muted, spacing: 1.6 }),
    text(Wc - 18, 26, ellipsise(clean(repo?.language, "MYSTERY").toUpperCase(), 110, 6).text, { size: 6, fill: p.muted, spacing: 1.4, anchor: "end" }),
  ];
  // Jar-shaped pictogram.
  body.push(rect(22, 48, 54, 74, p.empty, 'rx="10"'));
  body.push(rect(30, 40, 38, 12, p.accent, 'rx="5"'));
  body.push(circle(49, 88, 13, p.accent, 'opacity="0.75"'));
  body.push(circle(41, 106, 8, p.second));
  body.push(circle(60, 104, 6, p.second));
  body.push(text(96, 58, ellipsise(name, 250, 15).text, { size: 15, family: SANS, weight: 700, fill: p.ink }));
  lines.forEach((row, i) => body.push(text(96, 74 + i * 12, row, { size: 9.5, fill: p.muted })));
  body.push(line(96, 104, Wc - 16, 104, p.rule, 'stroke-dasharray="2 3"'));
  body.push(text(96, 122, "SNACK VALUE", { size: 5.6, fill: p.muted, spacing: 1.3 }));
  body.push(text(96, 138, `★ ${formatCompact(stars)}`, { size: 12, family: SANS, weight: 700, fill: p.accent }));
  body.push(text(Wc - 16, 138, `${formatCompact(Number(repo?.forks) || 0)} shared`, { size: 8, fill: p.muted, anchor: "end" }));

  return `${open(Wc, H, `${name}: treat ${index + 1}, ${clean(repo?.language, "mixed")}, ${stars} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 4. Appetite — skills (880 x 280), static
 * ------------------------------------------------------------------ */
export function renderAppetite(profile = {}, theme = "spring", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 280;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);

  const body = [GUARD, page(p, { H, label: "APPETITE · PREFERRED LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 74, "What the hatchling eats most", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 74, "SHARE OF DIET", { size: 6.6, fill: p.muted, spacing: 1.6, anchor: "end" }));

  langs.forEach((lang, i) => {
    const pct = pctOf(lang, all);
    const y = 100 + i * 26;
    body.push(rect(PAD, y, 10, 14, i === 0 ? p.accent : p.second, 'rx="3"'));
    body.push(text(PAD + 22, y + 11, ellipsise(clean(lang.name), 130, 10.5).text, { size: 10.5, fill: p.ink }));
    // Bowl: a half-circle whose fill is the share.
    const bx = 230;
    const bw = 380;
    body.push(`<path d="M${bx} ${y + 2} h${bw} a${bw / 2} 12 0 0 1 -${bw} 0 z" fill="${p.empty}"/>`);
    body.push(`<path d="M${bx} ${y + 2} h${(bw * pct) / 100} a${(bw * pct) / 200} 12 0 0 1 -${(bw * pct) / 100} 0 z" fill="${i === 0 ? p.accent : p.second}" opacity="0.85"/>`);
    body.push(line(bx, y + 2, bx + bw, y + 2, p.rule, 'opacity="0.5"'));
    body.push(text(W - PAD, y + 11, `${pct}%`, { size: 10, family: SANS, weight: 700, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 130, "nothing in the bowl", { size: 11, fill: p.muted }));

  body.push(line(PAD, 258, W - PAD, 258, p.rule));
  body.push(text(PAD, 272, `${langs.length} foods · measured, not guessed`, { size: 6.8, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)} appetite: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ") : "no languages declared"}, ${langsOf(profile).length} languages, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 5. Growth log — activity (880 x 300)
 * ------------------------------------------------------------------ */
export function renderGrowth(profile = {}, theme = "spring", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 300;
  const weeks = weekRows(profile);
  const step = 15;
  const x0 = 44;
  const y0 = 102;

  const body = [GUARD, `<style>.hp-leaf{animation:hpleaf 6s ease-in-out infinite}@keyframes hpleaf{0%,100%{opacity:.55}50%{opacity:1}}</style>`, page(p, { H, label: "GROWTH LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "One seed per day, grown by activity", { size: 15, family: SANS, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "PLOT 01", { size: 6.4, fill: p.muted, spacing: 1.6, anchor: "end" }));

  // Soil bed.
  body.push(rect(x0 - 10, y0 - 10, 26 * step + 8, 7 * step + 12, p.empty, 'rx="6"'));
  if (!weeks.length) body.push(text(x0, y0 + 40, "bare soil", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => {
    week.forEach((level, row) => {
      const x = x0 + col * step + 4;
      const y = y0 + row * step + 4;
      if (!level) {
        body.push(circle(x + 3, y + 4, 1.4, p.muted, 'opacity="0.35"'));
        return;
      }
      const h = 4 + level * 2.1;
      body.push(rect(x + 1, y + 8 - h, 3, h, level > 2 ? p.accent : p.second, 'rx="1.5"'));
      body.push(circle(x + 2.5, y + 7 - h, 2.4, level > 2 ? p.accent : p.second, level === 4 ? 'class="hp-leaf"' : 'opacity="0.8"'));
    });
  });
  body.push(text(x0, y0 + 7 * step + 16, "WEEK 1", { size: 6.4, fill: p.muted, spacing: 1.3 }));
  body.push(text(x0 + 26 * step, y0 + 7 * step + 16, "WEEK 26", { size: 6.4, fill: p.muted, spacing: 1.3, anchor: "end" }));

  body.push(line(486, 86, 486, 240, p.rule));
  [
    ["CURRENT STREAK", `${num(profile, "streak")} days`],
    ["BEST STREAK", `${num(profile, "bestStreak")} days`],
    ["THIS YEAR", `${grouped(yearTotal(profile))}`],
  ].forEach(([key, value], i) => {
    const y = 106 + i * 44;
    body.push(text(510, y, key, { size: 6.6, fill: p.muted, spacing: 1.6 }));
    body.push(text(510, y + 21, value, { size: 18, family: SANS, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(line(PAD, 262, W - PAD, 262, p.rule));
  body.push(text(PAD, 278, "26 weeks · 182 seeds · every seed a real day", { size: 6.8, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)}: growth log, 26 weeks of contributions as seedlings, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const HATCHLING_PANELS = [
  ["device", renderDevice, W, 450],
  ["care", renderCare, W, 160],
  ["treat", renderTreat, 420, 152, true],
  ["appetite", renderAppetite, W, 280],
  ["growth", renderGrowth, W, 300],
];
