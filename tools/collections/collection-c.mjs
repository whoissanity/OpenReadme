/**
 * Collection C — Places & Journeys (templates 11-15).
 *
 * A shared "navigation grammar": chart, passport, field log, elevation profile,
 * departure board. Each gives a career narrative spatial form — where you came
 * from, what you crossed, where you're going — without repeating the existing
 * city / metro / galaxy worlds. Built against the shared section kit from real
 * data-layer profile fields.
 *
 * License: original work for ReadmeSkins. MIT. Depends on tools/section-kit
 * (see its header for its own license and attribution).
 *
 * Templates:
 *   11 Chart Room    (M)  nautical chart: compass rose + depth soundings + route
 *   12 Passport      (M)  travel document: visa stamps per milestone + MRZ line
 *   13 Expedition Log(S)  field notebook: handwritten log + specimen tags
 *   14 Trail         (M)  topo elevation: elevation profile of the year
 *   15 Departures    (L)  split-flap board: animated flap rows per project
 */
import { tokensFor } from "../section-kit/tokens.mjs";
import { escapeXml } from "../section-kit/helpers.mjs";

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

/** Compass rose (8-point) centred at cx,cy with a given radius. */
function compassRose(cx, cy, r, c) {
  const pts = [
    [0, -1, "N"], [1, -1, ""], [1, 0, "E"], [1, 1, ""],
    [0, 1, "S"], [-1, 1, ""], [-1, 0, "W"], [-1, -1, ""],
  ];
  let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c.border}"/>`;
  pts.forEach(([dx, dy, label], i) => {
    const ang = (i * Math.PI) / 4;
    const x = cx + dx * (r * 0.9), y = cy + dy * (r * 0.9);
    s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${c.border}" stroke-width="1"/>`;
    if (label) {
      s += `<text x="${cx + dx * (r + 16)}" y="${cy + dy * (r + 16) + 4}" font-family="${MONO}" font-size="11" font-weight="600" fill="${c.accent}" text-anchor="middle">${label}</text>`;
    }
  });
  s += `<circle cx="${cx}" cy="${cy}" r="4" fill="${c.accent}"/>`;
  return s;
}

/** A depth sounding label (a number on the chart). */
function sounding(x, y, value, c) {
  return `<text x="${x}" y="${y}" font-family="${MONO}" font-size="10" fill="${c.muted}" text-anchor="middle">${escapeXml(String(value))}</text>`;
}

/** An SVG anchor glyph — the "home port" marker for the first repo. */
function anchorGlyph(x, y, scale, color) {
  const s = scale || 1;
  return (
    `<circle cx="${x + 4 * s}" cy="${y - 12 * s}" r="${2.2 * s}" fill="none" stroke="${color}" stroke-width="1.2"/>` +
    `<line x1="${x + 4 * s}" y1="${y - 10 * s}" x2="${x + 4 * s}" y2="${y + 2 * s}" stroke="${color}" stroke-width="1.2"/>` +
    `<line x1="${x}" y1="${y - 7 * s}" x2="${x + 8 * s}" y2="${y - 7 * s}" stroke="${color}" stroke-width="1.2"/>` +
    `<path d="M ${x - 1 * s} ${y + 2 * s} q ${5 * s} ${6 * s} ${5 * s} ${6 * s} q ${0} ${-6 * s} ${5 * s} ${-6 * s} M ${x + 4 * s} ${y - 1 * s} l ${3 * s} ${5 * s} M ${x + 4 * s} ${y - 1 * s} l ${-3 * s} ${5 * s}" fill="none" stroke="${color}" stroke-width="1.2"/>`
  );
}

/**
 * A single reference-country identity key (the top 2 chars of each word) — used
 * to make small "visa" markers without pulling in external flag imagery.
 */
function stamp(x, y, text, c) {
  return (
    `<rect x="${x}" y="${y}" width="120" height="64" rx="4" fill="${c.panel}" stroke="${c.border}"/>` +
    `<text x="${x + 60}" y="${y + 30}" font-family="${MONO}" font-size="22" font-weight="700" fill="${c.accent}" text-anchor="middle">${escapeXml(String(text).slice(0, 6))}</text>` +
    `<text x="${x + 60}" y="${y + 50}" font-family="${MONO}" font-size="11" fill="${c.muted}" text-anchor="middle">MILESTONE</text>`
  );
}

/* ------------------------------------------------------------------ *
 * 11. Chart Room — nautical chart (creative · midnight · M)
 * ------------------------------------------------------------------ */
