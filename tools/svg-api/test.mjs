/**
 * Tests for `/api/svg/...` and the markdown it advertises.
 *
 * Run against a local worker:
 *   node node_modules/wrangler/bin/wrangler.js dev --port 8787 --ip 127.0.0.1
 *   node tools/svg-api/test.mjs
 *
 * `BASE` overrides the origin (e.g. a deployed preview).
 */
const BASE = process.env.BASE || "http://127.0.0.1:8787";

let pass = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  if (ok) pass += 1;
  else failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
};

/* ------------------------------------------------------------------ *
 * 1. The copied snippet: every /sections/ URL becomes an API URL
 * ------------------------------------------------------------------ */
const { build } = await import("esbuild");
await build({
  entryPoints: ["src/lib/markdownUrls.ts"],
  bundle: true,
  format: "esm",
  outfile: ".rea-probe/markdownUrls.mjs",
  logLevel: "silent",
});
const { pathToFileURL } = await import("node:url");
const { resolve } = await import("node:path");
const { withAbsoluteUrls, withRenderedSections, withSvgApiUrls } = await import(
  pathToFileURL(resolve(".rea-probe/markdownUrls.mjs")).href
);

const sampleMarkdown = [
  '<picture>',
  '  <source media="(prefers-color-scheme: light)" srcset="/sections/pixel-room/room-light.svg?v=1" />',
  '  <img src="/sections/pixel-room/room-dark.svg?v=1" width="100%" alt="room" />',
  "</picture>",
  '<img src="/sections/pixel-room/card-0-dark.svg?v=1" width="49%" alt="card" />',
  '<sub>made with <a href="/readme-builder">ReadmeSkins</a></sub>',
].join("\n");

const api = withSvgApiUrls(sampleMarkdown, "pixel-room", {
  origin: "https://example.test",
  username: "octocat",
  theme: "github-dark",
});
check(
  "light source becomes an API url",
  api.includes(
    "srcset=\"https://example.test/api/svg/pixel-room/room.svg?username=octocat&theme=github-dark&v=1&mode=light\"",
  ),
);
check(
  "dark img becomes an API url",
  api.includes(
    "src=\"https://example.test/api/svg/pixel-room/room.svg?username=octocat&theme=github-dark&v=1&mode=dark\"",
  ),
);
check("zero-based card name survives", api.includes("/api/svg/pixel-room/card-0.svg?"));
check("no /sections/ path is left", !api.includes("/sections/"));

const absolute = withAbsoluteUrls(api, "https://example.test");
check("relative links become absolute", absolute.includes('href="https://example.test/readme-builder"'));
check("absolute URLs are not doubled", !absolute.includes("https://example.test/https://"));

const rendered = withRenderedSections(sampleMarkdown, "pixel-room", {
  "room-dark": "data:image/svg+xml;charset=utf-8,%3Csvg%2F%3E",
  "room-light": "data:image/svg+xml;charset=utf-8,%3Csvg%2F%3E",
  "card-0-dark": "data:image/svg+xml;charset=utf-8,%3Csvg%2F%3E",
});
check("preview swaps in data URIs", (rendered.match(/data:image\/svg\+xml/g) ?? []).length === 3);

/* ------------------------------------------------------------------ *
 * 2. Every world escapes a hostile profile
 * ------------------------------------------------------------------ */
const { ALL_WORLD_IDS, panelFor } = await import("../../tools/collections/panels-registry.mjs");

const hostile = {
  handle: 'a"><script>alert(1)</script>',
  name: 'A"B\'C<D>E&F',
  bio: '"><image href=x onerror=alert(1)>',
  location: "<svg onload=alert(1)>",
  company: "x' onmouseover='alert(1)",
  followers: 1,
  following: 1,
  totalRepos: 45,
  totalStars: 900,
  totalContributions: 400,
  contributions: 400,
  streak: 3,
  bestStreak: 9,
  weeks: Array.from({ length: 26 }, () => "4444444"),
  languages: [{ name: "<script>", color: "#fff", percentage: 100 }],
  pinnedRepos: [
    {
      name: 'repo"name<img src=x onerror=alert(2)>',
      description: '</svg>"><script>alert(3)</script>',
      stars: 5,
      forks: 5,
      language: '<b>"x\'y',
      url: "https://github.com/x/y",
      languageColor: null,
      homepage: null,
      pushedAt: "2026-01-01T00:00:00Z",
    },
  ],
};

/**
 * Strict XML well-formedness for the panels.
 *
 * Every attribute must be `name="value"` with no raw `<`, `>` or `"` inside the
 * value — that is what proves profile text cannot break out of an attribute.
 */
