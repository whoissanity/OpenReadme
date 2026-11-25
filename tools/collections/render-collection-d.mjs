/**
 * Render the five Collection D templates to SVG for self-review.
 * Run: node tools/collections/render-collection-d.mjs
 */
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { renderPullRequest, renderRunbook, renderSchema, renderBranching, renderPostmortem, renderTemplate } from "./collection-d.mjs";

// A sample profile in the data-layer shape (matches src/data SampleProfile).
const profile = {
  name: "Anthony Fu",
  bio: "A ship in harbor is safe, but that is not what ships are built for.",
  avatarUrl: "https://avatars.githubusercontent.com/u/11247099?v=4",
  location: "Gifu, Japan",
  company: "@vercel | @nuxt",
  followers: 40817,
  following: 391,
  totalContributions: 3999,
  totalStars: 62958,
  totalRepos: 242,
  languages: [
    { name: "TypeScript", color: "#3178c6", percentage: 41 },
    { name: "JavaScript", color: "#f1e05a", percentage: 29 },
    { name: "Vue", color: "#41b883", percentage: 18 },
    { name: "Markdown", color: "#083fa1", percentage: 6 },
  ],
  pinnedRepos: [
    { name: "vitest", description: "Next generation testing framework powered by Vite.", stars: 17449, forks: 2287, language: "TypeScript", url: "https://github.com/vitest-dev/vitest", languageColor: "#3178c6", homepage: null, pushedAt: "2026-11-25T12:00:00Z" },
    { name: "slidev", description: "Presentation Slides for Developers", stars: 49630, forks: 2285, language: "TypeScript", url: "https://github.com/slidevjs/slidev", languageColor: "#3178c6", homepage: null, pushedAt: "2026-11-24T10:00:00Z" },
    { name: "unocss", description: "The instant on-demand atomic CSS engine.", stars: 18993, forks: 1024, language: "TypeScript", url: "https://github.com/unocss/unocss", languageColor: "#3178c6", homepage: null, pushedAt: "2026-11-23T09:00:00Z" },
  ],
};

const OUT = "tools/collections/previews/";
mkdirSync(OUT, { recursive: true });

const jobs = [
  ["pull-request", "pull-request", "github-dark", renderPullRequest],
  ["runbook", "runbook", "satan", renderRunbook],
  ["schema", "schema", "neon", renderSchema],
  ["branching", "branching", "matrix", renderBranching],
  ["postmortem", "postmortem", "midnight", renderPostmortem],
];

for (const [key, template, theme, fn] of jobs) {
  const svg = fn(profile, theme);
  writeFileSync(`${OUT}${key}.svg`, svg, "utf8");
  // sanity: well-formed single svg
  const opens = (svg.match(/<svg/g) || []).length;
  const closes = (svg.match(/<\/svg>/g) || []).length;
  console.log(`${key} (${theme}) -> ${svg.length} bytes, svg tags ${opens} open / ${closes} close`);
}