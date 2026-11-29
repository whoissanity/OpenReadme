/**
 * Collection I — Living Identity (ported from a GitSkins Pro reference).
 *
 * The reference is an eight-panel "profile signal" README: a dotted-grid hero
 * with a dot-matrix portrait, current focus, technology spectrum, project
 * constellation, a launch-sequence timeline, a stats signal row, a dot heatmap
 * and an open-channel panel. Composition, panel order, sizes and the
 * data-to-object bindings follow the reference. Every shape is drawn here;
 * nothing is traced, pasted or re-used from the reference.
 *
 * Scene / panel bindings (object -> slot -> rule):
 *   dot portrait   -> avatar grid    -> one dot per avatar cell, opacity by luminance
 *   hero strip     -> four counts    -> repositories / stars / contributions / followers
 *   focus 01..03   -> pinnedRepos    -> name, language, pushedAt date
 *   spectrum       -> languages      -> badge code + percent bar
 *   constellation  -> pinnedRepos[0]  -> orb, name, language, stars
 *   launch line    -> pinnedRepos    -> node per repo, oldest on the left
 *   signal row     -> four counts    -> same slots, larger type
 *   energy dots    -> weeks[53]      -> radius and opacity from the day level
 *   channel        -> handle         -> GitHub handle
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 * See readme rules.md.
 */
import { tokensFor } from "../section-kit/tokens.mjs";
import { escapeXml, ellipsise, formatCompact } from "../section-kit/helpers.mjs";
import { dotText, pixelWidth } from "../section-kit/pixel-font.mjs";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
const W = 1000;
const PAD = 36;

/* ------------------------------------------------------------------ *
 * Slots and small helpers
 * ------------------------------------------------------------------ */
const clean = (value, fallback = "") => {
  const text = value === null || value === undefined ? "" : String(value).trim();
  return text || fallback;
};
const nameOf = (profile) => clean(profile?.name, "your name");
const handleOf = (profile) => clean(profile?.handle ?? profile?.username, "you");
const reposOf = (profile) => (Array.isArray(profile?.pinnedRepos) ? profile.pinnedRepos : []);
const langsOf = (profile) => (Array.isArray(profile?.languages) ? profile.languages : []);
const yearTotal = (profile) => Number(profile?.contributions ?? profile?.totalContributions ?? 0) || 0;
const repoDate = (repo) => clean(repo?.pushedAt).slice(0, 10);

function weekRows(profile) {
  const weeks = Array.isArray(profile?.weeks) ? profile.weeks : [];
  return weeks.slice(-53).map((week) => {
    const levels = typeof week === "string" ? Array.from(week).map(Number) : Array.from(week ?? []);
    return Array.from({ length: 7 }, (_, i) => Math.min(4, Math.max(0, Number(levels[i]) || 0)));
  });
}

function hexToRgb(hex) {
  const v = String(hex).replace("#", "");
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16));
}

function mix(a, b, t) {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  return `#${[ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t]
    .map((n) => Math.round(n).toString(16).padStart(2, "0"))
    .join("")}`;
}

const alpha = (hex, a) =>
  `${hex}${Math.round(Math.min(1, Math.max(0, a)) * 255).toString(16).padStart(2, "0")}`;

const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const rect = (x, y, w, h, fill, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra ? ` ${extra}` : ""}/>`;

const circle = (cx, cy, r, fill, extra = "") =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${extra ? ` ${extra}` : ""}/>`;

const text = (x, y, body, { size = 11, fill, family = MONO, weight = 400, spacing = 0, anchor = "start", opacity = 1 } = {}) =>
  `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}"${weight !== 400 ? ` font-weight="${weight}"` : ""}${spacing ? ` letter-spacing="${spacing}"` : ""}${anchor !== "start" ? ` text-anchor="${anchor}"` : ""}${opacity !== 1 ? ` opacity="${opacity}"` : ""} fill="${fill}">${escapeXml(body)}</text>`;

const dashed = (x1, y1, x2, y2, stroke, dash = "2 6", width = 1) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;

/** Theme-derived page palette: navy-tinted surface and card, one accent. */
function palette(c, variant) {
  const light = variant === "light";
  return {
    page: mix(c.surface, light ? "#eaeff8" : "#070c18", 0.7),
    card: mix(c.panel, light ? "#ffffff" : "#0d1526", 0.55),
    ink: c.ink,
    muted: c.muted,
    line: mix(c.panel, c.ink, light ? 0.22 : 0.16),
    accent: c.accent,
    second: c["accent-2"],
  };
}