function malformed(svg) {
  const stack = [];
  let i = 0;
  while (i < svg.length) {
    const lt = svg.indexOf("<", i);
    if (lt === -1) break;
    const gt = svg.indexOf(">", lt);
    if (gt === -1) return "unterminated tag";
    const inner = svg.slice(lt + 1, gt);
    if (inner.startsWith("?") || inner.startsWith("!")) {
      i = gt + 1;
      continue;
    }
    const closing = inner.startsWith("/");
    const body = closing ? inner.slice(1) : inner;
    const name = /^([a-zA-Z][a-zA-Z0-9:-]*)/.exec(body)?.[1];
    if (!name) return `bad tag near "${inner.slice(0, 30)}"`;
    if (closing) {
      if (stack.pop() !== name.toLowerCase()) return `mismatched </${name}>`;
      i = gt + 1;
      continue;
    }
    const rest = body.slice(name.length);
    let pending = rest.replace(/\/$/, "");
    while (pending.trim()) {
      const attribute = /^\s+([a-zA-Z_:][a-zA-Z0-9_:.-]*)="([^"<>]*)"/.exec(pending);
      if (!attribute) return `<${name}> bad attribute near "${pending.slice(0, 40)}"`;
      if (/^on/i.test(attribute[1])) return `<${name}> event handler attribute`;
      pending = pending.slice(attribute[0].length);
    }
    if (!/\/$/.test(rest)) stack.push(name.toLowerCase());
    i = gt + 1;
  }
  return stack.length ? `unclosed <${stack[stack.length - 1]}>` : null;
}

let rendered2 = 0;
let biggest = 0;
let escapedQuotes = 0;
const unsafe = [];
const SAFE_TAGS = new Set([
  "svg", "style", "g", "rect", "path", "circle", "line", "text", "tspan", "defs",
  "clippath", "image", "polygon", "ellipse", "lineargradient", "radialgradient", "stop",
  "filter", "fegaussianblur", "mask", "use", "title", "desc", "pattern", "symbol",
]);
for (const id of ALL_WORLD_IDS) {
  for (const panel of ["hero", "about", "skills", "activity", "map", "room", "pass", "identity", "card-01", "card-1"]) {
    const entry = panelFor(id, panel);
    if (!entry) continue;
    for (const variant of ["dark", "light"]) {
      let svg;
      try {
        svg =
          entry.kind === "card"
            ? entry.cardKind === "card"
              ? entry.render(hostile.pinnedRepos[0], entry.index, hostile, "github-dark", variant)
              : entry.render(hostile.pinnedRepos[0], entry.index, "github-dark", variant)
            : entry.render(hostile, "github-dark", variant);
      } catch (error) {
        unsafe.push(`${id}/${panel}/${variant}: threw ${error.message}`);
        continue;
      }
      rendered2 += 1;
      biggest = Math.max(biggest, svg.length);
      if (!svg.startsWith("<svg")) unsafe.push(`${id}/${panel}/${variant}: not an svg`);
      // Injected text can only become markup by introducing a tag, so check the
      // tag names against what the builders actually draw.
      const tags = [...svg.matchAll(/<\/?([a-zA-Z][a-zA-Z0-9:-]*)/g)].map((m) => m[1].toLowerCase());
      const stray = tags.filter((tag) => !SAFE_TAGS.has(tag));
      if (stray.length) unsafe.push(`${id}/${panel}/${variant}: injected <${stray[0]}>`);
      const broken = malformed(svg);
      if (broken) unsafe.push(`${id}/${panel}/${variant}: ${broken}`);
      if (svg.includes("&quot;") || svg.includes("&apos;")) escapedQuotes += 1;
      if (/\bNaN\b|\[object Object\]|undefined/.test(svg)) {
        unsafe.push(`${id}/${panel}/${variant}: leaked a placeholder value`);
      }
    }
  }
}
check("hostile profile rendered across many panels", rendered2 > 100, `${rendered2} renders`);
check("no unescaped markup in any panel", unsafe.length === 0, unsafe.slice(0, 3).join(" | "));
check(
  "quotes in profile text are escaped, not raw",
  escapedQuotes > 0,
  `${escapedQuotes}/${rendered2} panels carry &quot; / &apos;`,
);
check("largest panel is under the 250 KB cap", biggest < 250 * 1024, `${biggest} bytes`);

/* ------------------------------------------------------------------ *
 * 3. The endpoint
 * ------------------------------------------------------------------ */
const get = async (path) => {
  const response = await fetch(`${BASE}${path}`);
  const body = await response.text();
  return { status: response.status, body, headers: response.headers };
};

// Every SVG we emit, on every path (hit, miss, placeholder, throttled), has to
// carry the same two protections.
const headerProblems = [];
const assertSvgHeaders = (response, label) => {
  const csp = response.headers.get("content-security-policy") ?? "";
  if (!csp.includes("default-src 'none'")) headerProblems.push(`${label}: csp "${csp}"`);
  if (!csp.includes("style-src 'unsafe-inline'")) headerProblems.push(`${label}: no style-src`);
  if (response.headers.get("x-content-type-options") !== "nosniff") headerProblems.push(`${label}: nosniff`);
  if (!(response.headers.get("content-type") ?? "").startsWith("image/svg+xml")) {
    headerProblems.push(`${label}: type ${response.headers.get("content-type")}`);
  }
  if (!response.body.startsWith("<svg")) headerProblems.push(`${label}: body is not svg`);
};

