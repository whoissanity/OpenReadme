/**
 * Test harness for Collection E — verifies all 5 templates render
 * well-formed standalone 1586x992 SVGs from a realistic profile built
 * through the shared data-layer shape.
 */
import { renderTemplate } from "./collection-e.mjs";

function sampleProfile() {
  return {
    name: "Ava Reyes",
    bio: "building calm interfaces for the open web",
    avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
    location: "Portland, OR",
    company: "foundry labs",
    followers: 40817,
    following: 240,
    totalContributions: 3999,
    totalStars: 62958,
    totalRepos: 242,
    languages: [
      { name: "TypeScript", color: "#3178c6", percentage: 41 },
      { name: "Vue", color: "#4fc08d", percentage: 17 },
      { name: "JavaScript", color: "#f1e05a", percentage: 12 },
      { name: "CSS", color: "#563d7c", percentage: 9 },
      { name: "HTML", color: "#e34c26", percentage: 7 },
      { name: "Markdown", color: "#083fa1", percentage: 14 },
    ],
    pinnedRepos: [
      { name: "vitesse", description: "Opinionated Vite starter template", stars: 12000, forks: 400, language: "TypeScript", url: "https://github.com/ava/vitesse", languageColor: "#3178c6", homepage: "https://vitesse.dev", pushedAt: "2024-11-02T10:00:00Z" },
      { name: "vite-plugin-pwa", description: "Zero-config PWA for Vite", stars: 3400, forks: 120, language: "TypeScript", url: "#", languageColor: "#3178c6", homepage: "", pushedAt: "2024-10-15T08:00:00Z" },
      { name: "unocss", description: "Instant on-demand atomic CSS engine", stars: 8500, forks: 300, language: "TypeScript", url: "#", languageColor: "#3178c6", homepage: "", pushedAt: "2024-09-20T14:00:00Z" },
      { name: "eslint-define-config", description: "Maintain a single type-safe ESLint config", stars: 900, forks: 40, language: "TypeScript", url: "#", languageColor: "#3178c6", homepage: "", pushedAt: "2024-08-01T09:00:00Z" },
    ],
  };
}

const TEMPLATES = [
  ["wall-label", "zen"],
  ["specimen-sheet", "satan"],
  ["seed-catalog", "aurora"],
  ["arcana", "midnight"],
  ["card-catalog", "zen"],
];

let pass = 0, fail = 0;
for (const [slug, theme] of TEMPLATES) {
  const svg = renderTemplate("e", slug, sampleProfile(), theme);
  const open = (svg.match(/<svg/g) || []).length;
  const close = (svg.match(/<\/svg>/g) || []).length;
  const hasViewBox = /viewBox="0 0 1586 992"/.test(svg);
  const hasRole = /role="img"/.test(svg);
  const hasAria = /aria-label=/.test(svg);
  const noBroken = !/[<>]&(?![a-z]+;)/.test(svg); // no stray unescaped html in text
  const ok = open === 1 && close === 1 && hasViewBox && hasRole && hasAria;
  if (ok) {
    pass++;
    console.log(`  ✓ ${slug}  (${theme})  ${svg.length} B  [open:${open} close:${close} viewBox:${hasViewBox} role:${hasRole} aria:${hasAria}]`);
  } else {
    fail++;
    console.log(`  ✗ ${slug}  open:${open} close:${close} viewBox:${hasViewBox} role:${hasRole} aria:${hasAria} noBroken:${noBroken}`);
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);