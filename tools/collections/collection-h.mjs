/**
 * Collection H — Pixel Room (ported from a GitSkins Pro reference).
 *
 * The reference is a five-panel pixel-art studio README: an establishing shot
 * of a room, an about strip, a four-up stats strip, a projects rule, 2-up repo
 * cards and an activity panel with a heatmap. This is an independent
 * re-implementation from OUR section kit: the composition, panel order, sizes
 * and data-to-object bindings follow the reference; every shape is drawn here
 * from rects, and every personal value comes from the profile.
 *
 * Scene bindings (object -> slot -> rule):
 *   wall sign      -> handle           -> uppercased, max 10 glyphs
 *   window         -> (static sky)     -> no weather source, so a plain sky
 *   monitor lines  -> pinnedRepos      -> name + pushedAt date, 6 lines
 *   shelf books    -> languages        -> one book each, height from percent
 *   cards          -> pinnedRepos[i]   -> identicon seeded by repo name
 *   heatmap        -> weeks[26]        -> 7 rows x 26 columns of levels
 *   streaks/year   -> streak, bestStreak, contributions (or derived from weeks)
 *
 * Not derived from the reference: any path data, markup, copy lines, fonts or
 * watermark. The footer watermark slot carries the profile handle instead.
 *
 * Built against the shared section kit (tools/section-kit). MIT.
 * See readme rules.md.
 */
import { tokensFor } from "../section-kit/tokens.mjs";
import { escapeXml, textWidth, wrapText, ellipsise, formatCompact } from "../section-kit/helpers.mjs";
import { pixelText, pixelWidth } from "../section-kit/pixel-font.mjs";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

/* ------------------------------------------------------------------ *
 * Colour helpers
 * ------------------------------------------------------------------ */
function hexToRgb(hex) {
  const v = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16));
}

function mix(a, b, t) {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const out = [ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t].map((n) =>
    Math.round(n).toString(16).padStart(2, "0"),
  );
  return `#${out.join("")}`;
}

function alpha(hex, a) {
  return `${hex}${Math.round(Math.min(1, Math.max(0, a)) * 255).toString(16).padStart(2, "0")}`;
}

/**
 * Art materials. These are object colours (sky, wood, leaves), not palette
 * roles: the page chrome — surface, panel, ink, muted, accent — always comes
 * from `tokensFor(theme, variant)` so the world follows the theme.
 */
const MATERIALS = {
  dark: {
    sky: "#3aa6e8",
    skyDeep: "#2b8ed2",
    sun: "#f4d24b",
    cloud: "#f6fafe",
    floor: "#4a3320",
    floorLine: "#3a2717",
    floorShine: "#5c4028",
    desk: "#c98d4e",
    deskEdge: "#a86f38",
    deskLeg: "#8d5c2c",
    wood: "#7a4a24",
    leaf: "#3f9a45",
    leafLight: "#57b556",
    pot: "#b96a3c",
    potDark: "#96522c",
    cat: "#d99a63",
    catDark: "#bd7f49",
    screen: "#0b1117",
    screenLine: "#1c2a26",
    screenText: "#79e0a6",
    screenMuted: "#48695a",
    paper: "#f1e7cd",
    paperInk: "#1b1b1b",
    mug: "#e7ecf0",
    mugShade: "#c3ccd4",
    chair: "#2b3342",
  },
  light: {
    sky: "#8ecbf4",
    skyDeep: "#6fb6e8",
    sun: "#ffce45",
    cloud: "#ffffff",
    floor: "#c49a6c",
    floorLine: "#b1875c",
    floorShine: "#d7af7e",
    desk: "#d89c58",
    deskEdge: "#b97f3f",
    deskLeg: "#9a6a33",
    wood: "#a2703f",
    leaf: "#2f8a37",
    leafLight: "#479f45",
    pot: "#c1764a",
    potDark: "#a05a34",
    cat: "#d9a066",
    catDark: "#c1864f",
    screen: "#0b1117",
    screenLine: "#1c2a26",
    screenText: "#79e0a6",
    screenMuted: "#48695a",
    paper: "#fffdf6",
    paperInk: "#171a20",
    mug: "#ffffff",
    mugShade: "#d5dbe2",
    chair: "#8f9aae",
  },
};

function materials(variant) {
  return MATERIALS[variant === "light" ? "light" : "dark"];
}

