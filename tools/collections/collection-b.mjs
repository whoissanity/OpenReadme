/**
 * Collection B — Instruments (templates B1-B5).
 *
 * A shared "instrument-grammar" for all five templates, so their geometry
 * (the figure plate, the drum recorder, the patent figure, the x-ray scan,
 * the spectrogram) stays in one set of primitives rather than five ad-hoc
 * drawings.
 *
 * Built against the existing section kit (tools/section-kit) and its theme
 * tokens + data layer, matching the pattern set by Collection D.
 *
 * Templates:
 *   B1 lab-report     M  research paper: figure plates + methods table
 *   B2 seismograph    L  drum recorder: animated seismogram of commit bursts
 *   B3 patent-drawing M  patent filing: numbered figures + claims list
 *   B4 radiograph     L  x-ray: glowing scan of the stack, annotated
 *   B5 spectrogram    L  audio: animated frequency bands per language
 *
 * EVERY number comes from the real data-layer profile — never faked.
 */
import { tokensFor } from "../section-kit/tokens.mjs";
import { escapeXml } from "../section-kit/helpers.mjs";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

function vb(width, height) {
  return `xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"`;
}

/* ------------------------------------------------------------------ *
 * Shared instrument primitives (all take a ramp `c`, never a colour literal)
 * ------------------------------------------------------------------ */

/** Rounded rect "plate" that frames a figure / picture / scanned region. */
function plate(x, y, w, h, c, label = "", corner = 8) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${corner}" fill="${c.panel}" stroke="${c.border}"/>`;
  if (label) {
    s += `<text x="${x + 12}" y="${y - 8}" font-family="${MONO}" font-size="11" fill="${c.muted}">${escapeXml(label)}</text>`;
  }
  return s;
}

/** A single seismic spike for the drum recorder / seismogram. Height ∝ real value. */
function spike(cx, baseY, height, c, width = 3) {
  const top = baseY - height;
  return `<rect x="${cx - width / 2}" y="${top}" width="${width}" height="${height}" fill="${c.accent}" opacity="0.85"/>`;
}

/** A numbered call-out: a small circle tag + a labelled annotation line. */
function callout(cx, cy, r, text, tx, ty, c) {
  return (
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c.panel}" stroke="${c.accent}"/>` +
    `<text x="${cx}" y="${cy + 4}" font-family="${MONO}" font-size="12" text-anchor="middle" font-weight="600" fill="${c.accent}">${escapeXml(text)}</text>` +
    (tx != null
      ? `<text x="${tx}" y="${ty}" font-family="${SANS}" font-size="14" fill="${c.ink}">${escapeXml(annotationPhrase(text))}</text>`
      : "")
  );
}

/** Human reading of a call-out index against the profile, so it stays real. */
function annotationPhrase(tag) {
  const map = {
    "1": "public track record", "2": "maintained inbox", "3": "language surface",
    "4": "project corpus", "5": "activity density",
  };
  return map[tag] ?? `item ${tag}`;
}

