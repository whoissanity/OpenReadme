import raw from "./readme-templates.json";
import freeWorldsRaw from "./free-worlds.json";
import { sampleProfile, sampleUsername } from "./sampleProfile";

/**
 * The README Studio catalog, taken verbatim from the site's own data endpoint
 * (`/api/onboarding/templates?username=antfu`, the sample profile the page
 * renders before you type a username). Every template keeps its generated
 * markdown, so previews are the real thing, not mock-ups.
 */
export type TemplateSource = "gitskins" | "readmeskins" | "community";
export type TemplateCategory = "creative" | "technical" | "open-source" | "recruiter";
export type Pricing = "paid" | "free";

export type ReadmeSection = { id: string; type: string };

export type ReadmeTemplate = {
  id: string;
  label: string;
  description: string;
  source: TemplateSource;
  remixable?: boolean;
  madeWith?: string[];
  saves: number;
  likes: number;
  trend?: number;
  category: TemplateCategory;
  pricing: Pricing;
  previewMode: "section-stack" | "full-readme";
  previewAsset?: string;
  animated?: boolean;
  theme: string;
  markdown: string;
  sections?: ReadmeSection[];
  rating?: { average: number | null; count: number };
  author?: string;
  liveSince?: string;
  uses?: number;
  remixOf?: string;
  team?: boolean;
};

export type SampleProfile = {
  name: string;
  bio: string | null;
  avatarUrl: string;
  location: string | null;
  company: string | null;
  followers: number;
  following: number;
  totalContributions: number;
  totalStars: number;
  totalRepos: number;
  languages: { name: string; color: string; percentage: number }[];
  pinnedRepos: {
    name: string;
    description: string | null;
    stars: number;
    forks: number;
    language: string | null;
    url: string;
    languageColor: string | null;
    homepage: string | null;
    pushedAt: string;
  }[];
};

type Payload = {
  ok: boolean;
  username: string;
  profile: SampleProfile;
  templates: ReadmeTemplate[];
  recommendation: { preset: string; templateId: string };
};

const payload = raw as unknown as Payload;

export { sampleUsername, sampleProfile } from "./sampleProfile";

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

/**
 * Pixel Den — a ReadmeSkins world ported from a reference template.
 *
 * Six panels drawn by `tools/collections/collection-h.mjs` and rendered to
 * `public/sections/pixel-room/` by `tools/collections/render-pixel-studio.mjs`:
 * a room for the header, an about strip, a stats row, a projects rule, 2-up
 * repo cards and an activity panel. The markdown follows the measured world
 * grammar: `<picture>` pairs, `100%`/`49%` widths, one caption per panel and a
 * single signature line.
 */
const pixelRoom: ReadmeTemplate = {
  id: "pixel-room",
  label: "Pixel Den",
  description:
    "A pixel-art studio built from your profile: a lit room, an about strip, a stats row, repo cards and an activity heatmap.",
  source: "readmeskins",
  remixable: true,
  madeWith: [],
  saves: 0,
  likes: 0,
  category: "creative",
  pricing: "free",
  previewMode: "full-readme",
  previewAsset: "/sections/pixel-room/room-dark.svg?v=1",
  animated: true,
  theme: "github-dark",
  markdown: `<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/pixel-room/room-light.svg?v=1" />
  <img src="/sections/pixel-room/room-dark.svg?v=1" width="100%" alt="Anthony Fu's studio room: 4,032 contributions this year, the monitor listing recent repositories, and a bookshelf with one book per language" />
</picture>

<sub>The window looks out on the sky; the monitor lists the repositories I touched last, and the shelf holds a book for every language I write.</sub>

<a href="https://github.com/antfu">GitHub</a>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/pixel-room/about-light.svg?v=1" />
  <img src="/sections/pixel-room/about-dark.svg?v=1" width="100%" alt="About Anthony Fu: A ship in harbor is safe, but that is not what ships are built for. Gifu, Japan, 40.8k followers, 242 repositories" />
</picture>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/pixel-room/stats-light.svg?v=1" />
  <img src="/sections/pixel-room/stats-dark.svg?v=1" width="100%" alt="Repos 242, stars 62,958, contributions 4,032, followers 40,817" />
</picture>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/pixel-room/projects-light.svg?v=1" />
  <img src="/sections/pixel-room/projects-dark.svg?v=1" width="100%" alt="Projects: vitest, slidev, unocss and devtools, 4 pinned repositories" />
</picture>

<a href="https://github.com/vitest-dev/vitest"><picture><source media="(prefers-color-scheme: light)" srcset="/sections/pixel-room/card-0-light.svg?v=1" /><img src="/sections/pixel-room/card-0-dark.svg?v=1" width="49%" alt="vitest: Next generation testing framework powered by Vite, TypeScript, 17.4k stars, 2.3k forks" /></picture></a> <a href="https://github.com/slidevjs/slidev"><picture><source media="(prefers-color-scheme: light)" srcset="/sections/pixel-room/card-1-light.svg?v=1" /><img src="/sections/pixel-room/card-1-dark.svg?v=1" width="49%" alt="slidev: Presentation Slides for Developers, TypeScript, 49.6k stars, 2.3k forks" /></picture></a>
<a href="https://github.com/unocss/unocss"><picture><source media="(prefers-color-scheme: light)" srcset="/sections/pixel-room/card-2-light.svg?v=1" /><img src="/sections/pixel-room/card-2-dark.svg?v=1" width="49%" alt="unocss: The instant on-demand atomic CSS engine, TypeScript, 19k stars, 1k forks" /></picture></a> <a href="https://github.com/nuxt/devtools"><picture><source media="(prefers-color-scheme: light)" srcset="/sections/pixel-room/card-3-light.svg?v=1" /><img src="/sections/pixel-room/card-3-dark.svg?v=1" width="49%" alt="devtools: Unleash Nuxt Developer Experience, TypeScript, 3.3k stars, 224 forks" /></picture></a>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/pixel-room/log-light.svg?v=1" />
  <img src="/sections/pixel-room/log-dark.svg?v=1" width="100%" alt="The last 26 weeks of contributions: a 4-day streak, best 27 days, 4,032 this year" />
</picture>

<sub>Pixel Den · a studio built from one profile · made with <a href="/readme-builder">ReadmeSkins</a></sub>`,
  sections: [
    { id: "pixel-room-room", type: "header" },
    { id: "pixel-room-about", type: "about" },
    { id: "pixel-room-stats", type: "stats" },
    { id: "pixel-room-projects", type: "projects" },
    { id: "pixel-room-log", type: "heatmap" },
    { id: "pixel-room-footer", type: "custom" },
  ],
};

/**
 * Laminate Card — a laminated collector card, ported in structure from a Pro
 * reference (its five panels: card, identity strip, ledger, season grid).
 *
 * Eight panels drawn by `tools/collections/collection-j.mjs` and rendered to
 * `public/sections/foil-pass/` by `tools/collections/render-foil-pass.mjs`.
 * The reference left its stat tiles, language names and heatmap empty for a
 * small profile; this draws the real values in every slot instead.
 */
