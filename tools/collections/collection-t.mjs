/**
 * Collection T — Credit Roll.
 *
 * Structure ported from the Title Sequence reference: a widescreen title card,
 * a billing-block identity strip, four scene cards, an end-credits panel and a
 * film-strip log. The reference opened a film about the profile; here the
 * picture is a still of the avatar, the runtime is 26 weeks, and the box office
 * is the year's real contribution count.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 */
import { tokensFor, W, PAD, MONO, SANS, SERIF, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, weekTotals, mix, rect, circle, line, text, label, open, GUARD, mosaic, page, clampLines, formatCompact, ellipsise } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#efeae2", 0.9) : mix(c.surface, "#0a0908", 0.92),
    house: light ? mix(c.surface, "#efeae2", 0.9) : mix(c.surface, "#0a0908", 0.92),
    card: light ? "#fffdf7" : mix(c.panel, "#131110", 0.55),
    ink: c.ink,
    muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.26 : 0.2),
    accent: c.accent,
    second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.05 : 0.1),
  };
}

const MOTION = `<style>.cr-fade{animation:crfade 11s ease-in-out infinite}.cr-grain{animation:crgrain 8s steps(1,end) infinite}
@keyframes crfade{0%,100%{opacity:.72}45%{opacity:1}}
@keyframes crgrain{0%,92%,100%{opacity:.05}93%{opacity:.12}96%{opacity:.03}}</style>`;

/* ------------------------------------------------------------------ *
 * 1. Title card — hero (880 x 440)
 * ------------------------------------------------------------------ */
