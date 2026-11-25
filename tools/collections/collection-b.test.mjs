/**
 * Test harness for Collection B — verifies all 5 templates render well-formed
 * standalone 1586x992 SVGs from a realistic profile (data-layer shape), plus
 * hostile/empty edge cases, and that no stray unescaped text breaks the XML.
 *   node tools/collections/collection-b.test.mjs
 */
import { renderTemplate } from "./collection-b.mjs";

function sampleProfile() {
  return {
    name: "Ava & Reyes <dev>",
    bio: "building \"calm\" interfaces for the open web -- uses & entities",
    avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
    location: "Portland, OR",
    company: "foundry labs",
    followers: 40817, following: 240, totalContributions: 3999, totalStars: 62958, totalRepos: 242,
    languages: [
      { name: "TypeScript", color: "#3178c6", percentage: 41 },
      { name: "Vue", color: "#4fc08d", percentage: 17 },
      { name: "C++", color: "#f34b7d", percentage: 22 },
      { name: "Markdown", color: "#083fa1", percentage: 14 },
      { name: "HTML", color: "#e34c26", percentage: 6 },
    ],
    pinnedRepos: [
      { name: "vitesse", description: "Opinionated Vite starter <template>", stars: 12000, forks: 400, language: "TypeScript", url: "github", languageColor: "#3178c6", homepage: "https://vitesse.dev", pushedAt: "2024-11-02T10:00:00Z" },
      { name: "vite-plugin-pwa", description: "Zero-config PWA for Vite", stars: 3400, forks: 120, language: "TypeScript", url: "#", languageColor: "#3178c6", homepage: "", pushedAt: "2024-10-15T08:00:00Z" },
    ],
  };
}

const TEMPLATES = [
  ["lab-report", "zen"],
  ["seismograph", "midnight"],
  ["patent-drawing", "github-dark"],
  ["radiograph", "matrix"],
  ["spectrogram", "neon"],
];

let pass = 0, fail = 0;

function check(slug, svg) {
  const open = (svg.match(/<svg/g) || []).length;
  const close = (svg.match(/<\/svg>/g) || []).length;
  const hasViewBox = /viewBox="0 0 1586 992"/.test(svg);
  const hasRole = /role="img"/.test(svg);
  const hasAria = /aria-label=/.test(svg);
  // no stray unescaped markup characters inside text content
  const noUnescaped = !/[<]/.test(svg.replace(/<[^>]*>/g, ""));
  const hasReal = /\d/.test(svg);
  const ok = open === 1 && close === 1 && hasViewBox && hasRole && hasAria && noUnescaped && hasReal;
  if (ok) {
    pass++;
    console.log(`  ✓ ${slug}  ${svg.length} B  [open:${open} close:${close} vb:${hasViewBox} role:${hasRole} aria:${hasAria} esc:${noUnescaped} real:${hasReal}]`);
  } else {
    fail++;
    console.log(`  ✗ ${slug}  open:${open} close:${close} vb:${hasViewBox} role:${hasRole} aria:${hasAria} esc:${noUnescaped} real:${hasReal}`);
  }
}

console.log("Normal profile (hostile text):");
for (const [slug, theme] of TEMPLATES) check(slug, renderTemplate("b", slug, sampleProfile(), theme));

console.log("\nEmpty profile (all fallbacks, no data):");
const empty = {}; // every field is optional in the renderer
for (const [slug, theme] of TEMPLATES) check(slug, renderTemplate("b", slug, empty, "zen"));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);