function rect(x, y, w, h, fill, extra = "") {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra ? ` ${extra}` : ""}/>`;
}

function styleSheet(keyframes, rules) {
  return `<style>${keyframes}${rules}@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>`;
}

function open(w, h, label) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeXml(label)}">` +
    `<style>@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>`;
}

/* ------------------------------------------------------------------ *
 * Data helpers — no literal personal values anywhere below.
 * ------------------------------------------------------------------ */
const clean = (value, fallback = "") => {
  const text = value === null || value === undefined ? "" : String(value).trim();
  return text || fallback;
};

const nameOf = (profile) => clean(profile?.name, "your name");
const handleOf = (profile) => clean(profile?.handle ?? profile?.username, "you");
const repoDate = (repo) => clean(repo?.pushedAt).slice(0, 10);
const repoList = (profile) => (Array.isArray(profile?.pinnedRepos) ? profile.pinnedRepos : []);
const languageList = (profile) => (Array.isArray(profile?.languages) ? profile.languages : []);

function weekRows(profile) {
  const weeks = Array.isArray(profile?.weeks) ? profile.weeks : [];
  return weeks.slice(-26).map((week) => {
    const levels = typeof week === "string" ? Array.from(week).map(Number) : Array.from(week ?? []);
    return Array.from({ length: 7 }, (_, i) => Math.min(4, Math.max(0, Number(levels[i]) || 0)));
  });
}

/** Streaks: taken from the profile when present, otherwise read off the weeks. */
function streaks(profile) {
  const weeks = weekRows(profile);
  if (typeof profile?.streak === "number" || typeof profile?.bestStreak === "number") {
    return { current: Number(profile?.streak) || 0, best: Number(profile?.bestStreak) || 0 };
  }
  // The last column can hold days that have not happened yet; drop the zeros at
  // the end of it before walking back, or today's real streak reads as 0.
  const flat = weeks.flat();
  while (flat.length && flat[flat.length - 1] === 0) flat.pop();
  let best = 0;
  let run = 0;
  for (const level of flat) {
    run = level > 0 ? run + 1 : 0;
    best = Math.max(best, run);
  }
  let current = 0;
  for (let i = flat.length - 1; i >= 0 && flat[i] > 0; i -= 1) current += 1;
  return { current, best };
}

const yearTotal = (profile) =>
  Number(profile?.contributions ?? profile?.totalContributions ?? 0) || 0;

function hash(text) {
  let h = 2166136261;
  for (const ch of String(text)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** 5x5 mirrored identicon seeded by the repo name. */
function identicon(seed, { x, y, size, fg, bg, lift }) {
  const cell = size / 5;
  const h = hash(seed || "repo");
  const out = [rect(x, y, size, size, bg, 'rx="8"')];
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      if ((h >> (row * 3 + col)) & 1) {
        out.push(rect(x + col * cell + 1, y + row * cell + 1, cell - 2, cell - 2, lift));
        out.push(
          rect(x + (4 - col) * cell + 1, y + row * cell + 1, cell - 2, cell - 2, lift),
        );
      }
    }
  }
  return out.join("");
}

/** Small pixel star, 7x7 cells of `cell` px. */
function star(x, y, cell, fill) {
  const rows = ["0001000", "0011100", "1111111", "0111110", "0011100", "0110110", "0100010"];
  const out = [];
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < 7; rx += 1) {
      if (row[rx] === "1") out.push(rect(x + rx * cell, y + ry * cell, cell, cell, fill));
    }
  });
  return out.join("");
}

/* ------------------------------------------------------------------ *
 * 1. Room — the establishing shot (880 x 448)
 * ------------------------------------------------------------------ */