const foilPass: ReadmeTemplate = {
  id: "foil-pass",
  label: "Laminate Card",
  description:
    "A laminated collector pass: foil-edged photo card, cardholder strip, four repo tickets, a language ledger and a season grid.",
  source: "readmeskins",
  remixable: true,
  madeWith: [],
  saves: 0,
  likes: 0,
  category: "creative",
  pricing: "free",
  previewMode: "full-readme",
  previewAsset: "/sections/foil-pass/pass-dark.svg?v=1",
  animated: true,
  theme: "github-dark",
  markdown: `<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/foil-pass/pass-light.svg?v=1" />
  <img src="/sections/foil-pass/pass-dark.svg?v=1" width="100%" alt="Anthony Fu's collector pass: 242 repositories, 62.9k stars, 4,032 contributions this year, 40,817 followers" />
</picture>

<sub>One card for the whole profile: the photo is my avatar, the strip is the register.</sub>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/foil-pass/cardholder-light.svg?v=1" />
  <img src="/sections/foil-pass/cardholder-dark.svg?v=1" width="100%" alt="Cardholder Anthony Fu, Gifu, Japan, 391 following, 242 repositories, 62.9k stars" />
</picture>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/foil-pass/card-01-light.svg?v=1" />
  <img src="/sections/foil-pass/card-01-dark.svg?v=1" width="49%" alt="vitest: Next generation testing framework powered by Vite. TypeScript, 17.4k stars, 2.3k forks" />
</picture> <picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/foil-pass/card-02-light.svg?v=1" />
  <img src="/sections/foil-pass/card-02-dark.svg?v=1" width="49%" alt="slidev: Presentation Slides for Developers. TypeScript, 49.6k stars, 2.3k forks" />
</picture>
<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/foil-pass/card-03-light.svg?v=1" />
  <img src="/sections/foil-pass/card-03-dark.svg?v=1" width="49%" alt="unocss: The instant on-demand atomic CSS engine. TypeScript, 19k stars, 1k forks" />
</picture> <picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/foil-pass/card-04-light.svg?v=1" />
  <img src="/sections/foil-pass/card-04-dark.svg?v=1" width="49%" alt="devtools: Unleash Nuxt Developer Experience. TypeScript, 3.3k stars, 224 forks" />
</picture>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/foil-pass/ledger-light.svg?v=1" />
  <img src="/sections/foil-pass/ledger-dark.svg?v=1" width="100%" alt="TypeScript 41%, JavaScript 29%, Vue 18%, Markdown 6%, HTML 3%, CSS 2%" />
</picture>

<sub>Six materials, laminated into one card.</sub>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/foil-pass/season-light.svg?v=1" />
  <img src="/sections/foil-pass/season-dark.svg?v=1" width="100%" alt="The last 26 weeks of contributions: a 4-day current streak, 27-day best, 4,032 this year" />
</picture>

<sub>Laminate Card · every punch is a day I showed up · made with <a href="/readme-builder">ReadmeSkins</a></sub>`,
  sections: [
    { id: "foil-pass-pass", type: "header" },
    { id: "foil-pass-cardholder", type: "about" },
    { id: "foil-pass-cards", type: "projects" },
    { id: "foil-pass-ledger", type: "skills" },
    { id: "foil-pass-season", type: "heatmap" },
    { id: "foil-pass-footer", type: "custom" },
  ],
};

/**
 * The five redrawn worlds below share one markdown shape: hero, about strip,
 * four 49% cards, skills, activity and one signature line. Each world keeps
 * its own panel names so the markdown still reads as that world.
 */
type RedrawnWorld = {
  id: string;
  label: string;
  description: string;
  category: TemplateCategory;
  theme: string;
  animated: boolean;
  hero: [file: string, alt: string];
  about: [file: string, alt: string];
  cards: string[];
  skills: [file: string, alt: string];
  activity: [file: string, alt: string];
  caption: string;
  footer: string;
};

const worldPicture = (id: string, name: string, alt: string, width = "100") =>
  `<picture>\n  <source media="(prefers-color-scheme: light)" srcset="/sections/${id}/${name}-light.svg?v=1" />\n  <img src="/sections/${id}/${name}-dark.svg?v=1" width="${width}%" alt="${alt}" />\n</picture>`;

function redrawnWorld(cfg: RedrawnWorld): ReadmeTemplate {
  const cards = cfg.cards.map((alt, i) => worldPicture(cfg.id, `card-0${i + 1}`, alt, "49")).join(" ");
  const markdown = [
    worldPicture(cfg.id, cfg.hero[0], cfg.hero[1]),
    `<sub>${cfg.caption}</sub>`,
    worldPicture(cfg.id, cfg.about[0], cfg.about[1]),
    cards,
    worldPicture(cfg.id, cfg.skills[0], cfg.skills[1]),
    worldPicture(cfg.id, cfg.activity[0], cfg.activity[1]),
    `<sub>${cfg.footer}</sub>`,
  ].join("\n\n");
  return {
    id: cfg.id,
    label: cfg.label,
    description: cfg.description,
    source: "readmeskins",
    remixable: true,
    madeWith: [],
    saves: 0,
    likes: 0,
    category: cfg.category,
    pricing: "free",
    previewMode: "full-readme",
    previewAsset: `/sections/${cfg.id}/${cfg.hero[0]}-dark.svg?v=1`,
    animated: cfg.animated,
    theme: cfg.theme,
    markdown,
    sections: [
      { id: `${cfg.id}-hero`, type: "header" },
      { id: `${cfg.id}-about`, type: "about" },
      { id: `${cfg.id}-cards`, type: "projects" },
      { id: `${cfg.id}-skills`, type: "skills" },
      { id: `${cfg.id}-activity`, type: "heatmap" },
      { id: `${cfg.id}-footer`, type: "custom" },
    ],
  };
}

/**
 * Night Route — a night transit map: one line per language, length set by its
 * real share, pinned repositories as named stations, weekly ridership log.
 */
const nightLine = redrawnWorld({
  id: "night-line",
  label: "Night Route",
  description: "A night transit map where each line is a language and each station a pinned repository, with a weekly ridership log.",
  category: "technical",
  theme: "forest",
  animated: true,
  hero: [
    "map",
    "Anthony Fu's service map: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%; 242 repositories, 62.9k stars, 4,032 contributions this year",
  ],
  about: ["board", "Departure board: Anthony Fu, Gifu, Japan, 391 following, 242 repositories, 62.9k stars; next service vitest"],
  cards: [
    "vitest: Next generation testing framework powered by Vite. TypeScript, 17.4k stars, 2.3k forks",
    "slidev: Presentation Slides for Developers. TypeScript, 49.6k stars, 2.3k forks",
    "unocss: The instant on-demand atomic CSS engine. TypeScript, 19k stars, 1k forks",
    "devtools: Unleash Nuxt Developer Experience. TypeScript, 3.3k stars, 224 forks",
  ],
  skills: ["frequency", "Service frequency: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%, CSS 2%"],
  activity: ["ridership", "Ridership: 26 weeks of contributions, 4-day current streak, 27-day best, 4,032 this year"],
  caption: "One interchange, five lines, every stop a project I actually pushed.",
  footer: 'Night Route · the map is the profile · made with <a href="/readme-builder">ReadmeSkins</a>',
});