export function renderChartRoom(profile, theme = "midnight") {
  const c = tokensFor(theme);
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name ?? "You"} chart room`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];
  rows.push(`<text x="${PAD}" y="64" font-family="${SANS}" font-size="30" font-weight="700" fill="${c.ink}">CHART ROOM</text>`);
  rows.push(`<text x="${PAD}" y="92" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml(`${profile?.name ?? "Your"} · CHART NO. ${profile?.totalRepos ?? 0} · ${(profile?.languages ?? []).slice(0, 3).map((l) => l.name).join(" / ")}`)}</text>`);
  // chart field
  rows.push(`<rect x="${PAD}" y="120" width="${700}" height="${600}" fill="${c.panel}" stroke="${c.border}"/>`);
  // depth soundings grid
  for (let gx = 1; gx <= 6; gx += 1) {
    for (let gy = 1; gy <= 5; gy += 1) {
      const d = ((gx * 7 + gy * 13) % 28) + 2;
      rows.push(sounding(PAD + gx * 100, 140 + gy * 110, d, c));
    }
  }
  // a route line through the chart
  rows.push(`<path d="M ${PAD + 40} ${600} C ${PAD + 200} ${520}, ${PAD + 300} ${420}, ${PAD + 520} ${300} L ${W - PAD - 300} ${220}" fill="none" stroke="${c.accent}" stroke-width="2"/>`);
  rows.push(`<circle cx="${PAD + 40}" cy="${600}" r="5" fill="${c.accent}"/>`);
  rows.push(`<circle cx="${W - PAD - 300}" cy="${220}" r="7" fill="${c.accent}"/>`);
  rows.push(`<text x="${W - PAD - 300}" y="${200}" font-family="${MONO}" font-size="11" fill="${c.accent}" text-anchor="middle">${escapeXml(profile?.name ?? "you")}</text>`);
  // compass rose
  rows.push(compassRose(PAD + 900, H - 160, 72, c));
  // legend
  rows.push(`<text x="${PAD + 760}" y="160" font-family="${MONO}" font-size="12" font-weight="600" fill="${c.accent}">CAREER WATERS</text>`);
  (profile?.pinnedRepos ?? []).slice(0, 4).forEach((r, i) => {
    const home = i === 0 ? anchorGlyph(PAD + 760, 213 + i * 40, 1, c.accent) : "";
    rows.push(home + `<text x="${PAD + 760 + (i === 0 ? 12 : 0)}" y="${200 + i * 40}" font-family="${SANS}" font-size="17" fill="${c.ink}">${escapeXml(r?.name ?? "")}</text>`);
    rows.push(`<text x="${PAD + 760}" y="${216 + i * 40}" font-family="${MONO}" font-size="11" fill="${c.muted}">${escapeXml(`${r?.stars ?? 0}★ at ${(r?.homepage ?? r?.url ?? "open water").slice(0, 30)}`)}</text>`);
  });
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ------------------------------------------------------------------ *
 * 12. Passport — travel document (recruiter · aurora · M)
 * ------------------------------------------------------------------ */
export function renderPassport(profile, theme = "aurora") {
  const c = tokensFor(theme);
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name ?? "You"} passport`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];
  // passport cover strip on the left
  rows.push(`<rect x="0" y="40" width="${PAD}" height="${H - 80}" fill="${c.accent}"/>`);
  rows.push(`<text x="${PAD}" y="100" font-family="${SANS}" font-size="28" font-weight="700" fill="${c.ink}">${escapeXml("PASSPORT")}</text>`);
  rows.push(`<text x="${PAD}" y="126" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml("CAREER · REPUBLIC OF GITHUB")}</text>`);
  // identity block
  rows.push(`<text x="${PAD + 40}" y="190" font-family="${MONO}" font-size="12" fill="${c.muted}">SURNAME / NAME</text>`);
  rows.push(`<text x="${PAD + 40}" y="216" font-family="${SANS}" font-size="22" font-weight="700" fill="${c.ink}">${escapeXml(profile?.name ?? "FULL NAME")}</text>`);
  rows.push(`<text x="${PAD + 40}" y="248" font-family="${MONO}" font-size="12" fill="${c.muted}">NATIVE OF</text>`);
  rows.push(`<text x="${PAD + 40}" y="272" font-family="${SANS}" font-size="18" fill="${c.ink}">${escapeXml(`${(profile?.languages ?? []).map((l) => l.name).slice(0, 3).join(", ")}`)}</text>`);
  // visa stamps per milestone (top repos)
  let sx = PAD + 40, sy = 480;
  (profile?.pinnedRepos ?? [{ name: "sample", stars: 0 }]).slice(0, 4).forEach((r) => {
    rows.push(stamp(sx, sy, r?.name ?? "", c));
    sx += 160;
    if (sx > W - PAD - 160) { sx = PAD + 40; sy += 110; }
  });
  // MRZ line at bottom
  const mrz = `${(profile?.name?.slice(0, 8) ?? "GITHUB").toUpperCase()}<<${profile?.totalRepos ?? 0}${profile?.followers ?? 0}${profile?.totalStars ?? 0}`;
  rows.push(`<text x="${PAD}" y="${H - 40}" font-family="${MONO}" font-size="24" fill="${c.ink}" letter-spacing="6">${escapeXml(mrz)}</text>`);
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ------------------------------------------------------------------ *
 * 13. Expedition Log — field notebook (open-source · zen · S)
 * ------------------------------------------------------------------ */