function open(width, height, label) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(label)}">`;
}

const GUARD = `<style>@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>`;

/** Label + heading + dashed rule + the bottom-right mark for every panel. */
function chrome(p, { H, label, heading, handle, width = W, rule = true, dots = false }) {
  // Rounded card edge: outside the radius stays transparent so the page shows through.
  const out = [
    rect(0.5, 0.5, width - 1, H - 1, p.page, 'rx="14"'),
    rect(0.5, 0.5, width - 1, H - 1, "none", `rx="14" stroke="${p.line}"`),
  ];
  if (dots) {
    for (let y = 18; y < H; y += 38) {
      for (let x = 18; x < width; x += 38) {
        out.push(circle(x, y, 0.9, p.ink, 'opacity="0.07"'));
      }
    }
  }
  out.push(text(PAD, 40, label, { size: 10, spacing: 2.6, fill: p.muted }));
  if (heading) out.push(text(PAD, 82, heading, { size: 22, fill: p.ink, family: SANS, weight: 600 }));
  if (rule) out.push(dashed(PAD, 112, width - PAD, 112, p.line, "2 7"));
  out.push(text(width - PAD, H - 22, `github.com/${handle}`, { size: 9, spacing: 0.6, fill: p.muted, anchor: "end", opacity: 0.7 }));
  return out.join("");
}

/* ------------------------------------------------------------------ *
 * 1. Living identity — hero (1000 x 570)
 * ------------------------------------------------------------------ */
export function renderIdentity(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 570;
  const handle = handleOf(profile);
  const name = nameOf(profile);
  const languages = langsOf(profile);
  const grid = Array.isArray(profile?.avatarGrid) ? profile.avatarGrid : [];
  const counts = [
    ["REPOSITORIES", Number(profile?.totalRepos ?? profile?.repos) || 0],
    ["STARS", Number(profile?.totalStars) || 0],
    ["CONTRIBUTIONS", yearTotal(profile)],
    ["FOLLOWERS", Number(profile?.followers) || 0],
  ];

  const out = [
    open(
      W,
      H,
      `${name}: ${languages.slice(0, 3).map((l) => l.name).join(", ") || "a profile"}, ${counts.map(([k, v]) => `${v.toLocaleString("en-US")} ${k.toLowerCase()}`).join(", ")}`,
    ),
    GUARD,
    chrome(p, { H, label: "READMESKINS / SIGNAL PORTRAIT", handle, dots: true }),
  ];
  out.push(text(W - PAD, 40, `@${handle}`, { size: 10, spacing: 1.2, fill: p.muted, anchor: "end" }));

  out.push(text(40, 148, "HELLO. THIS IS", { size: 11, spacing: 3.2, fill: p.muted }));

  // Name in dot-matrix type; the handle stands in when there is no name.
  const display = (clean(name, handle) || "you").toUpperCase().slice(0, 13);
  const nameW = pixelWidth(display, 6, 2);
  out.push(dotText(display, { x: PAD, y: 172, cell: 6, gap: 2, r: 1.7, fill: p.ink }));
  out.push(circle(PAD + nameW + 16, 172 + 21, 3, p.ink));

  if (languages.length) {
    const roles = languages.slice(0, 3).map((l) => clean(l.name, "code")).join(" / ");
    out.push(text(40, 350, ellipsise(roles, 520, 16).text, { size: 16, fill: p.ink, family: SANS }));
  }
  if (clean(profile?.location)) {
    out.push(text(40, 384, clean(profile.location), { size: 11, spacing: 0.4, fill: p.muted }));
  }

  // Bottom strip: four counts, one dot between each.
  out.push(`<line x1="${PAD}" y1="470" x2="${W - PAD}" y2="470" stroke="${p.line}"/>`);
  counts.forEach(([label, value], index) => {
    const x = 40 + index * 224;
    out.push(text(x, 498, label, { size: 9, spacing: 2.2, fill: p.muted }));
    out.push(text(x, 540, value.toLocaleString("en-US"), { size: 22, fill: p.ink }));
    if (index < counts.length - 1) out.push(circle(x + 200, 492, 2, p.line));
  });

  /* Dot portrait: one dot per avatar cell, tinted by the theme accent. */
  const cx = 790;
  const cy = 268;
  out.push(circle(cx, cy, 186, p.accent, 'opacity="0.05"'));
  out.push(circle(cx, cy, 186, "none", `stroke="${p.line}"`));
  out.push(circle(cx, cy, 150, "none", `stroke="${p.line}" stroke-dasharray="1 9"`));
  out.push(`<circle cx="${cx}" cy="${cy}" r="120" fill="none" stroke="${p.line}" stroke-dasharray="40 220" stroke-linecap="round" transform="rotate(-28 ${cx} ${cy})"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="120" fill="none" stroke="${p.line}" stroke-dasharray="90 260" stroke-linecap="round" transform="rotate(152 ${cx} ${cy})"/>`);

  if (grid.length) {
    const pitch = 8;
    const span = grid.length * pitch;
    const x0 = cx - span / 2;
    const y0 = cy - (grid[0].length * pitch) / 2;
    grid.forEach((row, ry) => {
      row.forEach((cellColor, rx) => {
        const lum = luminance(cellColor);
        if (lum < 0.06) return; // empty background stays empty
        out.push(
          `<circle cx="${x0 + rx * pitch + pitch / 2}" cy="${y0 + ry * pitch + pitch / 2}" r="${(1.5 + lum * 1.3).toFixed(2)}" fill="${p.accent}" opacity="${(0.16 + lum * 0.7).toFixed(2)}"/>`,
        );
      });
    });
  } else {
    // No portrait: the same ring, with the handle's initial in dot type.
    out.push(dotText(handle.slice(0, 2).toUpperCase(), { x: cx - 40, y: cy - 21, cell: 6, gap: 2, r: 1.7, fill: p.accent }));
  }

  out.push("</svg>");
  return out.join("\n");
}

