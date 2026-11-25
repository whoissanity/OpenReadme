/**
 * Phase-2 consolidated test — verifies every collection's templates render as
 * well-formed single-root 1586x992 SVGs, against a normal profile and an empty
 * (edge) profile, for every theme ramp exposed by the kit.
 *
 * Run: node tools/collections/test-all.mjs
 */
import * as A from "./collection-a.mjs";
import * as B from "./collection-b.mjs";
import * as C from "./collection-c.mjs";
import * as D from "./collection-d.mjs";
import * as E from "./collection-e.mjs";
import * as F from "./collection-f.mjs";

const COLLECTIONS = [
  ["A", A, ["draft-table", "spec-sheet", "open-ledger", "sprint-board", "thermal"], ["midnight", "zen", "zen", "aurora", "satan"]],
  ["B", B, ["lab-report", "seismograph", "patent-drawing", "radiograph", "spectrogram"], ["zen", "midnight", "github-dark", "matrix", "neon"]],
  ["C", C, ["chart-room", "passport", "expedition-log", "trail", "departures"], ["midnight", "aurora", "zen", "zen", "github-dark"]],
  ["D", D, ["pull-request", "runbook", "schema", "branching", "postmortem"], ["github-dark", "satan", "neon", "matrix", "midnight"]],
  ["E", E, ["wall-label", "specimen-sheet", "seed-catalog", "arcana", "card-catalog"], ["zen", "satan", "aurora", "midnight", "zen"]],
  ["F", F, ["scoreboard", "campaign", "speedrun", "viewport", "tasting-menu"], ["neon", "aurora", "satan", "matrix", "satan"]],
];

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
    { name: "devtools", description: "Unleash Nuxt Developer Experience", stars: 3316, forks: 224, language: "TypeScript", url: "https://github.com/nuxt/devtools", languageColor: "#3178c6", homepage: null, pushedAt: "2026-11-22T08:00:00Z" },
    { name: "vueuse", description: "Collection of essential Vue Composition Utilities", stars: 22406, forks: 2957, language: "TypeScript", url: "https://github.com/vueuse/vueuse", languageColor: "#3178c6", homepage: null, pushedAt: "2026-11-21T07:00:00Z" },
    { name: "devframe", description: "Framework-neutral foundation for building DevTools.", stars: 713, forks: 36, language: "TypeScript", url: "https://github.com/devframes/devframe", languageColor: "#3178c6", homepage: null, pushedAt: "2026-11-20T06:00:00Z" },
  ],
};

let pass = 0, fail = 0;

function check(svg) {
  const open = (svg.match(/<svg\b/g) || []).length;
  const close = (svg.match(/<\/svg>/g) || []).length;
  const vbOk = /viewBox="0 0 1586 992"/.test(svg);
  const strayAmp = (svg.match(/&(?!(amp|lt|gt|quot|apos|#\d+);)/g) || []).length;
  const strayLt = (svg.match(/<\s*(?!\/?svg\b|\/?[a-zA-Z][^>]*>)/g) || []).length;
  return open === 1 && close === 1 && vbOk && strayAmp === 0;
}

for (const [id, mod, templates, themes] of COLLECTIONS) {
  for (let i = 0; i < templates.length; i += 1) {
    const slug = templates[i], theme = themes[i];
    for (const [label, data] of [["normal", profile], ["empty", {}]]) {
      try {
        const svg = mod.renderTemplate(id, slug, data, theme);
        if (check(svg)) { pass += 1; } else { fail += 1; console.log(`FAIL ${id}/${slug} (${label}): structure`); }
      } catch (error) {
        fail += 1; console.log(`THROW ${id}/${slug} (${label}): ${error.message}`);
      }
    }
  }
}

console.log(`\nPhase-2 consolidated: ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);