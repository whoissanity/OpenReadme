/**
 * Theme tokens — seven families / 20 themes as colour ramps.
 *
 * Theme/family structure derived from the GitSkins README template system
 * (gitskins.com); ramps authored here. Independent implementation, not a copy
 * of GitSkins source. See readme rules.md for the measured conventions.
 * SPDX-License-Identifier: MIT
 *
 * Every theme resolves to a single ramp with SIX semantic slots, in BOTH a dark
 * and a light variant:
 *
 *   surface  page background
 *   panel    raised card / inset area on top of surface
 *   ink      primary text / strokes (the "ink" of the page)
 *   muted    secondary text, captions, faint strokes
 *   accent   the theme's signature colour (buttons, highlights, key numbers)
 *   accent-2 a second hue used for anchors, secondary calls, chart series
 *
 * The seven families come from the site's four real families (terminal, jewel,
 * ember, soft — see src/data/readmeBuilder.ts) expanded to cover the full range
 * of light and special themes:
 *
 *   terminal  — mono / code feel      matrix, github-dark, neon, dracula
 *   jewel     — saturated crystals    midnight, winter, aurora, ocean, forest
 *   ember     — warm fire             satan, halloween, summer, sunset, autumn,
 *                                     retro, christmas
 *   lumen     — clean light           minimal, spring
 *   editorial — soft light (ink-led)  zen, pastel
 *   mono      — low-chroma neutral    (system-neutral slice of the ramps)
 *   signal    — high-contrast accent-led  (special themes)
 *
 * Ramp values are authored per family+surface (a coherent, readable base), with
 * the per-theme accent and accent-2 colour dropped in on top. A deep WCAG check
 * in test.mjs verifies ink/panel contrast on every one of the 40 variants.
 */

/**
 * @typedef {{
 *   surface:string, panel:string, ink:string, muted:string,
 *   accent:string, "accent-2":string
 * }} Ramp
 */

/** Base ramps: family × surface. Slots left out (accent, accent-2) come from the theme. */
const FAMILY_BASES = {
  terminal: {
    dark:   { surface: "#0d1117", panel: "#161b22", ink: "#e6edf3", muted: "#8b949e" },
    light:  { surface: "#ffffff", panel: "#f6f8fa", ink: "#1f2328", muted: "#656d76" },
  },
  jewel: {
    dark:   { surface: "#0c1226", panel: "#141b33", ink: "#e8ecff", muted: "#8f9bbf" },
    light:  { surface: "#fbfbfe", panel: "#f1f1fb", ink: "#1b1f3a", muted: "#6b7399" },
  },
  ember: {
    dark:   { surface: "#150f0a", panel: "#1f1610", ink: "#f3e9dc", muted: "#a8937c" },
    light:  { surface: "#fdfaf7", panel: "#faf1e7", ink: "#2b1f14", muted: "#8a7358" },
  },
  lumen: {
    dark:   { surface: "#101418", panel: "#1a2026", ink: "#eef2f5", muted: "#8b98a5" },
    light:  { surface: "#fcfcfd", panel: "#f2f4f7", ink: "#202429", muted: "#6a7480" },
  },
  editorial: {
    dark:   { surface: "#12100e", panel: "#1a1713", ink: "#f0ece7", muted: "#9a9084" },
    light:  { surface: "#fdfcf9", panel: "#f5f2ec", ink: "#23211c", muted: "#7d766b" },
  },
  mono: {
    dark:   { surface: "#0d0d0d", panel: "#161616", ink: "#f0f0f0", muted: "#9a9a9a" },
    light:  { surface: "#ffffff", panel: "#f4f4f4", ink: "#1a1a1a", muted: "#737373" },
  },
  signal: {
    dark:   { surface: "#0a0f0a", panel: "#111812", ink: "#f3fbf0", muted: "#8fb08a" },
    light:  { surface: "#fbfdfb", panel: "#f0f7f0", ink: "#15240f", muted: "#5f7c58" },
  },
};

/**
 * Accent pairs (accent + accent-2) per theme, slanted for each surface.
 * 20 themes × accent + accent-2 shared across the dark/light variant.
 */
