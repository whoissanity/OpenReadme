/**
 * GitHub payload → the shape the section builders draw.
 *
 * Pure on purpose: the browser needs it for the live preview and the Worker
 * needs it for `/api/svg/...`, and a second copy would drift. Anything that
 * needs a DOM (the pixel avatar, localStorage) stays in `githubProfile.ts`.
 */

export type ApiUser = {
  name: string | null;
  bio: string | null;
  avatar_url: string;
  location: string | null;
  company: string | null;
  followers: number;
  following: number;
  public_repos: number;
};

export type ApiRepo = {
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

export type CalendarDay = { date: string; count: number; level: number };
export type CalendarPayload = { total?: Record<string, number>; contributions?: CalendarDay[] };

export type Source = { user: ApiUser; repos: ApiRepo[] };

export type MappedProfile = {
  handle: string;
  name: string;
  bio: string | null;
  avatarUrl: string;
  location: string | null;
  company: string | null;
  followers: number;
  following: number;
  totalContributions: number;
  contributions: number;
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
  weeks: string[];
  streak: number;
  bestStreak: number;
};

/** GitHub's own language colours, for the language dot on repo cards. */
export const LANGUAGE_COLOURS: Record<string, string> = {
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

const DAY = 86_400_000;
const isoDate = (time: number) => new Date(time).toISOString().slice(0, 10);

/** 26 weekly columns (Sunday→Saturday), plus the current and best daily streaks. */
export function readCalendar(days: CalendarDay[]) {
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

/** Everything a builder needs, from the two GitHub responses and the calendar. */
export function mapProfile(source: Source, calendar: CalendarPayload | null): MappedProfile {
  const repos = source.repos.filter((repo) => !repo.fork);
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

  return {
    handle: "",
    name: source.user.name || "",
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
  };
}