export function renderRoom(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const m = materials(variant);
  const H = 448;
  const floorY = 336;
  const wall = mix(c.surface, variant === "light" ? "#dfe7f2" : "#1b2740", 0.55);
  const wallSeam = mix(wall, "#000000", variant === "light" ? 0.05 : 0.28);
  const sheet = styleSheet(
    `@keyframes sunbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
     @keyframes drift{0%{transform:translateX(0)}100%{transform:translateX(26px)}}
     @keyframes steam{0%{transform:translateY(0);opacity:.5}100%{transform:translateY(-14px);opacity:0}}
     @keyframes tail{0%,100%{transform:rotate(0deg)}50%{transform:rotate(-7deg)}}
     @keyframes blink{0%,92%,100%{opacity:1}94%,98%{opacity:0}}
     @keyframes cursor{0%,49%{opacity:1}50%,100%{opacity:0}}`,
    `.sun{animation:sunbob 6s ease-in-out infinite;transform-origin:center}
     .cloud{animation:drift 18s linear infinite alternate}
     .steam{animation:steam 2.8s ease-out infinite}
     .tail{animation:tail 2.8s ease-in-out infinite;transform-origin:706px 330px}
     .eye{animation:blink 4.5s steps(1) infinite}
     .cursor{animation:cursor 1.1s steps(1) infinite}`,
  );

  const out = [
    open(
      880,
      H,
      `${nameOf(profile)}'s studio room: ${yearTotal(profile)} contributions this year, ${Number(profile?.totalRepos ?? profile?.repos) || 0} repositories`,
    ),
    sheet,
  ];

  // Wall: panels with seams, and a darker cornice at the top.
  out.push(rect(0, 0, 880, H, wall));
  for (let x = 44; x < 880; x += 44) out.push(rect(x, 0, 1, floorY, wallSeam, 'opacity="0.5"'));
  out.push(rect(0, 0, 880, 6, wallSeam, 'opacity="0.6"'));

  // Floor: planks, staggered seams, and the baseboard that meets the wall.
  out.push(rect(0, floorY, 880, H - floorY, m.floor));
  out.push(rect(0, floorY, 880, 4, m.floorShine));
  for (let y = floorY + 28; y < H; y += 26) out.push(rect(0, y, 880, 2, m.floorLine));
  for (let y = floorY; y < H; y += 26) {
    const offset = ((y - floorY) / 26) % 2 ? 150 : 30;
    for (let x = offset; x < 880; x += 190) out.push(rect(x, y, 2, 26, m.floorLine, 'opacity="0.8"'));
  }
  out.push(rect(0, floorY - 8, 880, 8, mix(m.floorLine, "#000000", 0.25)));

  /* Window ---------------------------------------------------------- */
  const wx = 24;
  const wy = 46;
  const ww = 204;
  const wh = 156;
  out.push(rect(wx - 8, wy - 8, ww + 16, wh + 16, mix(m.cloud, "#000000", 0.12)));
  out.push(rect(wx, wy, ww, wh, m.cloud));
  out.push(rect(wx + 7, wy + 7, ww - 14, wh - 14, m.sky));
  // Sky wash: lighter at the horizon.
  out.push(rect(wx + 7, wy + 7, ww - 14, 34, m.skyDeep, 'opacity="0.55"'));
  // Sun with soft bob, clipped to the window so it never spills.
  out.push(`<clipPath id="window"><rect x="${wx + 7}" y="${wy + 7}" width="${ww - 14}" height="${wh - 14}"/></clipPath>`);
  out.push(`<g clip-path="url(#window)">`);
  out.push(`<g class="sun">${rect(wx + 132, wy + 22, 30, 30, m.sun, 'rx="3"')}${rect(wx + 138, wy + 16, 18, 6, m.sun, 'rx="3"')}</g>`);
  out.push(rect(wx + 131, wy + 21, 32, 3, m.sun, 'opacity="0.35"'));
  out.push(`<g class="cloud">${rect(wx + 24, wy + 46, 46, 16, m.cloud, 'rx="8"')}${rect(wx + 38, wy + 38, 30, 16, m.cloud, 'rx="8"')}${rect(wx + 10, wy + 96, 60, 14, m.cloud, 'rx="7"')}</g>`);
  out.push(`</g>`);
  // Mullions: a cross, 4 px, in the frame colour.
  out.push(rect(wx + (ww - 4) / 2, wy + 7, 4, wh - 14, m.cloud));
  out.push(rect(wx + 7, wy + (wh - 4) / 2, ww - 14, 4, m.cloud));
  out.push(rect(wx - 10, wy + wh + 6, ww + 20, 12, m.wood));
  out.push(rect(wx - 10, wy + wh + 6, ww + 20, 4, mix(m.wood, "#ffffff", 0.18)));

  /* Wall sign: the handle, in pixel type ----------------------------- */
  const signText = handleOf(profile).toUpperCase().replace(/[^A-Z0-9._-]/g, "").slice(0, 10) || "YOU";
  const cell = 4;
  const textW = pixelWidth(signText, cell, 1);
  const plateW = textW + 44;
  const plateH = 52;
  const plateX = Math.round(440 - plateW / 2);
  const plateY = 40;
  out.push(rect(plateX + 3, plateY + 4, plateW, plateH, mix(wall, "#000000", 0.35), 'opacity="0.55"'));
  out.push(rect(plateX, plateY, plateW, plateH, m.paper, 'rx="2"'));
  out.push(rect(plateX, plateY, plateW, plateH, "none", `rx="2" stroke="${m.paperInk}" stroke-width="2"`));
  out.push(pixelText(signText, { x: plateX + 22, y: plateY + 12, cell, fill: m.paperInk }));

  /* Clock ----------------------------------------------------------- */
  const ccx = 772;
  const ccy = 78;
  out.push(`<circle cx="${ccx}" cy="${ccy}" r="32" fill="${m.paper}" stroke="${m.paperInk}" stroke-width="3"/>`);
  out.push(rect(ccx - 2, ccy - 22, 4, 12, m.paperInk, 'rx="2"'));
  out.push(rect(ccx - 1, ccy - 2, 16, 4, m.paperInk, 'rx="2"'));
  out.push(rect(ccx - 4, ccy - 4, 8, 8, m.paperInk, 'rx="4"'));

  /* Shelves: one book per language ---------------------------------- */
  const shelfX = 672;
  const shelfW = 152;
  const shelfY = 168;
  const languages = languageList(profile).slice(0, 5);
  const maxPercent = Math.max(1, ...languages.map((l) => Number(l.percentage) || 0));
  languages.forEach((language, i) => {
    const height = 28 + Math.round(((Number(language.percentage) || 0) / maxPercent) * 26);
    const bx = shelfX + 12 + i * 22;
    const by = shelfY - height;
    const color = /^#[0-9a-f]{6}$/i.test(clean(language.color)) ? language.color : mix(c.accent, "#ffffff", 0.25);
    out.push(rect(bx, by, 16, height, color, 'rx="1"'));
    out.push(rect(bx + 2, by + 6, 12, 2, mix(color, "#ffffff", 0.55), 'opacity="0.85"'));
    out.push(rect(bx, by, 4, height, mix(color, "#000000", 0.25), 'opacity="0.45"'));
  });
  out.push(rect(shelfX, shelfY, shelfW, 7, m.wood));
  out.push(rect(shelfX, shelfY, shelfW, 2, mix(m.wood, "#ffffff", 0.22)));
  out.push(rect(shelfX + 12, shelfY + 7, 6, 10, m.wood, 'opacity="0.8"'));
  out.push(rect(shelfX + shelfW - 18, shelfY + 7, 6, 10, m.wood, 'opacity="0.8"'));
  // Second shelf, empty: the quiet half of the wall.
  out.push(rect(shelfX, shelfY + 78, shelfW, 7, m.wood));
  out.push(rect(shelfX, shelfY + 78, shelfW, 2, mix(m.wood, "#ffffff", 0.22)));
  out.push(rect(shelfX + 12, shelfY + 85, 6, 10, m.wood, 'opacity="0.8"'));
  out.push(rect(shelfX + shelfW - 18, shelfY + 85, 6, 10, m.wood, 'opacity="0.8"'));

  /* Desk ------------------------------------------------------------ */
  const deskX = 248;
  const deskW = 392;
  const deskY = 248;
  out.push(rect(deskX + 8, deskY + 12, deskW, 10, m.deskEdge));
  out.push(rect(deskX, deskY, deskW, 14, m.desk));
  out.push(rect(deskX, deskY, deskW, 4, mix(m.desk, "#ffffff", 0.2)));
  out.push(rect(deskX + 18, deskY + 14, 12, 78, m.deskLeg));
  out.push(rect(deskX + deskW - 30, deskY + 14, 12, 78, m.deskLeg));
  out.push(rect(deskX + 18, deskY + 86, 12, 6, mix(m.deskLeg, "#000000", 0.2)));

  /* Chair: a silhouette behind the desk line. */
  out.push(rect(474, 258, 48, 46, m.chair, 'rx="8"'));
  out.push(rect(468, 300, 60, 10, m.chair, 'rx="4"'));
  out.push(rect(492, 310, 10, 14, m.chair));
  out.push(rect(474, 322, 46, 6, m.chair, 'rx="3"'));

  /* Monitor: the desk's light source -------------------------------- */
  const mx = 328;
  const my = 104;
  const mw = 224;
  const mh = 140;
  out.push(rect(mx + 4, my + 6, mw, mh, mix(wall, "#000000", 0.4), 'opacity="0.5"'));
  out.push(rect(mx, my, mw, mh, mix(c.muted, "#000000", 0.5), 'rx="6"'));
  out.push(rect(mx + 8, my + 8, mw - 16, mh - 26, m.screen, 'rx="3"'));
  // The camera/scan rail drawn as three dots and a line, not a brand mark.
  out.push(rect(mx + mw / 2 - 12, my + mh - 13, 24, 3, mix(c.muted, "#000000", 0.3), 'rx="1.5"'));

  const repos = repoList(profile);
  const lines = repos.slice(0, 6).map((repo) => {
    const name = clean(repo?.name, "untitled");
    const date = repoDate(repo);
    return date ? `${name} ${date}` : name;
  });
  out.push(
    `<text x="${mx + 16}" y="${my + 32}" font-family="${MONO}" font-size="11" fill="${m.screenText}">$ git log --oneline</text>`,
  );
  if (lines.length) {
    lines.forEach((line, i) => {
      const fit = ellipsise(line, mw - 34, 10);
      out.push(
        `<text x="${mx + 16}" y="${my + 50 + i * 14}" font-family="${MONO}" font-size="10" fill="${m.screenMuted}">${escapeXml(fit.text)}</text>`,
      );
    });
  } else {
    out.push(
      `<text x="${mx + 16}" y="${my + 50}" font-family="${MONO}" font-size="10" fill="${m.screenMuted}">no public commits yet</text>`,
    );
  }
  out.push(
    `<rect class="cursor" x="${mx + 16}" y="${my + 50 + Math.max(1, lines.length) * 14}" width="6" height="11" fill="${m.screenText}"/>`,
  );
  out.push(rect(mx + mw - 16, my + 8, 2, 4, m.screenLine));

  // Stand.
  out.push(rect(mx + mw / 2 - 12, my + mh, 24, 26, mix(c.muted, "#000000", 0.45)));
  out.push(rect(mx + mw / 2 - 40, my + mh + 26, 80, 7, mix(c.muted, "#000000", 0.55), 'rx="3"'));

  // Sticky note on the monitor's left edge.
  out.push(rect(286, 120, 34, 34, m.sun, 'rx="1" opacity="0.92"'));
  out.push(rect(291, 130, 22, 2, mix(m.sun, "#000000", 0.45)));
  out.push(rect(291, 137, 16, 2, mix(m.sun, "#000000", 0.45)));

  // Mug, with two loops of steam.
  out.push(rect(556, 214, 28, 26, m.mug, 'rx="3"'));
  out.push(rect(556, 214, 28, 5, mix(m.mug, "#ffffff", 0.5), 'rx="2"'));
  out.push(rect(584, 221, 8, 12, m.mugShade, 'rx="4"'));
  out.push(rect(562, 240, 24, 4, m.mugShade, 'rx="2"'));
  out.push(`<g class="steam">${rect(566, 198, 4, 12, m.cloud, 'opacity="0.5" rx="2"')}${rect(576, 192, 4, 18, m.cloud, 'opacity="0.4" rx="2"')}</g>`);

  /* Plant ----------------------------------------------------------- */
  out.push(rect(160, 214, 4, 60, m.leaf, 'opacity="0.9"'));
  [
    [146, 224, 14, 12],
    [168, 210, 14, 12],
    [138, 250, 16, 12],
    [170, 244, 16, 12],
    [152, 268, 14, 10],
    [176, 272, 12, 10],
  ].forEach(([bx, by, bw, bh], i) => out.push(rect(bx, by, bw, bh, i % 2 ? m.leafLight : m.leaf, 'rx="2"')));
  out.push(rect(136, 268, 64, 10, m.potDark, 'rx="3"'));
  out.push(rect(142, 278, 52, 46, m.pot));
  out.push(rect(142, 278, 10, 46, mix(m.pot, "#000000", 0.18)));

  /* Cat on the floor ------------------------------------------------ */
  out.push(rect(694, 314, 74, 26, m.cat, 'rx="12"'));
  out.push(`<g class="tail">${rect(680, 318, 18, 9, m.catDark, 'rx="4"')}</g>`);
  out.push(rect(762, 300, 30, 30, m.cat, 'rx="8"'));
  out.push(`<path d="M766 302l2-10 9 8z" fill="${m.catDark}"/>`);
  out.push(`<path d="M788 302l-2-10-9 8z" fill="${m.catDark}"/>`);
  out.push(rect(770, 312, 5, 3, m.paperInk, 'class="eye"'));
  out.push(rect(782, 312, 5, 3, m.paperInk, 'class="eye"'));
  out.push(rect(712, 322, 34, 3, m.catDark, 'opacity="0.55"'));
  out.push(rect(748, 336, 4, 4, m.catDark));
  out.push(rect(712, 336, 4, 4, m.catDark));

  // Sign-off in the watermark slot: the handle, never a reference brand.
  out.push(
    `<text x="868" y="440" text-anchor="end" font-family="${MONO}" font-size="9" fill="${alpha(c.muted, 0.8)}">@${escapeXml(handleOf(profile))}</text>`,
  );
  out.push("</svg>");
  return out.join("\n");
}

