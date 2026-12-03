# Security audit — readmeskins / "BetterReadme"

Repo: `D:\Gitskins` · ref `7f01cee` (worktree dirty) · 2026-12-01
Skill: `security-audit` (Cloudflare). Scope: **network / auth / user-data surfaces only**
(the §2 guardrail set), not a full six-phase codebase audit.

## What was reviewed

| Surface | Path |
| --- | --- |
| GitHub profile proxy (shared handler) | `src/server/githubProfile.ts` |
| Proxy adapters | `api/profile/[user].ts` (Vercel Edge), `functions/api/profile/[user].ts` (Pages), Vite dev middleware in `vite.config.ts` |
| Client profile loader + cache | `src/lib/githubProfile.ts` |
| README renderer → `innerHTML` | `src/lib/markdown.ts`, `src/components/PreviewPanel.tsx`, `src/pages/ReadmeBuilder.tsx` |
| Generated panel SVGs | `src/lib/renderSections.ts`, `tools/collections/*`, `tools/section-kit/helpers.mjs` |
| Secret handling | `.gitignore`, git history, `crawl4ai-bridge/server.js`, tracked logs |

Method: source review only. No target code executed, no deployed endpoint or provider
contacted — the sandbox controls the audit skill requires (no-network, scratch-only, resource
limits) are not available on this host, so every execution-dependent claim is marked
**needs validation** rather than confirmed.

## Findings

### 1. Rate-limit identity comes from the spoofable head of `X-Forwarded-For` — **needs validation**
`clientKeyFrom` takes `x-forwarded-for.split(",")[0]` (`src/server/githubProfile.ts:52`) and
that value keys the 30 req/min bucket (`:64-78`). Behind a proxy that *appends* the real client
IP to a client-supplied header, the leftmost entry is attacker-chosen, so the quota is bypassed
by rotating the header — the cost lands on the deployment's `GITHUB_TOKEN` quota, and every
other visitor then gets the 429 fallback.

Blocked fact: how the selected host sets `x-forwarded-for`. Cloudflare replaces it with the
client IP (safe); Vercel's behaviour with a pre-existing header is not established from source.

Validation plan (owner-observed, no probing of others): send the proxy request with
`X-Forwarded-For: 1.1.1.1` 31 times and again with `X-Forwarded-For: 2.2.2.2`; if the second
run is not 429, the bucket is attacker-keyed. Fix at the last trusted point: prefer
`cf-connecting-ip` / platform-provided address, else the **last** XFF hop, and fall back to a
single shared bucket rather than `"unknown"`.

### 2. Renderer passes raw HTML through to `dangerouslySetInnerHTML` — **hardening, not reachable today**
`htmlBlock`/`inlineHtmlAware` (`src/lib/markdown.ts:60-70`) deliberately keep tags, and
`renderReadme` output goes straight into `dangerouslySetInnerHTML` (`src/components/PreviewPanel.tsx:148`).
There is no sanitizer.

Today that is safe only because the input is repository-owned template markdown. The data model
already carries `source: "community"` templates (`src/data/readmeBuilder.ts`, rendered at
`src/components/TemplatePanel.tsx`/`TemplateCard.tsx`), and template markdown is produced by
scraping a third party (`scripts/scrape-*.mjs` → `src/data/readme-templates.json`). Any of
these becoming user-submitted or live-fetched turns this into stored XSS on the site origin
(the preview of *every* visitor, not just the submitter).

Smallest fix when that path is wired: sanitize at the one boundary (`renderReadme` output) with
an allowlist of the tags the templates actually use, dropping all `on*` attributes, `style`,
`<script>`, `<iframe>`, `<object>`, and `javascript:`/`data:` URLs outside `<img src>`. Until
then, treat "community templates" as untrusted input in review.

### 3. No security headers, no CSP — **hardening**
`index.html` sets none, and the proxy responses add only `content-type`/`cache-control`. With
finding 2's raw-HTML rendering, a CSP is the cheap backstop that would stop any missed injection
from executing. Suggested minimum: `default-src 'self'; img-src 'self' data: https:;
script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`.

