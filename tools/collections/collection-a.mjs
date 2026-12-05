/**
 * Collection A — Paper & Documents (templates 1-5).
 *
 * A shared "document grammar": everything here is a document a recruiter
 * already knows how to read, so the metaphor does the wayfinding — a blueprint
 * has a title block, a spec sheet has an ingredients panel, a ledger balances,
 * a board has columns, a thermal print has a scale. Built against the shared
 * section kit (tools/section-kit) from real data-layer profile fields.
 *
 * License: original work for ReadmeSkins. MIT. Depends on tools/section-kit
 * (see its header for its own license and attribution).
 *
 * Templates:
 *   1  Drafting Table (L)  engineering blueprint: dimensioned hero + title block
 *   2  Spec Sheet     (M)  nutrition label: ingredient stack + contribution barcode
 *   3  Open Ledger    (M)  accounting book: debit/credit table + "balanced" stamp
 *   4  Sprint Board   (M)  kanban: three columns, tickets = projects
 *   5  Thermal        (L)  thermal camera: heat-bloom contribution plate + scale
 */
import { tokensFor } from "../section-kit/tokens.mjs";
import { escapeXml, textWidth, wrapText } from "../section-kit/helpers.mjs";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

function vb(width, height) {
  return `xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"`;
}

const W = 1586;
const H = 992;
const PAD = 56;

/* ------------------------------------------------------------------ *
 * Shared primitives
 * ------------------------------------------------------------------ */

/** Blueprint grid: faint cross-hair background lines (engineering-drawing feel). */
function gridBackground(c) {
  const lines = [];
  for (let x = PAD; x < W - PAD; x += 40) lines.push(`<line x1="${x}" y1="${PAD}" x2="${x}" y2="${H - PAD}" stroke="${c.border}" stroke-width="0.5" opacity="0.35"/>`);
  for (let y = PAD; y < H - PAD; y += 40) lines.push(`<line x1="${PAD}" y1="${y}" x2="${W - PAD}" y2="${y}" stroke="${c.border}" stroke-width="0.5" opacity="0.35"/>`);
  return lines.join("");
}

/** A dimension leader line with measurement, drawn between two verticals. */
function dimension(x1, x2, yTop, yBottom, label, c) {
  const mid = (x1 + x2) / 2;
  return (
    `<line x1="${x1}" y1="${yTop}" x2="${x1}" y2="${yBottom}" stroke="${c.accent}" stroke-width="1"/>` +
    `<line x1="${x2}" y1="${yTop}" x2="${x2}" y2="${yBottom}" stroke="${c.accent}" stroke-width="1"/>` +
    `<line x1="${x1}" y1="${mid?yTop:yTop}" x2="${x2}" y2="${yTop}" stroke="${c.accent}" stroke-width="1"/>` +
    `<text x="${mid}" y="${yTop - 6}" font-family="${MONO}" font-size="10" fill="${c.muted}" text-anchor="middle">${escapeXml(label)}</text>`
  );
}

/* ------------------------------------------------------------------ *
 * 1. Drafting Table — engineering blueprint (technical · midnight · L)
 * ------------------------------------------------------------------ */
