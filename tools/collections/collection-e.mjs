/**
 * Collection E — Objects & Print (templates E1–E5).
 *
 * Tactile print culture: the five "portfolio piece" templates that make a
 * README look like a designed object rather than a themed stats card.
 *
 *   E1 wall-label     (M)  museum wall labels beside framed works
 *   E2 specimen-sheet (L)  type specimen — a giant glyph over a baseline grid
 *   E3 seed-catalog   (M)  vintage seed packets + growing-zone map
 *   E4 arcana         (L)  a hand-printed tarot card + suit-by-suit reading
 *   E5 card-catalog   (S)  library index cards with checkout dates
 *
 * Built against the shared section kit (tools/section-kit) — those files are
 * owned and final; this file only imports them. Real profile fields only, no
 * invented content. High craft, low text.
 *
 * License: original work for ReadmeSkins. MIT. Depends on tools/section-kit
 * (see its header for its own license and attribution).
 */
import { tokensFor } from "../section-kit/tokens.mjs";
import { escapeXml, textWidth, wrapText } from "../section-kit/helpers.mjs";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";

function vb(width, height) {
  return `xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"`;
}

/** Wrap text and clip the given copy to at most `max` lines at `size` px. */
function clipLines(text, maxWidth, fontSize, max) {
  const lines = wrapText(String(text), maxWidth, fontSize).slice(0, max);
  return lines.length ? lines : [""];
}

/** Museum wall label: a small stacked caption used under framed works. */
function wallLabel(x, y, width, title, sub, meta, c) {
  const lines = [
    `<text x="${x}" y="${y}" font-family="${MONO}" font-size="13" fill="${c.accent}">${escapeXml(title)}</text>`,
    `<text x="${x}" y="${y + 20}" font-family="${SANS}" font-size="12" fill="${c.ink}">${escapeXml(sub)}</text>`,
    `<text x="${x}" y="${y + 39}" font-family="${MONO}" font-size="11" fill="${c.muted}">${escapeXml(meta)}</text>`,
    `<line x1="${x}" y1="${y + 52}" x2="${x + width}" y2="${y + 52}" stroke="${c.border}" stroke-width="1"/>`,
  ];
  return lines.join("\n");
}

/** A terse fold of text under a header — used by seed/card/specimen. */
function block(x, y, width, header, bodyLines, c, headerColor) {
  const out = [];
  out.push(`<text x="${x}" y="${y}" font-family="${MONO}" font-size="12" font-weight="600" fill="${headerColor || c.accent}">${escapeXml(header)}</text>`);
  bodyLines.forEach((ln, i) => {
    out.push(`<text x="${x}" y="${y + 20 + i * 18}" font-family="${SANS}" font-size="14" fill="${c.ink}">${escapeXml(ln)}</text>`);
  });
  return out.join("\n");
}

/* ================================================================== *
 *  E1 — WALL LABEL  (museum · zen)                                   *
 * ================================================================== */

