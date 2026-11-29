/**
 * Collection AL — Loop Station.
 * Structure from the playable-signal reference: a sequencer hero, a session
 * strip, four sample cards, a mixer panel, a step log. Motion: playhead.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#f1edf7", 0.9) : mix(c.surface, "#08060d", 0.93),
    panel: light ? "#ffffff" : mix(c.panel, "#120e1c", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.24 : 0.18),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

/* 1. Sequencer — 880 x 430, animated */
export function renderSequencer(profile = {}, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const langs = langsOf(profile).slice(0, 4);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, `<style>.ls-play{animation:lsplay 4.2s steps(16,end) infinite}@keyframes lsplay{to{transform:translateX(-736px)}}</style>`, page(p, { H, label: "LOOP STATION · PATTERN 01", handle: handleOf(profile) })];

  body.push(text(PAD, 76, ellipsise(nameOf(profile), 460, 24).text, { size: 24, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 76, "16 STEPS · 4 TRACKS · 26 WEEKS", { size: 6.2, fill: p.muted, spacing: 1.4, anchor: "end" }));

  // Transport.
  body.push(circle(PAD + 8, 100, 5, p.accent));
  body.push(circle(PAD + 26, 100, 5, "none", `stroke="${p.rule}"`));
  body.push(rect(PAD + 44, 95, 22, 10, p.second, 'rx="2"'));
  body.push(text(W - PAD, 104, `${num(profile, "streak")} DAY RUN`, { size: 6, fill: p.muted, spacing: 1.4, anchor: "end" }));

  const x0 = 96, y0 = 136, stepW = 46, rowH = 46;
  for (let s = 0; s < 16; s += 1) body.push(text(x0 + s * stepW + stepW / 2, 128, `${s + 1}`, { size: 5.2, fill: p.muted, anchor: "middle" }));
  langs.forEach((lang, r) => {
    const pct = pctOf(lang, all);
    body.push(text(PAD, y0 + r * rowH + 18, ellipsise(clean(lang.name), 56, 8).text, { size: 8, fill: p.ink }));
    body.push(text(PAD, y0 + r * rowH + 32, `${pct}%`, { size: 6.4, fill: p.muted }));
    const hits = Math.max(2, Math.round((pct / 100) * 16));
    for (let s = 0; s < 16; s += 1) {
      const on = (s * 7 + r * 3) % 16 < hits;
      body.push(rect(x0 + s * stepW + 3, y0 + r * rowH + 3, stepW - 6, rowH - 10, on ? (r === 0 ? p.accent : p.second) : p.empty, `rx="3" opacity="${on ? 0.85 : 1}"`));
    }
  });
  if (!langs.length) body.push(text(PAD, 160, "no tracks armed", { size: 10, fill: p.muted }));
  body.push(`<defs><clipPath id="lsg"><rect x="${x0}" y="${y0 - 6}" width="${16 * stepW}" height="${4 * rowH}"/></clipPath></defs>`);
  body.push(`<g clip-path="url(#lsg)"><rect x="${x0}" y="${y0 - 6}" width="3" height="${4 * rowH}" fill="${p.ink}" class="ls-play"/></g>`);

  body.push(line(PAD, 336, W - PAD, 336, p.rule));
  body.push(text(PAD, 356, `${langs.length} TRACKS ARMED · ${grouped(yearTotal(profile))} BEATS THIS YEAR`, { size: 6.2, fill: p.muted, spacing: 1.4 }));
  [["TEMPO", "26 W"], ["BARS", `${num(profile, "totalRepos")}`], ["TAKES", `${num(profile, "bestStreak")}d`], ["PLAYS", `${formatCompact(num(profile, "followers"))}`]].forEach(([k, v], i) => {
    const x = PAD + i * 204;
    body.push(text(x, 386, k, { size: 5.6, fill: p.muted, spacing: 1.4 }));
    body.push(text(x, 408, v, { size: 15, fontFamily: SANS, fill: i === 2 ? p.accent : p.ink }));
  });
  return `${open(W, H, `${nameOf(profile)} loop station: ${langs.length} tracks, ${yearTotal(profile)} beats this year, ${num(profile, "totalRepos")} bars, best take ${num(profile, "bestStreak")} days`)}${body.join("")}</svg>`;
}

