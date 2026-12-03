/**
 * GitHub profile proxy: one request from the browser instead of two to
 * api.github.com, with a token when the host has one and a short shared cache
 * so a burst of previewers costs one upstream call per handle.
 *
 * Runs anywhere a `Request` → `Response` handler works (Cloudflare Pages
 * Functions, Vercel Edge, the Vite dev server). The token is read from the
 * server environment only — never from the client.
 */
const API = "https://api.github.com";
export const HANDLE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
/** Bounded so a script cannot grow the map without limit. */
const MAX_HANDLES = 200;

type Source = { user: unknown; repos: unknown[] };
/** A handle we already asked about, so a loop of made-up names costs nothing. */
type Entry = { at: number; body: Source } | { at: number; missing: string };
const cache = new Map<string, Entry>();
const TTL = 15 * 60_000;
const MISS_TTL = 5 * 60_000;

/**
 * Per-client windowed quota in front of the upstream calls, so one profile can't
 * burn the token with repeated random handles. Buckets live in a bounded Map.
 */
const LIMIT = { windowMs: 60_000, max: 30 };
const buckets = new Map<string, { at: number; count: number }>();
function rateLimited(clientKey: string): boolean {
  const now = Date.now();
  const bucket = buckets.get(clientKey);
  if (!bucket || now - bucket.at >= LIMIT.windowMs) {
    buckets.set(clientKey, { at: now, count: 1 });
    if (buckets.size > MAX_HANDLES) buckets.delete(buckets.keys().next().value as string);
    return false;
  }
  bucket.count += 1;
  return bucket.count > LIMIT.max;
}

export const RATE_LIMITED =
  "GitHub’s anonymous limit is used up here — showing the sample profile. It resets within the hour.";
export const UNREACHABLE = "GitHub couldn’t be reached right now — try again in a moment.";

function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers },
  });
}

/**
 * Bucket key for the quota, taken only from headers the host's edge sets:
 * `cf-connecting-ip` (Cloudflare), then `x-real-ip` (Vercel/nginx), then the
 * *last* `x-forwarded-for` hop — the one the closest proxy appended. The first
 * hop is whatever the client typed, so reading it let a caller reset the quota
 * by rotating the header.
 */
export function clientKeyFrom(headers: Headers | Record<string, string | undefined>): string {
  const read = (name: string) =>
    String((headers instanceof Headers ? headers.get(name) : headers[name]) ?? "").trim();
  const edge = read("cf-connecting-ip") || read("x-real-ip");
  if (edge) return edge;
  const chain = read("x-forwarded-for").split(",").map((hop) => hop.trim()).filter(Boolean);
  return chain[chain.length - 1] || "unknown";
}

function remember(key: string, entry: Entry) {
  if (cache.size >= MAX_HANDLES) cache.delete(cache.keys().next().value as string);
  cache.set(key, entry);
}

export async function profileResponse(
  rawHandle: string,
  token?: string | null,
  clientKey = "unknown",
): Promise<Response> {
  let handle = rawHandle;
  try {
    handle = decodeURIComponent(rawHandle);
  } catch {
    /* malformed escape: the pattern check below rejects it */
  }
  handle = handle.trim().replace(/^@/, "");
  if (!HANDLE.test(handle)) return json({ error: "That doesn’t look like a GitHub username." }, 422);

  const key = handle.toLowerCase();
  const hit = cache.get(key);
  const age = hit ? Date.now() - hit.at : Infinity;
  if (hit && age < ("missing" in hit ? MISS_TTL : TTL)) {
    const headers = { "x-cache": "hit" };
    return "missing" in hit
      ? json({ error: hit.missing }, 404, { ...headers, "cache-control": "public, max-age=300" })
      : json(hit.body, 200, { ...headers, "cache-control": "public, max-age=900" });
  }

  // Enforce the per-client quota before spending any upstream calls.
  if (rateLimited(clientKey)) {
    return json(
      { error: RATE_LIMITED, rate_limited: true },
      429,
      { "cache-control": "no-store", "retry-after": String(Math.ceil(LIMIT.windowMs / 1000)) },
    );
  }

  const headers: Record<string, string> = {
    accept: "application/vnd.github+json",
    "user-agent": "openreadme",
    ...(token ? { authorization: `Bearer ${token}` } : {}),
  };
  const [userRes, reposRes] = await Promise.all([
    fetch(`${API}/users/${encodeURIComponent(handle)}`, { headers }),
    fetch(`${API}/users/${encodeURIComponent(handle)}/repos?per_page=100&sort=pushed`, { headers }),
  ]);

  const statuses = [userRes.status, reposRes.status];
  if (statuses.includes(404)) {
    const missing = `No GitHub user called “${handle}”.`;
    remember(key, { at: Date.now(), missing });
    return json({ error: missing }, 404, { "cache-control": "public, max-age=300" });
  }
  if (statuses.includes(403) || statuses.includes(429)) return json({ error: RATE_LIMITED }, 429);
  if (!userRes.ok || !reposRes.ok) return json({ error: UNREACHABLE }, 502);

  const repos = await reposRes.json();
  if (!Array.isArray(repos)) return json({ error: UNREACHABLE }, 502);
  const body: Source = { user: await userRes.json(), repos };

  remember(key, { at: Date.now(), body });
  return json(body, 200, { "cache-control": "public, max-age=900" });
}