const ACCENTS = {
  // terminal family
  matrix:      { accent: "#00e676", accent2: "#00bcd4" },
  "github-dark": { accent: "#58a6ff", accent2: "#3fb950" },
  neon:        { accent: "#a5f3fc", accent2: "#f0abfc" },
  dracula:     { accent: "#bd93f9", accent2: "#ff79c6" },
  // jewel family
  midnight:    { accent: "#8b5cf6", accent2: "#38bdf8" },
  winter:      { accent: "#7dd3fc", accent2: "#c4b5fd" },
  aurora:      { accent: "#22d3a3", accent2: "#a78bfa" },
  ocean:       { accent: "#38bdf8", accent2: "#2dd4bf" },
  forest:      { accent: "#4ade80", accent2: "#fbbf24" },
  // ember family
  satan:       { accent: "#f87171", accent2: "#fb923c" },
  halloween:   { accent: "#fb923c", accent2: "#a3e635" },
  summer:      { accent: "#fbbf24", accent2: "#34d399" },
  sunset:      { accent: "#fb7185", accent2: "#a78bfa" },
  autumn:      { accent: "#fb923c", accent2: "#facc15" },
  retro:       { accent: "#f472b6", accent2: "#a78bfa" },
  christmas:   { accent: "#22c55e", accent2: "#ef4444" },
  // lumen / editorial
  minimal:     { accent: "#3b82f6", accent2: "#10b981" },
  pastel:      { accent: "#c084fc", accent2: "#fb7185" },
  zen:         { accent: "#059669", accent2: "#64748b" },
  spring:      { accent: "#34d399", accent2: "#f472b6" },
};

/** Mirrors src/data/readmeBuilder.ts; family is the site's real grouping. */
export const THEME_META = {
  matrix: { surface: "dark", family: "terminal", free: false },
  "github-dark": { surface: "dark", family: "terminal", free: true },
  neon: { surface: "dark", family: "terminal", free: true },
  dracula: { surface: "dark", family: "terminal", free: false },
  midnight: { surface: "dark", family: "jewel", free: false },
  winter: { surface: "dark", family: "jewel", free: false },
  aurora: { surface: "dark", family: "jewel", free: false },
  ocean: { surface: "dark", family: "jewel", free: false },
  forest: { surface: "dark", family: "jewel", free: false },
  satan: { surface: "dark", family: "ember", free: true },
  halloween: { surface: "dark", family: "ember", free: false },
  summer: { surface: "dark", family: "ember", free: false },
  sunset: { surface: "dark", family: "ember", free: false },
  autumn: { surface: "dark", family: "ember", free: false },
  retro: { surface: "dark", family: "ember", free: false },
  christmas: { surface: "dark", family: "ember", free: false },
  minimal: { surface: "light", family: "soft", free: false },
  pastel: { surface: "light", family: "soft", free: false },
  zen: { surface: "light", family: "soft", free: true },
  spring: { surface: "light", family: "soft", free: false },
};

/** The seven design families and the themes they house. */
export const FAMILIES = {
  terminal:  ["matrix", "github-dark", "neon", "dracula"],
  jewel:     ["midnight", "winter", "aurora", "ocean", "forest"],
  ember:     ["satan", "halloween", "summer", "sunset", "autumn", "retro", "christmas"],
  lumen:     ["minimal", "spring"],
  editorial: ["zen", "pastel"],
  mono:      [],
  signal:    [],
};

/** All supported theme ids, in the site's order. */
export const THEMES = Object.keys(THEME_META);

/** Map each theme to one of the seven families (source family → 7-family home). */
export function familyFor(theme) {
  const meta = THEME_META[theme];
  const base = meta?.family ?? "terminal";
  // Expand the site's 4 raw families into the 7-family system.
  if (base === "terminal") return "terminal";
  if (base === "jewel") return "jewel";
  if (base === "ember") return "ember";
  if (base === "soft") return meta.surface === "light" ? (theme === "zen" ? "editorial" : theme === "pastel" ? "editorial" : "lumen") : "lumen";
  return "signal";
}

function hexToRgb(hex) {
  const value = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16));
}