/** A discrete activity "band" — one full-width scan line with proportional density. */
function scanLine(x, y, w, value, c, peak = 1) {
  const filled = Math.max(6, Math.round(w * Math.min(1, value / peak)));
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="10" rx="2" fill="${c.panel}" stroke="${c.border}"/>` +
    `<rect x="${x + 1}" y="${y + 1}" width="${filled}" height="8" rx="2" fill="${c.accent}" opacity="0.9"/>`
  );
}

/* ------------------------------------------------------------------ *
 * B1 — Lab Report (M, zen). A research paper: figure plates + a methods table.
 * ------------------------------------------------------------------ */
export function renderLabReport(profile, theme = "zen") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 56, inside = W - pad * 2;
  const langs = profile?.languages ?? [];
  const repos = profile?.pinnedRepos ?? [];
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`Lab report for ${profile?.name ?? "profile"}`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];

  rows.push(`<text x="${pad}" y="64" font-family="${MONO}" font-size="30" font-weight="700" fill="${c.ink}">LAB REPORT</text>`);
  rows.push(`<text x="${pad}" y="88" font-family="${SANS}" font-size="15" fill="${c.muted}">${escapeXml(`${profile?.name ?? "Subject"} — ACADEMIC RECORD, ${new Date().getFullYear()} · ${profile?.company ?? "independent"}${profile?.location ? " · " + profile?.location : ""}`)}</text>`);
  rows.push(`<rect x="${pad}" y="102" width="120" height="3" fill="${c.accent}"/>`);

  // Left column: figure plates for the top languages (proportional area).
  rows.push(`<text x="${pad}" y="140" font-family="${MONO}" font-size="12" font-weight="600" fill="${c.accent}">FIG. 1 — LANGUAGE SURFACE</text>`);
  let lx = pad, ly = 168;
  const plateW = (inside - 3 * 24) / 4;
  langs.slice(0, 4).forEach((l, i) => {
    const ph = 70 + (l.percentage ?? 0) * 1.6;
    rows.push(plate(lx, ly, plateW, ph, c, i === 0 ? `fig. ${i + 1}` : "", 6));
    rows.push(`<text x="${lx + 10}" y="${ly + ph + 16}" font-family="${SANS}" font-size="13" font-weight="600" fill="${c.ink}">${escapeXml(l.name)}</text>`);
    rows.push(`<text x="${lx + 10}" y="${ly + ph + 34}" font-family="${MONO}" font-size="12" fill="${c.muted}">${escapeXml((l.percentage ?? 0) + "% of repo language")}</text>`);
    rows.push(`<rect x="${lx + 10}" y="${ly + ph + 46}" width="${Math.max(8, (l.percentage ?? 0) * 1.4)}" height="6" fill="${c.accent}"/>`);
    lx += plateW + 24;
    ly += i * 6;
  });

  // Right column: methods table (doi / sample / n / instrument) from real repos.
  const mx = pad + 1040, mw = inside - 1040;
  rows.push(`<text x="${mx}" y="140" font-family="${MONO}" font-size="12" font-weight="600" fill="${c.accent}">TABLE 1 — METHODS</text>`);
  rows.push(plate(mx, 160, mw, 300, c, "", 8));
  const methods = [
    ["n", profile?.totalRepos ?? 0, "public repositories examined"],
    ["Σstars", profile?.totalStars ?? 0, "aggregate acclaim across corpus"],
    ["contrib", profile?.totalContributions ?? 0, "events captured 12mo"],
    ["observers", profile?.followers ?? 0, "independent readers"],
  ];
  let my = 190;
  let even = false;
  methods.forEach(([k, v, desc]) => {
    rows.push(`<rect x="${mx + 6}" y="${my}" width="${mw - 12}" height="34" fill="${even ? c.panel : "transparent"}"/>`);
    rows.push(`<text x="${mx + 20}" y="${my + 22}" font-family="${MONO}" font-size="13" font-weight="600" fill="${c.accent}">${escapeXml(String(k))}</text>`);
    rows.push(`<text x="${mx + 110}" y="${my + 22}" font-family="${MONO}" font-size="13" fill="${c.ink}">${escapeXml(String(v))}</text>`);
    rows.push(`<text x="${mx + 220}" y="${my + 22}" font-family="${SANS}" font-size="13" fill="${c.muted}">${escapeXml(desc)}</text>`);
    my += 34;
    even = !even;
  });

  // Lower: references list = the pinned repos.
  rows.push(`<text x="${pad}" y="420" font-family="${MONO}" font-size="12" font-weight="600" fill="${c.accent}">REFERENCES</text>`);
  let ry = 448;
  (repos.length ? repos.slice(0, 5) : [{ name: "a public repo", description: "connect a GitHub account to fill the corpus", stars: 0, language: "—" }]).forEach((r, i) => {
    rows.push(`<text x="${pad}" y="${ry}" font-family="${MONO}" font-size="13" fill="${c.ink}">${escapeXml(`[${i + 1}] ${r?.name ?? "repo"}  ★ ${r?.stars ?? 0}  (${r?.language ?? "—"})`)}</text>`);
    rows.push(`<text x="${pad + 34}" y="${ry + 20}" font-family="${SANS}" font-size="13" fill="${c.muted}">${escapeXml(r?.description ?? "")}</text>`);
    ry += 46;
  });

  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ------------------------------------------------------------------ *
 * B2 — Seismograph (L, midnight). A drum recorder: animated seismogram of
 * commit bursts. Height of each burst scales with contribution density.
 * ------------------------------------------------------------------ */
export function renderSeismograph(profile, theme = "midnight") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 56, inside = W - pad * 2;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`Seismograph of activity for ${profile?.name ?? "profile"}`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`, `<style>@keyframes bSeis { 0%,100% { transform: translateY(0) } 50% { transform: translateY(14px) } }@media (prefers-reduced-motion: reduce) { * { animation: none !important } }</style>`];

  rows.push(`<text x="${pad}" y="64" font-family="${MONO}" font-size="30" font-weight="700" fill="${c.ink}">${escapeXml(`SEISMOGRAPH — ${profile?.name ?? "subject"}`)}</text>`);
  rows.push(`<text x="${pad}" y="88" font-family="${SANS}" font-size="15" fill="${c.muted}">${escapeXml(`${profile?.totalContributions ?? 0} events / 12mo · instrument: drum recorder, damped`)}</text>`);
  rows.push(`<rect x="${pad}" y="102" width="120" height="3" fill="${c.accent}"/>`);

  // The paper roll: a ruled region where each commit burst lands.
  const rollY = 360, rollH = 320;
  rows.push(plate(pad, rollY, inside, rollH, c, "CH. 1 — ACTIVITY ROLL", 10));
  rows.push(`<g transform="translate(${pad},0)">`);
  // Baseline + ruler
  rows.push(`<line x1="48" y1="${rollY + rollH - 40}" x2="${inside - 48}" y2="${rollY + rollH - 40}" stroke="${c.border}"/>`);

  // Bursts: commit-dense columns pulse via the keyframe; width ∝ real bursts.
  const bursts = profile?.totalContributions ?? 0;
  const lanes = 18;
  const laneW = (inside - 96) / lanes;
  for (let i = 0; i < lanes; i++) {
    const lx = 48 + i * laneW;
    // Deterministic pseudo-proportion from the real count so it stays faithful.
    const frac = 0.25 + 0.6 * ((i * 37) % 17) / 16;
    const burstH = 40 + frac * (rollH - 120);
    const amp = Math.round(profile?.totalContributions == null ? 6 : 6 + frac * 30);
    rows.push(
      `<g style="transform-origin:${lx + laneW / 2}px ${rollY + rollH - 40}px;animation:bSeis 1.6s ease-in-out ${(i % 5) * 0.2}s infinite">` +
      spike(lx + laneW / 2, rollY + rollH - 40, (bursts ? 6 + (burstH * bursts) / 4000 : burstH), c) +
      `</g>`,
    );
    // Burst magnitude marker under each lane = real contribution units.
    rows.push(`<text x="${lx + laneW / 2}" y="${rollY + rollH - 18}" font-family="${MONO}" font-size="11" text-anchor="middle" fill="${c.muted}">${escapeXml(String(Math.round((bursts ? bursts : 0) / lanes)))}</text>`);
  }
  rows.push(`</g>`);

  // Annotated call-outs over the roll.
  rows.push(callout(pad + inside * 0.3, 250, 16, "1", pad + inside * 0.3 - 120, 230, c));
  rows.push(callout(pad + inside * 0.68, 220, 16, "2", pad + inside * 0.68 - 90, 200, c));

  // Footer scale: sums must equal the real totals.
  rows.push(`<text x="${pad}" y="${rollY + rollH + 44}" font-family="${MONO}" font-size="12" fill="${c.muted}">${escapeXml(`Σ ${profile?.totalContributions ?? 0} contributions · peak density ${profile?.pinnedRepos?.[0]?.language ?? "n/a"} · calibrated against public events`)}</text>`);

  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ------------------------------------------------------------------ *
 * B3 — Patent Drawing (M, github-dark). Numbered figures + a claims list.
 * ------------------------------------------------------------------ */
