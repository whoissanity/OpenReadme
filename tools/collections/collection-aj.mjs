/**
 * Collection AJ — Proof Sheet.
 * Structure from the open-source-proof reference: a verified document hero,
 * a verification strip, four proof items, an audit panel, a stamped log.
 * Still world.
 */
import { tokensFor, W, PAD, MONO, SANS, SERIF, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal, grouped, pctOf, weekRows, mix, rect, circle, line, path, text, label, open, GUARD, page, clampLines, formatCompact, ellipsise, levelFill } from "./_scene.mjs";

function palette(c, variant) {
  const light = variant === "light";
  return {
    paper: light ? mix(c.surface, "#f3f1ea", 0.94) : mix(c.surface, "#0a0b0c", 0.94),
    panel: light ? "#fffef9" : mix(c.panel, "#141618", 0.5),
    ink: c.ink, muted: c.muted,
    rule: mix(c.panel, c.ink, light ? 0.3 : 0.22),
    accent: c.accent, second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.05 : 0.12),
  };
}

const check = (x, y, p, on = true) =>
  `${rect(x, y, 12, 12, on ? p.accent : "none", on ? "" : `stroke="${p.rule}"`)}${on ? path(`M${x + 2.5} ${y + 6} l3 3 l5 -6`, `fill="none" stroke="${p.paper}" stroke-width="1.6"`) : ""}`;

