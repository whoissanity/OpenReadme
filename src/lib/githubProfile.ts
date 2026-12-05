import type { SampleProfile } from "../data/readmeBuilder";
// Single source of truth for the message copy and the handle pattern, so the
// client bundle and the proxy never drift apart.
import { HANDLE, RATE_LIMITED, UNREACHABLE } from "../server/githubProfile";
import {
  mapProfile,
  type ApiRepo,
  type ApiUser,
  type CalendarPayload,
  type MappedProfile,
  type Source,
} from "./profileMapping";

/**
 * Real public GitHub data, plus the extra fields the section builders draw
 * from (handle, contribution calendar, streaks). Client-side only — no
 * credentials ever reach the browser.
 */
export type LiveProfile = SampleProfile & MappedProfile & { avatarDataUri?: string };

const API = "https://api.github.com";

/** Submitting the same handle twice in the window costs no request at all. */
const CACHE_PREFIX = "gitskins_profile:";
const CACHE_MS = 10 * 60_000;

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
  const calendarRes = await calendarPending;
  const calendar = calendarRes?.ok ? ((await calendarRes.json()) as CalendarPayload) : null;

  const mapped = mapProfile(source, calendar);
  const profile: LiveProfile = {
    ...mapped,
    handle: clean,
    name: mapped.name || clean,
    avatarDataUri: await pixelAvatar(source.user.avatar_url || ""),
  };
  writeCache(profile);
  return profile;
}
