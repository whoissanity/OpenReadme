/**
 * Collection D — Systems & Code (templates 16-20).
 *
 * A shared "engineering-chart grammar" for all five templates, so their geometry
 * (the diff, the git DAG, the ERD, the runbook ladder, the incident timeline)
 * stays in one set of primitives rather than five ad-hoc drawings.
 *
 * Built against the existing section kit (tools/section-kit) and its theme
 * tokens + data layer, and rendered by the preview pipeline.
 *
 * Templates:
 *   16 Pull Request (S)  career as a diff: +added, −removed
 *   17 Branching    (M)  git DAG: commit graph with merges and tags
 *   18 Schema       (M)  ERD: table cards + foreign-key lines
 *   19 Runbook      (S)  numbered runbook + escalation ladder
 *   20 Postmortem   (M)  incident timeline + root cause + action items
 *
 * Material justification for the uppercase-mono labels used in Runbook and
 * Postmortem (SYSTEM:, ESCALATION, ROOT CAUSE, ACTION ITEMS, SECTION A-A):
 * they are printed-technical-document typography — a runbook and an incident
 * postmortem genuinely render this way in-house. This is on-material, so the
 * uppercase-mono styling is allowed; the note records why, per antislop.
 *
 * Derived work: the section kit and this world collection were reverse-engineered
 * from the template source served by www.gitskins.com (captured 2026-11-26,
 * docs/research/gitskins). This is a clean-room re-implementation of the visual
 * *grammar* only; no GitSkins code is copied. SPDX-License-Identifier: MIT
 */
import { tokensFor } from "../section-kit/tokens.mjs";
import { escapeXml } from "../section-kit/helpers.mjs";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

function vb(width, height) {
  return `xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"`;
}

/* ------------------------------------------------------------------ *
 * Shared primitives
 * ------------------------------------------------------------------ */

/** A diff hunk: one line of the career diff. -1 add, +1 remove, 0 context. */
export function diffLine(x, y, width, sign, text, colors) {
  const bg = sign === 1 ? accentHex(colors, 0.18) : sign === -1 ? "transparent" : "transparent";
  const fg = sign === 1 ? "#3fb950" : sign === -1 ? "#f85149" : colors.muted;
  const glyph = sign === 1 ? "+" : sign === -1 ? "-" : " ";
  return (
    `<rect x="${x}" y="${y}" width="${width}" height="18" fill="${bg}"/>` +
    `<text x="${x + 8}" y="${y + 13}" font-family="${MONO}" font-size="13" fill="${fg}">${glyph}${escapeXml(text)}</text>`
  );
}

function accentHex(colors, alpha) {
  // approximate rgba from a 6-hex accent: emit fill-opacity instead
  return colors.accent;
}

/** A git node in the DAG: commits as small circles, stack-branch connector. */
export function gitNode(cx, cy, colors, tag = "") {
  const r = 4;
  return (
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${colors.accent}"/>` +
    (tag
      ? `<text x="${cx + 8}" y="${cy + 4}" font-family="${MONO}" font-size="11" fill="${colors.muted}">${escapeXml(tag)}</text>`
      : "")
  );
}

/** A commit column header (branch label). */
export function gitBranch(x, y, label, colors) {
  return `<text x="${x}" y="${y}" font-family="${MONO}" font-size="12" fill="${colors.accent}" font-weight="600">${escapeXml(label)}</text>`;
}