/* ------------------------------------------------------------------ *
 * 2. About strip (880 x 230, static anchor)
 * ------------------------------------------------------------------ */
export function renderAbout(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const H = 230;
  const name = nameOf(profile);
  const bio = clean(profile?.bio);
  // A pre-pixelated portrait (a data URI) because an <img>-loaded SVG cannot
  // fetch the avatar itself; without one, a seeded mosaic stands in.
  const portrait = clean(profile?.avatarDataUri);
  const meta = [];
  if (clean(profile?.location)) meta.push(clean(profile.location));
  meta.push(`${formatCompact(Number(profile?.followers) || 0)} followers`);
  meta.push(`${formatCompact(Number(profile?.totalRepos ?? profile?.repos) || 0)} repositories`);
  meta.push(`★ ${formatCompact(Number(profile?.totalStars) || 0)} stars`);

  const out = [
    open(880, H, `About ${name}: ${meta.join(", ")}${bio ? `. ${bio}` : ""}`),
    rect(0, 0, 880, H, c.panel, `rx="12"`),
    rect(0.5, 0.5, 879, H - 1, "none", `rx="12" stroke="${c.border}"`),
    `<text x="36" y="44" font-family="${MONO}" font-size="12" letter-spacing="2.4" fill="${c.accent}">&gt; ABOUT</text>`,
  ];

  const frame = 96;
  const frameX = 880 - 36 - frame;
  const frameY = Math.round((H - frame) / 2);
  const textMax = frameX - 36 - 28;

  const nameFit = ellipsise(name, textMax, 26);
  out.push(
    `<text x="36" y="100" font-family="${SANS}" font-size="26" font-weight="700" fill="${c.ink}">${escapeXml(nameFit.text)}</text>`,
  );
  if (bio) {
    const bioFit = ellipsise(bio, textMax, 15);
    out.push(
      `<text x="36" y="134" font-family="${SANS}" font-size="15" fill="${c.ink}" opacity="0.82">${escapeXml(bioFit.text)}</text>`,
    );
  }
  out.push(
    `<text x="36" y="190" font-family="${MONO}" font-size="11.5" fill="${c.muted}">${escapeXml(meta.join(" · "))}</text>`,
  );

  // Avatar: the real image, framed like a print. A seeded identicon stands in
  // when there is no image (never a fabricated portrait).
  out.push(rect(frameX, frameY, frame, frame, mix(c.ink, c.panel, 0.1), 'rx="3"'));
  if (portrait) {
    out.push(
      `<image x="${frameX + 6}" y="${frameY + 6}" width="${frame - 12}" height="${frame - 12}" href="${escapeXml(portrait)}" style="image-rendering:pixelated"/>`,
    );
  } else {
    out.push(
      identicon(handleOf(profile), {
        x: frameX + 10,
        y: frameY + 10,
        size: frame - 20,
        bg: mix(c.panel, c.ink, 0.16),
        fg: c.accent,
        lift: mix(c.accent, c.panel, 0.15),
      }),
    );
  }
  out.push("</svg>");
  return out.join("\n");
}