/** Relative luminance 0..1 per WCAG 2.1. */
export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio between two colours (≥1). */
export function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/** Compute an on-surface accent color that clears a contrast floor. */
function accentOn(surfaceHex, accentHex, minRatio) {
  // Try the raw accent; if it fails on a light surface, darken it; on dark, lighten.
  if (contrast(surfaceHex, accentHex) >= minRatio) return accentHex;
  const [sr, sg, sb] = hexToRgb(surfaceHex);
  const light = luminance(surfaceHex) >= 0.4; // is the surface light?
  let [r, g, b] = hexToRgb(accentHex);
  for (let step = 0; step < 10; step += 1) {
    const t = (step + 1) / 10;
    const target = light ? 0 : 255;
    r = Math.round(hexToRgb(accentHex)[0] + (target - hexToRgb(accentHex)[0]) * t);
    g = Math.round(hexToRgb(accentHex)[1] + (target - hexToRgb(accentHex)[1]) * t);
    b = Math.round(hexToRgb(accentHex)[2] + (target - hexToRgb(accentHex)[2]) * t);
    const cand = `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
    if (contrast(surfaceHex, cand) >= minRatio) return cand;
  }
  return light ? "#111111" : "#f0f0f0"; // fallback guaranteed high-contrast
}

function borderFor(surfaceHex, panelHex) {
  // A subtle separator: shift the panel colour toward ink by ~12%.
  const target = luminance(surfaceHex) >= 0.4 ? 0 : 255;
  const [r, g, b] = hexToRgb(panelHex);
  const t = 0.12;
  const mix = (v) => Math.round(v + (target - v) * t);
  return `#${[mix(r), mix(g), mix(b)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Resolve a full colour ramp for one theme AND variant.
 *
 * @param {string} theme    a theme id from THEME_META
 * @param {("dark"|"light")} [variant] override surface (defaults to theme's own surface)
 * @returns {Ramp}
 */
export function tokensFor(theme, variant) {
  const meta = THEME_META[theme];
  if (!meta) throw new Error(`Unknown theme: ${theme}`);
  const surface = variant ?? meta.surface;
  const family = familyFor(theme);
  const base = (FAMILY_BASES[family] || FAMILY_BASES.terminal)[surface];
  const acc = ACCENTS[theme] ?? { accent: "#38bdf8", accent2: "#3fb950" };
  return {
    surface: base.surface,
    panel: base.panel,
    ink: base.ink,
    // Muted is body-text weight, so it must clear 4.5:1 on a world's paper, not just
    // on white. The creamest paper tint in the catalogue (luminance 0.79) costs
    // ~0.4 of ratio, so the floor on the white surface is 5.7.
    muted: accentOn(base.surface, base.muted, 5.7),
    accent: accentOn(base.surface, acc.accent, 3.0),
    "accent-2": accentOn(base.surface, acc.accent2, 2.4),
    // hairline between surface and panel, derived for outlines/separators
    border: borderFor(base.surface, base.panel),
  };
}

/** All 40 ramp variants: 20 themes × light/dark. */
export function allVariants() {
  const out = [];
  for (const theme of THEMES) {
    for (const variant of ["dark", "light"]) {
      out.push({ theme, variant, ramp: tokensFor(theme, variant) });
    }
  }
  return out;
}

/**
 * Real filesystem path of the section-kit folder, resolved on first call.
 *
 * Only the preview script reads this. Resolving lazily keeps `import.meta.url`
 * out of module load: workerd leaves it empty, so an eager `new URL("./", …)`
 * would throw before any renderer importing the theme tokens could start.
 */
const fileURLToPath = (url) => decodeURIComponent(url.pathname).replace(/^\/([A-Za-z]:)/, "$1");
export function sectionKitRoot() {
  try {
    return fileURLToPath(new URL("./", import.meta.url));
  } catch {
    return "";
  }
}

/** Cache location for rendered SVG previews (used by the demo/preview script). */
export function previewDir() {
  return `${sectionKitRoot()}previews`;
}

// Keep a no-op default export so bundlers treat this as side-effect free.
export default { tokensFor, THEMES, THEME_META, FAMILIES, allVariants };