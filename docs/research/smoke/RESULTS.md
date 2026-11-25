# Phase 0 smoke test — results

Date: 2026-11-25
Asset: "Drafting Table" hero, 1200×400, light + dark
Files: `public/smoke/hero-{light,dark}.svg`, harness `public/smoke/harness.html`

## What was tested

| Assumption | Method | Result |
| --- | --- | --- |
| Base64 `@font-face` inside an SVG loaded as `<img>` actually renders | Pixel-diff the real SVG against an identical control with the embedded families removed from the font stack | **Pass** — 18,814 of 480,000 px differ (3.92%), mean channel delta 4.53. Text-only region, so the font is applied, not silently falling back |
| `<picture>` + `prefers-color-scheme` switches variants | CDP `Emulation.setEmulatedMedia`, read `img.currentSrc` | **Pass** — light → `hero-light.svg`, dark → `hero-dark.svg` |
| 1200×400 sheet scales to the column | `getBoundingClientRect` at 1280 and 375 | **Pass** — 1280×427 at 1280 wide, 375×125 at 375 wide, no crop |
| SVG is served with the right type | `curl -I` on the dev server | **Pass** — `200 image/svg+xml`, 64,912 bytes |
| GitHub renders the asset at all | push to `whoissanity/readme-smoke`, open github.com at 1280 and 375 in both themes | **Pass** — 4/4 shots, correct variant each time |
| `<picture>`/`<source media>` survive GitHub's sanitiser | read the `<article>` HTML GitHub serves | **Pass** — `<picture>`, `<source media="(prefers-color-scheme: dark)">` and the absolute dark `srcset` all kept verbatim |
| Embedded font survives the serving path | SHA-256 of the served bytes vs the local file | **Pass** — byte-identical, 64,912 bytes, `@font-face` + 29,720-char base64 present |
| Which URLs GitHub routes through camo | three URL forms for the same asset in one README, then read the emitted `src` | **Measured** — `raw.githubusercontent.com` and `github.com/<owner>/<repo>/raw/…` are not proxied; `cdn.jsdelivr.net` is |
| Embedded font survives **camo** | fetch the signed camo URL GitHub emitted and hash the bytes | **Pass** — `200 image/svg+xml`, 64,912 bytes, byte-identical, `@font-face` + 29,720-char base64 intact |

## Measurements

| Shot | Viewport | Rendered box | currentSrc | prefers-color-scheme |
| --- | --- | --- | --- | --- |
| 1280 light | 1280×440 | 1280×427 | hero-light.svg | light |
| 1280 dark | 1280×440 | 1280×427 | hero-dark.svg | dark |
| 375 light | 375×150 | 375×125 | hero-light.svg | light |
| 375 dark | 375×150 | 375×125 | hero-dark.svg | dark |

Captures: `docs/research/smoke/harness-{1280,375}-{light,dark}.png`
Machine report: `docs/research/smoke/report.json`

## GitHub half — live repo

Repo: <https://github.com/whoissanity/readme-smoke> (public, pushed 2026-11-25)
Capture tool: `node tools/readme-smoke/shoot-github.mjs`

| Shot | Viewport | Rendered box | natural | currentSrc | scheme |
| --- | --- | --- | --- | --- | --- |
| github-1280-light | 1280×900 | 838×279 | 1200×400 | hero-light.svg | light |
| github-1280-dark | 1280×900 | 838×279 | 1200×400 | **hero-dark.svg** | dark |
| github-375-light | 375×760 | 309×103 | 1200×400 | hero-light.svg | light |
| github-375-dark | 375×760 | 309×103 | 1200×400 | **hero-dark.svg** | dark |

Aspect ratio holds at 3.00:1 in every shot (838/279 = 3.004, 309/103 = 3.00), so
nothing is cropped. Without `width="100%"` GitHub's prose column would render the
sheet at its 1200 px natural width and force a horizontal scroll.

Captures: `docs/research/smoke/github-{1280,375}-{light,dark}.png`
Machine report: `docs/research/smoke/github-report.json`

### What GitHub actually serves

