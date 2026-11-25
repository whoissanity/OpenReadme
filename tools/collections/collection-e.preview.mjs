/**
 * Render-Collection-E previews: writes each template as a standalone SVG file
 * so the designs can be eyeballed (used by the main chat / browser).
 *   node tools/collections/collection-e.preview.mjs [dir]
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { renderTemplate } from "./collection-e.mjs";

const outDir = process.argv[2] || "tools/collections/_previews-e";
mkdirSync(outDir, { recursive: true });

const profile = {
  name: "Ava Reyes",
  bio: "building calm interfaces for the open web",
  avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
  location: "Portland, OR",
  company: "foundry labs",
  followers: 40817, following: 240, totalContributions: 3999, totalStars: 62958, totalRepos: 242,
  languages: [
    { name: "TypeScript", color: "#3178c6", percentage: 41 },
    { name: "Vue", color: "#4fc08d", percentage: 17 },
    { name: "JavaScript", color: "#f1e05a", percentage: 12 },
    { name: "CSS", color: "#563d7c", percentage: 9 },
    { name: "Markdown", color: "#083fa1", percentage: 14 },
    { name: "HTML", color: "#e34c26", percentage: 7 },
  ],
  pinnedRepos: [
    { name: "vitesse", description: "Opinionated Vite starter template", stars: 12000, forks: 400, language: "TypeScript", url: "https://github.com/ava/vitesse", languageColor: "#3178c6", homepage: "https://vitesse.dev", pushedAt: "2024-11-02T10:00:00Z" },
    { name: "vite-plugin-pwa", description: "Zero-config PWA for Vite", stars: 3400, forks: 120, language: "TypeScript", url: "#", languageColor: "#3178c6", homepage: "", pushedAt: "2024-10-15T08:00:00Z" },
    { name: "unocss", description: "Instant on-demand atomic CSS engine", stars: 8500, forks: 300, language: "TypeScript", url: "#", languageColor: "#3178c6", homepage: "", pushedAt: "2024-09-20T14:00:00Z" },
    { name: "eslint-define-config", description: "Maintain a single type-safe ESLint config", stars: 900, forks: 40, language: "TypeScript", url: "#", languageColor: "#3178c6", homepage: "", pushedAt: "2024-08-01T09:00:00Z" },
  ],
};

const TEMPLATES = [
  ["wall-label", "zen"],
  ["specimen-sheet", "satan"],
  ["seed-catalog", "aurora"],
  ["arcana", "midnight"],
  ["card-catalog", "zen"],
];

for (const [slug, theme] of TEMPLATES) {
  const svg = renderTemplate("e", slug, profile, theme);
  const file = join(outDir, `${slug}.svg`);
  writeFileSync(file, svg, "utf8");
  console.log(`wrote ${file}  (${svg.length} B)`);
}
console.log(`\ndone — ${TEMPLATES.length} previews in ${outDir}`);