/* ------------------------------------------------------------------ *
 * 3. Stats strip (880 x 84)
 * ------------------------------------------------------------------ */
export function renderStats(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const H = 84;
  const items = [
    { value: Number(profile?.totalRepos ?? profile?.repos) || 0, label: "REPOS" },
    { value: Number(profile?.totalStars) || 0, label: "STARS", star: true },
    { value: yearTotal(profile), label: "CONTRIBUTIONS" },
    { value: Number(profile?.followers) || 0, label: "FOLLOWERS" },
  ];
  const out = [
    open(
      880,
      H,
      `${nameOf(profile)} at a glance: ${items.map((item) => `${item.value} ${item.label.toLowerCase()}`).join(", ")}`,
    ),
    // Static on purpose: the reference strip is the page's quiet row, and the
    // numbers must be readable the instant the image paints.
    rect(0, 0, 880, H, c.panel, 'rx="10"'),
    rect(0.5, 0.5, 879, H - 1, "none", `rx="10" stroke="${c.border}"`),
  ];

  const colW = (880 - 72) / 4;
  items.forEach((item, index) => {
    const x = 36 + index * colW;
    const digits = item.value.toLocaleString("en-US");
    const text = pixelWidth(digits, 4, 1);
    const iconSpace = item.star ? 22 : 0;
    // Columns start at the same offset as the panel's labels, like the strip.
    const gx = x;
    out.push(`<g class="cell">`);
    if (item.star) out.push(star(gx, 16, 2, c.accent));
    out.push(pixelText(digits, { x: gx + iconSpace, y: 16, cell: 4, fill: c.ink }));
    out.push(
      `<text x="${Math.round(gx + iconSpace + text / 2)}" y="66" text-anchor="middle" font-family="${MONO}" font-size="11" letter-spacing="1.6" fill="${c.muted}">${escapeXml(item.label)}</text>`,
    );
    out.push("</g>");
  });

  out.push("</svg>");
  return out.join("\n");
}