export function renderWallLabel(profile, theme = "zen") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 64, inside = W - pad * 2;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name || "Profile"} — wall label`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];

  // Exhibition title — the whole profile is one gallery show.
  rows.push(`<text x="${pad}" y="80" font-family="${SERIF}" font-size="40" font-weight="700" fill="${c.ink}">WALL LABEL</text>`);
  rows.push(`<text x="${pad}" y="110" font-family="${SERIF}" font-size="24" font-weight="600" fill="${c.accent}">${escapeXml(profile?.name || "An exhibit")}</text>`);
  const bio = profile?.bio ? `— ${profile.bio}` : "— works in public";
  rows.push(`<text x="${pad}" y="136" font-family="${SERIF}" font-size="19" font-style="italic" fill="${c.muted}">${escapeXml(bio)}</text>`);
  const meta = [
    ...[profile.location ? [profile.location] : []],
    ...[profile.company ? [`at ${profile.company}`] : []],
    `${profile?.followers ?? 0} followers · since ${profile?.followers ? "the beginning" : "open-source"}`,
  ].join("  ·  ");
  rows.push(`<text x="${pad}" y="140" font-family="${MONO}" font-size="12" fill="${c.accent}">${escapeXml(meta)}</text>`);
  rows.push(`<line x1="${pad}" y1="158" x2="${pad + inside}" y2="158" stroke="${c.panel}" stroke-width="3"/>`);

  // Gallery wall: framed works from pinned repos, each with a wall label.
  const works = (profile?.pinnedRepos || []).slice(0, 4);
  const colW = inside / 4;
  works.forEach((r, i) => {
    const x = pad + i * colW;
    const artTop = 210, artH = 360;
    // frame
    rows.push(`<rect x="${x + 24}" y="${artTop}" width="${colW - 48}" height="${artH}" rx="2" fill="${c.panel}" stroke="${c.ink}" stroke-width="2"/>`);
    rows.push(`<rect x="${x + 30}" y="${artTop + 6}" width="${colW - 60}" height="${artH - 12}" rx="1" fill="${c.surface}" stroke="${c.border}"/>`);
    // mat → a monogram plate as the "art" (no invented pixels)
    const lang = r?.language || "source";
    rows.push(`<text x="${x + colW / 2}" y="${artTop + artH / 2 - 8}" font-family="${SERIF}" font-size="56" text-anchor="middle" fill="${c.accent}">${escapeXml(initials(profile?.name))}</text>`);
    rows.push(`<text x="${x + colW / 2}" y="${artTop + artH / 2 + 34}" font-family="${MONO}" font-size="12" text-anchor="middle" fill="${c.muted}">${escapeXml(lang)}</text>`);
    // wall label
    rows.push(wallLabel(x + 24, artTop + artH + 30, colW - 48, r.name || "untitled", ellOne(r.description, colW - 60, c), `${fmt(r.stars)}·  ${fmt(r.forks)} forks`, c));
  });

  // If no pinned repos, show a short museum note using real fields.
  if (works.length === 0) {
    const x = pad, y = 210;
    rows.push(`<rect x="${x}" y="${y}" width="${inside * 0.6}" height="220" fill="${c.panel}" stroke="${c.border}"/>`);
    rows.push(`<text x="${x + 30}" y="${y + 52}" font-family="${MONO}" font-size="13" fill="${c.accent}">COLLECTION</text>`);
    const lines = [];
    (profile?.languages || []).slice(0, 6).forEach((l) => lines.push(`${l.name} — ${Math.round(l.percentage || 0)}%`));
    rows.push(block(x + 30, y + 80, inside * 0.6 - 60, "The artist works in", lines, c));
  }

  // Foot: a small provenance line using real counts.
  rows.push(`<text x="${pad}" y="${H - 56}" font-family="${MONO}" font-size="12" fill="${c.muted}">${escapeXml(`catalogue: ${profile?.totalRepos ?? 0} works in open circulation · ${profile?.totalStars ?? 0} stars on record · acquired by ${profile?.followers ?? 0} patrons`)}</text>`);
  rows.push(`<text x="${pad}" y="${H - 36}" font-family="${MONO}" font-size="11" fill="${c["accent-2"]}">${escapeXml(`on loan: github — ${profile?.followers ? "permanent collection" : "touring"}`)}</text>`);
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ================================================================== *
 *  E2 — SPECIMEN SHEET  (type specimen · satan)                      *
 * ================================================================== */

export function renderSpecimenSheet(profile, theme = "satan") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 64, inside = W - pad * 2;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name || "Profile"} — type specimen`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];

  // Masthead — a typespec document header.
  rows.push(`<text x="${pad}" y="66" font-family="${MONO}" font-size="13" letter-spacing="2" fill="${c.accent}">${escapeXml(`SPECIMEN  ·  ${(profile?.name || "the open source body").toUpperCase()}`)}</text>`);
  rows.push(`<text x="${pad}" y="92" font-family="${SERIF}" font-size="18" font-style="italic" fill="${c.muted}">${escapeXml(profile?.bio || "a public body of work")}</text>`);

  // Baseline grid across the full sheet (real rules, thin).
  for (let gy = 130; gy <= H - 40; gy += 24) {
    rows.push(`<line x1="${pad}" y1="${gy}" x2="${W - pad}" y2="${gy}" stroke="${c.border}" stroke-width="0.5"/>`);
  }

  // The giant glyph: the profile's first initial, sitting on the baseline.
  const glyph = (profile?.name || "AB")[0].toUpperCase();
  rows.push(`<text x="${pad}" y="560" font-family="${SERIF}" font-size="460" font-weight="700" fill="${c.accent}" fill-opacity="0.92">${escapeXml(glyph)}</text>`);
  rows.push(`<text x="${pad + 260}" y="560" font-family="${SERIF}" font-size="46" font-weight="700" fill="${c.ink}">${escapeXml(glyph)}ography set in one palette</text>`);

  // Type scale: languages drawn as a foundry's specimen listings.
  const langs = (profile?.languages || []).slice(0, 8);
  let lx = 780, ly = 210;
  const langW = 340, langGap = 22;
  langs.forEach((l) => {
    rows.push(`<text x="${lx}" y="${ly}" font-family="${MONO}" font-size="22" fill="${c.ink}">${escapeXml(l.name)}</text>`);
    rows.push(`<text x="${lx}" y="${ly + 22}" font-family="${MONO}" font-size="11" fill="${c.muted}">${escapeXml(`${Math.round(l.percentage || 0)}% of the body`)}</text>`);
    rows.push(`<rect x="${lx}" y="${ly + 30}" width="${(l.percentage || 0) / 100 * langW}" height="3" fill="${c.accent}"/>`);
    ly += 74;
    if (ly > 830) { lx += langW + langGap; ly = 210; }
  });

  // Colophon row of real numbers.
  rows.push(`<rect x="${pad}" y="${H - 96}" width="${inside}" height="1" fill="${c.ink}"/>`);
  rows.push(`<text x="${pad}" y="${H - 56}" font-family="${MONO}" font-size="12" fill="${c.muted}">${escapeXml(`set in the ${(profile?.languages?.length ?? 0) || 0}-style house :: ${profile?.totalRepos ?? 0} faces cast :: ${profile?.totalStars ?? 0} points :: worn by ${profile?.followers ?? 0} readers`)}</text>`);
  if (profile?.location) {
    rows.push(`<text x="${W - pad}" y="${H - 56}" font-family="${MONO}" font-size="12" text-anchor="end" fill="${c.muted}">${escapeXml(`foundry: ${profile.location}`)}</text>`);
  }
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ================================================================== *
 *  E3 — SEED CATALOG  (vintage seed packet · aurora)                 *
 * ================================================================== */