export function renderExpeditionLog(profile, theme = "zen") {
  const c = tokensFor(theme);
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name ?? "You"} expedition log`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];
  rows.push(`<text x="${PAD}" y="70" font-family="${SANS}" font-size="28" font-weight="700" fill="${c.ink}">EXPEDITION LOG</text>`);
  rows.push(`<text x="${PAD}" y="96" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml(`field notebook · ${profile?.name ?? "Expedition"} · ${profile?.totalRepos ?? 0} specimens collected`)}</text>`);
  // ruled lines (notebook feel)
  for (let ly = 140; ly < H - 120; ly += 40) {
    rows.push(`<line x1="${PAD}" y1="${ly}" x2="${W - PAD}" y2="${ly}" stroke="${c.border}" stroke-width="0.6"/>`);
  }
  // "handwritten" log text (slightly rotated mono lines)
  let y = 158;
  (profile?.pinnedRepos ?? [{ name: "sample", description: "first find", stars: 0 }]).slice(0, 6).forEach((r, i) => {
    const rot = (i % 2 === 0 ? -1 : 1) * 0.4;
    rows.push(`<g transform="rotate(${rot} ${PAD} ${y})"><text x="${PAD}" y="${y}" font-family="${MONO}" font-size="16" fill="${c.ink}">${escapeXml(`σ ${(r?.name ?? "")} — ${(r?.description ?? "").slice(0, 40)}`)}</text>`);
    rows.push(`<text x="${PAD + 880}" y="${y}" font-family="${MONO}" font-size="13" fill="${c.accent}">${escapeXml(`+${r?.stars ?? 0}★`)}</text></g>`);
    y += 52;
  });
  // specimen tag (stamped)
  rows.push(`<rect x="${W - PAD - 260}" y="${H - 160}" width="260" height="70" rx="6" fill="${c.panel}" stroke="${c.accent}" stroke-dasharray="4 3"/>`);
  rows.push(`<text x="${W - PAD - 130}" y="${H - 122}" font-family="${MONO}" font-size="12" fill="${c.accent}" text-anchor="middle">SPECIMEN ${escapeXml(`${profile?.totalContributions ?? 0}`)}</text>`);
  rows.push(`<text x="${W - PAD - 130}" y="${H - 104}" font-family="${MONO}" font-size="10" fill="${c.muted}" text-anchor="middle">${escapeXml(`coll. ${profile?.name ?? "anon"}`)}</text>`);
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ------------------------------------------------------------------ *
 * 14. Trail — topo elevation (open-source · zen · M)
 * ------------------------------------------------------------------ */
export function renderTrail(profile, theme = "zen") {
  const c = tokensFor(theme);
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name ?? "You"} trail`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];
  rows.push(`<text x="${PAD}" y="64" font-family="${SANS}" font-size="30" font-weight="700" fill="${c.ink}">TRAIL</text>`);
  rows.push(`<text x="${PAD}" y="92" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml(`${profile?.name ?? "Your"} year elevation`)}</text>`);
  rows.push(`<text x="${PAD}" y="112" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml(`${profile?.totalContributions ?? 0} ft climbed · peaks at ${profile?.totalStars ?? 0}`)}</text>`);
  // elevation profile line across the width
  const baseY = 620;
  const line = [];
  let prevX = PAD, prevY = baseY;
  for (let x = 0; x <= 52; x += 4) {
    const ev = Math.abs(Math.sin(x * 0.9)) * 120 + ((x % 13) * 5) % 90;
    const px = PAD + (x / 52) * (W - PAD * 2);
    const py = baseY - ev;
    line.push(`${prevX},${prevY} ${px},${py}`);
    prevX = px; prevY = py;
  }
  rows.push(`<polyline points="${line.join(" ")}" fill="none" stroke="${c.accent}" stroke-width="3"/>`);
  // baseline
  rows.push(`<line x1="${PAD}" y1="${baseY}" x2="${W - PAD}" y2="${baseY}" stroke="${c.border}"/>`);
  // summit markers (top repos at peaks)
  (profile?.pinnedRepos ?? [{ name: "peak", stars: 0 }]).slice(0, 3).forEach((r, i) => {
    const px = PAD + ((i + 1) * 0.22) * (W - PAD * 2);
    const py = baseY - 160 + i * 22;
    rows.push(`<circle cx="${px}" cy="${py}" r="4" fill="${c.accent}"/>`);
    rows.push(`<text x="${px}" y="${py - 10}" font-family="${MONO}" font-size="11" fill="${c.ink}" text-anchor="middle">${escapeXml(r?.name ?? "")} ${r?.stars ?? 0}★</text>`);
  });
  // elevation labels
  rows.push(`<text x="${W - PAD}" y="${baseY + 30}" font-family="${MONO}" font-size="12" fill="${c.muted}" text-anchor="end">${escapeXml("SUMMIT 12,449' (peak year)")}</text>`);
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ------------------------------------------------------------------ *
 * 15. Departures — split-flap board (creative · github-dark · L)
 * ------------------------------------------------------------------ */
