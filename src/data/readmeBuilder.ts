import raw from "./readme-templates.json";

/**
 * The README Studio catalog, taken verbatim from the site's own data endpoint
 * (`/api/onboarding/templates?username=antfu`, the sample profile the page
 * renders before you type a username). Every template keeps its generated
 * markdown, so previews are the real thing, not mock-ups.
 */
export type TemplateSource = "gitskins" | "community";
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

export const sampleUsername = payload.username;
export const sampleProfile = payload.profile;
export const templates = payload.templates;
export const recommendation = payload.recommendation;

export type CategoryFilterId =
  | "all"
  | "free"
  | "pro"
  | "animated"
  | "recruiter"
  | "open-source"
  | "creative"
  | "technical"
  | "reference"
  | "community"
  | "saved";

export const CATEGORY_FILTERS: { id: CategoryFilterId; label: string }[] = [
  { id: "all", label: "All templates" },
  { id: "free", label: "Free templates" },
  { id: "pro", label: "Pro templates" },
  { id: "animated", label: "Animated" },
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
    case "free":
      return t.pricing === "free";
    case "pro":
      return t.pricing === "paid";
    case "animated":
      return Boolean(t.animated);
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

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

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

export function firstFreeTemplate(list: ReadmeTemplate[]): ReadmeTemplate | undefined {
  return list.find((t) => t.pricing === "free");
}