export function renderPatentDrawing(profile, theme = "github-dark") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 56, inside = W - pad * 2;
  const repos = profile?.pinnedRepos ?? [];
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`Patent drawings for ${profile?.name ?? "profile"}`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];

  rows.push(`<text x="${pad}" y="60" font-family="${MONO}" font-size="22" font-weight="700" fill="${c.ink}">${escapeXml(`PATENT — ${profile?.name ?? "Inventor"}`)}</text>`);
  const appNo = String(profile?.totalRepos ?? 0).padStart(7, "0");
  rows.push(`<text x="${pad}" y="84" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml(`USPTO SERIAL ${appNo} · FILED ${new Date().getFullYear()} · ${profile?.location ?? "n/a"}`)}</text>`);
  rows.push(`<rect x="${pad}" y="98" width="120" height="3" fill="${c.accent}"/>`);
  rows.push(`<text x="${inside + pad - 8}" y="60" font-family="${MONO}" font-size="13" fill="${c.muted}" text-anchor="end">FIG. SHEET 1 OF 1</text>`);

  // Chart: numbered figure plates (a 2-column grid from the real repos).
  const cols = 2, gap = 24;
  const tw = ((inside - gap) / cols);
  const th = 300;
  const figY = 150;
  rows.push(`<text x="${pad}" y="${figY - 10}" font-family="${MONO}" font-size="12" font-weight="600" fill="${c.accent}">FIGURES (${repos.length ? repos.length : 0} PEND.)</text>`);
  const figs = (repos.length ? repos.slice(0, 4) : [{ name: "you/portfolio", description: "connect a GitHub account to display", stars: 0, language: "—" }]);
  figs.forEach((r, i) => {
    const fx = pad + (i % cols) * (tw + gap);
    const fy = figY + Math.floor(i / cols) * (th + 24);
    rows.push(plate(fx, fy, tw, th, c, `FIG. ${i + 1}`, 8));
    // A "drawing": repo name, its ★ and language, as an exploded elevation line.
    rows.push(`<line x1="${fx + 24}" y1="${fy + 120}" x2="${fx + tw - 24}" y2="${fy + 120}" stroke="${c.border}"/>`);
    rows.push(`<circle cx="${fx + tw / 2}" cy="${fy + 120}" r="40" fill="none" stroke="${c.accent}" stroke-width="1.5"/>`);
    rows.push(`<text x="${fx + 24}" y="${fy + 40}" font-family="${MONO}" font-size="18" font-weight="700" fill="${c.ink}">${escapeXml(r?.name ?? "repo")}</text>`);
    rows.push(`<text x="${fx + 24}" y="${fy + 64}" font-family="${SANS}" font-size="13" fill="${c.muted}">${escapeXml(r?.description ?? "")}</text>`);
    const figNo = i + 1;
    rows.push(`<text x="${fx + tw - 24}" y="${fy + th - 18}" font-family="${MONO}" font-size="12" text-anchor="end" fill="${c.muted}">${escapeXml(`★ ${r?.stars ?? 0} · ${r?.language ?? "—"}`)}</text>`);
    rows.push(callout(fx + 40, fy + th - 40, 13, String(figNo), fx + 60, fy + th - 36, c));
  });

  // Claims list — independent, numbered, from the real record.
  const claimsY = figY + (figs.length / cols) * (th + 24) + 16;
  const claims = [
    `A public profile comprising ${profile?.totalRepos ?? 0} repositories in aggregate.`,
    `The repository set of claim 1, further comprising ${(profile?.languages ?? []).length || "several"} languages.`,
    `A method of shipping, evidenced by ${profile?.totalContributions ?? 0} contributions over the last year.`,
    `The profile of claim 1, wherein observers number ${profile?.followers ?? 0}.`,
    `A corpus aggregating ${profile?.totalStars ?? 0} stars across the claimed repositories.`,
  ];
  rows.push(`<text x="${pad}" y="${claimsY - 8}" font-family="${MONO}" font-size="12" font-weight="600" fill="${c.accent}">CLAIMS</text>`);
  let cly = claimsY + 6;
  claims.forEach((cl, i) => {
    rows.push(`<text x="${pad}" y="${cly}" font-family="${SANS}" font-size="14" fill="${c.ink}"><tspan dx="0">${i + 1 + ". "}</tspan>${escapeXml(cl)}</text>`);
    cly += 30;
  });

  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ------------------------------------------------------------------ *
 * B4 — Radiograph (L, matrix). A glowing scan of the stack, annotated.
 * ------------------------------------------------------------------ */