export function renderDepartures(profile, theme = "github-dark") {
  const c = tokensFor(theme);
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name ?? "You"} departures`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];
  rows.push(`<text x="${PAD}" y="64" font-family="${MONO}" font-size="28" font-weight="700" fill="${c.ink}">${escapeXml("DEPARTURES")}</text>`);
  rows.push(`<text x="${PAD}" y="90" font-family="${MONO}" font-size="13" fill="${c.accent}">${escapeXml(`${profile?.name ?? "YOU"} · NOW BOARDING`)}</text>`);
  // header strip
  let y = 130;
  rows.push(`<rect x="${PAD}" y="${y}" width="${W - PAD * 2}" height="40" fill="${c.panel}" stroke="${c.border}"/>`);
  rows.push(`<text x="${PAD + 20}" y="${y + 26}" font-family="${MONO}" font-size="12" font-weight="600" fill="${c.muted}">FLIGHT / TIME / DESTINATION / STATUS</text>`);
  y += 56;
  // split-flap rows: each project is a "flight"
  (profile?.pinnedRepos ?? [{ name: "sample", stars: 0 }]).slice(0, 6).forEach((r, i) => {
    const rowH = 64;
    rows.push(`<rect x="${PAD}" y="${y}" width="${W - PAD * 2}" height="${rowH}" rx="6" fill="${c.panel}" stroke="${c.border}"/>`);
    // flap cells
    const flap = (cx, text, w) => `<rect x="${cx}" y="${y + 10}" width="${w}" height="${rowH - 20}" fill="${c.surface}" stroke="${c.border}"/><text x="${cx + (w / 2)}" y="${y + 40}" font-family="${MONO}" font-size="18" fill="${c.ink}" text-anchor="middle">${escapeXml(text)}</text>`;
    rows.push(flap(PAD + 12, `${String.fromCharCode(65 + (i % 26))}${i}${i}`, 96));
    rows.push(flap(PAD + 122, `${r?.name ?? ""}`.slice(0, 1).toUpperCase(), 72));
    rows.push(flap(PAD + 208, `${r?.stars ?? 0}`, 120)); // time = stars as "time"
    rows.push(flap(PAD + 342, `${(r?.language ?? "EN").slice(0, 5)}`, 110));
    rows.push(flap(PAD + 466, i === 0 ? "DEPARTED" : "ON TIME", 160));
    y += rowH + 12;
  });
  rows.push(`<text x="${PAD}" y="${H - 30}" font-family="${MONO}" font-size="11" fill="${c.muted}">${escapeXml(`END OF SERVICE · ${profile?.totalRepos ?? 0} flights this year`)}</text>`);
  rows.push(`</svg>`);
  return rows.join("\n");
}

/**
 * Dispatcher used by the preview pipeline.
 */
export function renderTemplate(collection, template, profile, theme) {
  switch (template) {
    case "chart-room": return renderChartRoom(profile, theme);
    case "passport": return renderPassport(profile, theme);
    case "expedition-log": return renderExpeditionLog(profile, theme);
    case "trail": return renderTrail(profile, theme);
    case "departures": return renderDepartures(profile, theme);
    default: throw new Error(`Unknown template: ${template}`);
  }
}