export function renderDraftTable(profile, theme = "midnight") {
  const c = tokensFor(theme);
  const innerW = W - PAD * 2;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name ?? "You"} GitHub blueprint`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`, gridBackground(c)];
  // title block (lower-right engineering-style block)
  const tbX = W - PAD - 320, tbY = H - PAD - 96;
  rows.push(`<rect x="${tbX}" y="${tbY}" width="320" height="96" fill="${c.panel}" stroke="${c.border}"/>`);
  rows.push(`<text x="${tbX + 12}" y="${tbY + 22}" font-family="${MONO}" font-size="13" font-weight="700" fill="${c.ink}">${escapeXml(profile?.name ?? "YOU, an engineer")}</text>`);
  rows.push(`<text x="${tbX + 12}" y="${tbY + 44}" font-family="${MONO}" font-size="10" fill="${c.muted}">${escapeXml(`${profile?.totalRepos ?? 0} repos · ${profile?.totalStars ?? 0} stars`)}</text>`);
  rows.push(`<text x="${tbX + 12}" y="${tbY + 66}" font-family="${MONO}" font-size="10" fill="${c.accent}">${escapeXml("SHEET 1 OF 1 · NTS")}</text>`);
  // dimensioned hero: the name as a measured elevation on a ground line
  const heroX = PAD + 120;
  rows.push(`<text x="${heroX}" y="180" font-family="${SANS}" font-size="64" font-weight="700" fill="${c.ink}">DRAFTING TABLE</text>`);
  rows.push(`<text x="${heroX}" y="212" font-family="${MONO}" font-size="16" fill="${c.muted}">${escapeXml(`${profile?.name ?? "Name"} · ${profile?.bio ?? "An open-source blueprint"}`)}</text>`);
  // vertical datum lines around the name + dimension
  rows.push(dimension(heroX - 40, heroX + 40 + (profile?.name?.length ?? 4) * 34, 60, 240, profile?.name?.length ? `${profile.name.length} GLYPHS` : "SIZE", c));
  // section drawings: the repos as elevation sketches (bars + measure notes)
  let y = 300;
  rows.push(`<text x="${PAD}" y="${y - 6}" font-family="${MONO}" font-size="12" font-weight="600" fill="${c.accent}">SECTION A-A — SELECTED STRUCTURES</text>`);
  (profile?.pinnedRepos ?? [{ name: "sample", description: "your first project", stars: 0, language: "unknown" }]).slice(0, 4).forEach((r) => {
    y += 64;
    const barW = Math.max(40, Math.min(320, (r?.stars ?? 0) * 0.4));
    rows.push(`<rect x="${PAD + 60}" y="${y}" width="${barW}" height="10" fill="${c.accent}"/>`);
    rows.push(`<line x1="${PAD + 60}" y1="${y + 24}" x2="${PAD + 60 + barW}" y2="${y + 24}" stroke="${c.border}"/>`);
    rows.push(`<text x="${PAD}" y="${y + 9}" font-family="${SANS}" font-size="15" font-weight="600" fill="${c.ink}">${escapeXml(r?.name ?? "")}</text>`);
    rows.push(`<text x="${PAD + 60 + barW + 14}" y="${y + 9}" font-family="${MONO}" font-size="11" fill="${c.muted}">${escapeXml(`${r?.stars ?? 0}★ · ${r?.language ?? ""} · ${escapeXml(r?.description ?? "").slice(0, 34)}`)}</text>`);
  });
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ------------------------------------------------------------------ *
 * 2. Spec Sheet — nutrition label (recruiter · zen · M)
 * ------------------------------------------------------------------ */
