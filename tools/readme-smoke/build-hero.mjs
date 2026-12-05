// Phase 0 smoke test — "Drafting Table" hero.
// Validates: @font-face with a base64 woff2 inside an SVG that is loaded as an
// <img> in a <picture> + prefers-color-scheme block. No external resources.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const OUT = join(ROOT, "public", "smoke");
mkdirSync(OUT, { recursive: true });

const b64 = (p) => readFileSync(p).toString("base64");
const SG = b64("public/_next/static/media/space-grotesk-latin-wght-normal.BhU9QXUp.woff2");
const GM = b64("public/_next/static/media/geist-mono-latin-wght-normal.XN7g48iV.woff2");

const THEMES = {
  dark: {
    bg: "#0A1220", grid: "#16304a", major: "#1f4d77", frame: "#3b82f6",
    ink: "#E8F1FF", muted: "#7fa3c6", accent: "#38BDF8", panel: "#0D1A2C",
  },
  light: {
    bg: "#EDF3FA", grid: "#CBDCF0", major: "#9FBBD8", frame: "#1D4ED8",
    ink: "#0B2545", muted: "#5B7FA6", accent: "#1D4ED8", panel: "#FFFFFF",
  },
};

function hero(mode) {
  const t = THEMES[mode];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400" viewBox="0 0 1200 400" role="img" aria-label="Drafting Table hero">
<defs>
<style type="text/css"><![CDATA[
@font-face{font-family:"SGHero";src:url("data:font/woff2;base64,${SG}") format("woff2");font-weight:100 900;font-style:normal;}
@font-face{font-family:"GMHero";src:url("data:font/woff2;base64,${GM}") format("woff2");font-weight:100 900;font-style:normal;}
.t{font-family:"SGHero",system-ui,sans-serif;}
.m{font-family:"GMHero",ui-monospace,monospace;}
]]></style>
<pattern id="minor" width="20" height="20" patternUnits="userSpaceOnUse">
  <path d="M20 0H0V20" fill="none" stroke="${t.grid}" stroke-width="0.6"/>
</pattern>
<pattern id="major" width="100" height="100" patternUnits="userSpaceOnUse">
  <path d="M100 0H0V100" fill="none" stroke="${t.major}" stroke-width="1"/>
</pattern>
<marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
  <path d="M0 0 L10 5 L0 10 z" fill="${t.accent}"/>
</marker>
</defs>

<rect width="1200" height="400" fill="${t.bg}"/>
<rect width="1200" height="400" fill="url(#minor)"/>
<rect width="1200" height="400" fill="url(#major)"/>

<!-- sheet frame -->
<rect x="24" y="24" width="1152" height="352" fill="none" stroke="${t.frame}" stroke-width="1.5"/>
<rect x="30" y="30" width="1140" height="340" fill="none" stroke="${t.frame}" stroke-width="0.6" opacity="0.55"/>

<!-- registration marks -->
<g stroke="${t.accent}" stroke-width="1.2">
  <path d="M24 24h14M24 24v14"/><path d="M1176 24h-14M1176 24v14"/>
  <path d="M24 376h14M24 376v-14"/><path d="M1176 376h-14M1176 376v-14"/>
</g>

<!-- eyebrow + name -->
<text class="m" x="56" y="86" fill="${t.muted}" font-size="11" letter-spacing="3.2">BETTERREADME / README WORLD 01</text>
<text class="t" x="54" y="158" fill="${t.ink}" font-size="64" font-weight="700" letter-spacing="-1.5">ANTHONY FU</text>
<text class="m" x="56" y="186" fill="${t.accent}" font-size="13" letter-spacing="1.4">ENGINEERING · DRAWING NO. 001</text>

<!-- dimension line -->
<g stroke="${t.accent}" stroke-width="1" fill="none">
  <path d="M56 210H560" marker-start="url(#arrow)" marker-end="url(#arrow)"/>
  <path d="M56 202v16M560 202v16"/>
</g>
<rect x="262" y="199" width="92" height="18" fill="${t.bg}"/>
<text class="m" x="308" y="212" fill="${t.muted}" font-size="10" letter-spacing="1.2" text-anchor="middle">1200 UNITS</text>

<!-- section drawing: stack as three dimensioned slabs -->
<g>
  <text class="m" x="620" y="86" fill="${t.muted}" font-size="10" letter-spacing="2.4">SECTION A–A · STACK</text>
  <g stroke="${t.accent}" stroke-width="1.2" fill="${t.panel}">
    <rect x="620" y="98" width="170" height="34"/>
    <rect x="620" y="140" width="170" height="34"/>
    <rect x="620" y="182" width="170" height="34"/>
  </g>
  <g class="m" fill="${t.ink}" font-size="11" letter-spacing="0.8">
    <text x="632" y="120">TYPESCRIPT</text>
    <text x="632" y="162">RUST</text>
    <text x="632" y="204">SHELL</text>
  </g>
  <g class="m" fill="${t.muted}" font-size="9" text-anchor="end">
    <text x="780" y="120">62%</text>
    <text x="780" y="162">24%</text>
    <text x="780" y="204">14%</text>
  </g>
  <g stroke="${t.muted}" stroke-width="0.7">
    <path d="M806 98v118M800 98h12M800 216h12"/>
  </g>
  <text class="m" x="818" y="161" fill="${t.muted}" font-size="9" letter-spacing="1">3 LANGS</text>
</g>

<!-- title block -->
<g>
  <rect x="820" y="232" width="332" height="122" fill="${t.panel}" stroke="${t.frame}" stroke-width="1.2"/>
  <path d="M820 262h332M820 292h332M820 322h332M1010 232v122" stroke="${t.frame}" stroke-width="0.7" opacity="0.7"/>
  <g class="m" fill="${t.muted}" font-size="9" letter-spacing="1.4">
    <text x="832" y="252">DRAWN BY</text>
    <text x="832" y="282">SCALE</text>
    <text x="832" y="312">REVISION</text>
    <text x="832" y="342">SHEET</text>
  </g>
  <g class="m" fill="${t.ink}" font-size="11">
    <text x="1022" y="252">A. FU</text>
    <text x="1022" y="282">1:1</text>
    <text x="1022" y="312">2026-11-25</text>
    <text x="1022" y="342">01 / 30</text>
  </g>
</g>

<!-- footer -->
<text class="m" x="56" y="352" fill="${t.muted}" font-size="9.5" letter-spacing="1.6">DRAFTING TABLE · BLUEPRINT WORLD · EMBEDDED FONT SMOKE TEST</text>
<g stroke="${t.accent}" stroke-width="1" opacity="0.9">
  <path d="M56 360h44M110 360h18M138 360h72M220 360h8"/>
</g>
</svg>
`;
}

for (const mode of ["light", "dark"]) {
  const file = join(OUT, `hero-${mode}.svg`);
  writeFileSync(file, hero(mode));
  console.log(mode, (readFileSync(file).length / 1024).toFixed(1) + " KB");
}

// Control variant: identical art with the embedded families removed from the
// font stacks. If the embedded font is really applied, these two renders differ.
const fallback = hero("light")
  .replaceAll('"SGHero",system-ui,sans-serif', '"NoSuchFontX",system-ui,sans-serif')
  .replaceAll('"GMHero",ui-monospace,monospace', '"NoSuchFontX",ui-monospace,monospace');
writeFileSync(join(OUT, "hero-light-fallback.svg"), fallback);

writeFileSync(
  join(OUT, "harness.html"),
  `<!doctype html><meta name="color-scheme" content="light dark">
<body style="margin:0;background:#888">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="hero-dark.svg?v=1">
  <img src="hero-light.svg?v=1" width="100%" alt="Drafting Table hero">
</picture>
<script>
const px = async (src) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = 1200; c.height = 400;
  const x = c.getContext("2d");
  x.drawImage(img, 0, 0);
  return { data: x.getImageData(0, 0, 1200, 400).data, w: img.naturalWidth, h: img.naturalHeight };
};
(async () => {
  try {
    const a = await px("hero-light.svg?v=1");
    const b = await px("hero-light-fallback.svg?v=1");
    let differing = 0, sum = 0;
    for (let i = 0; i < a.data.length; i += 4) {
      const d = Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]);
      if (d > 24) differing++;
      sum += d;
    }
    const total = a.data.length / 4;
    window.__fontDiff = { naturalSize: a.w + "x" + a.h, differingPixels: differing, totalPixels: total, percentDiffering: +(100 * differing / total).toFixed(2), meanChannelDelta: +(sum / total / 3).toFixed(2) };
  } catch (e) { window.__fontDiff = { error: String(e) }; }
})();
</script>
</body>`,
);
console.log("wrote", OUT);