/** Quest Ledger — a parchment RPG sheet with real figures in every attribute. */
const questSheet = redrawnWorld({
  id: "quest-sheet",
  label: "Quest Ledger",
  description: "An RPG character sheet on parchment: portrait, attribute table of real figures, four item cards and an adventure log.",
  category: "creative",
  theme: "autumn",
  animated: false,
  hero: [
    "sheet",
    "Anthony Fu's quest sheet: 242 repositories, 62.9k stars, 40.8k followers, 391 following, 4,032 contributions this year, 8 languages",
  ],
  about: ["quests", "Quest log: open-source maintainer in Gifu, Japan, 40.8k followers, 391 following, 242 repositories"],
  cards: [
    "vitest: TypeScript item card, 17.4k stars, 2.3k forks",
    "slidev: TypeScript item card, 49.6k stars, 2.3k forks",
    "unocss: TypeScript item card, 19k stars, 1k forks",
    "devtools: TypeScript item card, 3.3k stars, 224 forks",
  ],
  skills: ["inventory", "Inventory: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%, CSS 2%"],
  activity: ["log", "Adventure log: 26 weeks of contributions, 4-day current streak, 27-day best, 4,032 this year"],
  caption: "Rolled from public numbers; nothing on this sheet is invented.",
  footer: 'Quest Ledger · a character built from commits · made with <a href="/readme-builder">ReadmeSkins</a>',
});

/** Tide Pool — pinned repos as fish, sized by stars, over a gravel-bed year. */
const reefTank = redrawnWorld({
  id: "reef-tank",
  label: "Tide Pool",
  description: "An aquarium built from your profile: pinned repositories as fish sized by stars, language test tubes and a gravel-bed year.",
  category: "creative",
  theme: "ocean",
  animated: true,
  hero: [
    "tank",
    "Anthony Fu's reef tank: four pinned repositories as fish, 242 repositories, 62.9k stars, 4,032 contributions this year, 4-day streak",
  ],
  about: ["plaque", "Tank plaque: Anthony Fu, Gifu, Japan, 242 repositories, 62.9k stars, 40.8k followers"],
  cards: [
    "vitest: TypeScript specimen tag, 17.4k stars, 2.3k forks",
    "slidev: TypeScript specimen tag, 49.6k stars, 2.3k forks",
    "unocss: TypeScript specimen tag, 19k stars, 1k forks",
    "devtools: TypeScript specimen tag, 3.3k stars, 224 forks",
  ],
  skills: ["chemistry", "Water chemistry: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%, CSS 2%"],
  activity: ["gravel", "Gravel bed: 26 weeks of contributions, 4-day current streak, 27-day best, 4,032 this year"],
  caption: "Every fish is a pinned repository; the big ones carry the most stars.",
  footer: 'Tide Pool · the year, kept alive in water · made with <a href="/readme-builder">ReadmeSkins</a>',
});

/** Cassette Shelf — a cassette whose reels, labels and holes are all profile data. */
const tapeDeck = redrawnWorld({
  id: "tape-deck",
  label: "Cassette Shelf",
  description: "A cassette mixtape: turning reels, four track cards, a language tracklist and a sprocket-hole contribution counter.",
  category: "creative",
  theme: "summer",
  animated: true,
  hero: [
    "tape",
    "Anthony Fu's tape deck: 6 pinned tracks, 62.9k stars, 4,032 contributions this year, 4-day streak",
  ],
  about: ["liner", "Liner notes: Anthony Fu, Gifu, Japan, 242 releases, 62.9k plays, 40.8k listeners"],
  cards: [
    "vitest: track 01, TypeScript, 17.4k plays, 2.3k forks",
    "slidev: track 02, TypeScript, 49.6k plays, 2.3k forks",
    "unocss: track 03, TypeScript, 19k plays, 1k forks",
    "devtools: track 04, TypeScript, 3.3k plays, 224 forks",
  ],
  skills: ["tracklist", "Tracklist: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%, CSS 2%"],
  activity: ["counter", "Tape counter: 26 weeks of contributions, 4-day current streak, 27-day best, 4,032 this year"],
  caption: "Side A is everything public; the counter only moves when I do.",
  footer: 'Cassette Shelf · six languages, one tape · made with <a href="/readme-builder">ReadmeSkins</a>',
});

/** Data Folio — the year set as a one-page newspaper. */
const dataBroadsheet = redrawnWorld({
  id: "data-broadsheet",
  label: "Data Folio",
  description: "A newspaper front page for your year: serif masthead with a lead chart, profile page, clippings and a printed activity grid.",
  category: "technical",
  theme: "satan",
  animated: false,
  hero: [
    "masthead",
    "Data Folio for Anthony Fu: 4,032 contributions, 242 repositories, 62.9k stars, weekly contribution chart",
  ],
  about: [
    "profile",
    "Profile page: open-source maintainer in Gifu, Japan, 40.8k followers, 391 following, currently vitest, 4-day streak",
  ],
  cards: [
    "vitest: clipping 01, TypeScript, 17.4k stars, 2.3k forks",
    "slidev: clipping 02, TypeScript, 49.6k stars, 2.3k forks",
    "unocss: clipping 03, TypeScript, 19k stars, 1k forks",
    "devtools: clipping 04, TypeScript, 3.3k stars, 224 forks",
  ],
  skills: ["rhythm", "Language rhythm: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%, CSS 2%"],
  activity: ["ledger", "The year in cells: 26 weeks of contributions, 4-day current streak, 27-day best, 4,032 this year"],
  caption: "Set from the public record, printed once a year.",
  footer: 'Data Folio · the year, set in type · made with <a href="/readme-builder">ReadmeSkins</a>',
});

/** Neon Blocks — a night city where each tower is a week and each window a day. */
const neonBlocks = redrawnWorld({
  id: "neon-blocks",
  label: "Neon Blocks",
  description: "A night skyline: one tower per week with windows lit by real days, language billboards, four shopfronts and a lit-window year.",
  category: "creative",
  theme: "midnight",
  animated: true,
  hero: [
    "skyline",
    "Anthony Fu's night skyline: 26 weekly towers, TypeScript 42% and JavaScript 30% on the billboards, 4,032 contributions this year, 242 repositories, 62.9k stars",
  ],
  about: ["street", "Street level: Anthony Fu, Gifu, Japan, 391 following, 40.8k neighbours, 27 day best streak"],
  cards: [
    "vitest: shopfront 01, TypeScript, 17.4k stars, 2.3k forks",
    "slidev: shopfront 02, TypeScript, 49.6k stars, 2.3k forks",
    "unocss: shopfront 03, TypeScript, 19k stars, 1k forks",
    "devtools: shopfront 04, TypeScript, 3.3k stars, 224 forks",
  ],
  skills: ["signs", "Sign inventory: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%, CSS 2%"],
  activity: ["windows", "Lit windows: 26 weeks of contributions, 4-day current streak, 27-day best, 4,032 this year"],
  caption: "Twenty-six towers, one per week; the windows only light when I show up.",
  footer: 'Neon Blocks · the city is the year · made with <a href="/readme-builder">ReadmeSkins</a>',
});

