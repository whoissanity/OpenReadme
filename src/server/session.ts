/**
 * Sessions, cookies and the only data-access layer.
 *
 * D1 has no row-level security, so every query below takes the user id from a
 * verified session and filters on it — never from a request body or a URL.
 */
export type D1Stmt = {
  bind(...values: unknown[]): D1Stmt;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
};

export type DB = {
  prepare(sql: string): D1Stmt;
  batch(statements: D1Stmt[]): Promise<unknown>;
};

export type Env = {
  DB: DB;
  ASSETS: { fetch(request: Request): Promise<Response> };
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  GITHUB_TOKEN?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  THROTTLE_SALT: string;
  APP_ORIGIN?: string;
};

export type User = { id: string; login: string; name: string | null; avatarUrl: string | null };

export type Config = { id: string; name: string; templateId: string; config: unknown; updatedAt: number };

const SESSION_SECONDS = 30 * 24 * 60 * 60;
const MAX_CONFIGS = 100;
const encoder = new TextEncoder();
const now = () => Math.floor(Date.now() / 1000);

export async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function randomHex(bytes = 32): string {
  return [...crypto.getRandomValues(new Uint8Array(bytes))]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/** Base64url without padding, as PKCE and GitHub's token endpoint expect. */
export function base64url(bytes: ArrayBuffer | Uint8Array): string {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  return btoa(String.fromCharCode(...view))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function cookie(request: Request, name: string): string | null {
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=") || null;
  }
  return null;
}

export function setCookie(name: string, value: string, maxAge: number): string {
  return `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export async function requireUser(request: Request, env: Env): Promise<User | null> {
  const token = cookie(request, "sid");
  if (!token) return null;
  const row = await env.DB.prepare(
    `select u.id as id, u.login as login, u.name as name, u.avatar_url as avatarUrl, s.seen_at as seenAt
       from sessions s join users u on u.id = s.user_id
      where s.token_hash = ? and s.expires_at > ?`,
  )
    .bind(await sha256(token), now())
    .first<User & { seenAt: number }>();
  if (!row) return null;
  // One write per hour per session, so a page load does not cost a row write.
  if (now() - row.seenAt > 3600) {
    await env.DB.prepare("update sessions set seen_at = ? where token_hash = ?")
      .bind(now(), await sha256(token))
      .run();
  }
  return { id: row.id, login: row.login, name: row.name, avatarUrl: row.avatarUrl };
}

export async function startSession(env: Env, userId: string): Promise<string> {
  const token = randomHex();
  const at = now();
  await env.DB.batch([
    env.DB.prepare("delete from sessions where expires_at <= ?").bind(at),
    env.DB.prepare(
      "insert into sessions (token_hash, user_id, created_at, expires_at, seen_at) values (?,?,?,?,?)",
    ).bind(await sha256(token), userId, at, at + SESSION_SECONDS, at),
  ]);
  return token;
}

export async function endSession(request: Request, env: Env): Promise<void> {
  const token = cookie(request, "sid");
  if (!token) return;
  await env.DB.prepare("delete from sessions where token_hash = ?").bind(await sha256(token)).run();
}

/**
 * Fixed-window counter per client IP. Read-then-write, so two requests in the
 * same instant can each pass: acceptable for login spam, which is slow anyway.
 * shortcut: shared counters across colos are approximate; upgrade to a Durable
 * Object or Cloudflare rate limiting if a real attack appears.
 */
export async function overLimit(
  env: Env,
  request: Request,
  bucket: string,
  max: number,
  windowSeconds: number,
): Promise<boolean> {
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  const key = `${bucket}:${await sha256(`${env.THROTTLE_SALT ?? ""}:${ip}`)}`;
  const at = now();
  const start = at - windowSeconds;
  await env.DB.batch([
    env.DB.prepare("delete from throttle where window_start <= ?").bind(start - 3600),
    env.DB.prepare(
      `insert into throttle (key, window_start, count) values (?, ?, 1)
         on conflict(key) do update set
           count = case when throttle.window_start <= ? then 1 else throttle.count + 1 end,
           window_start = case when throttle.window_start <= ? then ? else throttle.window_start end`,
    ).bind(key, at, start, start, at),
  ]);
  const row = await env.DB.prepare("select count from throttle where key = ?")
    .bind(key)
    .first<{ count: number }>();
  return (row?.count ?? 0) > max;
}

export async function listConfigs(env: Env, userId: string): Promise<Config[]> {
  const { results } = await env.DB.prepare(
    "select id, name, template_id as templateId, config, updated_at as updatedAt from readme_configs where user_id = ? order by updated_at desc",
  )
    .bind(userId)
    .all<{ id: string; name: string; templateId: string; config: string; updatedAt: number }>();
  return results.map((row) => ({
    id: row.id,
    name: row.name,
    templateId: row.templateId,
    config: safeParse(row.config),
    updatedAt: row.updatedAt,
  }));
}

function safeParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

export async function createConfig(
  env: Env,
  userId: string,
  input: { name: string; templateId: string; config: string },
): Promise<Config | null> {
  const { results } = await env.DB.prepare(
    "select count(*) as total from readme_configs where user_id = ?",
  )
    .bind(userId)
    .all<{ total: number }>();
  if ((results[0]?.total ?? 0) >= MAX_CONFIGS) return null;
  const id = crypto.randomUUID();
  const at = now();
  await env.DB.prepare(
    "insert into readme_configs (id, user_id, name, template_id, config, created_at, updated_at) values (?,?,?,?,?,?,?)",
  )
    .bind(id, userId, input.name, input.templateId, input.config, at, at)
    .run();
  return { id, name: input.name, templateId: input.templateId, config: safeParse(input.config), updatedAt: at };
}

export async function updateConfig(
  env: Env,
  userId: string,
  id: string,
  input: { name: string; config: string },
): Promise<boolean> {
  const result = await env.DB.prepare(
    "update readme_configs set name = ?, config = ?, updated_at = ? where id = ? and user_id = ?",
  )
    .bind(input.name, input.config, now(), id, userId)
    .run();
  return changed(result);
}

export async function deleteConfig(env: Env, userId: string, id: string): Promise<boolean> {
  const result = await env.DB.prepare("delete from readme_configs where id = ? and user_id = ?")
    .bind(id, userId)
    .run();
  return changed(result);
}

function changed(result: unknown): boolean {
  const meta = (result as { meta?: { changes?: number } } | undefined)?.meta;
  return typeof meta?.changes === "number" ? meta.changes > 0 : true;
}

export async function deleteUser(env: Env, userId: string): Promise<void> {
  // Explicit deletes rather than trusting the foreign key, so the account really goes.
  await env.DB.batch([
    env.DB.prepare("delete from sessions where user_id = ?").bind(userId),
    env.DB.prepare("delete from readme_configs where user_id = ?").bind(userId),
    env.DB.prepare("delete from users where id = ?").bind(userId),
  ]);
}