/* ------------------------------------------------------------------ *
 * 2. Current focus (1000 x 490)
 * ------------------------------------------------------------------ */
export function renderFocus(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 490;
  const repos = reposOf(profile).slice(0, 3);

  const out = [
    open(W, H, `${nameOf(profile)}'s current focus: ${repos.map((r) => `${clean(r?.name, "project")} ${clean(r?.language, "mixed")}, updated ${repoDate(r)}`).join("; ") || "no public projects"}`),
    GUARD,
    chrome(p, { H, label: "CURRENT FOCUS", heading: "What I am building now", handle: handleOf(profile) }),
  ];

  const colW = 290;
  repos.forEach((repo, index) => {
    const x = 44 + index * 308;
    const name = ellipsise(clean(repo?.name, "untitled"), colW - 10, 16).text;
    out.push(text(x, 172, String(index + 1).padStart(2, "0"), { size: 30, fill: p.accent }));
    out.push(`<line x1="${x}" y1="202" x2="${x + colW}" y2="202" stroke="${p.line}"/>`);
    out.push(text(x, 246, name, { size: 16, fill: p.ink, family: SANS }));
    const bits = [];
    if (clean(repo?.language)) bits.push(clean(repo.language));
    if (repoDate(repo)) bits.push(`updated ${repoDate(repo)}`);
    out.push(text(x, 272, bits.join(" · ") || "no repository detail", { size: 11, fill: p.muted }));
  });

  if (!repos.length) {
    out.push(text(44, 172, "No pinned repositories yet.", { size: 14, fill: p.muted, family: SANS }));
  }

  out.push("</svg>");
  return out.join("\n");
}

/* ------------------------------------------------------------------ *
 * 3. Technology spectrum (1000 x 490)
 * ------------------------------------------------------------------ */
const CODES = { typescript: "TS", javascript: "JS", html: "HT", css: "CS", shell: "SH", vue: "VU", markdown: "MD", python: "PY", rust: "RS" };

function languageBadge(language, x, y, p) {
  const name = clean(language?.name, "").toLowerCase();
  const code = CODES[name] ?? clean(language?.name, "??").slice(0, 2).toUpperCase();
  const fill = /^#[0-9a-f]{6}$/i.test(clean(language?.color)) ? language.color : mix(p.accent, p.card, 0.25);
  const ink = luminance(fill) > 0.55 ? "#12161f" : "#f2f6ff";
  return {
    badge: rect(x, y, 30, 30, fill, 'rx="6"') + text(x + 15, y + 20, code, { size: 10, fill: ink, anchor: "middle", weight: 700 }),
    fill,
  };
}