/** Orbit Sheet — languages as planets, pinned repos as moons, streaks as clocks. */
const orbitChart = redrawnWorld({
  id: "orbit-chart",
  label: "Orbit Sheet",
  description: "An orbital chart: languages as planets sized by share, pinned repositories as moons, a spectral class panel and a 26-week starfield.",
  category: "technical",
  theme: "aurora",
  animated: true,
  hero: [
    "orbits",
    "Anthony Fu's orbit chart: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%; 242 moons, 4,032 observations this year",
  ],
  about: ["log", "Observation log: observer Anthony Fu in Gifu, Japan, target vitest, 40.8k followers, 27 day best streak"],
  cards: [
    "vitest: planet 01, TypeScript, 17.4k stars, 2.3k forks",
    "slidev: planet 02, TypeScript, 49.6k stars, 2.3k forks",
    "unocss: planet 03, TypeScript, 19k stars, 1k forks",
    "devtools: planet 04, TypeScript, 3.3k stars, 224 forks",
  ],
  skills: ["spectrum", "Spectral classes: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%, CSS 2%"],
  activity: ["starfield", "Starfield: 26 weeks of contributions, 4-day current streak, 27-day best, 4,032 this year"],
  caption: "The star is the profile; every planet is a language at its real size.",
  footer: 'Orbit Sheet · measured, not mapped · made with <a href="/readme-builder">ReadmeSkins</a>',
});

/** Broadcast Desk — the profile as a CRT broadcast with a real schedule. */
const broadcastSet = redrawnWorld({
  id: "broadcast-set",
  label: "Broadcast Desk",
  description: "A CRT television: the streak is the channel, the pinned work is tonight's schedule, and four channel cards carry real stars.",
  category: "creative",
  theme: "retro",
  animated: true,
  hero: [
    "set",
    "Anthony Fu on air: 4,032 views this year, 242 episodes, 62.9k stars in the cast, 40.8k subscribers, 4-day run",
  ],
  about: ["schedule", "Tonight's schedule: now vitest, next slidev, late unocss, 391 following, 27 day best run"],
  cards: [
    "vitest: channel 03, TypeScript, 17.4k stars, 2.3k forks",
    "slidev: channel 04, TypeScript, 49.6k stars, 2.3k forks",
    "unocss: channel 05, TypeScript, 19k stars, 1k forks",
    "devtools: channel 06, TypeScript, 3.3k stars, 224 forks",
  ],
  skills: ["signal", "Signal strength: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%, CSS 2%"],
  activity: ["transmission", "Transmissions: 26 weeks of contributions, 4-day current streak, 27-day best, 4,032 this year"],
  caption: "Six signals, one set; the schedule is what I actually shipped.",
  footer: 'Broadcast Desk · still on air · made with <a href="/readme-builder">ReadmeSkins</a>',
});

/** Ticker Ledger — the year priced as weekly contribution candles. */
const marketTape = redrawnWorld({
  id: "market-tape",
  label: "Ticker Ledger",
  description: "A trading floor for your year: candles drawn from weekly contribution totals, a holdings strip, four listings and a scrolling tape.",
  category: "technical",
  theme: "matrix",
  animated: true,
  hero: [
    "chart",
    "Anthony Fu weekly contribution chart: 4,032 this year, candles from 26 weekly closes, 4-day streak, 27-day best, 242 holdings",
  ],
  about: ["holdings", "Holdings: open-source position, 242 repositories, 62.9k stars, 4,032 contributions, 40.8k holders, 391 following"],
  cards: [
    "vitest: listing 01, TypeScript, 17.4k stars, 2.3k forks",
    "slidev: listing 02, TypeScript, 49.6k stars, 2.3k forks",
    "unocss: listing 03, TypeScript, 19k stars, 1k forks",
    "devtools: listing 04, TypeScript, 3.3k stars, 224 forks",
  ],
  skills: ["sectors", "Sector allocation: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%, CSS 2%"],
  activity: ["tape-log", "Trading log: 26 weeks of contributions, 4-day current streak, 27-day best, 4,032 this year"],
  caption: "No projections: every candle is a week that already closed.",
  footer: 'Ticker Ledger · past weeks only · made with <a href="/readme-builder">ReadmeSkins</a>',
});

/** End Credits — a film title card, billing block and 26-frame strip. */
const creditRoll = redrawnWorld({
  id: "credit-roll",
  label: "End Credits",
  description: "A widescreen title card with a billing block, four scene cards, end credits for languages and a 26-frame film strip.",
  category: "creative",
  theme: "minimal",
  animated: true,
  hero: [
    "title",
    "Anthony Fu title card: 4,032 contributions this year, 242 scenes, 4-day streak, best 27 days, showing in Gifu, Japan",
  ],
  about: ["billing", "Billing block: starring Anthony Fu, director antfu, location Gifu, Japan, runtime 26 weeks, 40.8k in audience"],
  cards: [
    "vitest: scene 01, TypeScript, 17.4k stars, 2.3k forks",
    "slidev: scene 02, TypeScript, 49.6k stars, 2.3k forks",
    "unocss: scene 03, TypeScript, 19k stars, 1k forks",
    "devtools: scene 04, TypeScript, 3.3k stars, 224 forks",
  ],
  skills: ["credits", "End credits: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%, CSS 2%"],
  activity: ["strip", "Film strip: 26 frames of weekly contributions, 4-day current streak, 27-day best, 4,032 this year"],
  caption: "A year in five acts, printed one frame per week.",
  footer: 'End Credits · no extras, just commits · made with <a href="/readme-builder">ReadmeSkins</a>',
});

/** Fledgling — a handheld pet fed by real contributions. */
const hatchling = redrawnWorld({
  id: "hatchling",
  label: "Fledgling",
  description: "A handheld code pet: mood set by the current streak against its best, four treat cards and an appetite panel of real languages.",
  category: "creative",
  theme: "spring",
  animated: true,
  hero: [
    "device",
    "Anthony Fu's hatchling: level 8, mood 15 percent of its best streak, 4,032 contributions fed, 4-day streak, best 27 days, 242 toys",
  ],
  about: ["care", "Care card: owner Anthony Fu, habitat Gifu, Japan, diet TypeScript, 4-day streak, 40.8k visitors"],
  cards: [
    "vitest: treat 01, TypeScript, 17.4k stars, 2.3k forks",
    "slidev: treat 02, TypeScript, 49.6k stars, 2.3k forks",
    "unocss: treat 03, TypeScript, 19k stars, 1k forks",
    "devtools: treat 04, TypeScript, 3.3k stars, 224 forks",
  ],
  skills: ["appetite", "Appetite: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%, CSS 2%"],
  activity: ["growth", "Growth log: 26 weeks of contributions as seedlings, 4-day current streak, 27-day best, 4,032 this year"],
  caption: "Fed by the year's commits; no levels bought, only earned.",
  footer: 'Fledgling · one seed per day · made with <a href="/readme-builder">ReadmeSkins</a>',
});

