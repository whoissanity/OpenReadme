/**
 * Data layer — one function that turns a GitHub username into the GitSkins-shape
 * profile object, with a JSON cache so previews are reproducible.
 *
 * Shapes match `SampleProfile` in src/data/readmeBuilder.ts (the object the
 * live builder produces for any username):
 *   - REST  → profile (name/bio/avatar/location/company/followers/following) + languages
 *   - GraphQL → totalContributions (last year), totalStars, pinned repos
 *
 * Usage:
 *   node tools/github-profile.mjs antfu                  # reads cache, else fetches
 *   node tools/github-profile.mjs antfu --fresh          # ignore cache, refetch
 *   node tools/github-profile.mjs --help
 *
 * Auth: reads GITHUB_TOKEN from the environment when present (higher rate
 * limits, required for reliable GraphQL). Unauthenticated calls still work for
 * public profiles but share the low, unauthenticated rate limit.
 */
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

export const GITHUB_API = "https://api.github.com";
export const CACHE_DIR = join(__dirname, "..", "src", "data", "profiles");
/** Milliseconds a cached profile is valid before we refetch (default 15 min). */
const DEFAULT_TTL = 15 * 60 * 1000;

/** Resolve an optional GitHub token without exposing it in logs. */
export function githubToken() {
  return process.env.GITHUB_TOKEN?.trim() || null;
}

function authHeaders() {
  const token = githubToken();
  return {
    "User-Agent": "gitskins-data-layer",
    "Accept": "application/vnd.github+json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function graphql(query, variables) {
  const response = await fetch(`${GITHUB_API}/graphql`, {
    method: "POST",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const json = await response.json();
  if (!response.ok) {
    // GitHub returns a plain REST-style body for HTTP errors (e.g. rate limits).
    const detail = json?.message
      ? `GraphQL ${response.status}: ${json.message}`
      : `GraphQL ${response.status} ${response.statusText}`;
    throw new Error(`${detail}${githubToken() ? "" : " (set GITHUB_TOKEN to remove the unauthenticated limit)"}`);
  }
  if (json.errors) {
    throw new Error(`GraphQL: ${json.errors.map((e) => e.message).join("; ")}`);
  }
  return json.data;
}

async function restJson(path) {
  const response = await fetch(`${GITHUB_API}${path}`, { headers: authHeaders() });
  if (!response.ok) {
    throw new Error(`${path} -> ${response.status} ${response.statusText}`);
  }
  return response.json();
}

/**
 * Normalise a percentage set to integers that sum to 100, largest remainder first.
 * Keeps the rounding stable and reproducible (matching the builder's display).
 */
function normalisePercentages(entries) {
  const raw = entries.map((e) => e.percentage);
  const total = raw.reduce((a, b) => a + b, 0) || 1;
  const exact = raw.map((v) => (v / total) * 100);
  const floored = exact.map(Math.floor);
  const remainder = 100 - floored.reduce((a, b) => a + b, 0);
  // Distribute the remainder to the entries with the largest fractional parts.
  const order = exact
    .map((v, i) => ({ i, frac: v - Math.floor(v) }))
    .sort((a, b) => b.frac - a.frac);
  for (let k = 0; k < remainder; k += 1) floored[order[k % order.length].i] += 1;
  return floored;
}

const PROFILE_QUERY = `
  query ($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
        }
      }
      pinnedItems(first: 6, types: REPOSITORY) {
        nodes {
          ... on Repository {
            name
            url
            description
            stargazerCount
            forkCount
            pushedAt
            homepageUrl
            primaryLanguage { name color }
          }
        }
      }
      repositories(first: 100, orderBy: { field: STARGAZERS, direction: DESC }) {
        totalCount
        nodes { stargazerCount primaryLanguage { name color } }
      }
    }
  }
`;

/**
 * Build the GitSkins-shape profile object for a username.
 * @param {string} username GitHub username.
 * @param {{fresh?: boolean, ttlMs?: number}} [options]
 */
export async function buildProfile(username, options = {}) {
  const login = String(username).trim().replace(/^@/, "");
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(login) || login.length > 39) {
    throw new Error(`Invalid GitHub username: "${username}"`);
  }

  const cachePath = join(CACHE_DIR, `${login}.json`);
  const ttlMs = options.ttlMs ?? DEFAULT_TTL;
  if (!options.fresh && existsSync(cachePath)) {
    const cached = JSON.parse(readFileSync(cachePath, "utf8"));
    const age = Date.now() - (cached.meta?.fetchedAt ?? 0);
    if (age < ttlMs) return cached.profile;
  }

  const profile = await restJson(`/users/${login}`);
  const data = await graphql(PROFILE_QUERY, { login });

  // Language percentages, repo-count weighted from the most-starred repos.
  const languageCounts = new Map();
  for (const repo of data.user.repositories.nodes ?? []) {
    const lang = repo.primaryLanguage;
    if (lang?.name) {
      languageCounts.set(lang.name, {
        color: lang.color ?? "#8b949e",
        count: (languageCounts.get(lang.name)?.count ?? 0) + 1,
      });
    }
  }
  const normalized = normalisePercentages(
    [...languageCounts.entries()].map(([name, { color, count }]) => ({
      name,
      color,
      percentage: count,
    })),
  );
  const languages = [...languageCounts.entries()].map(([name, v], i) => ({
    name,
    color: v.color,
    percentage: normalized[i],
  }));

  const pinned = (data.user.pinnedItems?.nodes ?? []).map((r) => ({
    name: r.name,
    description: r.description ?? null,
    stars: r.stargazerCount,
    forks: r.forkCount,
    language: r.primaryLanguage?.name ?? null,
    url: r.url,
    languageColor: r.primaryLanguage?.color ?? null,
    homepage: r.homepageUrl ?? null,
    pushedAt: r.pushedAt,
  }));

  const result = {
    name: profile.name,
    bio: profile.bio ?? null,
    avatarUrl: profile.avatar_url,
    location: profile.location ?? null,
    company: profile.company ?? null,
    followers: profile.followers,
    following: profile.following,
    totalContributions:
      data.user.contributionsCollection.contributionCalendar.totalContributions,
    totalStars: data.user.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0),
    totalRepos: profile.public_repos,
    languages,
    pinnedRepos: pinned,
  };

  mkdirSync(CACHE_DIR, { recursive: true });
  writeFileSync(cachePath, `${JSON.stringify({ profile: result, meta: { fetchedAt: Date.now() } }, null, 2)}\n`);
  return result;
}

// CLI entry (only when run directly, not when imported).
const direct = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (direct) {
  const argv = process.argv.slice(2);
  if (argv.includes("--help") || argv.length === 0) {
    console.log(
      [
        "Usage:",
        "  node tools/github-profile.mjs <username> [--fresh]",
        "",
        "  --fresh   ignore the JSON cache and refetch every field",
        "  --help    show this help",
        "",
        "Auth: set GITHUB_TOKEN in the environment for higher rate limits.",
      ].join("\n"),
    );
    process.exit(0);
  }
  const username = argv.find((a) => !a.startsWith("--"));
  const options = { fresh: argv.includes("--fresh") };
  try {
    const profile = await buildProfile(username, options);
    console.log(JSON.stringify(profile, null, 2));
  } catch (error) {
    console.error(`Failed to build profile for "${username}"`);
    console.error(error.message);
    process.exit(1);
  }
}