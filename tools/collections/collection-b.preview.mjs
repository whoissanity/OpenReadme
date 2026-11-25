/**
 * Render-Collection-B previews: writes each template as a standalone SVG file
 * so the designs can be eyeballed (used by the main chat / browser).
 *   node tools/collections/collection-b.preview.mjs [dir]
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { renderTemplate } from "./collection-b.mjs";

const outDir = process.argv[2] || "tools/collections/_previews-b";
mkdirSync(outDir, { recursive: true });

const profile = {
  name: "Anthony Fu",
  bio: "A ship in harbor is safe, but that is not what ships are built for.",
  avatarUrl: "https://avatars.githubusercontent.com/u/11247099?v=4",
  location: "Gifu, Japan",
  company: "@vercel | @nuxt",
  followers: 40817, following: 391, totalContributions: 3999, totalStars: 62958, totalRepos: 242,
  languages: [
    { name: "TypeScript", color: "#3178c6", percentage: 41 },
    { name: "JavaScript", color: "#f1e05a", percentage: 29 },
    { name: "Vue", color: "#41b883", percentage: 18 },
    { name: "Markdown", color: "#083fa1", percentage: 6 },
    { name: "CSS", color: "#563d7c", percentage: 4 },
    { name: "HTML", color: "#e34c26", percentage: 2 },
  ],
  pinnedRepos: [
    { name: "vitest", description: "Next generation testing framework powered by Vite.", stars: 17449, forks: 2287, language: "TypeScript", url: "https://github.com/vitest-dev/vitest", languageColor: "#3178c6", homepage: null, pushedAt: "2026-11-25T12:00:00Z" },
    { name: "slidev", description: "Presentation Slides for Developers", stars: 49630, forks: 2285, language: "TypeScript", url: "https://github.com/slidevjs/slidev", languageColor: "#3178c6", homepage: null, pushedAt: "2026-11-24T10:00:00Z" },
    { name: "unocss", description: "The instant on-demand atomic CSS engine.", stars: 18993, forks: 1024, language: "TypeScript", url: "https://github.com/unocss/unocss", languageColor: "#3178c6", homepage: null, pushedAt: "2026-11-23T09:00:00Z" },
  ],
};

const TEMPLATES = [
  ["lab-report", "zen"],
  ["seismograph", "midnight"],
  ["patent-drawing", "github-dark"],
  ["radiograph", "matrix"],
  ["spectrogram", "neon"],
];

for (const [slug, theme] of TEMPLATES) {
  const svg = renderTemplate("b", slug, profile, theme);
  const file = join(outDir, `${slug}.svg`);
  writeFileSync(file, svg, "utf8");
  console.log(`wrote ${file}  (${svg.length} B)`);
}
console.log(`\ndone — ${TEMPLATES.length} previews in ${outDir}`);