export function renderSpectrum(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 490;
  const languages = langsOf(profile).slice(0, 6);

  const out = [
    open(
      W,
      H,
      `Languages: ${languages.map((l) => `${l.name} ${l.percentage}%`).join(", ") || "none reported"}`,
    ),
    GUARD,
    chrome(p, { H, label: "TECHNOLOGY SPECTRUM", heading: "The tools I reach for", handle: handleOf(profile) }),
  ];

  languages.forEach((language, index) => {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const x = 44 + col * 238;
    const y = 150 + row * 138;
    const { badge, fill } = languageBadge(language, x, y, p);
    out.push(badge);
    out.push(text(x, y + 62, ellipsise(clean(language?.name, "code"), 190, 15).text, { size: 15, fill: p.ink, family: SANS }));
    out.push(text(x, y + 82, `${Number(language?.percentage) || 0}% of public code`, { size: 10, fill: p.muted }));
    out.push(rect(x, y + 94, 150, 3, p.line, 'rx="1.5"'));
    const width = Math.max(4, Math.round((150 * (Number(language?.percentage) || 0)) / 100));
    out.push(rect(x, y + 94, width, 3, fill, 'rx="1.5"'));
  });

  if (!languages.length) {
    out.push(text(44, 190, "No language data in this profile.", { size: 14, fill: p.muted, family: SANS }));
  }

  out.push("</svg>");
  return out.join("\n");
}

/* ------------------------------------------------------------------ *
 * 4. Project constellation (1000 x 490)
 * ------------------------------------------------------------------ */
export function renderConstellation(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 490;
  const repo = reposOf(profile)[0] ?? {};
  const name = clean(repo?.name, "no public project");
  const stars = Number(repo?.stars) || 0;
  const cx = 500;
  const cy = 280;

  const out = [
    open(W, H, `${name}: ${clean(repo?.description, "no description")}, ${clean(repo?.language, "mixed")}, ${formatCompact(stars)} stars`),
    GUARD,
    chrome(p, { H, label: "PROJECT CONSTELLATION", heading: "The work, in orbit", handle: handleOf(profile) }),
    circle(cx, cy, 90, "none", `stroke="${p.line}" stroke-dasharray="1 8"`),
    `<circle cx="${cx}" cy="${cy}" r="78" fill="none" stroke="${p.line}" stroke-dasharray="54 210" stroke-linecap="round" transform="rotate(-40 ${cx} ${cy})"/>`,
    `<circle cx="${cx}" cy="${cy}" r="78" fill="none" stroke="${p.line}" stroke-dasharray="26 240" stroke-linecap="round" transform="rotate(120 ${cx} ${cy})"/>`,
    circle(cx, cy, 62, mix(p.card, p.accent, 0.22)),
    circle(cx, cy, 62, "none", `stroke="${mix(p.card, p.accent, 0.5)}"`),
    rect(cx - 17, cy - 11, 34, 22, "none", `rx="5" stroke="${p.muted}"`),
    text(cx, cy + 4, "OS", { size: 9, fill: p.muted, anchor: "middle", spacing: 1 }),
    text(cx, 396, ellipsise(name, 520, 18).text, { size: 18, fill: p.ink, family: SANS, anchor: "middle" }),
    text(cx, 420, clean(repo?.language) ? `${clean(repo.language)} · ${formatCompact(stars)} stars` : "no repository detail", {
      size: 11,
      fill: p.muted,
      anchor: "middle",
    }),
  ];

  if (!reposOf(profile).length) out.push(text(cx, 452, "Pin a repository to fill this orbit.", { size: 11, fill: p.muted, anchor: "middle" }));

  out.push("</svg>");
  return out.join("\n");
}

/* ------------------------------------------------------------------ *
 * 5. Launch sequence (1000 x 490)
 * ------------------------------------------------------------------ */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function monthYear(iso) {
  const date = clean(iso).slice(0, 10);
  const [y, m] = date.split("-");
  const month = MONTHS[Number(m) - 1];
  return month && y ? `${month} ${y}` : "";
}