/* ------------------------------------------------------------------ *
 * 4. Projects rule (880 x 44) — the section label with a dotted leader
 * ------------------------------------------------------------------ */
export function renderProjectsRule(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const H = 44;
  const out = [
    open(880, H, `Projects: ${(Array.isArray(profile?.pinnedRepos) ? profile.pinnedRepos : []).slice(0, 4).map((r) => clean(r?.name, "project")).join(", ") || "no pinned repositories"}, ${(Array.isArray(profile?.pinnedRepos) ? profile.pinnedRepos.length : 0)} pinned in total`),
    `<text x="36" y="30" font-family="${MONO}" font-size="12" letter-spacing="2.4" fill="${c.accent}">&gt; PROJECTS</text>`,
  ];
  const textEnd = 36 + textWidth("> PROJECTS", 12) + 26;
  for (let x = textEnd; x < 844; x += 12) {
    out.push(rect(x, 24, 2, 2, c.muted, 'opacity="0.45"'));
  }
  out.push("</svg>");
  return out.join("\n");
}

/* ------------------------------------------------------------------ *
 * 5. Repo card (430 x 168)
 * ------------------------------------------------------------------ */
export function renderCard(repo = {}, index = 0, profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const W = 430;
  const H = 168;
  const name = clean(repo?.name, "untitled");
  const description = clean(repo?.description);
  const stars = Number(repo?.stars) || 0;
  const out = [
    open(W, H, `${name}: ${description || "no description"}, ${clean(repo?.language, "mixed")}, ${formatCompact(stars)} stars, ${formatCompact(Number(repo?.forks) || 0)} forks`),
    `<g>`,
    rect(0, 0, W, H, c.panel, 'rx="12"'),
    rect(0.5, 0.5, W - 1, H - 1, "none", `rx="12" stroke="${c.border}"`),
  ];

  out.push(
    identicon(name, {
      x: 20,
      y: 40,
      size: 64,
      bg: mix(c.panel, c.ink, 0.1),
      fg: c.muted,
      lift: mix(c.muted, c.ink, 0.28),
    }),
  );

  const tx = 100;
  const textW = W - tx - 20;
  const nameFit = ellipsise(name, textW, 16);
  out.push(
    `<text x="${tx}" y="46" font-family="${SANS}" font-size="16" font-weight="700" fill="${c.ink}">${escapeXml(nameFit.text)}</text>`,
  );

  const all = description ? wrapText(description, textW, 12.5) : [];
  all.slice(0, 3).forEach((line, i) => {
    const clipped = i === 2 && all.length > 3;
    const text = clipped ? ellipsise(`${line}…`, textW, 12.5).text : line;
    out.push(
      `<text x="${tx}" y="${72 + i * 18}" font-family="${SANS}" font-size="12.5" fill="${c.muted}">${escapeXml(text)}</text>`,
    );
  });

  out.push(star(tx, 130, 2, c.accent));
  out.push(
    `<text x="${tx + 20}" y="144" font-family="${MONO}" font-size="13" fill="${c.accent}">${escapeXml(formatCompact(stars) === String(stars) ? String(stars) : formatCompact(stars))}</text>`,
  );
  out.push("</g>");
  out.push("</svg>");
  return out.join("\n");
}