/* 2. Session — 880 x 156, still */
export function renderSession(profile = {}, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no session notes"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "SESSION · TAKE 01", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 260, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 92 + i * 12, r, { size: 10, fill: p.muted })));
  body.push(text(PAD, 132, `${clean(profile?.location, "unlisted studio")} · ${clean(repo.name, "no lead take")}`, { size: 8, fill: p.muted }));
  [["TRACKS", `${langsOf(profile).length}`], ["BARS", `${num(profile, "totalRepos")}`], ["TAKES", `${num(profile, "following")}`], ["LISTENERS", `${formatCompact(num(profile, "followers"))}`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 74, k, { size: 5.6, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 98, v, { size: 13, fontFamily: SANS, fill: i === 0 ? p.accent : p.ink }));
  });
  body.push(text(350, 130, `best run ${num(profile, "bestStreak")} days · ${grouped(yearTotal(profile))} beats`, { size: 7.6, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} session: ${clean(profile?.bio, "no bio")}, ${num(profile, "totalRepos")} bars, ${num(profile, "following")} takes, ${num(profile, "followers")} listeners, best ${num(profile, "bestStreak")} days`)}${body.join("")}</svg>`;
}

/* 3. Sample — 420 x 148, still */
export function renderSample(repo = {}, index = 0, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no sample notes"), 290, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="4"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(text(14, 26, `SAMPLE ${String(index + 1).padStart(2, "0")}`, { size: 5.8, fill: p.muted, spacing: 1.5 }));
  body.push(text(Wc - 14, 26, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 100, 5.6).text, { size: 5.6, fill: p.muted, spacing: 1.2, anchor: "end" }));
  body.push(text(14, 56, ellipsise(name, 330, 17).text, { size: 17, fontFamily: SANS, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(14, 74 + i * 12, r, { size: 9.5, fill: p.muted })));
  // Waveform.
  for (let b = 0; b < 26; b += 1) {
    const h = 4 + ((b * 37 + index * 11) % 16);
    body.push(rect(14 + b * 15, 118 - h, 8, h, index % 2 ? p.second : p.accent, 'opacity="0.8"'));
  }
  body.push(text(14, 136, `★ ${formatCompact(Number(repo?.stars) || 0)} · ${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 8.5, fill: p.ink }));
  body.push(text(Wc - 14, 136, clean(repo?.pushedAt).slice(0, 10) || "untaped", { size: 6.2, fill: p.muted, anchor: "end" }));
  return `${open(Wc, H, `${name}: sample ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Mixer — 880 x 264, still */
export function renderMixer(profile = {}, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "MIXER · LANGUAGE LEVELS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Faders, set by share of code", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "LEVEL", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const x = PAD + i * 132;
    body.push(rect(x, 96, 72, 118, p.empty, 'rx="6"'));
    body.push(rect(x + 24, 100, 24, 110, "none", `stroke="${p.rule}"`));
    const y = 100 + (110 * (100 - pct)) / 100;
    body.push(rect(x + 6, y, 60, 10, i % 2 ? p.second : p.accent, 'rx="5"'));
    body.push(text(x + 36, 232, ellipsise(clean(l.name), 100, 8).text, { size: 8, fill: p.ink, anchor: "middle" }));
    body.push(text(x + 36, 244, `${pct}%`, { size: 7, fill: p.muted, anchor: "middle" }));
  });
  if (!langs.length) body.push(text(PAD, 140, "no channels", { size: 11, fill: p.muted }));
  body.push(text(PAD, 258, `${langs.length} channels · ${grouped(yearTotal(profile))} beats behind them`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} mixer: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Step log — 880 x 288, still */
export function renderStepLog(profile = {}, theme = "neon", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, `<style>.ls-cell{animation:lsc 6s ease-in-out infinite}@keyframes lsc{0%,100%{opacity:.5}50%{opacity:1}}</style>`, page(p, { H, label: "STEP LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Every day, one step", { size: 15, fontFamily: SANS, fill: p.ink }));
  body.push(text(W - PAD, 72, "PATTERN 01", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "sequence empty", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    body.push(rect(44 + col * 15 + 2, 96 + row * 15 + 2, 11, 11, lvl ? levelFill(p.empty, p.accent, lvl) : p.empty, lvl ? `class="${lvl === 4 ? "ls-cell" : ""}"` : `stroke="${p.rule}"`));
  }));
  body.push(text(44, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT STREAK", `${num(profile, "streak")} days`], ["BEST STREAK", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(504, 127 + i * 44, v, { size: 17, fontFamily: SANS, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 steps · every step a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} step log: 26 weeks, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const LOOP_STATION_PANELS = [
  ["sequencer", renderSequencer, W, 430],
  ["session", renderSession, W, 156],
  ["sample", renderSample, 420, 148, true],
  ["mixer", renderMixer, W, 264],
  ["step-log", renderStepLog, W, 288],
];