/** Top Score — an arcade cabinet course built from weekly totals. */
const highScore = redrawnWorld({
  id: "high-score",
  label: "Top Score",
  description: "An arcade cabinet: a course of 26 weekly platforms, coins for pinned repos, four ranked score rows and a power-up panel.",
  category: "creative",
  theme: "neon",
  animated: true,
  hero: [
    "cabinet",
    "Anthony Fu arcade screen: score 4,032 contributions, 4-day streak, best 27 days, stage 8, 242 coins, 62.9k stars banked",
  ],
  about: ["player", "Player select: Anthony Fu, Gifu, Japan, 242 lives, best 27 days, 40.8k credits, stage 8"],
  cards: [
    "vitest: rank 01, TypeScript, 17.4k stars, 2.3k forks",
    "slidev: rank 02, TypeScript, 49.6k stars, 2.3k forks",
    "unocss: rank 03, TypeScript, 19k stars, 1k forks",
    "devtools: rank 04, TypeScript, 3.3k stars, 224 forks",
  ],
  skills: ["power", "Power-ups: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%, CSS 2%"],
  activity: ["level", "Level map: 26 weeks of contributions, 4-day current streak, 27-day best, 4,032 this year"],
  caption: "The course is the last 26 weeks; no continues were used.",
  footer: 'Top Score · insert a commit · made with <a href="/readme-builder">ReadmeSkins</a>',
});

/** Week Deck — a still slide deck, one slide per figure. */
const deckOfWeeks = redrawnWorld({
  id: "deck-of-weeks",
  label: "Week Deck",
  description: "A presentation deck: a title slide with the year's total, an agenda of three numbers, four slide cards, a chart slide and a sorter.",
  category: "recruiter",
  theme: "zen",
  animated: false,
  hero: [
    "deck",
    "Anthony Fu title slide: 4,032 contributions this year, 242 repositories, 62.9k stars, 4-day streak, 27-day best",
  ],
  about: ["agenda", "Agenda: 242 repositories, 8 languages, 4,032 contributions, 4-day streak, 391 following, 40.8k followers"],
  cards: [
    "vitest: slide 02, TypeScript, 17.4k stars, 2.3k forks",
    "slidev: slide 03, TypeScript, 49.6k stars, 2.3k forks",
    "unocss: slide 04, TypeScript, 19k stars, 1k forks",
    "devtools: slide 05, TypeScript, 3.3k stars, 224 forks",
  ],
  skills: ["chart-slide", "Chart slide: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%, CSS 2%"],
  activity: ["sorter", "Slide sorter: 26 weeks of contributions, 4-day current streak, 27-day best, 4,032 this year"],
  caption: "Five slides, no speaker notes; the numbers carry the deck.",
  footer: 'Week Deck · a still deck for a moving year · made with <a href="/readme-builder">ReadmeSkins</a>',
});

/** First Move — a chess position where each piece is a language. */
const openings = redrawnWorld({
  id: "openings",
  label: "First Move",
  description: "A chess position: languages as pieces placed by real share, a score sheet, four piece cards, an opening tree and an endgame log.",
  category: "technical",
  theme: "winter",
  animated: false,
  hero: [
    "board",
    "Anthony Fu's chess position: opening TypeScript, 8 pieces, 4,032 contributions this year, 4-day streak, best 27 days, 242 captured pieces",
  ],
  about: ["sheet", "Score sheet: white Anthony Fu, Gifu, Japan, rating 62.9k, 242 games, 40.8k followers, next move vitest"],
  cards: [
    "vitest: piece 01, TypeScript, 17.4k stars, 2.3k forks",
    "slidev: piece 02, TypeScript, 49.6k stars, 2.3k forks",
    "unocss: piece 03, TypeScript, 19k stars, 1k forks",
    "devtools: piece 04, TypeScript, 3.3k stars, 224 forks",
  ],
  skills: ["tree", "Opening tree: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%, CSS 2%"],
  activity: ["endgame", "Endgame log: 26 weeks of contributions, 4-day current streak, 27-day best, 4,032 this year"],
  caption: "One position, no invented moves; the clocks are real streaks.",
  footer: 'First Move · white to play, always · made with <a href="/readme-builder">ReadmeSkins</a>',
});

/** Forecast Window — a drawn sky with a real garden on the sill. */
const weatherWindow = redrawnWorld({
  id: "weather-window",
  label: "Forecast Window",
  description: "A window onto a drawn sky, a sill of language plants at their real share, four seed packets and a 26-week plot log.",
  category: "creative",
  theme: "pastel",
  animated: true,
  hero: [
    "window",
    "Anthony Fu's weather window: Gifu, Japan, 4,032 contributions this year, 4-day streak, best 27, 8 languages, 242 plots",
  ],
  about: ["sill", "Windowsill: Anthony Fu, Gifu, Japan, 4,032 watered, vitest in flower, 40.8k visitors, 391 following, 27 day best"],
  cards: [
    "vitest: seed packet 01, TypeScript, 17.4k stars, 2.3k forks",
    "slidev: seed packet 02, TypeScript, 49.6k stars, 2.3k forks",
    "unocss: seed packet 03, TypeScript, 19k stars, 1k forks",
    "devtools: seed packet 04, TypeScript, 3.3k stars, 224 forks",
  ],
  skills: ["bed", "Garden bed: TypeScript 42%, JavaScript 30%, Vue 19%, Markdown 6%, HTML 3%, CSS 2%"],
  activity: ["plot", "Plot log: 26 weeks of contributions as seedlings, 4-day current streak, 27-day best, 4,032 this year"],
  caption: "The sky is drawn, not fetched; every plant is a measured share.",
  footer: 'Forecast Window · daylight, drawn honestly · made with <a href="/readme-builder">ReadmeSkins</a>',
});

/**
 * Batch four — twenty-three more ported worlds. Alt text is generated from the
 * sample profile so the copy cannot drift from the drawn panels; each world
 * only names its panels and its own one-line caption.
 */
const CONTRIB = 4032;
const sampleLangs = (() => {
  const langs = sampleProfile.languages.slice(0, 6);
  const total = langs.reduce((sum, l) => sum + l.percentage, 0) || 1;
  return langs.map((l) => `${l.name} ${Math.round((l.percentage / total) * 100)}%`).join(", ");
})();
const batch4Alt = {
  hero: `${sampleProfile.name}, ${sampleProfile.location}: ${sampleProfile.totalRepos} repositories, ${formatCompact(sampleProfile.totalStars)} stars, ${formatCompact(sampleProfile.followers)} followers, ${sampleLangs}`,
  about: `About strip: ${sampleProfile.name}, ${sampleProfile.location}, ${sampleProfile.followers} followers, ${sampleProfile.following} following, ${sampleProfile.totalRepos} repositories`,
  skills: `Languages: ${sampleLangs}`,
  activity: `The last 26 weeks of contributions: ${formatCompact(CONTRIB)} this year, 4-day current streak, 27-day best`,
};
const batch4Cards = (noun: string) =>
  sampleProfile.pinnedRepos.slice(0, 4).map((repo, i) =>
    `${repo.name}: ${noun} 0${i + 1}, ${repo.language ?? "mixed"}, ${formatCompact(repo.stars)} stars, ${formatCompact(repo.forks)} forks`,
  );