/* ------------------------------------------------------------------ *
 * 6. Activity panel (880 x 264) — 26 weeks, streaks, year
 * ------------------------------------------------------------------ */
export function renderLog(profile = {}, theme = "github-dark", variant = "dark") {
  const c = tokensFor(theme, variant);
  const W = 880;
  const H = 264;
  const weeks = weekRows(profile);
  const { current, best } = streaks(profile);
  const year = yearTotal(profile);
  const green = c["accent-2"];

  const out = [
    open(
      W,
      H,
      `${nameOf(profile)}: ${year} contributions this year, ${current}-day streak, best ${best} days`,
    ),
    styleSheet(
      `@keyframes tw{0%,100%{opacity:.55}50%{opacity:1}}`,
      `.tw{animation:tw 2.4s ease-in-out infinite}.tw:nth-of-type(3n){animation-delay:.6s}`,
    ),
    rect(0, 0, W, H, c.panel, 'rx="12"'),
    rect(0.5, 0.5, W - 1, H - 1, "none", `rx="12" stroke="${c.border}"`),
    `<text x="36" y="46" font-family="${MONO}" font-size="12" letter-spacing="2.4" fill="${c.accent}">&gt; ACTIVITY</text>`,
  ];

  // Grid: 26 columns x 7 rows, oldest week on the left.
  const cell = 12;
  const gap = 4;
  const gx = 36;
  const gy = 84;
  const levels = [0, 0.24, 0.42, 0.68, 1];
  for (let row = 0; row < 7; row += 1) {
    for (let col = 0; col < 26; col += 1) {
      const level = weeks[col]?.[row] ?? 0;
      const fill = level === 0 ? mix(c.panel, c.ink, variant === "light" ? 0.07 : 0.1) : green;
      const opacity = level === 0 ? "1" : String(levels[level]);
      const twinkle = level >= 3 && (col + row) % 5 === 0 ? ' class="tw"' : "";
      out.push(
        `<rect${twinkle} x="${gx + col * (cell + gap)}" y="${gy + row * (cell + gap)}" width="${cell}" height="${cell}" rx="2.5" fill="${fill}" opacity="${opacity}"/>`,
      );
    }
  }

  const sx = 548;
  [
    { label: "CURRENT STREAK", value: `${current} ${current === 1 ? "day" : "days"}` },
    { label: "BEST STREAK", value: `${best} ${best === 1 ? "day" : "days"}` },
    { label: "THIS YEAR", value: year.toLocaleString("en-US") },
  ].forEach((item, index) => {
    const top = 96 + index * 54;
    out.push(
      `<text x="${sx}" y="${top}" font-family="${MONO}" font-size="10.5" letter-spacing="1.6" fill="${c.muted}">${escapeXml(item.label)}</text>`,
    );
    out.push(
      `<text x="${sx}" y="${top + 26}" font-family="${SANS}" font-size="22" font-weight="700" fill="${c.ink}">${escapeXml(item.value)}</text>`,
    );
  });

  out.push("</svg>");
  return out.join("\n");
}