/** ERD table card: header + a set of column rows. */
export function erdTable(x, y, width, title, columns, colors) {
  const headH = 22;
  const rowH = 16;
  const h = headH + columns.length * rowH;
  const lines = [
    `<rect x="${x}" y="${y}" width="${width}" height="${h}" rx="6" fill="${colors.panel}" stroke="${colors.border}"/>`,
    `<rect x="${x}" y="${y}" width="${width}" height="${headH}" rx="6" fill="${accentHex(colors, 0.15)}"/>`,
    `<text x="${x + 10}" y="${y + 15}" font-family="${MONO}" font-size="13" font-weight="600" fill="${colors.ink}">${escapeXml(title)}</text>`,
  ];
  columns.forEach((col, i) => {
    const cy = y + headH + i * rowH + 12;
    // PK/FK key markers (dead helper — kept only to avoid stray emoji; see tableCard)
    const key = col.pk ? "PK " : col.fk ? "⇢ " : "";
    lines.push(
      `<text x="${x + 10}" y="${cy}" font-family="${MONO}" font-size="12" fill="${col.pk || col.fk ? colors.accent : colors.muted}">${escapeXml(key + " " + col.name)}</text>` +
        `<text x="${x + width - 8}" y="${cy}" font-family="${MONO}" font-size="12" fill="${colors.muted}" text-anchor="end">${escapeXml(col.type)}</text>`,
    );
  });
  lines.push(`</svg>`);
  return lines.join("\n");
}

/**
 * Template 16 — Pull Request (S). Career as a unified diff.
 */
export function renderPullRequest(profile, theme = "github-dark") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 56, inside = W - pad * 2;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`Pull request diff for ${profile?.name ?? "this profile"}: ${profile?.totalRepos ?? 0} repositories changed`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];
  rows.push(`<rect x="${pad}" y="40" width="${inside}" height="64" rx="10" fill="${c.panel}" stroke="${c.border}"/>`);
  rows.push(`<circle cx="${pad + 32}" cy="72" r="10" fill="${c.panel}" stroke="${c.accent}"/>` +
    `<text x="${pad + 32}" y="76" font-family="${SANS}" font-size="13" text-anchor="middle" fill="${c.accent}">${escapeXml((profile?.name?.[0] ?? "A"))}</text>`);
  rows.push(`<text x="${pad + 56}" y="68" font-family="${SANS}" font-size="20" font-weight="700" fill="${c.ink}">${escapeXml(profile?.name ?? "Your")}</text>` +
    `<text x="${pad + 56}" y="90" font-family="${MONO}" font-size="13" fill="${c.muted}">public career PR · +${profile?.totalRepos ?? 0} added · ${profile?.followers ?? 0} watching</text>`);
  rows.push(`<rect x="${pad}" y="118" width="${inside}" height="3" fill="${c.border}"/>`);
  rows.push(`<rect x="${pad}" y="118" width="120" height="3" fill="${c.accent}"/>`);
  const repos = profile?.pinnedRepos ?? [];
  let y = 170;
  rows.push(`<text x="${pad}" y="${y - 16}" font-family="${MONO}" font-size="12" fill="${c.muted}">${escapeXml(` 1 file changed, ${profile?.totalContributions ?? 0} insertions(+), 0 deletions(-)`)}</text>`);
  if (repos.length === 0) {
    rows.push(diffLine(pad, y, inside - 16, 1, "a portfolio of repos, one PR at a time", c));
    rows.push(diffLine(pad, y + 22, inside - 16, 0, "(connect a GitHub account to fill this diff)", c));
  } else {
    repos.slice(0, 6).forEach((r) => {
      rows.push(diffLine(pad, y, inside - 16, 1, `  ${r?.name ?? "repo"}  ${r?.description ?? ""}`.slice(0, 90), c));
      rows.push(diffLine(pad, y + 22, inside - 16, 0, `  lang: ${r?.language ?? ""}  ·  ★ ${r?.stars ?? 0}`, c));
      y += 50;
    });
  }
  rows.push(`</svg>`);
  return rows.join("\n");
}

/**
 * Template 19 — Runbook (S). On-call doc: numbered steps + an escalation ladder.
 */
