/**
 * Collection AT — Shell Session.
 * Structure from the terminal reference: a shell transcript hero, an output
 * strip, four process cards, a disk panel, a calendar log. Motion: cursor.
 */
import { tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#eef2ee", 0.94) : mix(c.surface, "#050807", 0.95),
    panel: light ? "#ffffff" : mix(c.panel, "#08120e", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.22 : 0.16),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.06 : 0.12),
  };
}

/* 1. Transcript — 880 x 430, animated */
export function renderTranscript(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const langs = langsOf(profile).slice(0, 4);
  const body = [GUARD, `<style>.sh-cur{animation:shcur 1.1s steps(1,end) infinite}@keyframes shcur{0%,49%{opacity:1}50%,100%{opacity:0}}</style>`, page(p, { H, label: "SHELL SESSION · 26 WEEKS", handle: handleOf(profile) })];

  body.push(rect(24, 44, 832, 306, p.panel, 'rx="6"'));
  body.push(rect(24, 44, 832, 30, p.empty, 'rx="6"'));
  body.push(rect(24, 74, 832, 4, p.empty));
  body.push(text(PAD, 64, `${handleOf(profile)}@github:~`, { size: 8, fill: p.muted }));
  body.push(text(W - PAD, 64, "bash · 26 weeks", { size: 6.6, fill: p.muted, anchor: "end" }));

  const rows = [
    ["$ whoami", clean(profile?.name, "your name")],
    ["$ role", ellipsise(clean(profile?.bio, "no role set"), 600, 10).text],
    ["$ location", clean(profile?.location, "unlisted")],
    ["$ stats --short", `${num(profile, "totalRepos")} repos · ${formatCompact(num(profile, "totalStars"))} stars · ${yearTotal(profile)} contributions · ${num(profile, "followers")} followers`],
    ["$ languages --top", langs.length ? langs.map((l) => `${clean(l.name)} ${pctOf(l, langsOf(profile).slice(0, 6))}%`).join("  ") : "none declared"],
    ["$ uptime", `${num(profile, "streak")} day streak · best ${num(profile, "bestStreak")} · ${num(profile, "following")} following`],
  ];
  rows.forEach(([cmd, out], i) => {
    const y = 104 + i * 38;
    body.push(text(PAD, y, cmd, { size: 8.6, fill: p.accent }));
    body.push(text(PAD + 18, y + 16, ellipsise(out, 760, 9.4).text, { size: 9.4, fill: p.ink }));
  });
  body.push(rect(PAD, 342, 8, 12, p.accent, 'class="sh-cur"'));
  body.push(text(PAD + 16, 352, "ready", { size: 8, fill: p.muted }));

  body.push(text(PAD, 392, "session opened 26 weeks ago · every value read from the public profile", { size: 6.6, fill: p.muted, spacing: 0.4 }));
  body.push(text(W - PAD, 392, `github.com/${handleOf(profile)}`, { size: 6.8, fill: p.muted, anchor: "end" }));
  body.push(text(PAD, 414, `exit 0 · ${langsOf(profile).length} languages · ${num(profile, "bestStreak")} day best run`, { size: 6.4, fill: p.muted, spacing: 0.4 }));
  return `${open(W, H, `${nameOf(profile)} shell session: ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${yearTotal(profile)} contributions, ${num(profile, "followers")} followers, ${num(profile, "streak")} day streak`)}${body.join("")}</svg>`;
}