const good = await get("/api/svg/pixel-room/room.svg?username=antfu&mode=dark&theme=github-dark");
assertSvgHeaders(good, "served");
check("a real panel is served", good.status === 200 && good.body.startsWith("<svg"), `${good.status}`);
check("content type is image/svg+xml", good.headers.get("content-type")?.startsWith("image/svg+xml"));
check("no sniffing", good.headers.get("x-content-type-options") === "nosniff");
check(
  "restrictive CSP",
  (good.headers.get("content-security-policy") ?? "").includes("default-src 'none'"),
);
check("cache headers are set", (good.headers.get("cache-control") ?? "").includes("max-age="));
check("no script in the served panel", !/<script/i.test(good.body));

const unknownWorld = await get("/api/svg/not-a-world/room.svg?username=antfu");
check("unknown world is 404", unknownWorld.status === 404);
const unknownPanel = await get("/api/svg/pixel-room/not-a-panel.svg?username=antfu");
check("unknown panel is 404", unknownPanel.status === 404);

const badName = await get("/api/svg/pixel-room/room.svg?username=bad%3Cscript%3E");
check(
  "an invalid username gets a placeholder, not a crash",
  badName.status === 200 && badName.body.startsWith("<svg") && badName.headers.get("x-svg-error") === "username",
);

const missing = await get("/api/svg/pixel-room/room.svg?username=this-user-does-not-exist-zz9");
check(
  "an unknown GitHub user gets a placeholder",
  missing.status === 200 && missing.body.startsWith("<svg") && missing.headers.get("x-svg-error") === "missing",
);

const first = await get("/api/svg/night-line/map.svg?username=antfu&mode=light&theme=forest");
assertSvgHeaders(first, "cache miss");
const again = await get("/api/svg/night-line/map.svg?username=antfu&mode=light&theme=forest&v=42&junk=1");
assertSvgHeaders(again, "cache hit");
check("unknown params are ignored", again.status === 200 && again.body === first.body);
check("second view is a cache hit", again.headers.get("x-svg-cache") === "hit");

// `v` exists to bust camo, not our cache: once the plain URL is warm, every `v`
// must land on that single entry. Idempotent across runs.
const warm = await get("/api/svg/night-line/map.svg?username=antfu&mode=dark&theme=sunset");
const vOne = await get("/api/svg/night-line/map.svg?username=antfu&mode=dark&theme=sunset&v=1");
const vTwo = await get("/api/svg/night-line/map.svg?username=antfu&mode=dark&theme=sunset&v=2");
check(
  "v is not part of the cache key",
  vOne.headers.get("x-svg-cache") === "hit" &&
    vTwo.headers.get("x-svg-cache") === "hit" &&
    vOne.body === warm.body &&
    vTwo.body === warm.body,
  `${warm.headers.get("x-svg-cache")}/${vOne.headers.get("x-svg-cache")}/${vTwo.headers.get("x-svg-cache")}`,
);
assertSvgHeaders(vOne, "v query");

const light = await get("/api/svg/night-line/map.svg?username=antfu&mode=light&theme=forest");
const dark = await get("/api/svg/night-line/map.svg?username=antfu&mode=dark&theme=forest");
check("light and dark are different panels", light.body !== dark.body);

const themed = await get("/api/svg/night-line/map.svg?username=antfu&mode=dark&theme=neon");
check("a known theme changes the art", themed.body !== dark.body);
const badTheme = await get("/api/svg/night-line/map.svg?username=antfu&mode=dark&theme=%3Cscript%3E");
assertSvgHeaders(badTheme, "theme fallback");
assertSvgHeaders(badName, "invalid username");
assertSvgHeaders(missing, "unknown user");
check("an unknown theme falls back", badTheme.status === 200 && badTheme.body.startsWith("<svg"));

// A burst of never-seen handles must trip the per-IP quota. The quota lives in
// isolate memory, so a burst can land on more than one isolate; retry once after
// the one-minute window and require it to trip at least once.
const burstHandles = (round) =>
  Array.from({ length: 60 }, (_, index) =>
    get(`/api/svg/night-line/map.svg?username=zzburst${round}x${index}&mode=dark&theme=forest`),
  );
let burst = await Promise.all(burstHandles(1));
let limited = burst.filter((r) => r.headers.get("x-svg-error") === "rate-limited").length;
if (limited === 0) {
  await new Promise((done) => setTimeout(done, 61_000));
  burst = await Promise.all(burstHandles(2));
  limited = burst.filter((r) => r.headers.get("x-svg-error") === "rate-limited").length;
}
check("rate limit triggers under a burst", limited > 0, `${limited}/60 limited`);
check("every response is still an SVG", burst.every((r) => r.body.startsWith("<svg")));
burst.forEach((response, index) => assertSvgHeaders(response, `burst ${index}`));
check(
  "csp and nosniff on every svg path",
  headerProblems.length === 0,
  headerProblems.slice(0, 3).join(" | "),
);

console.log(`\n${pass} passed, ${failures.length} failed`);
for (const failure of failures) console.log(`FAIL ${failure}`);
process.exit(failures.length ? 1 : 0);