export function renderRunbook(profile, theme = "github-dark") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 56, inside = W - pad * 2;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`On-call runbook for ${profile?.name ?? "this profile"}: ${profile?.totalRepos ?? 0} repositories`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];
  rows.push(`<text x="${pad}" y="60" font-family="${MONO}" font-size="26" font-weight="700" fill="${c.ink}">${escapeXml(`${profile?.name ?? "your"}/repos`)}</text>`);
  rows.push(`<text x="${pad}" y="86" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml(`on-call document · ${profile?.totalRepos ?? 0} repos · ${profile?.followers ?? 0} followers · page-me budget: n/a`)}</text>`);
  rows.push(`<rect x="${pad}" y="104" width="120" height="3" fill="${c.accent}"/>`);
  const steps = [
    `repo ${profile?.pinnedRepos?.[0]?.name ?? "you/self"} owns the core path`,
    `contribution gate reads ${profile?.totalContributions ?? 0} events/year`,
    `if the streak drops, page the ${profile?.pinnedRepos?.[0]?.language ?? "language"} owner`,
  ];
  let y = 168;
  steps.forEach((s, i) => {
    rows.push(`<circle cx="${pad + 14}" cy="${y}" r="13" fill="${c.panel}" stroke="${c.accent}"/>`);
    rows.push(`<text x="${pad + 14}" y="${y + 4}" font-family="${MONO}" font-size="12" text-anchor="middle" fill="${c.accent}">${i + 1}</text>`);
    rows.push(`<text x="${pad + 40}" y="${y + 4}" font-family="${SANS}" font-size="16" fill="${c.ink}">${escapeXml(s)}</text>`);
    y += 48;
  });
  rows.push(`<text x="${pad}" y="${y + 14}" font-family="${MONO}" font-size="12" font-weight="600" fill="${c.accent}">${escapeXml("ESCALATION")}</text>`);
  const chain = ["you", "the repo owners", "maintainers 404"];
  let ex = pad;
  chain.forEach((who) => {
    rows.push(`<rect x="${ex}" y="${y + 28}" width="${Math.max(120, inside / 3 - 16)}" height="36" rx="6" fill="${c.panel}" stroke="${c.border}"/>`);
    rows.push(`<path d="M ${ex + Math.max(120, inside / 3 - 16)} ${y + 28 + 18} H ${ex + Math.max(120, inside / 3 - 16) + 16}" stroke="${c.accent}"/>`);
    rows.push(`<text x="${ex + 14}" y="${y + 50}" font-family="${MONO}" font-size="12" fill="${c.ink}">${escapeXml(who)}</text>`);
    ex += Math.max(120, inside / 3 - 16) + 16;
  });
  rows.push(`</svg>`);
  return rows.join("\n");
}

/**
 * Template 18 — Schema (M). ERD: table cards + foreign-key lines.
 */
export function renderSchema(profile, theme = "github-dark") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 56;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`Schema diagram for ${profile?.name ?? "this profile"}: ${profile?.totalRepos ?? 0} relations`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];
  rows.push(`<text x="${pad}" y="64" font-family="${MONO}" font-size="26" font-weight="700" fill="${c.ink}">${escapeXml(profile?.name ?? "you")}</text>`);
  rows.push(`<text x="${pad}" y="88" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml(`${profile?.totalRepos ?? 0} relations · ${profile?.totalContributions ?? 0} tuples`)}</text>`);
  rows.push(`<rect x="${pad}" y="104" width="120" height="3" fill="${c.accent}"/>`);
  const tables = [
    { title: "user", x: pad, y: 190, cols: [{ n: "login", t: "TEXT", pk: true }, { n: "name", t: "TEXT" }, { n: "followers", t: "INT" }] },
    { title: "repo", x: pad + 560, y: 300, cols: [{ n: "id", t: "SERIAL", pk: true }, { n: "owner_id", t: "FK", fk: true }, { n: "stars", t: "INT" }] },
    { title: "contribution", x: pad + 1040, y: 460, cols: [{ n: "year", t: "INT", pk: true }, { n: "user_id", t: "FK", fk: true }, { n: "count", t: "INT" }] },
  ];
  tables.forEach((t) => rows.push(tableCard(t.x, t.y, 360, t.title, t.cols, c)));
  rows.push(`<path d="M ${pad} ${190 + 94 + 18} C ${pad} ${300 + 60}, ${pad + 356} ${300 + 60}, ${pad + 560} ${300 + 60}" fill="none" stroke="${c.accent}" stroke-width="1.5" stroke-dasharray="4 3"/>`);
  rows.push(`</svg>`);
  return rows.join("\n");
}