/* 1. Document — 880 x 430, still */
export function renderDocument(profile = {}, theme = "winter", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 430;
  const langs = langsOf(profile).slice(0, 4);
  const body = [GUARD, page(p, { H, label: "PROOF SHEET · VERIFIED", handle: handleOf(profile) })];

  body.push(text(PAD, 74, "CERTIFICATE OF PUBLIC WORK", { size: 7, fill: p.muted, spacing: 2.6 }));
  body.push(line(PAD, 84, W - PAD, 84, p.ink, 'stroke-width="1.6"'));
  body.push(text(PAD, 142, ellipsise(nameOf(profile), 520, 38).text, { size: 38, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(PAD, 164, `${clean(profile?.location, "an unlisted jurisdiction")} · ${handleOf(profile)}`, { size: 9, fill: p.muted }));
  body.push(line(PAD, 180, W - PAD, 180, p.rule));

  body.push(text(PAD, 204, "THE FOLLOWING IS CONFIRMED FROM PUBLIC RECORDS:", { size: 6.2, fill: p.muted, spacing: 1.8 }));
  [
    [`${grouped(yearTotal(profile))} contributions in the last year`, true],
    [`${num(profile, "totalRepos")} public repositories on file`, true],
    [`${formatCompact(num(profile, "totalStars"))} stars across those repositories`, true],
    [`${langsOf(profile).length} languages declared, ${langs.slice(0, 2).map((l) => clean(l.name)).join(" and ")} leading`, true],
    [`current streak ${num(profile, "streak")} days, best ${num(profile, "bestStreak")} days`, true],
  ].forEach(([lineText, on], i) => {
    const y = 228 + i * 24;
    body.push(check(PAD, y - 11, p, on));
    body.push(text(PAD + 22, y, lineText, { size: 10, family: SERIF, fill: p.ink }));
  });

  // Seal.
  body.push(circle(760, 268, 52, "none", `stroke="${p.accent}" stroke-width="2"`));
  body.push(circle(760, 268, 44, "none", `stroke="${p.accent}" stroke-width="0.8" stroke-dasharray="2 4"`));
  body.push(text(760, 262, "VERIFIED", { size: 8, family: SERIF, weight: 700, fill: p.accent, anchor: "middle", spacing: 1.4 }));
  body.push(text(760, 278, "2026", { size: 7, family: SERIF, fill: p.muted, anchor: "middle" }));

  body.push(line(PAD, 360, 420, 360, p.ink, 'stroke-width="0.8"'));
  body.push(text(PAD, 376, "SIGNED", { size: 5.8, fill: p.muted, spacing: 1.6 }));
  body.push(text(PAD, 396, `${handleOf(profile)} · public profile`, { size: 9, family: SERIF, style: 'font-style="italic"', fill: p.ink }));
  body.push(text(470, 376, "RECORD", { size: 5.8, fill: p.muted, spacing: 1.6 }));
  body.push(text(470, 396, `${num(profile, "followers")} witnesses · ${num(profile, "following")} following`, { size: 9, family: SERIF, fill: p.ink }));
  body.push(text(W - PAD, 412, "NO PRIVATE DATA USED", { size: 5.8, fill: p.muted, spacing: 1.6, anchor: "end" }));
  return `${open(W, H, `${nameOf(profile)} proof sheet: ${yearTotal(profile)} contributions verified, ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${num(profile, "streak")} day streak, best ${num(profile, "bestStreak")}`)}${body.join("")}</svg>`;
}

/* 2. Verification strip — 880 x 156, still */
export function renderVerify(profile = {}, theme = "winter", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 156;
  const repo = reposOf(profile)[0] || {};
  const bio = clampLines(clean(profile?.bio, "no statement sworn"), 260, 10, 2);
  const body = [GUARD, page(p, { H, label: "VERIFICATION", handle: handleOf(profile) })];
  body.push(text(PAD, 74, ellipsise(nameOf(profile), 260, 17).text, { size: 17, family: SERIF, weight: 700, fill: p.ink }));
  bio.forEach((r, i) => body.push(text(PAD, 92 + i * 12, r, { size: 10, family: SERIF, fill: p.muted })));
  body.push(text(PAD, 132, `record ${clean(repo.pushedAt).slice(0, 10) || "undated"} · ${clean(profile?.location, "unlisted")}`, { size: 8, fill: p.muted }));
  [["IDENTITY", "MATCH"], ["REPOSITORIES", `${num(profile, "totalRepos")}`], ["LANGUAGES", `${langsOf(profile).length}`], ["FOLLOWERS", `${formatCompact(num(profile, "followers"))}`]].forEach(([k, v], i) => {
    const x = 350 + i * 134;
    body.push(line(x - 14, 54, x - 14, 140, p.rule));
    body.push(text(x, 72, k, { size: 5.6, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 94, v, { size: 12, family: SERIF, fill: i === 0 ? p.accent : p.ink }));
    if (i === 0) body.push(check(x, 102, p));
  });
  body.push(text(350, 132, `signature ${handleOf(profile)} · best ${num(profile, "bestStreak")} days`, { size: 7.6, fill: p.muted }));
  return `${open(W, H, `${nameOf(profile)} verification: ${clean(profile?.bio, "no bio")}, ${num(profile, "totalRepos")} repositories confirmed, ${num(profile, "followers")} followers, ${clean(profile?.location, "unlisted")}`)}${body.join("")}</svg>`;
}

/* 3. Proof item — 420 x 148, still */
export function renderProof(repo = {}, index = 0, theme = "winter", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const Wc = 420, H = 148;
  const name = clean(repo?.name, "untitled");
  const lines = clampLines(clean(repo?.description, "no description on record"), 306, 9.5, 2);
  const body = [GUARD, rect(0.5, 0.5, Wc - 1, H - 1, p.panel, 'rx="2"'), rect(0.5, 0.5, Wc - 1, H - 1, "none", `stroke="${p.rule}"`)];
  body.push(text(14, 26, `EXHIBIT ${index + 1}`, { size: 5.8, fill: p.muted, spacing: 1.6 }));
  body.push(check(Wc - 26, 16, p));
  body.push(line(14, 34, Wc - 14, 34, p.rule));
  body.push(text(14, 60, ellipsise(name, 380, 17).text, { size: 17, family: SERIF, weight: 700, fill: p.ink }));
  lines.forEach((r, i) => body.push(text(14, 78 + i * 12, r, { size: 9.5, family: SERIF, fill: p.muted })));
  body.push(text(14, 112, ellipsise(clean(repo?.language, "MIXED").toUpperCase(), 120, 6.4).text, { size: 6.4, fill: p.accent, spacing: 1.2 }));
  body.push(text(14, 130, `★ ${formatCompact(Number(repo?.stars) || 0)} · ${formatCompact(Number(repo?.forks) || 0)} forks`, { size: 9, family: SERIF, fill: p.ink }));
  body.push(text(Wc - 14, 130, clean(repo?.pushedAt).slice(0, 10) || "undated", { size: 6.4, fill: p.muted, anchor: "end" }));
  return `${open(Wc, H, `${name}: exhibit ${index + 1}, ${clean(repo?.language, "mixed")}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks`)}${body.join("")}</svg>`;
}

/* 4. Audit — 880 x 264, still */
export function renderAudit(profile = {}, theme = "winter", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 264;
  const langs = langsOf(profile).slice(0, 6);
  const all = langsOf(profile).slice(0, 6);
  const body = [GUARD, page(p, { H, label: "AUDIT · LANGUAGE SHARE", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Audited share of code", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "CONFIRMED", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  langs.forEach((l, i) => {
    const pct = pctOf(l, all);
    const y = 96 + i * 24;
    body.push(check(PAD, y - 6, p));
    body.push(text(PAD + 22, y + 6, ellipsise(clean(l.name), 140, 10).text, { size: 10, family: SERIF, fill: p.ink }));
    body.push(line(212, y + 3, 212 + (500 * pct) / 100, y + 3, p.ink, 'stroke-width="2" opacity="0.7"'));
    body.push(text(W - PAD, y + 6, `${pct}%`, { size: 9.5, family: SERIF, fill: p.ink, anchor: "end" }));
  });
  if (!langs.length) body.push(text(PAD, 120, "nothing to audit", { size: 11, family: SERIF, fill: p.muted }));
  body.push(line(PAD, 244, W - PAD, 244, p.rule));
  body.push(text(PAD, 258, `${langs.length} findings · all measured, none estimated`, { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} audit: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* 5. Stamped log — 880 x 288, still */
export function renderStamp(profile = {}, theme = "winter", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 288;
  const weeks = weekRows(profile);
  const body = [GUARD, page(p, { H, label: "STAMPED LOG · 26 WEEKS", handle: handleOf(profile) })];
  body.push(text(PAD, 72, "Every day, stamped and filed", { size: 15, family: SERIF, weight: 700, fill: p.ink }));
  body.push(text(W - PAD, 72, "FILE 01", { size: 6, fill: p.muted, spacing: 1.6, anchor: "end" }));
  if (!weeks.length) body.push(text(PAD, 150, "no stamps", { size: 10, family: SERIF, fill: p.muted }));
  weeks.forEach((week, col) => week.forEach((lvl, row) => {
    const filled = lvl > 0;
    body.push(rect(44 + col * 15 + 2, 96 + row * 15 + 2, 11, 11, filled ? levelFill(p.empty, p.accent, lvl) : p.empty, filled ? "" : `stroke="${p.rule}"`));
    if (lvl === 4) body.push(rect(48 + col * 15, 100 + row * 15, 3, 3, p.paper, 'opacity="0.8"'));
  }));
  body.push(text(44, 216, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
  body.push(text(44 + 26 * 15, 216, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  body.push(line(480, 86, 480, 236, p.rule));
  [["CURRENT STREAK", `${num(profile, "streak")} days`], ["BEST STREAK", `${num(profile, "bestStreak")} days`], ["THIS YEAR", `${grouped(yearTotal(profile))}`]].forEach(([k, v], i) => {
    body.push(text(504, 106 + i * 44, k, { size: 6.2, fill: p.muted, spacing: 1.4 }));
    body.push(text(504, 127 + i * 44, v, { size: 17, family: SERIF, weight: 700, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(PAD, 256, "26 weeks · 182 stamps · every stamp a real day", { size: 6.6, fill: p.muted, spacing: 0.5 }));
  return `${open(W, H, `${nameOf(profile)} stamped log: 26 weeks, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} this year`)}${body.join("")}</svg>`;
}

export const PROOF_SHEET_PANELS = [
  ["document", renderDocument, W, 430],
  ["verify", renderVerify, W, 156],
  ["proof", renderProof, 420, 148, true],
  ["audit", renderAudit, W, 264],
  ["stamp", renderStamp, W, 288],
];