export function renderTitle(profile = {}, theme = "editorial", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 440;
  const bio = clampLines(clean(profile?.bio, "a life in public commits"), 330, 11, 2);
  const langs = langsOf(profile).slice(0, 3);

  const body = [GUARD, MOTION, page(p, { H, label: "A PROFILE IN FIVE ACTS", handle: handleOf(profile) })];
  // Letterbox.
  body.push(rect(0, 0, W, 22, p.ink));
  body.push(rect(0, H - 26, W, 26, p.ink));
  body.push(text(PAD, 15, "PROJECTION 01 · 1.85:1", { size: 6, fill: p.house, spacing: 2 }));
  body.push(text(W - PAD, 15, "26 WEEKS", { size: 6, fill: p.house, spacing: 2, anchor: "end" }));

  // The still: duotone avatar in a widescreen frame.
  body.push(`<defs><clipPath id="cstill"><rect x="32" y="86" width="352" height="200" rx="2"/></clipPath></defs>`);
  body.push(rect(32, 86, 352, 200, p.empty));
  body.push(mosaic(profile?.avatarGrid, { x: 32, y: 86, cell: 200 / 28, clipId: "cstill" }));
  body.push(rect(32, 86, 352, 200, p.accent, 'opacity="0.12"'));
  body.push(rect(32, 86, 352, 200, "none", `stroke="${p.rule}"`));
  body.push(rect(32, 86, 352, 200, p.ink, 'opacity="0.05" class="cr-grain"'));
  body.push(text(42, 278, "STILL 01 · THE SUBJECT", { size: 6, fill: p.house, spacing: 1.6 }));
  body.push(text(42, 104, "35MM", { size: 5.6, fill: p.house, spacing: 1.6, opacity: 0.7 }));

  // Title block.
  body.push(text(416, 104, "OPENS TONIGHT", { size: 6.8, fill: p.accent, spacing: 2.6 }));
  body.push(text(416, 156, ellipsise(nameOf(profile).toUpperCase(), 430, 34).text, { size: 34, family: SERIF, weight: 700, fill: p.ink, spacing: 2.4 }));
  body.push(line(416, 172, W - PAD, 172, p.ink, 'stroke-width="0.8"'));
  bio.forEach((row, i) => body.push(text(416, 194 + i * 16, row, { size: 11, family: SERIF, fill: p.muted, style: 'font-style="italic"' })));
  body.push(text(416, 236, langs.length ? `IN ${langs.map((l) => clean(l.name).toUpperCase()).join(" · ")}` : "IN NO DECLARED LANGUAGE", { size: 6.6, fill: p.muted, spacing: 1.8 }));

  // Billing.
  [
    ["DIRECTED BY", clean(profile?.name, "unknown")],
    ["SHOT ON LOCATION", clean(profile?.location, "unlisted")],
    ["BOX OFFICE", `${grouped(yearTotal(profile))} contributions`],
  ].forEach(([key, value], i) => {
    const x = 416 + i * 148;
    body.push(text(x, 272, key, { size: 5.8, fill: p.muted, spacing: 1.3 }));
    body.push(text(x, 288, ellipsise(value, 132, 8.5).text, { size: 8.5, fill: p.ink }));
  });

  body.push(line(32, 310, W - PAD, 310, p.rule));
  body.push(text(PAD, 330, "A FILM ABOUT SHOWING UP", { size: 6.6, fill: p.muted, spacing: 2 }));
  body.push(text(W - PAD, 330, `${num(profile, "totalRepos")} SCENES · ${num(profile, "bestStreak")} DAY BEST RUN`, { size: 6.6, fill: p.muted, spacing: 1.6, anchor: "end" }));

  body.push(text(PAD, 362, `${num(profile, "streak")}`, { size: 22, family: SERIF, weight: 700, fill: p.accent }));
  body.push(text(PAD + 30, 362, "DAY STREAK", { size: 6.2, fill: p.muted, spacing: 1.3 }));
  body.push(text(PAD + 140, 362, `${formatCompact(num(profile, "totalStars"))} stars`, { size: 10, family: SERIF, fill: p.ink }));
  body.push(text(PAD + 260, 362, `${formatCompact(num(profile, "followers"))} in the audience`, { size: 10, family: SERIF, fill: p.ink }));
  body.push(text(W - PAD, 362, "NO EXTRAS WERE HARMED", { size: 6.2, fill: p.muted, spacing: 1.4, anchor: "end" }));
  body.push(text(W - PAD, 400, "drawn from public profile data", { size: 6, fill: p.house, spacing: 1.2, anchor: "end", opacity: 0.6 }));

  return `${open(W, H, `${nameOf(profile)}: title card. ${yearTotal(profile)} contributions this year, ${num(profile, "totalRepos")} repositories, ${num(profile, "streak")} day streak, best ${num(profile, "bestStreak")} days, showing in ${clean(profile?.location, "an unlisted place")}`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 2. Billing block — identity (880 x 164), static
 * ------------------------------------------------------------------ */
export function renderBilling(profile = {}, theme = "editorial", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 164;
  const langs = langsOf(profile);
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no synopsis"), 240, 10, 2);

  const body = [GUARD, page(p, { H, label: "BILLING BLOCK", handle: handleOf(profile) })];
  body.push(line(PAD, 52, W - PAD, 52, p.ink, 'stroke-width="1"'));
  body.push(text(PAD, 76, ellipsise(nameOf(profile).toUpperCase(), 260, 17).text, { size: 17, family: SERIF, weight: 700, fill: p.ink, spacing: 1.6 }));
  bio.forEach((row, i) => body.push(text(PAD, 96 + i * 13, row, { size: 10, family: SERIF, fill: p.muted })));
  body.push(text(PAD, 134, `${langs.length} languages · ${clean(repo.name, "no lead")} leads`, { size: 8, fill: p.muted }));

  [
    ["STARRING", clean(profile?.name, "unknown")],
    ["DIRECTOR", clean(profile?.handle ?? profile?.username, "unknown")],
    ["LOCATION", clean(profile?.location, "unlisted")],
    ["RUNTIME", "26 weeks"],
  ].forEach(([key, value], i) => {
    const x = 330 + i * 136;
    body.push(line(x - 14, 52, x - 14, 148, p.rule));
    body.push(text(x, 76, key, { size: 6, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 94, ellipsise(value, 118, 9).text, { size: 9, family: SERIF, fill: p.ink }));
    body.push(text(x, 120, i === 0 ? `${formatCompact(num(profile, "followers"))} in audience` : i === 1 ? `${num(profile, "following")} following` : i === 2 ? `${num(profile, "totalRepos")} scenes` : `${grouped(yearTotal(profile))} takes`, { size: 8, fill: p.muted }));
  });

  return `${open(W, H, `${nameOf(profile)} billing block: ${clean(profile?.bio, "no synopsis")}, ${clean(profile?.location, "unlisted")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos")} repositories`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. Scene card (420 x 152)
 * ------------------------------------------------------------------ */
export function renderScene(repo = {}, index = 0, theme = "editorial", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420;
  const H = 152;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no action described"), 366, 9.5, 2);

  const body = [
    GUARD,
    rect(0.5, 0.5, Wc - 1, H - 1, p.card, 'rx="2"'),
    rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`),
    text(18, 26, `SCENE ${String(index + 1).padStart(2, "0")} · INT. REPOSITORY`, { size: 6, fill: p.accent, spacing: 1.5 }),
    text(Wc - 18, 26, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 100, 6).text, { size: 6, fill: p.muted, spacing: 1.4, anchor: "end" }),
    line(18, 34, Wc - 18, 34, p.ink, 'stroke-width="0.7"'),
    text(18, 66, ellipsise(name.toUpperCase(), 340, 21).text, { size: 21, family: SERIF, weight: 700, fill: p.ink, spacing: 1 }),
  ];
  lines.forEach((row, i) => body.push(text(18, 86 + i * 14, row, { size: 9.5, family: SERIF, fill: p.muted, style: 'font-style="italic"' })));
  body.push(text(18, 122, "TAKE", { size: 5.8, fill: p.muted, spacing: 1.4 }));
  body.push(text(18, 138, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 10, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(108, 122, "PRINTS", { size: 5.8, fill: p.muted, spacing: 1.4 }));
  body.push(text(108, 138, `${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 10, family: SERIF, fill: p.ink }));
  body.push(text(Wc - 18, 122, "WRAPPED", { size: 5.8, fill: p.muted, spacing: 1.4, anchor: "end" }));
  body.push(text(Wc - 18, 138, clean(repo?.pushedAt).slice(0, 10) || "unshot", { size: 9, family: SERIF, fill: p.ink, anchor: "end" }));

  return `${open(Wc, H, `${name}: scene ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 4. End credits — skills (880 x 280), static
 * ------------------------------------------------------------------ */
export function renderCredits(profile = {}, theme = "editorial", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 280;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);

  const body = [GUARD, page(p, { H, label: "END CREDITS · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(W / 2, 66, "LANGUAGES IN ORDER OF APPEARANCE", { size: 6.6, fill: p.muted, spacing: 2.4, anchor: "middle" }));
  body.push(line(300, 76, W - 300, 76, p.rule));
  langs.forEach((lang, i) => {
    const y = 104 + i * 25;
    body.push(text(300, y, ellipsise(clean(lang.name), 160, 10).text, { size: 10, family: SERIF, fill: p.ink, anchor: "end" }));
    body.push(line(312, y - 4, 512, y - 4, p.rule, 'stroke-dasharray="1 3" opacity="0.6"'));
    body.push(text(524, y, `${pctOf(lang, all)}%`, { size: 10, family: SERIF, fill: i === 0 ? p.accent : p.ink }));
  });
  if (!langs.length) body.push(text(W / 2, 140, "no credits yet", { size: 11, family: SERIF, fill: p.muted, anchor: "middle" }));
  body.push(line(300, 250, W - 300, 250, p.rule));
  body.push(text(W / 2, 266, `${grouped(yearTotal(profile))} CONTRIBUTIONS · ${num(profile, "totalRepos")} PRODUCTIONS`, { size: 6.2, fill: p.muted, spacing: 1.8, anchor: "middle" }));

  return `${open(W, H, `${nameOf(profile)} end credits: ${langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ")}; ${yearTotal(profile)} contributions, ${num(profile, "totalRepos")} repositories`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * 5. Film strip — activity (880 x 300)
 * ------------------------------------------------------------------ */
export function renderStrip(profile = {}, theme = "editorial", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 300;
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const frames = totals.length ? totals : [];
  const x0 = 40;
  const frameW = 28;
  const gap = 4;

  const body = [GUARD, `<style>.cr-expose{animation:crexpose 6s ease-in-out infinite}@keyframes crexpose{0%,100%{opacity:.45}50%{opacity:1}}</style>`, page(p, { H, label: "FILM STRIP · 26 FRAMES", handle: handleOf(profile) })];
  body.push(text(PAD, 74, "One frame per week, exposure by activity", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 74, "PRINT 01", { size: 6.2, fill: p.muted, spacing: 1.8, anchor: "end" }));

  // Sprocket holes above and below the frames.
  const stripTop = 94;
  const stripH = 112;
  body.push(rect(x0 - 8, stripTop, 26 * (frameW + gap) + 8, stripH, p.ink, 'opacity="0.92"'));
  for (let i = 0; i < 26; i += 1) {
    body.push(rect(x0 + i * (frameW + gap), stripTop + 4, 8, 6, p.house, 'opacity="0.5"'));
    body.push(rect(x0 + i * (frameW + gap), stripTop + stripH - 10, 8, 6, p.house, 'opacity="0.5"'));
  }
  if (!frames.length) body.push(text(x0 + 8, stripTop + 60, "unexposed", { size: 10, fill: p.house }));
  frames.forEach((value, i) => {
    const h = 20 + (value / max) * 62;
    const x = x0 + i * (frameW + gap) + 4;
    body.push(rect(x, stripTop + 18, frameW - 8, 76, mix(p.ink, p.accent, 0.08 + (value / max) * 0.5), 'opacity="0.9"'));
    body.push(rect(x, stripTop + 18 + (76 - h), frameW - 8, h, i === frames.length - 1 ? p.accent : p.second, i === frames.length - 1 ? 'opacity="0.85" class="cr-expose"' : 'opacity="0.85"'));
  });
  body.push(text(x0, stripTop + stripH + 16, "FRAME 01", { size: 6, fill: p.muted, spacing: 1.4 }));
  body.push(text(x0 + 26 * (frameW + gap), stripTop + stripH + 16, "FRAME 26", { size: 6, fill: p.muted, spacing: 1.4, anchor: "end" }));

  body.push(line(500, 96, 500, 244, p.rule));
  [
    ["CURRENT STREAK", `${num(profile, "streak")} days`],
    ["BEST STREAK", `${num(profile, "bestStreak")} days`],
    ["THIS YEAR", `${grouped(yearTotal(profile))}`],
  ].forEach(([key, value], i) => {
    const y = 114 + i * 44;
    body.push(text(524, y, key, { size: 6.4, fill: p.muted, spacing: 1.6 }));
    body.push(text(524, y + 21, value, { size: 18, family: SERIF, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(line(PAD, 262, W - PAD, 262, p.rule));
  body.push(text(PAD, 278, "26 frames · 182 days · every frame a real week", { size: 6.6, fill: p.muted, spacing: 0.5 }));

  return `${open(W, H, `${nameOf(profile)}: film strip, 26 frames of weekly contributions, ${yearTotal(profile)} this year, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best`)}${body.join("")}</svg>`;
}

export const CREDIT_ROLL_PANELS = [
  ["title", renderTitle, W, 440],
  ["billing", renderBilling, W, 164],
  ["scene", renderScene, 420, 152, true],
  ["credits", renderCredits, W, 280],
  ["strip", renderStrip, W, 300],
];