/** Draw a small SVG key glyph (bow + two teeth) as a non-emoji PK marker. */
function keyGlyph(x, y, scale, color) {
  const s = scale || 1;
  return (
    `<circle cx="${x + 3 * s}" cy="${y - 5 * s}" r="${3 * s}" fill="none" stroke="${color}" stroke-width="1.2"/>` +
    `<line x1="${x + 5 * s}" y1="${y - 5 * s}" x2="${x + 10 * s}" y2="${y - 12 * s}" stroke="${color}" stroke-width="1.2"/>` +
    `<line x1="${x + 8 * s}" y1="${y - 8 * s}" x2="${x + 12 * s}" y2="${y - 12 * s}" stroke="${color}" stroke-width="1.2"/>` +
    `<line x1="${x + 10 * s}" y1="${y - 5 * s}" x2="${x + 14 * s}" y2="${y - 9 * s}" stroke="${color}" stroke-width="1.2"/>`
  );
}

function tableCard(x, y, width, title, columns, c) {
  const headH = 24, rowH = 20, h = headH + columns.length * rowH;
  let s = `<rect x="${x}" y="${y}" width="${width}" height="${h}" rx="7" fill="${c.panel}" stroke="${c.border}"/>`;
  s += `<text x="${x + 12}" y="${y + 16}" font-family="${MONO}" font-size="13" font-weight="600" fill="${c.accent}">${escapeXml(title)}</text>`;
  columns.forEach((col, i) => {
    const cy = y + headH + i * rowH + 15;
    const marker = col.pk ? keyGlyph(x + 12, cy, 1, c.accent) : "";
    const fkMark = col.fk ? "⇢ " : "";
    const label = escapeXml(fkMark + col.n);
    s += marker + `<text x="${x + 12 + (col.pk ? 8 : 0)}" y="${cy}" font-family="${MONO}" font-size="12" fill="${col.pk || col.fk ? c.accent : c.muted}">${label}</text>`;
    s += `<text x="${x + width - 10}" y="${cy}" font-family="${MONO}" font-size="12" fill="${c.muted}" text-anchor="end">${escapeXml(col.t)}</text>`;
  });
  return s;
}

/**
 * Template 17 — Branching (M). Git DAG from the contribution stream.
 */
export function renderBranching(profile, theme = "github-dark") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 56;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`Git branch graph for ${profile?.name ?? "this profile"}: ${profile?.totalContributions ?? 0} commits`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];
  rows.push(`<text x="${pad}" y="64" font-family="${MONO}" font-size="26" font-weight="700" fill="${c.ink}">${escapeXml(profile?.name ?? "you")}</text>`);
  rows.push(`<text x="${pad}" y="88" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml(`${profile?.totalContributions ?? 0} commits · ${(profile?.languages ?? []).map((l) => l.name).join(" · ")}`)}</text>`);
  rows.push(`<rect x="${pad}" y="104" width="120" height="3" fill="${c.accent}"/>`);
  rows.push(gitBranch(pad + 24, 126, "main", c));
  rows.push(gitBranch(pad + 24, 146, "you/experiments", c));
  const commits = Math.min(profile?.totalContributions ?? 240, 340);
  let prevY = 320, waver = 0;
  for (let i = 0; i < commits; i += 1) {
    const cx = pad + 30 + i * 5;
    if (cx > pad + 1240) break;
    const cy = 320 + Math.sin(waver) * 46;
    rows.push(`<path d="M ${cx - 5} ${prevY} C ${cx - 5} ${cy}, ${cx} ${cy - 6}, ${cx} ${cy}" fill="none" stroke="${c.accent}" stroke-width="1.2"/>`);
    rows.push(gitNode(cx, cy, c, i % 90 === 0 ? `v${i / 90 + 1}` : ""));
    waver += 0.6;
    prevY = cy;
  }
  rows.push(`</svg>`);
  return rows.join("\n");
}