The sanitiser keeps the block exactly as written:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/whoissanity/readme-smoke/main/assets/hero-dark.svg?v=1">
  <img src="https://raw.githubusercontent.com/whoissanity/readme-smoke/main/assets/hero-light.svg?v=1" width="100%" alt="…">
</picture>
```

**For repository assets, camo is not in the path.** Zero
`camo.githubusercontent.com` URLs appear in the rendered `<article>` for the
`<picture>`/`<img>` form *or* for a control added to the same README using
Markdown syntax (`![]()`): both are emitted with the `raw.githubusercontent.com`
URL verbatim. The same holds for the `github.com/<owner>/<repo>/raw/…` form,
which GitHub leaves untouched and which 302-redirects to the raw host.

That is a statement about *those two hosts only* — it is not a claim that GitHub
has stopped proxying images. See the next section, where a third-party host does
get proxied.

What `raw.githubusercontent.com` returns for the asset:

```
HTTP/1.1 200 OK
Content-Type: image/svg+xml
Content-Length: 64912
X-Content-Type-Options: nosniff
Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; sandbox
Cache-Control: max-age=300
```

`sha256(raw bytes) == sha256(local file)` for both light and dark, so the
embedded `@font-face`, its base64 payload and all internal geometry arrive
exactly as authored — the `default-src 'none'` CSP is irrelevant because nothing
the SVG draws is external.

### Forcing camo (third-party host)

To exercise the proxy, the same README now references the same asset three ways
(the section is kept in the repo as `## Proxy test`):

| Reference | `src` GitHub emits |
| --- | --- |
| `raw.githubusercontent.com/…/assets/hero-light.svg?v=1` | unchanged, raw host |
| `github.com/<owner>/<repo>/raw/main/assets/hero-light.svg?v=1` | unchanged, `github.com` (302s to raw) |
| `cdn.jsdelivr.net/gh/<owner>/<repo>@main/assets/hero-light.svg` | **`camo.githubusercontent.com/af9b88c9…/68747470733a2f2f63646e2e6a7364656c6976722e6e6574…`** |

Fetching that signed camo URL with no credentials:

```
HTTP/1.1 200 OK                     (image/svg+xml)
bytes:            64,912  (= local file)
sha256:           identical to public/smoke/hero-light.svg
@font-face:       present, base64 woff2 payload 29,720 chars
prefix:           <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400"…
```

So camo re-serves the SVG **byte-for-byte**: the embedded font, its base64
payload and every geometry path survive the proxy, and the response keeps the
`image/svg+xml` type the browser needs.

Scope of this measurement: one 64,912-byte SVG, one third-party host (jsDelivr),
one asset path, fetched once. It says nothing about camo's size ceiling, its
cache TTL, its behaviour on very large or animated SVGs, or other CDNs — none of
which the templates depend on, since they reference their own repo's raw URLs.

## Reproduce

```bash
node tools/readme-smoke/build-hero.mjs   # writes public/smoke/*.svg + harness
node tools/readme-smoke/shoot.mjs        # exact-size, scheme-emulated captures
```

`shoot.mjs` drives Chrome over CDP because headless Chrome's `--force-dark-mode`
follows the OS theme only; CDP is the only reliable way to emulate both schemes.
The same script is the basis for the preview pipeline (1586×992 cards).

## Verdict

Phase 0's gate is **passed**: a generated 1200×400 SVG with a base64-embedded
font survives publication to GitHub, keeps its `@font-face`, and switches to its
dark variant through `<picture>` + `prefers-color-scheme` at both 1280 and 375.
Nothing in the pipeline needed a fallback.

Two consequences for the 30-template build:

1. Assets must be committed to the template's own repo and referenced by absolute
   `raw.githubusercontent.com` URL — that path is byte-exact and unproxied, so
   embedded fonts are safe. Hotlinking a third-party host is *not* a font risk
   (camo was measured re-serving the bytes intact), but it adds an external
   dependency and a second cache layer, so keep assets in the repo anyway.
2. Always set `width="100%"` on the `<img>` (and keep the 3:1 artwork ratio), or
   GitHub renders at natural width and the prose column scrolls sideways.

Size check: 65 KB per SVG — with two variants per world, a 30-template repo stays
well inside sensible limits (≈4 MB for all 60 assets).