/* ------------------------------------------------------------------ *
 * Dispatch
 * ------------------------------------------------------------------ */
export const PANELS = {
  room: renderRoom,
  about: renderAbout,
  stats: renderStats,
  projects: renderProjectsRule,
  card: renderCard,
  log: renderLog,
};

/** renderTemplate(template, profile, theme, variant) -> svg string */
export function renderTemplate(template, profile = {}, theme = "github-dark", variant = "dark") {
  switch (template) {
    case "room":
      return renderRoom(profile, theme, variant);
    case "about":
      return renderAbout(profile, theme, variant);
    case "stats":
      return renderStats(profile, theme, variant);
    case "projects":
      return renderProjectsRule(profile, theme, variant);
    case "card":
      return renderCard(profile.pinnedRepos?.[0] ?? {}, 0, profile, theme, variant);
    case "log":
      return renderLog(profile, theme, variant);
    default:
      throw new Error(`Unknown template: ${template}`);
  }
}

export const worlds = {
  "pixel-room": {
    id: "pixel-room",
    label: "Pixel Room",
    description:
      "A pixel-art studio: the room is your hero, the monitor lists your latest repositories, the shelf holds a book per language.",
    category: "Creative",
    pricing: "free",
    theme: "github-dark",
    panels: ["room", "about", "stats", "projects", "card", "log"],
    unique: "Six panels drawn from rects, all bound to real profile data.",
  },
};

export default { id: "collection-h", label: "Pixel Room", worlds };
