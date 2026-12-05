/**
 * Worker entry for BetterReadme.
 *
 * `/auth/*` runs the GitHub sign-in, `/api/*` is the JSON API, everything else
 * is the built SPA handed back by the static-assets binding. No request here
 * trusts a user id from the client: the session cookie is the only identity.
 */
import { clientKeyFrom, profileResponse } from "./githubProfile";
import { svgResponse } from "./svg";
import {
  base64url,
  cookie,
  createConfig,
  deleteConfig,
  deleteUser,
  endSession,
  listConfigs,
  overLimit,
  randomHex,
  requireUser,
  setCookie,
  sha256,
  startSession,
  updateConfig,
  type Env,
} from "./session";

const GITHUB_AUTHORIZE_URL = "https://github.com/login/oauth/authorize";
const GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token";
const GOOGLE_AUTHORIZE_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";
const STATE_COOKIE = "of";
const TEMPLATE_ID = /^[a-z0-9][a-z0-9_-]{0,63}$/i;

type Provider = "github" | "google";
/** What either provider has to say about the person once the code is exchanged. */
type SignedIn = { id: string; login: string; name: string | null; avatarUrl: string | null };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const origin = (request: Request, env: Env) =>
  (env.APP_ORIGIN || new URL(request.url).origin).replace(/\/+$/, "");

const sameOrigin = (request: Request, env: Env) =>
  request.headers.get("origin") === origin(request, env);

/** Only for responses that did not already set them (assets carry a CSP meta tag). */
function harden(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("x-content-type-options", "nosniff");
  headers.set("referrer-policy", "strict-origin-when-cross-origin");
  headers.set("strict-transport-security", "max-age=31536000; includeSubDomains");
  // frame-ancestors is header-only: a meta tag cannot express it. A route that
  // already set a stricter policy (the SVG endpoint) keeps its own.
  if (!headers.has("content-security-policy")) {
    headers.set("content-security-policy", "frame-ancestors 'none'");
  }
  return new Response(response.body, { status: response.status, headers });
}

function redirect(location: string, cookies: string[]): Response {
  const headers = new Headers({ location, "cache-control": "no-store" });
  for (const value of cookies) headers.append("set-cookie", value);
  return new Response(null, { status: 302, headers });
}

/** Where the provider sends the browser back; must match the console registration. */
const callbackUrl = (request: Request, env: Env, provider: Provider) =>
  provider === "github"
    ? `${origin(request, env)}/auth/callback`
    : `${origin(request, env)}/auth/google/callback`;

/** Store this attempt's state and PKCE verifier, then send the browser to the provider. */
async function beginFlow(request: Request, env: Env, provider: Provider): Promise<Response> {
  if (await overLimit(env, request, "login", 20, 600)) {
    return redirect(`${origin(request, env)}/login?error=busy`, []);
  }
  const clientId = provider === "github" ? env.GITHUB_CLIENT_ID : env.GOOGLE_CLIENT_ID;
  if (!clientId) return redirect(`${origin(request, env)}/login?error=off`, []);

  const state = randomHex(16);
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = base64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  const at = Math.floor(Date.now() / 1000);

  await env.DB.prepare("delete from oauth_flows where expires_at <= ?").bind(at).run();
  await env.DB.prepare(
    "insert into oauth_flows (state_hash, verifier, created_at, expires_at) values (?,?,?,?)",
  ).bind(await sha256(state), verifier, at, at + 600).run();

  const target = new URL(provider === "github" ? GITHUB_AUTHORIZE_URL : GOOGLE_AUTHORIZE_URL);
  target.searchParams.set("client_id", clientId);
  target.searchParams.set("redirect_uri", callbackUrl(request, env, provider));
  target.searchParams.set("state", state);
  target.searchParams.set("code_challenge", challenge);
  target.searchParams.set("code_challenge_method", "S256");
  if (provider === "github") {
    // Empty scope: the id, login and avatar come back from /user without asking
    // for email or repository access.
    target.searchParams.set("scope", "");
  } else {
    // Google always asks for scopes; the verified email gives the handle a name.
    target.searchParams.set("response_type", "code");
    target.searchParams.set("scope", "openid email profile");
    target.searchParams.set("prompt", "select_account");
  }

  return redirect(target.toString(), [setCookie(STATE_COOKIE, state, 600)]);
}