export function renderSpecSheet(profile, theme = "zen") {
  const c = tokensFor(theme);
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name ?? "You"} spec sheet`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];
  // the ingredient stack panel (languages as a horizontal ingredient bar)
  rows.push(`<text x="${PAD}" y="64" font-family="${SANS}" font-size="30" font-weight="700" fill="${c.ink}">SPEC SHEET</text>`);
  rows.push(`<text x="${PAD}" y="92" font-family="${MONO}" font-size="14" fill="${c.muted}">${escapeXml(`${profile?.name ?? "Open-source"} · NUTRITION FACTS · PER REPOSITORY`)}</text>`);
  rows.push(`<rect x="${PAD}" y="112" width="${W - PAD * 2}" height="3" fill="${c.border}"/>`);
  rows.push(`<rect x="${PAD}" y="112" width="100" height="3" fill="${c.accent}"/>`);
  // ingredient bars (languages)
  let y = 150;
  (profile?.languages ?? []).slice(0, 5).forEach((l) => {
    rows.push(`<rect x="${PAD}" y="${y - 12}" width="${(l?.percentage ?? 0) * 1.2}" height="16" fill="${escapeXml(l?.color ?? c.accent)}"/>`);
    rows.push(`<text x="${PAD + 12}" y="${y}" font-family="${MONO}" font-size="12" fill="${c.surface}">${escapeXml(l?.name ?? "")}</text>`);
    rows.push(`<text x="${PAD + 300}" y="${y}" font-family="${MONO}" font-size="12" fill="${c.muted}">${escapeXml(`${l?.percentage ?? 0}%`)}</text>`);
    y += 34;
  });
  // contribution "barcode"
  const barY = H - 200;
  rows.push(`<text x="${PAD}" y="${barY - 8}" font-family="${MONO}" font-size="12" font-weight="600" fill="${c.accent}">CALORIE COUNT — CONTRIBUTIONS</text>`);
  let bx = PAD;
  const total = profile?.totalContributions ?? 365;
  for (let i = 0; i < 52; i += 1) {
    const h = 20 + Math.abs(Math.sin(i * 1.7)) * 78;
    rows.push(`<rect x="${bx}" y="${H - 60 - h}" width="8" height="${h}" fill="${c.accent}"/>`);
    bx += 12;
  }
  rows.push(`<text x="${PAD}" y="${H - 44}" font-family="${MONO}" font-size="14" font-weight="700" fill="${c.ink}">${escapeXml(`${total} kcal/year`)}</text>`);
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ------------------------------------------------------------------ *
 * 3. Open Ledger — accounting book (recruiter · zen · M)
 * ------------------------------------------------------------------ */
export function renderOpenLedger(profile, theme = "zen") {
  const c = tokensFor(theme);
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name ?? "You"} ledger`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];
  rows.push(`<text x="${PAD}" y="64" font-family="${MONO}" font-size="28" font-weight="700" fill="${c.ink}">OPEN LEDGER</text>`);
  rows.push(`<text x="${PAD}" y="90" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml(`${profile?.name ?? "you"} · ${profile?.totalRepos ?? 0} accounts · ${profile?.totalContributions ?? 0} transactions`)}</text>`);
  rows.push(`<rect x="${PAD}" y="104" width="100" height="3" fill="${c.accent}"/>`);
  // header row
  let y = 160;
  rows.push(`<text x="${PAD}" y="${y}" font-family="${MONO}" font-size="12" font-weight="600" fill="${c.muted}">ITEM</text>`);
  rows.push(`<text x="${PAD + 700}" y="${y}" font-family="${MONO}" font-size="12" font-weight="600" fill="${c.muted}">DEBIT</text>`);
  rows.push(`<text x="${PAD + 840}" y="${y}" font-family="${MONO}" font-size="12" font-weight="600" fill="${c.muted}">CREDIT</text>`);
  y += 24;
  rows.push(`<line x1="${PAD}" y1="${y}" x2="${W - PAD}" y2="${y}" stroke="${c.border}"/>`);
  (profile?.pinnedRepos ?? []).slice(0, 8).forEach((r) => {
    y += 34;
    rows.push(`<text x="${PAD}" y="${y}" font-family="${SANS}" font-size="16" fill="${c.ink}">${escapeXml(r?.name ?? "")}</text>`);
    rows.push(`<text x="${PAD + 700}" y="${y}" font-family="${MONO}" font-size="14" fill="${c.accent}">${escapeXml(`${r?.stars ?? 0}`)}★</text>`);
    rows.push(`<text x="${PAD + 840}" y="${y}" font-family="${MONO}" font-size="14" fill="${c.muted}">${escapeXml(`${r?.forks ?? 0}`)}</text>`);
  });
  // balanced stamp
  rows.push(`<rect x="${PAD + 1000}" y="${H - 180}" width="200" height="70" rx="6" fill="none" stroke="${c.accent}" stroke-width="2"/>`);
  rows.push(`<text x="${PAD + 1100}" y="${H - 140}" font-family="${MONO}" font-size="18" font-weight="700" fill="${c.accent}" text-anchor="middle">✓ BALANCED</text>`);
  rows.push(`<text x="${PAD + 1100}" y="${H - 118}" font-family="${MONO}" font-size="11" fill="${c.muted}" text-anchor="middle">${escapeXml(`${profile?.totalStars ?? 0} total credits`)}</text>`);
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ------------------------------------------------------------------ *
 * 4. Sprint Board — kanban (recruiter · aurora · M)
 * ------------------------------------------------------------------ */