/* 2. Output — 880 x 156, still */
export function renderOutput(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const body = [GUARD, page(p, { H, label: "OUTPUT · CAT PROFILE", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "$ cat profile --json", { size: 8, fill: p.accent }));
  body.push(text(PAD, 92, ellipsise(`{ "name": "${clean(profile?.name, "you")}", "handle": "${handleOf(profile)}", "location": "${clean(profile?.location, "unlisted")}" }`, 720, 8.6).text, { size: 8.6, fill: p.ink }));
  body.push(text(PAD, 110, ellipsise(`{ "repos": ${num(profile, "totalRepos")}, "stars": ${num(profile, "totalStars")}, "contributions": ${yearTotal(profile)}, "followers": ${num(profile, "followers")} }`, 720, 8.6).text, { size: 8.6, fill: p.ink }));
  body.push(text(PAD, 128, ellipsise(`{ "languages": ${langsOf(profile).length}, "streak": ${num(profile, "streak")}, "best": ${num(profile, "bestStreak")}, "lead": "${clean(repo.name, "none")}" }`, 720, 8.6).text, { size: 8.6, fill: p.ink }));
  body.push(text(PAD, 146, `${num(profile, "following")} following · 26 week window · read-only`, { size: 6.4, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} profile output: ${num(profile, "totalRepos")} repos, ${num(profile, "totalStars")} stars, ${yearTotal(profile)} contributions, ${num(profile, "followers")} followers, best ${num(profile, "bestStreak")} days`)}${body.join("")}</svg>`;
}

/* 3. Process — 420 x 148, still */
export function renderProcess(repo = {}, index = 0, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no process note"), 330, 9, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="4"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(text(12, 26, `$ ps -p ${index + 1}`, { size: 7, fill: p.accent }));
  body.push(text(12, 48, ellipsise(name, 380, 16).text, { size: 16, family: MONO, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(12, 66 + i * 12, r, { size: 9, fill: p.muted })));
  body.push(line(12, 96, Wc - 12, 96, p.rule));
  body.push(text(12, 114, `PID ${String(100 + index)}`, { size: 6.4, fill: p.muted }));
  body.push(text(90, 114, ellipsise(clean(repo?.language, "mixed").toUpperCase(), 90, 6.4).text, { size: 6.4, fill: p.accent }));
  body.push(text(Wc - 12, 114, `★ ${formatCompact(Number(repo?.stars) || 0)}`, { size: 9, fill: p.ink, anchor: "end" }));
  body.push(text(12, 132, `MEM ${formatCompact(Number(repo?.forks) || 0)} forks · CPU ${clean(repo?.pushedAt).slice(0, 7) || "unknown"}`, { size: 6.2, fill: p.muted }));
  return `${open(Wc, H, `${name}: process ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Disk — 880 x 264, still */
export function renderDisk(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "DISK USAGE · LANGUAGES", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "$ du -sh ./languages/*", { size: 8.4, fill: p.accent }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 98 + i * 24;
    body.push(text(PAD, y + 10, ellipsise(clean(l.name), 130, 9.4).text, { size: 9.4, family: MONO, fill: p.ink }));
    body.push(rect(188, y, Math.max(4, (500 * pct) / 100), 12, i === 0 ? p.accent : p.second, 'opacity="0.75"'));
    body.push(text(W - PAD, y + 10, `${pct}%`, { size: 9, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 116, "no directories", { size: 10, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} directories · ${grouped(yearTotal(profile))} writes this year`, { size: 6.4, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} disk usage: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Calendar — 880 x 288, still */
export function renderCalendar(profile = {}, theme = "matrix", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, `<style>.sh-cell{animation:shcell 5s ease-in-out infinite}@keyframes shcell{0%,100%{opacity:.5}50%{opacity:1}}</style>`, page(p, { H, label: "$ cal --year", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "$ cal --last 26 weeks", { size: 8.4, fill: p.accent }));
  body.push(text(W - PAD, 72, "exit 0", { size: 6.4, fill: p.muted, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "no entries", { size: 10, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    body.push(rect(46 + col * 15 + 2, 96 + row * 15 + 2, 11, 11, lvl ? levelFill(p.empty, p.accent, lvl) : p.empty, lvl ? (lvl === 4 ? 'class="sh-cell"' : "") : `stroke="${p.rule}"`));
  }));
  body.push(text(44, 216, "W1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "W26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["streak", `${num(profile, "streak")} days`], ["best", `${num(profile, "bestStreak")} days`], ["total", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, `$ ${k}`, { size: 7, fill: p.muted }));
    body.push(text(504, 127 + i * 44, v, { size: 17, fontFamily: MONO, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 entries · one line per real day", { size: 6.4, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} calendar: 26 weeks, ${num(profile, "streak")} day streak, best ${num(profile, "bestStreak")}, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const SHELL_SESSION_PANELS = [
  ["transcript", renderTranscript, W, 430],
  ["output", renderOutput, W, 156],
  ["process", renderProcess, 420, 148, true],
  ["disk", renderDisk, W, 264],
  ["calendar", renderCalendar, W, 288],
];
