import type { SampleProfile } from "../data/readmeBuilder";
// Single source of truth for the message copy and the handle pattern, so the
// client bundle and the proxy never drift apart.
import { HANDLE, RATE_LIMITED, UNREACHABLE } from "../server/githubProfile";

/**
 * Real public GitHub data, plus the extra fields the section builders draw
 * from (handle, contribution calendar, streaks). Client-side only — no
 * credentials ever reach the browser.
 */
export type LiveProfile = SampleProfile & {
  handle: string;
  contributions: number;
  streak: number;
  bestStreak: number;
  weeks: string[];
  avatarDataUri?: string;
};

/** GitHub's own language colours, for the language dot on repo cards. */
const LANGUAGE_COLOURS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  Astro: "#ff5a03",
  HTML: "#e34c26",
  CSS: "#663399",
  SCSS: "#c6538c",
  Python: "#3572A5",
  Java: "#b07219",
  Kotlin: "#A97BFF",
  Go: "#00ADD8",
  Rust: "#dea584",
  C: "#555555",
  "C++": "#f34b7d",
  "C#": "#178600",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Swift: "#F05138",
  Dart: "#00B4AB",
  Shell: "#89e051",
  PowerShell: "#012456",
  Lua: "#000080",
  Haskell: "#5e5086",
  Elixir: "#6e4a7e",
  Scala: "#c22d40",
  Clojure: "#db5855",
  Zig: "#ec915c",
  Nix: "#7e7eff",
  Dockerfile: "#384d54",
  Makefile: "#427819",
  "Jupyter Notebook": "#DA5B0B",
  Markdown: "#083fa1",
  MDX: "#fcb32c",
  Solidity: "#AA6746",
  R: "#198CE7",
  Perl: "#0298c3",
  "Objective-C": "#438eff",
  TeX: "#3D6117",
};

type ApiUser = {
  name: string | null;
  bio: string | null;
  avatar_url: string;
  location: string | null;
  company: string | null;
  followers: number;
  following: number;
  public_repos: number;
};

type ApiRepo = {
  name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  html_url: string;
  homepage: string | null;
  pushed_at: string;
  fork: boolean;
};

type CalendarDay = { date: string; count: number; level: number };
type CalendarPayload = { total?: Record<string, number>; contributions?: CalendarDay[] };

type Source = { user: ApiUser; repos: ApiRepo[] };

const API = "https://api.github.com";

/** Submitting the same handle twice in the window costs no request at all. */
const CACHE_PREFIX = "gitskins_profile:";
const CACHE_MS = 10 * 60_000;

const DAY = 86_400_000;
const isoDate = (time: number) => new Date(time).toISOString().slice(0, 10);

/** 26 weekly columns (Sunday→Saturday), plus the current and best daily streaks. */
function readCalendar(days: CalendarDay[]) {
  const byDate = new Map(days.map((day) => [day.date, day]));
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const end = today + (6 - new Date(today).getUTCDay()) * DAY;

  const weeks: string[] = [];
  for (let week = 25; week >= 0; week -= 1) {
    let column = "";
    for (let weekday = 0; weekday < 7; weekday += 1) {
      const day = byDate.get(isoDate(end - (week * 7 + (6 - weekday)) * DAY));
      column += String(Math.max(0, Math.min(4, day?.level ?? 0)));
    }
    weeks.push(column);
  }

  const ordered = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let streak = 0;
  for (let i = ordered.length - 1; i >= 0; i -= 1) {
    if ((ordered[i].count ?? 0) > 0) streak += 1;
    // Today can still be empty without breaking the run.
    else if (i === ordered.length - 1) continue;
    else break;
  }

  let bestStreak = 0;
  let run = 0;
  for (const day of ordered) {
    run = (day.count ?? 0) > 0 ? run + 1 : 0;
    bestStreak = Math.max(bestStreak, run);
  }

  const total = days.reduce((sum, day) => sum + (day.count ?? 0), 0);
  return { weeks, streak, bestStreak, total };
}

/** A 24px pixelated avatar as a data URI: an `<img>`-loaded SVG cannot fetch it. */
async function pixelAvatar(url: string): Promise<string | undefined> {
  try {
    const image = new Image();
    image.crossOrigin = "anonymous";
    // decode() never settles for some GitHub avatars, so wait on load with a cap.
    const loaded = new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("avatar failed"));
      setTimeout(() => reject(new Error("avatar timeout")), 3000);
    });
    image.src = url;
    await loaded;
    const canvas = document.createElement("canvas");
    canvas.width = 24;
    canvas.height = 24;
    const context = canvas.getContext("2d");
    if (!context) return undefined;
    context.drawImage(image, 0, 0, 24, 24);
    return canvas.toDataURL("image/png");
  } catch {
    return undefined;
  }
}

function readCache(handle: string): LiveProfile | null {
  try {
    const saved = JSON.parse(localStorage.getItem(CACHE_PREFIX + handle) ?? "null") as
      | { at: number; profile: LiveProfile }
      | null;
    return saved && Date.now() - saved.at < CACHE_MS ? saved.profile : null;
  } catch {
    return null;
  }
}