### 4. Proxy responses are publicly cacheable and the endpoint is unauthenticated — **informational**
`cache-control: public, max-age=900` on every success (`src/server/githubProfile.ts:117`) and
404s for 300 s. The bodies are public GitHub data only (name, bio, repos), so this is not a
disclosure; the only cost is that the endpoint is a free GitHub reader for anyone. Accepted
trade-off for a no-sign-in preview tool; worth a `Vary`-free re-check if the token ever reads
private data.

### 5. Tracked files that `.gitignore` already excludes — **informational, no secret found**
`.rea-probe/gateway.log`, `.rea-probe/rea-gateway.json`, `.rea-probe/package*.json` and
`dev.log` are tracked while `.gitignore` lists them (added after the commit), so the ignore rule
does nothing for them. Checked for token patterns (`ghp_`, `github_pat_`, `sk-`, `Bearer`,
`*_API_KEY=`): none present.

## Checked and found sound

- **No secrets in git.** `.env` and `crawl4ai-bridge/.env` exist, are ignored (`.gitignore:12`),
  and never appear in `git log --all -- .env`. No `ghp_`/`github_pat_`/`sk-`/`AKIA` pattern in
  any tracked file. The Crawl4AI key is read from env/`.env` at runtime, never hardcoded
  (`crawl4ai-bridge/server.js:20-40`), and the bridge speaks stdio only — keep it that way, it
  is an unauthenticated forwarder for every upstream tool call.
- **No SSRF / path traversal** in the proxy: the handle is matched against
  `/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i` before use and then `encodeURIComponent`-ed into a
  fixed `api.github.com` URL (`src/server/githubProfile.ts:80-83, 105-108`). A rejected handle
  never reaches `fetch`.
- **No reflected XSS in errors.** The 404 message interpolates the (already validated) handle
  into JSON, and the client renders it as a text node (`src/pages/ReadmeBuilder.tsx` error `<small>`).
- **Profile text → markdown is escaped** at one boundary (`safeText`/`safeUrl`/`escapeAttr`,
  `src/lib/markdown.ts:262-275`), and `personaliseReadme` has no caller yet, so its paths are
  dormant. Re-check it when it is wired.
- **Generated SVG panels escape their text.** Every builder funnels strings through
  `text()`/`open()` which apply `escapeXml` (`tools/collections/_scene.mjs:84-100`,
  `tools/section-kit/helpers.mjs:105`), and `avatarClip`/`pictureHtml` escape URLs. A hostile
  repo name or bio therefore cannot inject markup into the panel; the panel is additionally
  inlined as an `encodeURIComponent`-ed `data:` URI in `<img src>`, where scripts do not run.
- **Client storage holds public data only** — cached profiles and saved template ids; no token
  ever reaches the browser (`vite.config.ts` reads `GITHUB_TOKEN` server-side and never `define`s it).

## Non-security blocker found on the way

`npx tsc --noEmit` fails: `src/pages/ReadmeBuilder.tsx:269` passes `sections` to `PreviewPanel`,
whose `Props` do not declare it (TS2322). `npm run build` cannot pass until that prop is declared
or the pass-through removed.

## Coverage gaps (not reviewed)

- No execution-based validation at all (sandbox unavailable) — findings 1 and 2 are source-traced only.
- `docs/` (156 scraped third-party files incl. minified bundles), `export/`, `public/` (1460 assets)
  were not reviewed; they are build/research artifacts, but `export/` should be checked for
  accidental data inclusion before it is ever published.
- `scripts/scrape-*.mjs` were only skimmed (they drive Playwright at build time, not runtime).
- No dependency audit (`package-lock.json` untouched; runtime deps are react/react-dom + Vite toolchain).

*Skipped: the six-phase ledger/JSON artifacts — this is a scoped surface review. Not checked:
anything requiring execution or a deployed environment.*