/** Exchange a one-use code for an access token; the token is dropped by the caller. */
async function accessToken(url: string, fields: Record<string, string>): Promise<string | null> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/x-www-form-urlencoded",
      "user-agent": "betterreadme",
    },
    body: new URLSearchParams(fields),
  }).catch(() => null);
  const parsed = response?.ok
    ? ((await response.json().catch(() => null)) as { access_token?: unknown } | null)
    : null;
  return typeof parsed?.access_token === "string" ? parsed.access_token : null;
}

async function githubSignIn(
  env: Env,
  request: Request,
  code: string,
  verifier: string,
): Promise<SignedIn | null> {
  const token = await accessToken(GITHUB_TOKEN_URL, {
    client_id: env.GITHUB_CLIENT_ID,
    client_secret: env.GITHUB_CLIENT_SECRET,
    code,
    redirect_uri: callbackUrl(request, env, "github"),
    code_verifier: verifier,
  });
  if (!token) return null;

  // The token is used once and dropped: nothing reads the account after sign-in.
  const userRes = await fetch("https://api.github.com/user", {
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${token}`,
      "user-agent": "betterreadme",
    },
  }).catch(() => null);
  if (!userRes?.ok) return null;
  const gh = (await userRes.json().catch(() => null)) as
    | { id?: unknown; login?: unknown; name?: unknown; avatar_url?: unknown }
    | null;

  const id = typeof gh?.id === "number" || typeof gh?.id === "string" ? String(gh.id) : "";
  const login = typeof gh?.login === "string" ? gh.login.slice(0, 39) : "";
  if (!/^\d+$/.test(id) || !login) return null;
  return {
    id,
    login,
    name: typeof gh?.name === "string" ? gh.name.slice(0, 80) : null,
    avatarUrl:
      typeof gh?.avatar_url === "string" && /^https:\/\//.test(gh.avatar_url)
        ? gh.avatar_url.slice(0, 300)
        : null,
  };
}

/** Google's OpenID userinfo, read directly after the exchange over TLS. */
async function googleSignIn(
  env: Env,
  request: Request,
  code: string,
  verifier: string,
): Promise<SignedIn | null> {
  const token = await accessToken(GOOGLE_TOKEN_URL, {
    client_id: env.GOOGLE_CLIENT_ID ?? "",
    client_secret: env.GOOGLE_CLIENT_SECRET ?? "",
    code,
    grant_type: "authorization_code",
    redirect_uri: callbackUrl(request, env, "google"),
    code_verifier: verifier,
  });
  if (!token) return null;

  const infoRes = await fetch(GOOGLE_USERINFO_URL, {
    headers: {
      accept: "application/json",
      authorization: `Bearer ${token}`,
      "user-agent": "betterreadme",
    },
  }).catch(() => null);
  if (!infoRes?.ok) return null;
  const info = (await infoRes.json().catch(() => null)) as
    | { sub?: unknown; email?: unknown; email_verified?: unknown; name?: unknown; picture?: unknown }
    | null;

  const sub = typeof info?.sub === "string" ? info.sub : "";
  if (!/^\d{1,40}$/.test(sub)) return null;
  // An address Google has not verified is not an identity it vouches for.
  if (typeof info?.email === "string" && info.email && info.email_verified !== true) return null;

  const email = typeof info?.email === "string" ? info.email : "";
  const local = email.split("@")[0] ?? "";
  return {
    // Prefixed, so a Google id can never collide with a GitHub numeric id.
    id: `google:${sub}`,
    login: local.replace(/[^a-z0-9._-]/gi, "").slice(0, 39) || "google-user",
    name: typeof info?.name === "string" ? info.name.slice(0, 80) : null,
    avatarUrl:
      typeof info?.picture === "string" && /^https:\/\//.test(info.picture)
        ? info.picture.slice(0, 300)
        : null,
  };
}

async function callback(request: Request, env: Env, provider: Provider): Promise<Response> {
  const url = new URL(request.url);
  const back = `${origin(request, env)}/login`;
  const expire = [setCookie(STATE_COOKIE, "", 0)];
  const fail = (reason: string) => redirect(`${back}?error=${reason}`, expire);

  const state = url.searchParams.get("state") ?? "";
  const code = url.searchParams.get("code") ?? "";
  const sent = cookie(request, STATE_COOKIE);
  // The cookie binds the callback to the browser that started it; the row makes
  // it single-use. Both must match.
  if (!state || !code || !sent || sent !== state) return fail("state");
  if (await overLimit(env, request, "callback", 30, 600)) return fail("busy");

  const stateHash = await sha256(state);
  const flow = await env.DB.prepare(
    "select verifier, expires_at as expiresAt from oauth_flows where state_hash = ?",
  )
    .bind(stateHash)
    .first<{ verifier: string; expiresAt: number }>();
  await env.DB.prepare("delete from oauth_flows where state_hash = ?").bind(stateHash).run();
  if (!flow || flow.expiresAt <= Math.floor(Date.now() / 1000)) return fail("expired");

  // A code is only redeemable by the provider that issued it, so a state
  // redeemed at the other provider's callback simply fails here.
  const signedIn =
    provider === "github"
      ? await githubSignIn(env, request, code, flow.verifier)
      : await googleSignIn(env, request, code, flow.verifier);
  if (!signedIn) return fail(provider === "github" ? "github" : "google");

  const at = Math.floor(Date.now() / 1000);
  await env.DB.prepare(
    `insert into users (id, login, name, avatar_url, created_at, last_seen_at) values (?,?,?,?,?,?)
       on conflict(id) do update set login = excluded.login, name = excluded.name,
         avatar_url = excluded.avatar_url, last_seen_at = excluded.last_seen_at`,
  ).bind(signedIn.id, signedIn.login, signedIn.name, signedIn.avatarUrl, at, at).run();

  const token = await startSession(env, signedIn.id);
  return redirect(`${origin(request, env)}/readme-builder?welcome=1`, [
    setCookie("sid", token, 30 * 24 * 60 * 60),
    setCookie(STATE_COOKIE, "", 0),
  ]);
}

async function authRoute(request: Request, env: Env, path: string): Promise<Response> {
  if (path === "/auth/login" && request.method === "GET") return beginFlow(request, env, "github");
  if (path === "/auth/callback" && request.method === "GET") return callback(request, env, "github");
  if (path === "/auth/google" && request.method === "GET") return beginFlow(request, env, "google");
  if (path === "/auth/google/callback" && request.method === "GET") {
    return callback(request, env, "google");
  }
  if (path === "/auth/logout") {
    if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
    if (!sameOrigin(request, env)) return json({ error: "Bad request." }, 403);
    await endSession(request, env);
    return new Response(null, { status: 204, headers: { "set-cookie": setCookie("sid", "", 0) } });
  }
  return json({ error: "Not found." }, 404);
}

async function body(request: Request): Promise<Record<string, unknown> | null> {
  if (!(request.headers.get("content-type") ?? "").startsWith("application/json")) return null;
  const text = await request.text();
  if (text.length > 8192) return null;
  try {
    const parsed: unknown = JSON.parse(text);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/** A config is a small, validated object: a template id plus a bounded JSON blob. */
function readConfig(input: Record<string, unknown> | null) {
  if (!input) return null;
  const templateId = typeof input.templateId === "string" ? input.templateId : "";
  if (!TEMPLATE_ID.test(templateId)) return null;
  const raw = input.config;
  const config = raw && typeof raw === "object" && !Array.isArray(raw) ? JSON.stringify(raw) : "{}";
  if (config.length > 4096) return null;
  const name = typeof input.name === "string" ? input.name.trim().slice(0, 80) : "";
  return { name: name || templateId, templateId, config };
}

async function apiRoute(request: Request, env: Env, path: string): Promise<Response> {
  // Public, unauthenticated: a README image tag cannot send a session cookie.
  if (path.startsWith("/api/svg/")) {
    return (await svgResponse(request, env, path)) ?? json({ error: "Not found." }, 404);
  }

  const profile = /^\/api\/profile\/([^/]+)$/.exec(path);
  if (profile) {
    return profileResponse(profile[1], env.GITHUB_TOKEN, clientKeyFrom(request.headers));
  }
  if (path === "/api/me") {
    if (request.method !== "GET") return json({ error: "Method not allowed." }, 405);
    const user = await requireUser(request, env);
    return user ? json({ user }) : json({ user: null }, 401);
  }

  const user = await requireUser(request, env);
  if (!user) return json({ error: "Sign in first." }, 401);

  if (path === "/api/account") {
    if (request.method !== "DELETE") return json({ error: "Method not allowed." }, 405);
    if (!sameOrigin(request, env)) return json({ error: "Bad request." }, 403);
    if (await overLimit(env, request, "save", 60, 600)) return json({ error: "Slow down." }, 429);
    await deleteUser(env, user.id);
    return new Response(null, { status: 204, headers: { "set-cookie": setCookie("sid", "", 0) } });
  }

  if (path === "/api/export") {
    if (request.method !== "GET") return json({ error: "Method not allowed." }, 405);
    const configs = await listConfigs(env, user.id);
    return new Response(
      JSON.stringify({ exportedAt: new Date().toISOString(), user, configs }, null, 2),
      {
        headers: {
          "content-type": "application/json; charset=utf-8",
          "cache-control": "no-store",
          "content-disposition": `attachment; filename="betterreadme-${user.login}.json"`,
        },
      },
    );
  }

  const one = /^\/api\/configs\/([0-9a-f-]{36})$/.exec(path);
  const mutation = request.method !== "GET";
  if (mutation && !sameOrigin(request, env)) return json({ error: "Bad request." }, 403);
  if (mutation && (await overLimit(env, request, "save", 60, 600))) {
    return json({ error: "Too many saves. Try again in a few minutes." }, 429);
  }

  if (path === "/api/configs") {
    if (request.method === "GET") return json({ configs: await listConfigs(env, user.id) });
    if (request.method === "POST") {
      const input = readConfig(await body(request));
      if (!input) return json({ error: "That config isn’t valid." }, 422);
      const created = await createConfig(env, user.id, input);
      return created ? json({ config: created }, 201) : json({ error: "You have too many configs." }, 409);
    }
    return json({ error: "Method not allowed." }, 405);
  }

  if (one) {
    const id = one[1];
    if (request.method === "DELETE") {
      return (await deleteConfig(env, user.id, id))
        ? new Response(null, { status: 204 })
        : json({ error: "Not found." }, 404);
    }
    if (request.method === "PATCH") {
      const input = readConfig(await body(request));
      if (!input) return json({ error: "That config isn’t valid." }, 422);
      return (await updateConfig(env, user.id, id, input))
        ? json({ ok: true })
        : json({ error: "Not found." }, 404);
    }
    return json({ error: "Method not allowed." }, 405);
  }

  return json({ error: "Not found." }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    if (path.startsWith("/auth/")) return harden(await authRoute(request, env, path));
    if (path.startsWith("/api/")) return harden(await apiRoute(request, env, path));
    return harden(await env.ASSETS.fetch(request));
  },
};