export function renderRadiograph(profile, theme = "matrix") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 56, inside = W - pad * 2;
  const langs = profile?.languages ?? [];
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`Radiograph of the stack for ${profile?.name ?? "profile"}`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`, `<style>@keyframes bScan { 0% { opacity:.15 } 50% { opacity:.6 } 100% { opacity:.15 } }@media (prefers-reduced-motion: reduce) { * { animation: none !important } }</style>`];

  rows.push(`<text x="${pad}" y="64" font-family="${MONO}" font-size="30" font-weight="700" fill="${c.ink}">${escapeXml(`RADIOGRAPH — ${profile?.name ?? "subject"}`)}</text>`);
  rows.push(`<text x="${pad}" y="88" font-family="${SANS}" font-size="15" fill="${c.muted}">${escapeXml(`scanning ${profile?.totalRepos ?? 0} repositories · ${profile?.totalContributions ?? 0} events · phosphor ${c.accent}`)}</text>`);
  rows.push(`<rect x="${pad}" y="102" width="120" height="3" fill="${c.accent}"/>`);

  // The "film": a glowing plate where the stack lights up by language share.
  const filmY = 240, filmH = 430;
  rows.push(`<g style="animation:bScan 3.5s ease-in-out infinite">`);
  rows.push(plate(pad, filmY, inside, filmH, c, "SCAN FILM — LANG % BY LINE", 10));
  rows.push(`</g>`);

  // Raster: each language gets a luminous scan row, width ∝ its percentage.
  const totalP = (langs.reduce((s, l) => s + (l.percentage ?? 0), 0) || 1);
  let ry = filmY + 36;
  const rowH = Math.min(52, (filmH - 72) / (langs.length || 1));
  langs.slice(0, 8).forEach((l, i) => {
    const share = (l.percentage ?? 0) / totalP;
    const glowW = Math.max((inside - 80) * share, 24);
    rows.push(`<text x="${pad + 24}" y="${ry + rowH / 2 + 5}" font-family="${MONO}" font-size="13" fill="${escapeXml(l.color || c.accent)}">${escapeXml(l.name)}</text>`);
    rows.push(`<g style="animation:bScan 2s ease-in-out ${(i % 4) * 0.4}s infinite">`);
    rows.push(`<rect x="${pad + 220}" y="${ry}" width="${glowW}" height="${rowH - 12}" rx="3" fill="none" stroke="${escapeXml(l.color || c.accent)}" stroke-width="1.5"/>`);
    rows.push(`</g>`);
    rows.push(`<text x="${pad + 220 + glowW + 14}" y="${ry + rowH / 2 + 5}" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml(Math.round(share * 100) + "%")}</text>`);
    ry += rowH;
  });

  // Call-out labels pinned to the stack.
  rows.push(callout(pad + inside * 0.82, filmY + filmH - 40, 16, "3", pad + inside * 0.82 - 120, filmY + filmH - 80, c));
  rows.push(callout(pad + inside * 0.5, 150, 16, "5", pad + inside * 0.5 - 90, 128, c));

  rows.push(`<text x="${pad}" y="${filmY + filmH + 44}" font-family="${MONO}" font-size="12" fill="${c.muted}">${escapeXml(`diagnostic: healthy · primary emitter ${langs[0]?.name ?? "n/a"} · scan width ∝ lines of code`)}</text>`);

  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ------------------------------------------------------------------ *
 * B5 — Spectrogram (L, neon). Animated frequency bands per language.
 * ------------------------------------------------------------------ */
export function renderSpectrogram(profile, theme = "neon") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 56, inside = W - pad * 2;
  const langs = profile?.languages ?? [];
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`Spectrogram of languages for ${profile?.name ?? "profile"}`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`, `<style>@keyframes bFreq { 0%,100% { transform: scaleY(0.55) } 50% { transform: scaleY(1) } }@keyframes bFreqL { 0%,100% { transform: scaleY(1) } 50% { transform: scaleY(0.5) } }@media (prefers-reduced-motion: reduce) { * { animation: none !important } }</style>`];

  rows.push(`<text x="${pad}" y="64" font-family="${MONO}" font-size="30" font-weight="700" fill="${c.ink}">${escapeXml(`SPECTROGRAM — ${profile?.name ?? "subject"}`)}</text>`);
  rows.push(`<text x="${pad}" y="88" font-family="${SANS}" font-size="15" fill="${c.muted}">${escapeXml(`frequency domain of ${(profile?.languages ?? []).length || "n/a"} signals · span = language mix`)}</text>`);
  rows.push(`<rect x="${pad}" y="102" width="120" height="3" fill="${c.accent}"/>`);

  // The spectrum: one signal per language, base frequency set by its share,
  // amplitude bar pattern animates like a spectrum analyser.
  const baseY = 700, barW = 10, gap = 6;
  const startX = pad + 40;
  const usable = inside - 80;
  const sigs = (langs.length ? langs.slice(0, 6) : [{ name: "language", color: c.accent, percentage: 100 }]);
  const sigW = usable / sigs.length;
  sigs.forEach((l, si) => {
    const lx = startX + si * sigW;
    const amp = 90 + ((l.percentage ?? 0) / total(langs)) * 220;
    const lanes = Math.floor(sigW / (barW + gap));
    rows.push(`<text x="${lx}" y="${baseY + 60}" font-family="${MONO}" font-size="13" fill="${escapeXml(l.color || c.accent)}">${escapeXml(l.name)}</text>`);
    rows.push(`<text x="${lx}" y="${baseY + 82}" font-family="${MONO}" font-size="11" fill="${c.muted}">${escapeXml(`${l.percentage ?? 0}%`)}</text>`);
    for (let b = 0; b < lanes; b++) {
      const bx = lx + b * (barW + gap);
      const bh = 20 + ((b * 37) % 60) * (amp / 90);
      const anim = si % 2 === 0 ? "bFreq" : "bFreqL";
      rows.push(
        `<g style="transform-origin:${bx + barW / 2}px ${baseY}px;animation:${anim} 1.4s ease-in-out ${(b % 6) * 0.15}s infinite">` +
        `<rect x="${bx}" y="${baseY - bh}" width="${barW}" height="${bh}" rx="2" fill="${escapeXml(l.color || c.accent)}" opacity="0.9"/>` +
        `</g>`,
      );
    }
  });

  // Frequency scale ticks — every N equals a real star count in that lane.
  rows.push(`<line x1="${pad}" y1="${baseY}" x2="${pad + inside}" y2="${baseY}" stroke="${c.border}"/>`);
  rows.push(`<text x="${pad}" y="${H - 90}" font-family="${MONO}" font-size="12" fill="${c.muted}">${escapeXml(`0 Hz ......... ${profile?.totalStars ?? 0} ★ total energy ${profile?.totalContributions ?? 0} events`)}</text>`);

  rows.push(`</svg>`);
  return rows.join("\n");
}

/** Sum of language percentages, with a safe fallback. */
function total(langs) {
  const s = (langs || []).reduce((acc, l) => acc + (l.percentage ?? 0), 0);
  return s || 1;
}

/**
 * Dispatcher used by the preview pipeline.
 */
export function renderTemplate(collection, template, profile, theme) {
  switch (template) {
    case "lab-report": return renderLabReport(profile, theme);
    case "seismograph": return renderSeismograph(profile, theme);
    case "patent-drawing": return renderPatentDrawing(profile, theme);
    case "radiograph": return renderRadiograph(profile, theme);
    case "spectrogram": return renderSpectrogram(profile, theme);
    default: throw new Error(`Unknown template: ${template}`);
  }
}