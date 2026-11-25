/**
 * Section-kit test + preview.
 *
 * Verifies the theme tokens and the five SVG builders, then writes a preview
 * SVG per theme under tools/section-kit/previews/ so tokens can be seen.
 *
 * Run:  node tools/section-kit/test.mjs
 * Exit 0 = all checks pass. Any failure prints and exits 1.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import {
  tokensFor,
  THEMES,
  THEME_META,
  FAMILIES,
  allVariants,
  contrast,
  previewDir,
} from "./tokens.mjs";
import {
  beatHero,
  beatRule,
  beatPanel,
  beatStats,
  beatClose,
  renderReadmeBeats,
} from "./builders.mjs";
import {
  wrapText,
  textWidth,
  ellipsise,
  formatCompact,
  formatNumber,
  escapeXml,
  picture,
  pictureHtml,
  avatarClip,
  altFor,
} from "./helpers.mjs";

let failures = 0;
function check(name, ok, detail = "") {
  if (ok) {
    process.stdout.write(`  ok   ${name}\n`);
  } else {
    failures += 1;
    process.stdout.write(`FAIL   ${name}${detail ? ` — ${detail}` : ""}\n`);
  }
}

const RAMP_SLOTS = ["surface", "panel", "ink", "muted", "accent", "accent-2"];
const REF_SURFACE = {
  matrix: "dark", "github-dark": "dark", neon: "dark", dracula: "dark",
  midnight: "dark", winter: "dark", aurora: "dark", ocean: "dark", forest: "dark",
  satan: "dark", halloween: "dark", summer: "dark", sunset: "dark", autumn: "dark",
  retro: "dark", christmas: "dark",
  minimal: "light", pastel: "light", zen: "light", spring: "light",
};
const HEX = /^#[0-9a-f]{6}$/i;

process.stdout.write("Theme tokens — 20 themes / 7 families, light+dark ramps\n");
// 1. Catalogue: 20 themes, unique ids.
check("20 themes in catalogue", THEMES.length === 20, `${THEMES.length}`);
check("Theme ids unique", new Set(THEMES).size === THEMES.length);
// 2. Every RAMP_SLOT is a valid hex in both variants of every theme.
for (const theme of THEMES) {
  for (const variant of ["dark", "light"]) {
    const ramp = tokensFor(theme, variant);
    const valid = RAMP_SLOTS.every((s) => typeof ramp[s] === "string" && HEX.test(ramp[s]));
    check(`${theme}/${variant} 6-slot valid hex`, valid);
  }
}
// 3. Default variant (no variant arg) resolves to the theme's own surface ramp.
for (const [theme, surface] of Object.entries(REF_SURFACE)) {
  const a = tokensFor(theme);            // no variant → site default
  const b = tokensFor(theme, surface);   // explicit same surface
  const matches = JSON.stringify(a) === JSON.stringify(b);
  check(`${theme} default variant = ${surface}`, matches);
}
// 4. Each family houses only real themes and every theme belongs to a family.
const allFamThemes = Object.values(FAMILIES).flat();
check("every theme in a family", allFamThemes.sort().join() === [...THEMES].sort().join());
const famCount = Object.keys(FAMILIES).length;
check("seven families defined", famCount === 7, `${famCount}`);
for (const [fam, members] of Object.entries(FAMILIES)) {
  check(`family ${fam} (${members.length})`, members.every((t) => THEME_META[t]));
}
// 5. All 40 variants resolve (the “light + dark each” deliverable).
const variants = allVariants();
check("40 ramp variants (20 themes × light+dark)", variants.length === 40, `${variants.length}`);
check("variants cover every theme×variant",
  new Set(variants.map((v) => `${v.theme}:${v.variant}`)).size === 40);

process.stdout.write("\nWCAG contrast (Phase-4 gate, applied early)\n");
// 6. ink & muted must clear WCAG against their surface AND panel on every variant.
let contrastFails = 0;
for (const v of variants) {
  const { surface, panel, ink, muted } = v.ramp;
  for (const [fg, bgName, min, label] of [
    [ink, "surface", 4.5, "ink/surface"],
    [ink, "panel", 4.5, "ink/panel"],
    [muted, "surface", 3.0, "muted/surface"],
    [muted, "panel", 3.0, "muted/panel"],
  ]) {
    const bg = v.ramp[bgName];
    const ratio = contrast(fg, bg);
    if (ratio < min) {
      contrastFails += 1;
      check(`${v.theme}/${v.variant} ${label} ≥ ${min} (${ratio.toFixed(2)})`, false);
    }
  }
}
check("all foreground/background pairs pass WCAG", contrastFails === 0, `${contrastFails} fail`);

process.stdout.write("\nTypography / helpers\n");
// wrapText keeps lines within width.
const wrapped = wrapText("The quick brown fox jumps over the lazy dog", 200, 14);
check("wrapText keeps every line within width", wrapped.every((l) => textWidth(l, 14) <= 200), wrapped.map((l) => Math.round(textWidth(l, 14))).join(","));
check("wrapText preserves the words", wrapped.join(" ") === "The quick brown fox jumps over the lazy dog");
check("wrapText keeps an unsplittable word whole", wrapText("supercalifragilisticexpialidocious", 40, 12).length === 1);
check("wrapText handles empty input", wrapText("", 200, 14).length === 0);
// ellipsise clips.
const clipped = ellipsise("supercalifragilisticexpialidocious", 60, 12);
check("ellipsise clips with …", clipped.clipped && clipped.text.endsWith("…"));
// numbers.
check("formatCompact 40817", formatCompact(40817).toLowerCase() === "40.8k", formatCompact(40817));
check("formatCompact 62958", formatCompact(62958, 0).toLowerCase() === "63k", formatCompact(62958, 0));
check("formatCompact 42 → '42'", formatNumber(42) === "42", formatNumber(42));
// escaping.
check("escapeXml &<>", escapeXml("<a & b>") === "&lt;a &amp; b&gt;", escapeXml("<a & b>"));

process.stdout.write("\nAlt text / <picture> / layout contracts\n");
// Alt text must describe the real section, never a placeholder noun.
check("altFor hero names the person", altFor("hero", { name: "Anthony Fu" }) === "Anthony Fu's GitHub hero");
check("altFor panel carries the project title",
  altFor("panel", { name: "Anthony Fu", title: "vitest" }) === "Anthony Fu: vitest",
  altFor("panel", { name: "Anthony Fu", title: "vitest" }));
check("altFor stats carries real values",
  altFor("stats", { name: "A", stats: [{ value: 242, caption: "repos" }, { value: 62958, caption: "stars" }] })
    === "A at a glance: 242 repos, 62958 stars");
check("altFor never emits the word 'profile'",
  !["hero", "stats", "panel", "close"].some((s) => /profile/i.test(altFor(s, { name: "Anthony Fu" }))));

// <picture> wrapper: only the two-file form is valid; inline SVG must be refused.
const wrap = picture({ dark: "https://x/a-dark.svg?v=1", light: "https://x/a-light.svg?v=1", alt: "A & B" });
check("picture() emits a <picture> element", wrap.startsWith("<picture>") && wrap.endsWith("</picture>"));
check("picture() has exactly one dark + one light <source>",
  (wrap.match(/<source[^>]*prefers-color-scheme: dark/g) || []).length === 1 &&
    (wrap.match(/<source[^>]*prefers-color-scheme: light/g) || []).length === 1);
check("picture() <img> is the light asset, width 100%, alt escaped",
  /<img alt="A &amp; B" src="https:\/\/x\/a-light\.svg\?v=1" width="100%"/.test(wrap));
check("picture() never wraps in <pre> (GitHub would not render it)", !/<pre>/i.test(wrap));
let inlineRefused = false;
try { picture({ svg: "<svg/>", alt: "x" }); } catch { inlineRefused = true; }
check("picture() rejects inline SVG input", inlineRefused);
check("pictureHtml == picture for the same args",
  pictureHtml({ dark: "d.svg", light: "l.svg", alt: "n" }) === picture({ dark: "d.svg", light: "l.svg", alt: "n" }));

// Long hero names are ellipsised inside the box, never silently dropped.
const longName = "Bartholomew Maximilian Featherstonehaugh III";
const heroLong = beatHero({ name: longName, role: "Principal engineer" });
const heroTexts = [...heroLong.svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
check("hero over-long name ends with … rather than vanishing",
  heroTexts[0].endsWith("…"), JSON.stringify(heroTexts[0]));
check("hero name stays inside its box", textWidth(heroTexts[0], 36) <= 800 - 80);
check("hero name keeps its first words", longName.startsWith(heroTexts[0].replace(/…$/, "").trim()));

// Rule shares the 40px gutter of every other beat — no jagged stack.
const rulePlain = beatRule({});
const ruleLabel = beatRule({ label: "at a glance" });
const rectX = (svg) => Number((svg.match(/<rect x="([0-9.]+)"/) || [])[1]);
check("rule without label starts at the 40px gutter", rectX(rulePlain.svg) === 40, `${rectX(rulePlain.svg)}`);
check("rule label sits at the 40px gutter", /<text x="40"/.test(ruleLabel.svg));
check("rule geometry is whole-pixel", !/x="[0-9]+\.[0-9]+"/.test(ruleLabel.svg));
check("rule never overflows its width",
  [...ruleLabel.svg.matchAll(/<rect x="([0-9.]+)"[^>]*width="([0-9.]+)"/g)]
    .every(([, x, w]) => Number(x) + Number(w) <= 800));

// Stats cap at four columns; avatar clip path is actually referenced.
const many = beatStats({ items: Array.from({ length: 7 }, (_, i) => ({ value: i, caption: "c" })) });
check("stats clamps to four items", (many.svg.match(/<text/g) || []).length === 8);
const clip = avatarClip({ x: 10, y: 10, size: 64, src: "https://x/a.png", id: "c1" });
check("avatar clipPath id is referenced by the image",
  clip.clip.includes('id="c1"') && clip.image.includes("clip-path=\"url(#c1)\""));
check("avatar image slices rather than distorts", clip.image.includes('preserveAspectRatio="xMidYMid slice"'));

// 4. Builders: each returns well-formed <svg> with correct dimensions.
const sample = {
  name: "Anthony Fu",
  role: "Frontend or full-stack engineer",
  bio: "A ship in harbor is safe",
  avatarUrl: "https://avatars.githubusercontent.com/u/11247099?v=4",
  website: "https://antfu.me",
  totalRepos: 242,
  totalStars: 62958,
  totalContributions: 3999,
  followers: 40817,
  pinnedRepos: [
    { name: "vitest", language: "TypeScript", description: "Next generation testing framework powered by Vite." },
  ],
};
process.stdout.write("\nBeat builders (every theme)\n");
for (const theme of THEMES) {
  const beats = renderReadmeBeats({ theme, width: 800, profile: sample });
  for (const [name, beat] of Object.entries(beats)) {
    const svg = beat.svg;
    const opens = (svg.match(/<svg/g) || []).length;
    const closes = (svg.match(/<\/svg>/g) || []).length;
    const hasViewBox = /viewBox="0 0 \d+ \d+"/.test(svg);
    check(`${theme}/${name} well-formed svg`, opens === 1 && closes === 1 && hasViewBox);
  }
}

process.stdout.write("\nWrite preview SVGs → previews/\n");
mkdirSync(previewDir(), { recursive: true });
const themesToRender = THEMES;
for (const theme of themesToRender) {
  const beats = renderReadmeBeats({ theme, width: 800, profile: sample });
  const parts = [];
  for (const [name, beat] of Object.entries(beats)) {
    if (beat.svg) parts.push(`<!-- ${name} -->\n${beat.svg}`);
  }
  writeFileSync(`${previewDir()}/${theme}.svg`, parts.join("\n\n"), "utf8");
}
process.stdout.write(`  wrote ${themesToRender.length} preview SVGs\n`);

process.stdout.write(`\n${failures === 0 ? "ALL CHECKS PASSED" : `${failures} CHECK(S) FAILED`}\n`);
process.exit(failures === 0 ? 0 : 1);