export function renderSprintBoard(profile, theme = "aurora") {
  const c = tokensFor(theme);
  const cols = [
    { title: "BACKLOG", repos: (profile?.pinnedRepos ?? []).slice(0, 3) },
    { title: "IN PROGRESS", repos: (profile?.pinnedRepos ?? []).slice(3, 5) },
    { title: "SHIPPED", repos: (profile?.pinnedRepos ?? []).slice(5, 6) },
  ];
  const colWidth = (W - PAD * 2 - 40) / 3;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name ?? "You"} sprint board`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];
  rows.push(`<text x="${PAD}" y="64" font-family="${SANS}" font-size="28" font-weight="700" fill="${c.ink}">SPRINT BOARD</text>`);
  rows.push(`<text x="${PAD}" y="90" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml(`${profile?.name ?? "You"} · SPRINT ${profile?.totalContributions ?? 0} · ${(profile?.languages ?? []).slice(0, 3).map((l) => l.name).join(" · ")}`)}</text>`);
  cols.forEach((col, i) => {
    const x = PAD + i * (colWidth + 20);
    rows.push(`<rect x="${x}" y="120" width="${colWidth}" height="${H - 200}" fill="${c.panel}" stroke="${c.border}" rx="10"/>`);
    rows.push(`<text x="${x + 16}" y="${148}" font-family="${MONO}" font-size="13" font-weight="700" fill="${c.accent}">${escapeXml(col.title)}</text>`);
    let cy = 176;
    col.repos.forEach((r) => {
      rows.push(`<rect x="${x + 14}" y="${cy}" width="${colWidth - 28}" height="58" rx="8" fill="${c.surface}" stroke="${c.border}"/>`);
      rows.push(`<text x="${x + 26}" y="${cy + 24}" font-family="${SANS}" font-size="15" font-weight="600" fill="${c.ink}">${escapeXml(r?.name ?? "")}</text>`);
      rows.push(`<text x="${x + 26}" y="${cy + 44}" font-family="${MONO}" font-size="11" fill="${c.muted}">${escapeXml(`${r?.stars ?? 0}★ · ${r?.language ?? ""}`)}</text>`);
      cy += 70;
    });
  });
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ------------------------------------------------------------------ *
 * 5. Thermal — thermal camera (technical · satan · L)
 * ------------------------------------------------------------------ */
export function renderThermal(profile, theme = "satan") {
  const c = tokensFor(theme);
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name ?? "You"} thermal scan`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];
  rows.push(`<text x="${PAD}" y="64" font-family="${MONO}" font-size="26" font-weight="700" fill="${c.ink}">${escapeXml(`THERMAL SCAN — ${profile?.name ?? "you"}`)}</text>`);
  rows.push(`<text x="${PAD}" y="90" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml(`${profile?.totalContributions ?? 0} emissions · peak at repo count`)}</text>`);
  // heat-bloom contribution plate: a heatmap of colours
  const cell = 11, colsX = 50, rowsY = 40;
  const ox = PAD, oy = 230;
  for (let gx = 0; gx < colsX; gx += 1) {
    for (let gy = 0; gy < rowsY; gy += 1) {
      const heat = (Math.sin((gx + gy) * 0.45) + 1) * 0.3 + Math.abs(Math.cos(gx * 0.2)) * 0.6;
      const col = heat > 0.7 ? "#f59e0b" : heat > 0.4 ? c.accent : c.border;
      rows.push(`<rect x="${ox + gx * cell}" y="${oy + gy * cell}" width="${cell}" height="${cell}" fill="${col}" opacity="${0.3 + heat * 0.6}"/>`);
    }
  }
  // temperature scale legend
  rows.push(`<text x="${PAD}" y="${H - 40}" font-family="${MONO}" font-size="12" fill="${c.muted}">${escapeXml(`-${profile?.totalRepos ?? 0}°  MOON  ···  0°  IDLE  ···  +${profile?.totalContributions ?? 0}°  SHIPPING`)}</text>`);
  rows.push(`</svg>`);
  return rows.join("\n");
}

/**
 * Dispatcher used by the preview pipeline.
 */
export function renderTemplate(collection, template, profile, theme) {
  switch (template) {
    case "draft-table": return renderDraftTable(profile, theme);
    case "spec-sheet": return renderSpecSheet(profile, theme);
    case "open-ledger": return renderOpenLedger(profile, theme);
    case "sprint-board": return renderSprintBoard(profile, theme);
    case "thermal": return renderThermal(profile, theme);
    default: throw new Error(`Unknown template: ${template}`);
  }
}