export function renderSeedCatalog(profile, theme = "aurora") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 64, inside = W - pad * 2;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name || "Profile"} — seed catalog`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];

  // Catalog masthead. World name first, keeper as subtitle.
  rows.push(`<text x="${pad}" y="70" font-family="${SERIF}" font-size="38" font-weight="700" fill="${c.ink}">SEED CATALOG</text>`);
  rows.push(`<text x="${pad}" y="98" font-family="${MONO}" font-size="12" fill="${c.accent}">${escapeXml(`${profile?.name || "the gardener"} · est. ${profile?.followers || 0} followers · grown in ${profile?.location || "the open web"}`)}</text>`);
  rows.push(`<line x1="${pad}" y1="116" x2="${pad + inside}" y2="116" stroke="${c.panel}" stroke-width="3"/>`);

  // Seed packets: one per language, packet-art + growing-zone per plant.
  const seeds = (profile?.languages || []).slice(0, 6);
  const colW = inside / 3, rowH = 330;
  seeds.forEach((s, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = pad + col * colW + 14, y = 170 + row * rowH;
    const w = colW - 28, h = 250;
    // packet body
    rows.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c.panel}" stroke="${c.border}"/>`);
    // header band (plant name)
    rows.push(`<rect x="${x}" y="${y}" width="${w}" height="34" fill="${c.accent}" fill-opacity="0.14"/>`);
    rows.push(`<text x="${x + 14}" y="${y + 22}" font-family="${MONO}" font-size="15" font-weight="700" fill="${c.ink}">${escapeXml(s.name.toUpperCase())}</text>`);
    // a simple "seed pack" glyph: nested leaves from the percentage.
    const pct = s.percentage || 0;
    const cx = x + w / 2, cy = y + 132;
    rows.push(`<circle cx="${cx}" cy="${cy}" r="40" fill="${c.surface}" stroke="${c.accent}"/>`);
    rows.push(`<text x="${cx}" y="${cy + 8}" font-family="${SERIF}" font-size="42" font-weight="700" text-anchor="middle" fill="${c.accent}">${escapeXml(Math.round(pct))}</text>`);
    rows.push(`<text x="${cx}" y="${cy + 30}" font-family="${MONO}" font-size="10" text-anchor="middle" fill="${c.muted}">% sown</text>`);
    // growing line: followers as the readiness band
    rows.push(`<text x="${x + 14}" y="${y + h - 18}" font-family="${MONO}" font-size="11" fill="${c.muted}">${escapeXml(`growing zone: ${fmt(profile?.followers || 0)}`)}</text>`);
    rows.push(`<line x1="${x + 14}" y1="${y + 4 + h - 34}" x2="${x + w - 14}" y2="${y + 4 + h - 34}" stroke="${c.border}"/>`);
  });

  // If fewer than 6 languages, a "seed library" note using the repo count.
  if (seeds.length < 6) {
    const x = pad + seeds.length % 3 * colW + 14, y = 170 + Math.floor(seeds.length / 3) * 330, w = colW - 28;
    rows.push(`<rect x="${x}" y="${y}" width="${w}" height="250" rx="3" fill="${c.panel}" stroke="${c.border}" stroke-dasharray="5 4"/>`);
    const ll = clipLines(`${profile?.pinnedRepos?.[0]?.description || `open-source seedlings: ${profile?.totalRepos ?? 0} seeds saved`}`, w - 36, 15, 3);
    rows.push(`<text x="${x + 16}" y="${y + 40}" font-family="${MONO}" font-size="12" fill="${c.accent}">MORE SEEDS</text>`);
    rows.push(block(x + 16, y + 62, w - 36, "worth starting", ll, c));
  }

  // Footer: the harvest.
  rows.push(`<text x="${pad}" y="${H - 44}" font-family="${MONO}" font-size="12" fill="${c.muted}">${escapeXml(`this season's harvest: ${profile?.totalRepos ?? 0} repos fresh from ${profile?.totalContributions ?? 0} commits of care`)}</text>`);
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ================================================================== *
 *  E4 — ARCANA  (tarot card · midnight)                              *
 * ================================================================== */

export function renderArcana(profile, theme = "midnight") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 64;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name || "Profile"} — arcana`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];

  // Left: one hand-printed card — the profile as a Major Arcana.
  const cx = pad + 130, cy = 210, cw = 280, ch = 480;
  rows.push(`<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="8" fill="${c.panel}" stroke="${c.ink}" stroke-width="2"/>`);
  rows.push(`<text x="${cx + cw / 2}" y="${cy + 44}" font-family="${SERIF}" font-size="26" text-anchor="middle" fill="${c.accent}">${escapeXml(initials(profile?.name))}</text>`);
  // card centre: a radial "starburst" + the follower count as the card number
  const gp = profile?.followers || 0;
  rows.push(`<circle cx="${cx + cw / 2}" cy="${cy + 210}" r="70" fill="${c.surface}" stroke="${c.accent}" stroke-width="2"/>`);
  rows.push(`<text x="${cx + cw / 2}" y="${cy + 208}" font-family="${MONO}" font-size="44" text-anchor="middle" fill="${c.ink}">${escapeXml(fmt(gp))}</text>`);
  rows.push(`<text x="${cx + cw / 2}" y="${cy + 238}" font-family="${MONO}" font-size="11" text-anchor="middle" fill="${c.muted}">followers</text>`);
  rows.push(`<text x="${cx + cw / 2}" y="${cy + ch - 60}" font-family="${SERIF}" font-size="17" font-style="italic" text-anchor="middle" fill="${c.muted}">${escapeXml(profile?.name || "the builder")}</text>`);
  rows.push(`<text x="${cx + cw / 2}" y="${cy + ch - 34}" font-family="${MONO}" font-size="11" text-anchor="middle" fill="${c.accent}">${escapeXml(profile?.location || "on the open web")}</text>`);

  // Right: a suit-by-suit reading — each pinned repo is one suit's card.
  const rlx = cx + cw + 70, rw = W - rlx - pad;
  rows.push(`<text x="${rlx}" y="${cy + 30}" font-family="${MONO}" font-size="12" letter-spacing="2" fill="${c.accent}">THE READING</text>`);
  rows.push(`<line x1="${rlx}" y1="${cy + 44}" x2="${rlx + rw}" y2="${cy + 44}" stroke="${c.border}"/>`);
  const suits = (profile?.pinnedRepos || []).slice(0, 3);
  // If no pinned repos, read the languages instead.
  const readings = suits.length
    ? suits.map((r) => ({
        title: r.name || "untitled",
        text: ellOne(r.description, rw - 40, c),
        suit: `★ ${fmt(r.stars)} · forks ${fmt(r.forks)} · ${r.language || "source"}`,
      }))
    : (profile?.languages || []).slice(0, 4).map((l) => ({
        title: l.name,
        text: `${Math.round(l.percentage || 0)}% of the body`,
        suit: "the lang suit",
      }));
  readings.slice(0, 4).forEach((rd, i) => {
    const ry = cy + 74 + i * 92;
    rows.push(`<rect x="${rlx}" y="${ry}" width="${rw}" height="72" rx="6" fill="${c.panel}" stroke="${c.border}"/>`);
    rows.push(`<text x="${rlx + 16}" y="${ry + 22}" font-family="${MONO}" font-size="13" font-weight="700" fill="${c.ink}">${escapeXml(rd.title)}</text>`);
    rows.push(`<text x="${rlx + 16}" y="${ry + 44}" font-family="${SANS}" font-size="13" fill="${c.muted}">${escapeXml(rd.text)}</text>`);
    rows.push(`<text x="${rlx + rw - 16}" y="${ry + 22}" font-family="${MONO}" font-size="11" text-anchor="end" fill="${c.accent}">${escapeXml(rd.suit)}</text>`);
    rows.push(`<rect x="${rlx}" y="${ry + 68}" width="${rw}" height="2" fill="${c.accent}" transform="scale(${1})"/>`);
  });

  // Bottom line: the draw.
  rows.push(`<text x="${pad}" y="${H - 44}" font-family="${SERIF}" font-size="17" font-style="italic" fill="${c.muted}">${escapeXml(`drawn from the deck of ${profile?.totalRepos ?? 0} works · the ${profile?.totalStars ?? 0}-star reader`)}</text>`);
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ================================================================== *
 *  E5 — CARD CATALOG  (library index · zen)                          *
 * ================================================================== */

export function renderCardCatalog(profile, theme = "zen") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 64, inside = W - pad * 2;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`${profile?.name || "Profile"} — card catalog`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];

  // Card-catalog drawer header. World name first, keeper as subtitle.
  rows.push(`<text x="${pad}" y="66" font-family="${MONO}" font-size="13" letter-spacing="2" fill="${c.accent}">REFERENCE DESK — PUBLIC CATALOG</text>`);
  rows.push(`<text x="${pad}" y="96" font-family="${SERIF}" font-size="34" font-weight="700" fill="${c.ink}">CARD CATALOG</text>`);
  rows.push(`<text x="${pad}" y="122" font-family="${SERIF}" font-size="20" font-weight="600" fill="${c.accent}">${escapeXml(profile?.name || "the open stack")}</text>`);
  rows.push(`<text x="${pad}" y="144" font-family="${MONO}" font-size="12" fill="${c.muted}">${escapeXml(`subjects: ${(profile?.languages || []).slice(0, 5).map((l) => l.name).join(", ") || "general"} · ${profile?.totalRepos ?? 0} works on the shelves`)}</text>`);
  rows.push(`<line x1="${pad}" y1="138" x2="${pad + inside}" y2="138" stroke="${c.panel}" stroke-width="3"/>`);

  // Index cards: one per pinned repo, with a checkout date from pushedAt.
  const cards = (profile?.pinnedRepos || []).slice(0, 6);
  const colW = inside / 3, rowH = 300;
  cards.forEach((r, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = pad + col * colW + 14, y = 180 + row * rowH;
    const w = colW - 28, h = 240;
    rows.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c.panel}" stroke="${c.border}"/>`);
    rows.push(`<rect x="${x + 10}" y="${y + 10}" width="30" height="40" fill="${c.surface}" stroke="${c.border}"/>`);
    rows.push(`<text x="${x + 25}" y="${y + 36}" font-family="${MONO}" font-size="13" text-anchor="middle" fill="${c.accent}">${escapeXml(String(i + 1))}</text>`);
    rows.push(`<text x="${x + 50}" y="${y + 30}" font-family="${MONO}" font-size="16" font-weight="700" fill="${c.ink}">${escapeXml(r.name || "untitled")}</text>`);
    const dl = clipLines(r.description, w - 40, 13, 3);
    dl.forEach((ln, k) => {
      rows.push(`<text x="${x + 18}" y="${y + 62 + k * 19}" font-family="${SANS}" font-size="13" fill="${c.muted}">${escapeXml(ln)}</text>`);
    });
    // card footer: stars/forks + language stamp + checkout date from pushedAt
    rows.push(`<line x1="${x + 14}" y1="${y + h - 58}" x2="${x + w - 14}" y2="${y + h - 58}" stroke="${c.border}"/>`);
    rows.push(`<text x="${x + 18}" y="${y + h - 36}" font-family="${MONO}" font-size="12" fill="${c.ink}">${escapeXml(`★ ${fmt(r.stars)} · ${fmt(r.forks)} forks`)}</text>`);
    rows.push(`<text x="${x + w - 18}" y="${y + h - 36}" font-family="${MONO}" font-size="12" text-anchor="end" fill="${c.accent}">${escapeXml(r.language || "source")}</text>`);
    rows.push(`<text x="${x + 18}" y="${y + h - 16}" font-family="${MONO}" font-size="11" fill="${c.muted}">${escapeXml(`last checked out: ${dateLabel(r.pushedAt)}`)}</text>`);
  });

  // Fill empty slots with a "stack" note, from real counts.
  if (cards.length < 6) {
    const i = cards.length;
    const col = i % 3, row = Math.floor(i / 3);
    const x = pad + col * colW + 14, y = 180 + row * rowH, w = colW - 28, h = 240;
    rows.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c.panel}" stroke="${c.border}" stroke-dasharray="5 4"/>`);
    rows.push(`<text x="${x + 18}" y="${y + 34}" font-family="${MONO}" font-size="12" fill="${c.accent}">STILL SHELVING</text>`);
    const more = clipLines(`font-free: seek the stack for ${profile?.totalRepos ?? 0} works, ${profile?.totalContributions ?? 0} cards filed`, w - 36, 13, 3);
    rows.push(block(x + 18, y + 54, w - 36, "open circulation", more, c));
  }

  rows.push(`<text x="${pad}" y="${H - 44}" font-family="${MONO}" font-size="12" fill="${c.muted}">${escapeXml(`browse the card catalog ↔ ${profile?.totalRepos ?? 0} works · reading room: ${profile?.followers ?? 0} patrons`)}</text>`);
  rows.push(`</svg>`);
  return rows.join("\n");
}

/* ================================================================== *
 *  Small utilities (local; only real profile fields above)           *
 * ================================================================== */

function initials(name) {
  if (!name) return "·";
  return name.split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase() || "·";
}

/** One-line ellipsised copy (safe length for a label). */
function ellOne(text, maxWidth, c) {
  const s = String(text || "");
  if (s.length === 0) return "—";
  return textWidth(s, 13) > maxWidth ? s.slice(0, Math.floor((maxWidth - 12) / 8)) + "…" : s;
}

function fmt(n) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n || 0);
}

function dateLabel(iso) {
  if (!iso) return "on file";
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "on file" : d.toLocaleDateString("en", { month: "short", year: "numeric" });
}

/**
 * Dispatcher used by the preview pipeline.
 */
export function renderTemplate(collection, template, profile, theme) {
  switch (template) {
    case "wall-label": return renderWallLabel(profile, theme);
    case "specimen-sheet": return renderSpecimenSheet(profile, theme);
    case "seed-catalog": return renderSeedCatalog(profile, theme);
    case "arcana": return renderArcana(profile, theme);
    case "card-catalog": return renderCardCatalog(profile, theme);
    default: throw new Error(`Unknown template: ${template}`);
  }
}