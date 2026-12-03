-- Apply with: npx wrangler d1 execute betterreadme --remote --file=migrations/0001_init.sql
-- The users table is keyed by GitHub's numeric id, so a renamed handle keeps its account.
create table users (
  id text primary key,
  login text not null,
  name text,
  avatar_url text,
  created_at integer not null,
  last_seen_at integer not null
);

-- Only the SHA-256 of the cookie token is stored, so a database dump cannot be replayed.
create table sessions (
  token_hash text primary key,
  user_id text not null references users(id) on delete cascade,
  created_at integer not null,
  expires_at integer not null,
  seen_at integer not null
);
create index sessions_user on sessions(user_id);

create table readme_configs (
  id text primary key,
  user_id text not null references users(id) on delete cascade,
  name text not null,
  template_id text not null,
  config text not null,
  created_at integer not null,
  updated_at integer not null
);
create index readme_configs_user on readme_configs(user_id, updated_at);

-- One row per sign-in attempt: the PKCE verifier and a hash of the state value.
create table oauth_flows (
  state_hash text primary key,
  verifier text not null,
  created_at integer not null,
  expires_at integer not null
);

-- Fixed-window counters keyed by a salted hash of the client IP.
create table throttle (
  key text primary key,
  window_start integer not null,
  count integer not null
);