function writeCache(profile: LiveProfile) {
  try {
    const now = Date.now();
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key?.startsWith(CACHE_PREFIX)) continue;
      try {
        const saved = JSON.parse(localStorage.getItem(key) ?? "null") as { at?: number } | null;
        if (saved && now - (saved.at ?? 0) >= CACHE_MS) localStorage.removeItem(key);
      } catch {
        /* ignore unreadable entries */
      }
    }
    localStorage.setItem(CACHE_PREFIX + profile.handle, JSON.stringify({ at: now, profile }));
  } catch {
    /* storage may be full or unavailable */
  }
}

function messageFor(status: number, handle: string) {
  if (status === 404) return `No GitHub user called “${handle}”.`;
  if (status === 403 || status === 429) return RATE_LIMITED;
  return UNREACHABLE;
}

/**
 * Our proxy (token, shared cache). `null` means this host serves no functions,
 * so the caller falls back to GitHub's anonymous endpoints.
 */
async function proxyProfile(handle: string): Promise<Source | null> {
  const response = await fetch(`/api/profile/${encodeURIComponent(handle)}`).catch(() => null);
  // A static host answers the SPA's HTML here rather than JSON.
  if (!response?.headers.get("content-type")?.includes("application/json")) return null;
  const body = (await response.json().catch(() => null)) as
    | { user?: ApiUser; repos?: ApiRepo[]; error?: string }
    | null;
  if (!body?.user) throw new Error(body?.error || UNREACHABLE);
  return { user: body.user, repos: Array.isArray(body.repos) ? body.repos : [] };
}

async function directProfile(handle: string): Promise<Source> {
  const [userRes, reposRes] = await Promise.all([
    fetch(`${API}/users/${encodeURIComponent(handle)}`),
    fetch(`${API}/users/${encodeURIComponent(handle)}/repos?per_page=100&sort=pushed`),
  ]);
  const failed = userRes.ok ? reposRes : userRes;
  if (!failed.ok) throw new Error(messageFor(failed.status, handle));
  const fetched = await reposRes.json();
  return {
    user: (await userRes.json()) as ApiUser,
    repos: Array.isArray(fetched) ? (fetched as ApiRepo[]) : [],
  };
}

export async function loadGithubProfile(username: string): Promise<LiveProfile> {
  const clean = username.trim().replace(/^@/, "").toLowerCase();
  if (!HANDLE.test(clean)) {
    throw new Error("That doesn’t look like a GitHub username.");
  }
  const cached = readCache(clean);
  if (cached) return cached;

  // Public contribution calendar; optional, so a failure only costs the heatmap,
  // and it shares no quota with the API calls.
  const calendarPending = fetch(
    `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(clean)}?y=last`,
  ).catch(() => null);

  const source = (await proxyProfile(clean)) ?? (await directProfile(clean));
  const repos = source.repos.filter((repo) => !repo.fork);
  const calendarRes = await calendarPending;

  const calendar = calendarRes?.ok ? ((await calendarRes.json()) as CalendarPayload) : null;
  const days = calendar?.contributions ?? [];
  const { weeks, streak, bestStreak, total } = readCalendar(days);
  const contributions = calendar?.total?.lastYear ?? total;

  const byLanguage = new Map<string, number>();
  let totalStars = 0;
  for (const repo of repos) {
    totalStars += repo.stargazers_count ?? 0;
    if (repo.language) byLanguage.set(repo.language, (byLanguage.get(repo.language) ?? 0) + 1);
  }
  const ranked = [...byLanguage.entries()].sort((a, b) => b[1] - a[1]);
  const repoCount = repos.length || 1;
  const languages = ranked.slice(0, 6).map(([name, count]) => ({
    name,
    color: LANGUAGE_COLOURS[name] ?? "#8b8b8b",
    percentage: Math.round((count / repoCount) * 1000) / 10,
  }));

  const pinnedRepos = [...repos]
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 5)
    .map((repo) => ({
      name: repo.name,
      description: repo.description,
      stars: repo.stargazers_count ?? 0,
      forks: repo.forks_count ?? 0,
      language: repo.language,
      url: repo.html_url,
      languageColor: repo.language ? (LANGUAGE_COLOURS[repo.language] ?? null) : null,
      homepage: repo.homepage,
      pushedAt: repo.pushed_at,
    }));

  const profile: LiveProfile = {
    handle: clean,
    name: source.user.name || clean,
    bio: source.user.bio,
    avatarUrl: source.user.avatar_url || "",
    location: source.user.location,
    company: source.user.company,
    followers: source.user.followers ?? 0,
    following: source.user.following ?? 0,
    totalContributions: contributions,
    contributions,
    totalStars,
    totalRepos: source.user.public_repos ?? repos.length,
    languages,
    pinnedRepos,
    weeks,
    streak,
    bestStreak,
    avatarDataUri: await pixelAvatar(source.user.avatar_url || ""),
  };
  writeCache(profile);
  return profile;
}