export function renderLaunch(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 490;
  const repos = reposOf(profile)
    .filter((repo) => repoDate(repo))
    .sort((a, b) => (repoDate(a) < repoDate(b) ? -1 : 1))
    .slice(-3);

  const out = [
    open(W, H, `Recent work: ${repos.map((r) => `${clean(r?.name, "project")} ${repoDate(r)}`).join(", ") || "none"}`),
    GUARD,
    chrome(p, { H, label: "PROJECT LAUNCH SEQUENCE", heading: "Recent launches, in order", handle: handleOf(profile) }),
  ];

  out.push(dashed(140, 320, 930, 320, p.line, "3 6"));
  const step = repos.length > 1 ? Math.min(300, 640 / (repos.length - 1)) : 0;
  const nodes = repos.map((_, i) => 210 + i * step);
  out.push(circle(930, 320, 4, p.accent, 'opacity="0.5"'));
  out.push(circle(930, 320, 9, "none", `stroke="${p.line}"`));

  repos.forEach((repo, index) => {
    const nodeX = nodes[index];
    const x = Math.max(PAD, nodeX - 110);
    const name = ellipsise(clean(repo?.name, "untitled"), 240, 16).text;
    const desc = ellipsise(clean(repo?.description, "no description"), 250, 10).text;
    out.push(text(x, 200, `${String(index + 1).padStart(2, "0")} / ${monthYear(repo?.pushedAt)}`, { size: 10, spacing: 1.2, fill: p.muted }));
    out.push(text(x, 232, name, { size: 16, fill: p.ink, family: SANS }));
    out.push(text(x, 256, desc, { size: 10, fill: p.muted }));
    out.push(text(x, 276, clean(repo?.language) ? `${clean(repo.language)} · ${formatCompact(Number(repo?.stars) || 0)} stars` : "no repository detail", {
      size: 9,
      fill: p.accent,
      spacing: 0.4,
    }));
    out.push(circle(nodeX, 320, 12, p.accent, 'opacity="0.12"'));
    out.push(circle(nodeX, 320, 7, p.accent, 'opacity="0.9"'));
    out.push(circle(nodeX, 320, 3, p.card));
  });

  const line = repos.length
    ? `${repos.length} featured ${repos.length === 1 ? "repository" : "repositories"} · earliest on the left, latest on the right`
    : "no dated public repositories yet";
  out.push(text(PAD, 440, line, { size: 11, fill: p.muted }));

  out.push("</svg>");
  return out.join("\n");
}

/* ------------------------------------------------------------------ *
 * 6. Profile signal (1000 x 490)
 * ------------------------------------------------------------------ */
export function renderSignal(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 490;
  const counts = [
    ["REPOSITORIES", Number(profile?.totalRepos ?? profile?.repos) || 0],
    ["STARS", Number(profile?.totalStars) || 0],
    ["CONTRIBUTIONS", yearTotal(profile)],
    ["FOLLOWERS", Number(profile?.followers) || 0],
  ];

  const out = [
    open(W, H, `${nameOf(profile)} at a glance: ${counts.map(([k, v]) => `${v.toLocaleString("en-US")} ${k.toLowerCase()}`).join(", ")}`),
    GUARD,
    chrome(p, { H, label: "PROFILE SIGNAL", heading: "The profile, in numbers", handle: handleOf(profile) }),
    dashed(44, 320, 956, 320, p.line, "6 8"),
  ];

  counts.forEach(([label, value], index) => {
    const x = 44 + index * 234;
    out.push(text(x, 214, value.toLocaleString("en-US"), { size: 24, fill: p.ink }));
    out.push(text(x, 260, label, { size: 9, spacing: 2, fill: p.muted }));
    out.push(circle(x + 22, 320, 8, mix(p.card, p.accent, 0.45)));
    out.push(circle(x + 22, 320, 3, p.accent));
  });

  out.push("</svg>");
  return out.join("\n");
}

/* ------------------------------------------------------------------ *
 * 7. Contribution energy (1000 x 490)
 * ------------------------------------------------------------------ */