function batch4World(cfg: {
  id: string;
  label: string;
  category: TemplateCategory;
  theme: string;
  animated: boolean;
  panels: [hero: string, about: string, skills: string, activity: string];
  cardNoun: string;
  caption: string;
  footer: string;
}): ReadmeTemplate {
  return redrawnWorld({
    id: cfg.id,
    label: cfg.label,
    description: `${cfg.label}: ${cfg.caption}`,
    category: cfg.category,
    theme: cfg.theme,
    animated: cfg.animated,
    hero: [cfg.panels[0], batch4Alt.hero],
    about: [cfg.panels[1], batch4Alt.about],
    cards: batch4Cards(cfg.cardNoun),
    skills: [cfg.panels[2], batch4Alt.skills],
    activity: [cfg.panels[3], batch4Alt.activity],
    caption: cfg.caption,
    footer: cfg.footer,
  });
}

const batch4: ReadmeTemplate[] = [
  ["type-in-motion", "Motion Type", "creative", "dracula", true, ["poster", "colophon", "scale", "press"], "plate", "A profile set as a type specimen: a running poster, a colophon, four plates, a scale and a press run.", "set in real figures"],
  ["trail-runner", "Night Trail", "creative", "forest", true, ["trail", "hud", "lanes", "run-log"], "checkpoint", "A night trail where every checkpoint is a repository and the ground covered is a real week.", "the trail is the year"],
  ["northern-band", "Aurora Band", "creative", "aurora", true, ["sky", "field", "bands", "night-log"], "star", "A drawn aurora whose bands are languages and whose brightness follows the weekly log.", "light, drawn honestly"],
  ["race-board", "Lap Board", "technical", "sunset", true, ["race", "timing", "board", "laps"], "entrant", "A lap board: one bar per week, one entrant per repository, every split timed from real counts.", "all laps, no estimates"],
  ["silver-frame", "Silver Still", "creative", "minimal", false, ["frame", "credits", "print", "shoot"], "still", "A quiet cinematic frame: title card, credit block, four stills and a roll of the year.", "a still film about a moving year"],
  ["grid-district", "Block Census", "technical", "midnight", true, ["district", "plan", "zoning", "blocks"], "block", "A city block plan where buildings are weeks, windows are days and the census is the language split.", "the district is the profile"],
  ["set-page", "Editorial Spread", "creative", "pastel", false, ["page", "now", "index", "dated"], "feature", "An editorial spread: a typeset masthead, four features and a folio that counts the year.", "typeset, not templated"],
  ["parlour", "Card Table", "creative", "halloween", false, ["table", "pad", "hand", "board-log"], "hand", "A table set for a game night: seats are languages, hands are repositories and the scorecard is the year.", "pull up a chair"],
  ["issue-one", "First Issue", "creative", "autumn", false, ["cover", "masthead", "contents", "issues"], "story", "A printed issue: cover lines, a contents page, four stories and a year index.", "issue one of one"],
  ["the-commons", "Open Garden", "open-source", "zen", false, ["shelves", "borrower", "index", "ledger"], "plot", "A shared garden: a charter, four plots, a harvest total and a plain list of what is open.", "everything here is open"],
  ["proof-sheet", "Proof Strip", "open-source", "minimal", false, ["document", "verify", "audit", "stamp"], "frame", "A contact sheet of the work: a slate, four frames, frame numbers and a count of the year.", "the proof is in the pushes"],
  ["build-log", "Ship Log", "open-source", "matrix", false, ["elevation", "spec", "materials", "schedule"], "entry", "A changelog of a person: dated entries, four releases and a summary of what shipped.", "shipped, not planned"],
  ["loop-station", "Loop Take", "creative", "retro", true, ["sequencer", "session", "mixer", "step-log"], "track", "A loop station: a running transport, four tracks, a routing panel and a take log for the year.", "press play on the year"],
  ["atlas-plate", "Atlas Sheet", "technical", "winter", false, ["sheet", "legend", "contours", "survey"], "region", "An engraved map plate: a legend, four regions, a scale bar and a survey of real counts.", "every border is measured"],
  ["deep-field", "Long Exposure", "technical", "midnight", true, ["field", "observe", "magnitude", "star-log"], "object", "A long exposure: a star field of weeks, four objects, a spectrum panel and an exposure log.", "one exposure, twenty-six weeks"],
  ["spotlight", "Stage Light", "open-source", "sunset", true, ["stage", "playbill", "cast", "stage-log"], "programme", "A one-night show: a lit stage, a playbill, four programme entries and a stage log.", "one night only"],
  ["relay", "Baton Leg", "technical", "matrix", true, ["relay", "splits", "splits-panel", "lap-log"], "leg", "A baton relay: a leg per week, a split strip, six runners and a lap log at the finish.", "pass it on"],
  ["cap-tip", "Cap Toss", "recruiter", "zen", false, ["signature", "thanks", "short-list", "quiet"], "note", "A small signature card: a drawn cap, a thanks note, four notes and a quiet log of the year.", "a small signature"],
  ["serpentine", "Snake Grid", "creative", "matrix", true, ["trail", "score", "growth", "trail-log"], "snack", "A grid snake whose body is the last 26 weeks, with pickups for repositories and a growth panel.", "the snake is the streak"],
  ["star-run", "Wave Run", "creative", "neon", true, ["formation", "pilot", "weapons", "formation-log"], "ship", "A wave shooter drawn from the year: a formation of weeks, a pilot card, four ships and a wave log.", "one run, no continues"],
  ["shell-session", "Transcript", "technical", "matrix", true, ["transcript", "output", "disk", "calendar"], "process", "A shell transcript of a profile: typed commands, printed output, disk usage and a calendar.", "exit zero"],
  ["marquee-profile", "Marquee Type", "recruiter", "dracula", false, ["display", "band", "type-list", "grid"], "tile", "Oversized display type: a two-line name, a marquee band, four tiles and the year on a grid.", "just type"],
  ["fetch-card", "Spec Card", "technical", "matrix", true, ["fetch", "system", "disk", "fetch-log"], "package", "A fetch-style spec card: a baked portrait, key/value rows, four packages and a calendar.", "one card, every value real"],
].map(([id, label, category, theme, animated, panels, cardNoun, caption, tagline]) =>
  batch4World({
    id: id as string,
    label: label as string,
    category: category as TemplateCategory,
    theme: theme as string,
    animated: animated as boolean,
    panels: panels as [string, string, string, string],
    cardNoun: cardNoun as string,
    caption: caption as string,
    footer: `${label} · ${tagline} · made with <a href="/readme-builder">ReadmeSkins</a>`,
  }),
);

/**
 * Signal Study — the second ported world: eight dot-grid panels drawn by
 * `tools/collections/collection-i.mjs` and rendered to
 * `public/sections/signal-portrait/`.
 */
