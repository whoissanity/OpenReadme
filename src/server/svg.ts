/**
 * `/api/svg/:world/:panel.svg` — the panels a README actually embeds.
 *
 * GitHub's sanitiser drops `data:` SVGs, so the browser's rendering cannot be
 * pasted into a profile README. This route runs the same builder modules in the
 * Worker and returns a real `image/svg+xml`, cached at the edge and behind
 * GitHub's camo proxy.
 *
 * Everything the caller controls is either validated or ignored: the world and
 * panel must be in the registry, the handle must be GitHub's own shape, `mode`
 * is dark/light, `theme` must be a known theme, and `v` is a cache buster that
 * never reaches the cache key.
 */
import { THEMES } from "../../tools/section-kit/tokens.mjs";
import { panelFor, panelsFor, themeFor } from "../../tools/collections/panels-registry.mjs";
import { clientKeyFrom, HANDLE, profileResponse } from "./githubProfile";
import type { Env } from "./session";
import { mapProfile, type ApiRepo, type ApiUser, type CalendarPayload } from "../lib/profileMapping";

const ROUTE = /^\/api\/svg\/([a-z0-9-]{1,64})\/([a-z0-9-]{1,32})\.svg$/;
const MAX_BYTES = 250 * 1024;
const CACHE_CONTROL = "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800, stale-if-error=604800";

type PanelEntry = {
  kind: "still" | "card";
  index?: number;
  cardKind?: "card" | "ticket";
  render: (...args: unknown[]) => string;
};

/** Rendered once per isolate; a placeholder must never fail to be an SVG. */
const unavailable = (message: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="120" viewBox="0 0 880 120" role="img" aria-label="${message}"><rect x="0.5" y="0.5" width="879" height="119" rx="12" fill="#15121b" stroke="#2e2839"/><text x="32" y="52" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13" fill="#a29aad">${message}</text><text x="32" y="76" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" fill="#6f6880">ReadmeSkins · this panel could not be drawn for this profile</text></svg>`;

const PLACEHOLDER = unavailable("This profile&apos;s panel is unavailable right now");

const headers = (extra: Record<string, string> = {}) => ({
  "content-type": "image/svg+xml; charset=utf-8",
  "cache-control": CACHE_CONTROL,
  "x-content-type-options": "nosniff",
  // The panels animate with inline <style>; nothing else is allowed to load or run.
  "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'",
  "content-disposition": "inline",
  "referrer-policy": "no-referrer",
  ...extra,
});

const svg = (body: string, extra: Record<string, string> = {}) =>
  new Response(body, { status: 200, headers: headers(extra) });

/** Short-lived failures, so a fixed upstream shows up within a minute. */
const briefPlaceholder = (reason: string) =>
  svg(PLACEHOLDER, { "cache-control": "public, max-age=60", "x-svg-error": reason });

const plain = (message: string, status: number) =>
  new Response(message, {
    status,
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
  });

/**
 * A handle's calendar, held per isolate so one README's eight panels cost one
 * upstream call. Missing or slow only costs the heatmap panels.
 */
const calendars = new Map<string, { at: number; calendar: CalendarPayload | null }>();
const CALENDAR_TTL = 30 * 60_000;
const CALENDAR_MAX = 200;

async function calendarFor(handle: string): Promise<CalendarPayload | null> {
  const hit = calendars.get(handle);
  if (hit && Date.now() - hit.at < CALENDAR_TTL) return hit.calendar;

  const fetchCalendar = fetch(
    `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(handle)}?y=last`,
  )
    .then((response) => (response.ok ? (response.json() as Promise<CalendarPayload>) : null))
    .catch(() => null);
  // Never let a third party hold the image: wait at most 1.5s for the calendar.
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500));
  const calendar = await Promise.race([fetchCalendar, timeout]);

  if (calendars.size >= CALENDAR_MAX) calendars.delete(calendars.keys().next().value as string);
  calendars.set(handle, { at: Date.now(), calendar });
  return calendar;
}

export async function svgResponse(request: Request, env: Env, path: string): Promise<Response | null> {
  const match = ROUTE.exec(path);
  if (!match) return null;

  const world = match[1];
  const panel = match[2];
  if (!panelsFor(world)) return plain("Unknown world.", 404);

  const entry = panelFor(world, panel) as PanelEntry | null;
  if (!entry) return plain("Unknown panel for this world.", 404);

  const url = new URL(request.url);
  const handle = (url.searchParams.get("username") ?? "").trim().replace(/^@/, "").toLowerCase();
  if (!HANDLE.test(handle)) return briefPlaceholder("username");

  const mode = url.searchParams.get("mode") === "light" ? "light" : "dark";
  const asked = url.searchParams.get("theme") ?? "";
  const theme = THEMES.includes(asked) ? asked : (themeFor(world) ?? "github-dark");

  // `v` is deliberately absent: it exists to bust camo, not to fill our cache.
  const key = new Request(
    `https://svg.betterreadme.local/${world}/${panel}.svg?u=${handle}&mode=${mode}&theme=${theme}`,
  );
  const cache = (caches as unknown as { default: Cache }).default;

  const cached = await cache.match(key).catch(() => undefined);
  if (cached) {
    const hit = new Response(cached.body, cached);
    hit.headers.set("x-svg-cache", "hit");
    return hit;
  }

  try {
    const profileRes = await profileResponse(handle, env.GITHUB_TOKEN, clientKeyFrom(request.headers));
    if (profileRes.status === 429) return briefPlaceholder("rate-limited");
    if (!profileRes.ok) return briefPlaceholder(profileRes.status === 404 ? "missing" : "upstream");

    const body = (await profileRes.json()) as { user: ApiUser; repos: ApiRepo[] };
    const calendar = await calendarFor(handle);
    const profile = { ...mapProfile({ user: body.user, repos: body.repos }, calendar), handle };

    const repo = profile.pinnedRepos[0] ?? {};
    const drawn = entry.kind === "card"
      ? entry.cardKind === "card"
        ? entry.render(repo, entry.index, profile, theme, mode)
        : entry.render(repo, entry.index, theme, mode)
      : entry.render(profile, theme, mode);

    if (typeof drawn !== "string" || !drawn.startsWith("<svg")) return briefPlaceholder("render");
    if (drawn.length > MAX_BYTES) return briefPlaceholder("too-large");

    const response = svg(drawn);
    await cache.put(key, response.clone()).catch(() => undefined);
    return response;
  } catch {
    // A builder that throws must still leave a valid image in the README.
    return briefPlaceholder("failed");
  }
}