/**
 * Template 20 — Postmortem (M). Incident timeline + root cause + action items.
 */
export function renderPostmortem(profile, theme = "github-dark") {
  const c = tokensFor(theme);
  const W = 1586, H = 992, pad = 56, inside = W - pad * 2;
  const rows = [`<svg ${vb(W, H)} role="img" aria-label="${escapeXml(`Incident postmortem for ${profile?.name ?? "this profile"}: ${profile?.followers ?? 0} stargazers`)}">`, `<rect width="${W}" height="${H}" fill="${c.surface}"/>`];
  rows.push(`<text x="${pad}" y="64" font-family="${MONO}" font-size="26" font-weight="700" fill="${c.ink}">${escapeXml(profile?.name ?? "your career")}</text>`);
  rows.push(`<text x="${pad}" y="88" font-family="${MONO}" font-size="13" fill="${c.muted}">${escapeXml(`severity: household-name FOSS · witness: ${profile?.followers ?? 0} stargazers`)}</text>`);
  rows.push(`<rect x="${pad}" y="104" width="120" height="3" fill="${c.accent}"/>`);
  const events = [
    `${profile?.pinnedRepos?.[0]?.name ?? "start"} — first line committed`,
    "maintainers joined the repo",
    `${profile?.totalRepos ?? 0} repos shipped in public`,
    `${profile?.totalContributions ?? 0} contributions — no rollback`,
  ];
  let y = 230;
  events.forEach((e, i) => {
    rows.push(`<circle cx="${pad + 12}" cy="${y}" r="5" fill="${c.accent}"/>`);
    if (i < events.length - 1) rows.push(`<line x1="${pad + 12}" y1="${y + 6}" x2="${pad + 12}" y2="${y + 40}" stroke="${c.border}"/>`);
    rows.push(`<text x="${pad + 30}" y="${y + 4}" font-family="${SANS}" font-size="16" fill="${c.ink}">${escapeXml(e)}</text>`);
    y += 46;
  });
  rows.push(`<rect x="${pad}" y="${y + 10}" width="${inside}" height="${H - y - 130}" rx="10" fill="${c.panel}" stroke="${c.border}"/>`);
  rows.push(`<text x="${pad + 20}" y="${y + 36}" font-family="${MONO}" font-size="12" font-weight="600" fill="${c.accent}">ROOT CAUSE</text>`);
  rows.push(`<text x="${pad + 20}" y="${y + 60}" font-family="${SANS}" font-size="16" fill="${c.ink}">Consistent public shipping. No action needed; steady state reproduced.</text>`);
  rows.push(`<text x="${pad + 20}" y="${y + 92}" font-family="${MONO}" font-size="12" font-weight="600" fill="${c.accent}">ACTION ITEMS</text>`);
  rows.push(`<text x="${pad + 20}" y="${y + 116}" font-family="${SANS}" font-size="15" fill="${c.muted}">keep shipping · add docs · on-call: you</text>`);
  rows.push(`</svg>`);
  return rows.join("\n");
}

/**
 * Dispatcher used by the preview pipeline.
 */
export function renderTemplate(collection, template, profile, theme) {
  switch (template) {
    case "pull-request": return renderPullRequest(profile, theme);
    case "runbook": return renderRunbook(profile, theme);
    case "branching": return renderBranching(profile, theme);
    case "schema": return renderSchema(profile, theme);
    case "postmortem": return renderPostmortem(profile, theme);
    default: throw new Error(`Unknown template: ${template}`);
  }
}