const signalPortrait: ReadmeTemplate = {
  id: "signal-portrait",
  label: "Signal Study",
  description:
    "A dotted-signal profile: dot-matrix portrait, current focus, language spectrum, project constellation and a contribution field.",
  source: "readmeskins",
  remixable: true,
  madeWith: [],
  saves: 0,
  likes: 0,
  category: "creative",
  pricing: "free",
  previewMode: "full-readme",
  previewAsset: "/sections/signal-portrait/identity-dark.svg?v=1",
  animated: false,
  theme: "github-dark",
  markdown: `<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/signal-portrait/identity-light.svg?v=1" />
  <img src="/sections/signal-portrait/identity-dark.svg?v=1" width="100%" alt="Anthony Fu: TypeScript / JavaScript / Vue, Gifu, Japan. 242 repositories, 62,958 stars, 4,032 contributions, 40,817 followers" />
</picture>

<sub>My avatar, redrawn in dots; every panel below is the same profile at a different scale.</sub>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/signal-portrait/focus-light.svg?v=1" />
  <img src="/sections/signal-portrait/focus-dark.svg?v=1" width="100%" alt="Current focus: vitest, slidev and unocss, each with its language and last update" />
</picture>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/signal-portrait/spectrum-light.svg?v=1" />
  <img src="/sections/signal-portrait/spectrum-dark.svg?v=1" width="100%" alt="Languages: TypeScript 41%, JavaScript 29%, Vue 18%, Markdown 6%, HTML 3%, CSS 2%" />
</picture>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/signal-portrait/constellation-light.svg?v=1" />
  <img src="/sections/signal-portrait/constellation-dark.svg?v=1" width="100%" alt="vitest: Next generation testing framework powered by Vite. TypeScript, 17.4k stars" />
</picture>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/signal-portrait/launch-light.svg?v=1" />
  <img src="/sections/signal-portrait/launch-dark.svg?v=1" width="100%" alt="Recent launches: devtools 2026-11-22, unocss 2026-11-23, slidev 2026-11-24" />
</picture>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/signal-portrait/signal-light.svg?v=1" />
  <img src="/sections/signal-portrait/signal-dark.svg?v=1" width="100%" alt="242 repositories, 62,958 stars, 4,032 contributions, 40,817 followers" />
</picture>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/signal-portrait/energy-light.svg?v=1" />
  <img src="/sections/signal-portrait/energy-dark.svg?v=1" width="100%" alt="53 weeks of contributions, 4,032 this year" />
</picture>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="/sections/signal-portrait/channel-light.svg?v=1" />
  <img src="/sections/signal-portrait/channel-dark.svg?v=1" width="100%" alt="Open channel: GitHub @antfu" />
</picture>

<sub>Signal Study · one profile, eight signals · made with <a href="/readme-builder">ReadmeSkins</a></sub>`,
  sections: [
    { id: "signal-portrait-identity", type: "header" },
    { id: "signal-portrait-focus", type: "highlights" },
    { id: "signal-portrait-spectrum", type: "skills" },
    { id: "signal-portrait-constellation", type: "projects" },
    { id: "signal-portrait-launch", type: "projects" },
    { id: "signal-portrait-signal", type: "stats" },
    { id: "signal-portrait-energy", type: "heatmap" },
    { id: "signal-portrait-channel", type: "connect" },
  ],
};

/**
 * The 37 free worlds: every free template's section stack, redrawn by
 * `tools/collections/render-free-worlds.mjs` into `public/sections/<id>/`.
 * Their markdown uses the same grammar as the pro worlds (hero, about, four
 * 49% cards, stack, year, one signature line); alt text is derived from the
 * sample profile so it cannot drift from the drawn figures. Site metadata
 * (source, author, rating) is kept from the payload where it exists.
 */
type FreeWorld = {
  id: string;
  label: string;
  kicker: string;
  ref: string;
  category: TemplateCategory;
  theme: string;
  animated: boolean;
  // `connect` is optional: a world that names one closes on it.
  panels: { hero: string; about: string; skills: string; activity: string; connect?: string };
  noun: string;
  caption: string;
  tagline: string;
  description: string;
  saves: number;
  likes: number;
};

const freeWorlds = freeWorldsRaw as FreeWorld[];

function freeWorld(w: FreeWorld): ReadmeTemplate {
  const base = payload.templates.find((t) => t.id === w.id);
  return {
    ...(base ?? {}),
    id: w.id,
    label: w.label,
    description: w.description,
    // Worlds made by the press (tools/worlds/press.mjs) have no capture behind
    // them; they are ours, not an upstream port.
    source: base?.source ?? "readmeskins",
    remixable: true,
    madeWith: base?.madeWith ?? [],
    saves: Math.max(base?.saves ?? 0, w.saves),
    likes: Math.max(base?.likes ?? 0, w.likes),
    category: w.category,
    pricing: "free",
    previewMode: "full-readme",
    previewAsset: `/sections/${w.id}/${w.panels.hero}-dark.svg?v=1`,
    animated: w.animated,
    theme: w.theme,
    markdown: [
      worldPicture(w.id, w.panels.hero, batch4Alt.hero),
      `<sub>${w.caption}</sub>`,
      worldPicture(w.id, w.panels.about, batch4Alt.about),
      batch4Cards(w.noun).map((alt, i) => worldPicture(w.id, `card-0${i + 1}`, alt, "49")).join(" "),
      worldPicture(w.id, w.panels.skills, batch4Alt.skills),
      worldPicture(w.id, w.panels.activity, batch4Alt.activity),
      ...(w.panels.connect
        ? [worldPicture(w.id, w.panels.connect, `${w.label} connect: @${sampleUsername}, github.com/${sampleUsername}, ${sampleProfile.followers} followers, ${sampleProfile.following} following, ${sampleProfile.pinnedRepos.length} pinned repositories`)]
        : []),
      `<sub>${w.label} · ${w.tagline} · made with <a href="/readme-builder">ReadmeSkins</a></sub>`,
    ].join("\n\n"),
    sections: [
      { id: `${w.id}-hero`, type: "header" },
      { id: `${w.id}-about`, type: "about" },
      { id: `${w.id}-cards`, type: "projects" },
      { id: `${w.id}-skills`, type: "skills" },
      { id: `${w.id}-activity`, type: "heatmap" },
      { id: `${w.id}-footer`, type: "custom" },
    ],
  };
}

const freeTemplates = freeWorlds.map(freeWorld);
const freeIds = new Set(freeWorlds.map((w) => w.id));

export const templates: ReadmeTemplate[] = [
  nightLine,
  questSheet,
  reefTank,
  tapeDeck,
  dataBroadsheet,
  neonBlocks,
  orbitChart,
  broadcastSet,
  marketTape,
  creditRoll,
  hatchling,
  highScore,
  deckOfWeeks,
  openings,
  weatherWindow,
  foilPass,
  signalPortrait,
  pixelRoom,
  ...batch4,
  ...freeTemplates,
  // Upstream captures are excluded — the site shows only our redrawn worlds,
  // free worlds, and community templates that carry no upstream credits.
  ...payload.templates
    .filter(
      (template) =>
        !freeIds.has(template.id) &&
        template.source !== "gitskins" &&
        !/gitskins/i.test(template.markdown ?? ""),
    )
    .map((template) => ({ ...template })),
];
export const recommendation = payload.recommendation;

export type CategoryFilterId =
  | "all"
  | "animated"
  | "gitskins"
  | "readmeskins"
  | "pro"
  | "recruiter"
  | "open-source"
  | "creative"
  | "technical"
  | "reference"
  | "community"
  | "saved";