export function renderEnergy(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 490;
  const weeks = weekRows(profile);
  const year = yearTotal(profile);

  const out = [
    open(W, H, `${year} contributions this year, ${weeks.length} weeks of daily activity`),
    GUARD,
    chrome(p, { H, label: "CONTRIBUTION ENERGY", heading: "A year, one dot per day", handle: handleOf(profile) }),
  ];

  // 53 weeks x 7 days of dots; busy days are bigger and brighter.
  const startX = 44;
  const startY = 196;
  const stepX = weeks.length ? Math.min(18, 900 / weeks.length) : 18;
  const stepY = 25;
  for (let row = 0; row < 7; row += 1) {
    for (let col = 0; col < weeks.length; col += 1) {
      const level = weeks[col]?.[row] ?? 0;
      const x = startX + col * stepX;
      const y = startY + row * stepY;
      if (level === 0) out.push(circle(x, y, 1.5, p.ink, 'opacity="0.13"'));
      else
        out.push(
          circle(x, y, (1.7 + level * 0.5).toFixed(1), p.accent, `opacity="${(0.2 + level * 0.16).toFixed(2)}"`),
        );
    }
  }

  // The busiest day in the window gets a ring, so the panel has one focal point.
  let best = { level: 0, col: 0, row: 0 };
  weeks.forEach((week, col) =>
    week.forEach((level, row) => {
      if (level > best.level) best = { level, col, row };
    }),
  );
  if (best.level > 0) {
    out.push(
      circle(startX + best.col * stepX, startY + best.row * stepY, 9, "none", `stroke="${p.accent}" opacity="0.5"`),
    );
  }

  out.push(text(PAD, 440, `${year.toLocaleString("en-US")} contributions this year · bigger dots are busier days`, { size: 11, fill: p.muted }));
  out.push("</svg>");
  return out.join("\n");
}

/* ------------------------------------------------------------------ *
 * 8. Open channel (1000 x 490)
 * ------------------------------------------------------------------ */
export function renderChannel(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const p = palette(c, variant);
  const H = 490;
  const handle = handleOf(profile);
  const cx = 830;
  const cy = 272;

  const out = [
    open(W, H, `Open channel: GitHub @${handle}, ${(Number(profile?.followers) || 0).toLocaleString("en-US")} followers`),
    GUARD,
    chrome(p, { H, label: "OPEN CHANNEL", heading: "Say hello where I build", handle }),
    rect(44, 152, 30, 30, mix(p.card, p.accent, 0.25), 'rx="8"'),
    circle(59, 167, 9, "none", `stroke="${p.accent}"`),
    circle(59, 167, 3, p.accent),
    text(88, 172, "GITHUB", { size: 9, spacing: 2.2, fill: p.muted }),
    text(232, 172, `@${handle}`, { size: 15, fill: p.ink, family: SANS }),
    circle(cx, cy, 84, "none", `stroke="${p.line}"`),
    circle(cx, cy, 70, "none", `stroke="${p.line}" stroke-dasharray="1 9"`),
    circle(cx, cy, 56, mix(p.card, p.accent, 0.12)),
    `<circle cx="${cx}" cy="${cy}" r="56" fill="none" stroke="${p.accent}" stroke-dasharray="70 280" stroke-linecap="round" opacity="0.6" transform="rotate(-30 ${cx} ${cy})"/>`,
    `<circle cx="${cx}" cy="${cy}" r="70" fill="none" stroke="${p.line}" stroke-dasharray="30 300" stroke-linecap="round" transform="rotate(150 ${cx} ${cy})"/>`,
    text(PAD, 440, "One link in, all the work out.", { size: 11, fill: p.muted }),
  ];

  out.push("</svg>");
  return out.join("\n");
}

/* ------------------------------------------------------------------ *
 * Dispatch
 * ------------------------------------------------------------------ */
export const PANELS = {
  identity: renderIdentity,
  focus: renderFocus,
  spectrum: renderSpectrum,
  constellation: renderConstellation,
  launch: renderLaunch,
  signal: renderSignal,
  energy: renderEnergy,
  channel: renderChannel,
};

export function renderTemplate(template, profile = {}, theme = "github-dark", variant = "dark") {
  const panel = PANELS[template];
  if (!panel) throw new Error(`Unknown template: ${template}`);
  return panel(profile, theme, variant);
}

export const worlds = {
  "signal-portrait": {
    id: "signal-portrait",
    label: "Signal Portrait",
    description:
      "A dotted-signal profile: dot-matrix portrait, current focus, language spectrum, project constellation and a contribution field.",
    category: "Creative",
    pricing: "free",
    theme: "github-dark",
    panels: Object.keys(PANELS),
  },
};

export default { id: "collection-i", label: "Signal Portrait", worlds };