export const CATEGORY_FILTERS: { id: CategoryFilterId; label: string }[] = [
  { id: "all", label: "All templates" },
  { id: "animated", label: "Animated" },
  { id: "readmeskins", label: "ReadmeSkins" },
  { id: "pro", label: "Pro" },
  { id: "recruiter", label: "Hiring" },
  { id: "open-source", label: "Open source" },
  { id: "creative", label: "Creative" },
  { id: "technical", label: "Technical" },
  { id: "reference", label: "Reference" },
  { id: "community", label: "Community" },
  { id: "saved", label: "Saved" },
];

export type LookId = "dark" | "light" | "terminal" | "jewel" | "warm";

export const LOOKS: { id: LookId; label: string }[] = [
  { id: "dark", label: "Dark" },
  { id: "light", label: "Light" },
  { id: "terminal", label: "Terminal" },
  { id: "jewel", label: "Jewel tones" },
  { id: "warm", label: "Warm" },
];

/** Theme families, from the site's own theme table. */
export const THEME_META: Record<
  string,
  { surface: "dark" | "light"; family: "terminal" | "jewel" | "ember" | "soft"; free: boolean }
> = {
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

export type Colour = { id: string; label: string; hex: string; themes: string[] };

/** Accent colours, from the site's own colour table. */
export const COLOURS: Colour[] = [
  { id: "green", label: "Green", hex: "#22c55e", themes: ["matrix", "forest", "zen", "aurora"] },
  { id: "blue", label: "Blue", hex: "#38bdf8", themes: ["github-dark", "neon", "dracula", "winter", "ocean"] },
  { id: "purple", label: "Purple", hex: "#a78bfa", themes: ["midnight", "pastel", "sunset"] },
  { id: "pink", label: "Pink", hex: "#ec4899", themes: ["retro", "spring"] },
  { id: "red", label: "Red", hex: "#ef4444", themes: ["satan", "christmas"] },
  { id: "orange", label: "Orange", hex: "#f59e0b", themes: ["halloween", "autumn", "summer"] },
  { id: "mono", label: "Black and white", hex: "#64748b", themes: ["minimal"] },
];

export type SortId = "featured" | "trending" | "rated" | "liked" | "saved" | "newest";

export const SORTS: { id: SortId; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "trending", label: "Trending this week" },
  { id: "rated", label: "Top rated" },
  { id: "liked", label: "Most liked" },
  { id: "saved", label: "Most saved" },
  { id: "newest", label: "Newest" },
];

export function themeInfo(theme: string) {
  const meta = THEME_META[theme];
  const colour = COLOURS.find((c) => c.themes.includes(theme)) ?? null;
  return {
    surface: meta?.surface === "light" ? ("light" as const) : ("dark" as const),
    family: meta?.family ?? "unknown",
    colour: colour?.id ?? null,
    hex: colour?.hex ?? "#38bdf8",
  };
}

export function matchesLook(theme: string, look: LookId): boolean {
  const info = themeInfo(theme);
  if (look === "dark" || look === "light") return info.surface === look;
  if (look === "terminal") return info.family === "terminal";
  if (look === "jewel") return info.family === "jewel";
  return info.family === "ember";
}

export function matchesColours(theme: string, colours: string[]): boolean {
  if (!colours.length) return true;
  const colour = themeInfo(theme).colour;
  return colour !== null && colours.includes(colour);
}

export function matchesCategoryFilter(t: ReadmeTemplate, filter: CategoryFilterId, saved: Set<string>): boolean {
  switch (filter) {
    case "all":
      return true;
    case "animated":
      return Boolean(t.animated);
    case "gitskins":
      return t.source === "gitskins";
    case "readmeskins":
      return t.source === "readmeskins";
    case "pro":
      return t.pricing === "paid";
    case "recruiter":
    case "open-source":
    case "creative":
    case "technical":
      return t.category === filter;
    case "reference":
      return (t.category as string) === "reference";
    case "community":
      return t.source === "community";
    case "saved":
      return saved.has(t.id);
  }
}

/** The site's search: one lowercase substring test over label, description, category and author. */
export function searchTemplates(list: ReadmeTemplate[], query: string): ReadmeTemplate[] {
  const q = query.toLowerCase().trim();
  if (!q) return list;
  return list.filter((t) =>
    `${t.label} ${t.description} ${t.category} ${t.author ?? ""}`.toLowerCase().includes(q),
  );
}

function ratingValue(rating: ReadmeTemplate["rating"]): number {
  if (!rating) return 0;
  return rating.average === null ? Number(Boolean(rating.count)) : 2;
}

export function sortTemplates(list: ReadmeTemplate[], sort: SortId): ReadmeTemplate[] {
  if (sort === "featured") return list;
  if (sort === "rated") {
    return [...list].sort(
      (a, b) =>
        ratingValue(b.rating) - ratingValue(a.rating) ||
        (b.rating?.average ?? 0) - (a.rating?.average ?? 0) ||
        (b.rating?.count ?? 0) - (a.rating?.count ?? 0),
    );
  }
  const metric = (t: ReadmeTemplate) => {
    if (sort === "trending") return t.trend ?? 0;
    if (sort === "liked") return t.likes ?? 0;
    if (sort === "newest") return t.liveSince ? Date.parse(t.liveSince) : 0;
    return t.saves ?? 0;
  };
  return [...list].sort((a, b) => metric(b) - metric(a) || (b.saves ?? 0) - (a.saves ?? 0));
}

function sectionSet(t: ReadmeTemplate): Set<string> {
  return new Set((t.sections ?? []).map((s) => s.type));
}

function overlap(a: Set<string>, b: Set<string>): number {
  if (!a.size && !b.size) return 0;
  let n = 0;
  for (const value of a) if (b.has(value)) n += 1;
  return n / (a.size + b.size - n);
}

function relatedScore(selected: ReadmeTemplate, candidate: ReadmeTemplate): number {
  const a = themeInfo(selected.theme);
  const b = themeInfo(candidate.theme);
  let score = 0;
  if (a.family === b.family) score += 3;
  if (a.colour && a.colour === b.colour) score += 2;
  if (a.surface === b.surface) score += 1.5;
  if (selected.category === candidate.category) score += 2;
  if (selected.pricing === candidate.pricing) score += 0.5;
  score += 3 * overlap(sectionSet(selected), sectionSet(candidate));
  return score;
}

export function relatedTemplates(
  selected: ReadmeTemplate,
  list: ReadmeTemplate[],
  count = 6,
): ReadmeTemplate[] {
  return list
    .map((template, index) => ({
      template,
      index,
      score: template.id === selected.id ? -1 : relatedScore(selected, template),
    }))
    .filter((entry) => entry.score >= 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, count)
    .map((entry) => entry.template);
}

export function formatCompact(n: number): string {
  return compact.format(n);
}

export function savesLabel(n: number): string {
  return `${n} save${n === 1 ? "" : "s"}`;
}

export function usesLabel(n: number): string {
  return `${n} README${n === 1 ? "" : "s"}`;
}

export function isNewThisWeek(t: ReadmeTemplate): boolean {
  if (t.team || !t.liveSince) return false;
  return Date.now() - Date.parse(t.liveSince) < 6048e5;
}

