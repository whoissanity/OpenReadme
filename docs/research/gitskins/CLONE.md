# GitSkins homepage — 1:1 rebuild notes

Source: <https://www.gitskins.com/> (captured 2026-11-25).
Local: `http://127.0.0.1:5173/` (Vite + React + TypeScript).

## How the clone is built

1. `tools/extract-source.mjs` pulls the real markup out of the captured SSR HTML:
   - the streamed page body inside `<div hidden id="S:0">` → `page-markup.html`
   - the body-level footer → `footer-markup.html`
2. `tools/html-to-jsx.mjs` converts that markup to `src/site/HomeMarkup.tsx`
   (attribute mapping, style-string → style object, void elements, boolean attributes).
3. `tools/extract-search-index.mjs` builds `src/data/catalog.ts` from the site's own
   `nav` and `landing-themes` chunks: 44 pages + 20 themes.
4. The source's nine compiled stylesheets are vendored in `src/source/` and imported in
   the captured order, so layout, type, colour and motion come from the real CSS.
5. Fonts (`Geist`, `Geist Mono`, `Space Grotesk`) and every local image/video were
   downloaded into `public/`, preserving the source paths (`/media/...`,
   `/portfolio-templates/...`, `/_next/static/media/...`).

Re-running the pipeline:

```bash
node tools/extract-source.mjs
node tools/html-to-jsx.mjs
node tools/extract-search-index.mjs
npm run build
```

## Measured parity at 1440×1000

Section tops and heights are identical to the source:

| Section | Source top / height | Clone top / height |
| --- | --- | --- |
| hero | 0 / 1000 | 0 / 1000 |
| how (`#how`) | 1000 / 1381 | 1000 / 1381 |
| templates (`#templates`) | 2381 / 731 | 2381 / 731 |
| features (`#features`) | 3112 / 1112 | 3112 / 1112 |
| community (`#community`) | 4224 / 1208 | 4224 / 1208 |
| pricing (`#pricing`) | 5433 / 903 | 5433 / 903 |
| faq (`#faq`) | 6335 / 809 | 6335 / 809 |
| final CTA | 7144 / 749 | 7144 / 749 |
| footer | 7893 / 647 | 7893 / 647 |
| document height | 8541 | 8541 |

Hero `h1`: source 92px / -4.14px tracking at top 291, left 270, width 891; clone 92px /
-4.14px at top 291, left 274, width 891 (4px left offset from the panel scrollbar).

## Search

The palette is the same feature described in `EVIDENCE.md`: one flat index, lowercase
`trim()` then `includes()`, index order preserved, arrow wrap-around, `Enter`, `Esc`,
`Ctrl/⌘+K`. The index is the site's real data (44 nav entries with their keywords,
20 themes with their descriptions), so `neon` returns the `Neon` theme exactly as the
source does.

## What is not 1:1 yet

- **Routes**: `/` and `/readme-builder` are cloned. Every other link points at
  `https://www.gitskins.com/...` (App.tsx intercepts the click).
- **Nav dropdowns / mobile menu**: rendered and styled, but their open/close state is
  not wired, because the source drives it from hydrated React state.
- **Scroll choreography**: the source's `HomeMotion` behaviours that depend on
  IntersectionObserver/scroll listeners (hero cover drift, reveal timing) are CSS-only
  here; static geometry matches, per-frame animation does not.
- **Hero/CTA form submit**: posts to the source, since the builders aren't cloned.
- **Palette index edge**: the source also indexes a few template cards (e.g.
  "Neon Skyline template"); this index covers nav entries and themes only.
- **Avatars**: GitHub avatar URLs are kept remote (one, `osimxon992-png.png`, is blocked
  by Chrome's ORB on both sites).

## README Studio — `/readme-builder`

The builder is a second page rather than a route into the homepage, so it was cloned
the same way: its own streamed markup, its own stylesheets, and its own data.

### How it is built

1. `docs/research/gitskins/rb-page-markup.html` is the page body from the streamed
   `S:0` block (`docs/research/gitskins/readme-builder.html`).
2. The live builder renders its template list from
   `GET /api/onboarding/templates?username=antfu` — 78 templates, each with its
   generated README markdown, theme, category, pricing, author, saves, likes and
   preview asset. That payload is the app's data store:
   `src/data/readme-templates.json`.
3. `tools/fetch-readme-builder.mjs` refreshes that payload and downloads every
   preview asset into `public/` (70 files: `/template-previews/*.webp`,
   `/media/template-covers/**`, `/showcase/*.gif`).
4. `src/data/readmeBuilder.ts` holds the filter/sort/related logic transcribed from
   the site's chunk: the 11 categories, 5 looks, colour swatches, 6 sorts, the theme
   family table, the accent-colour table, and the "More like this" scoring
   (theme family + colour + surface + category + pricing + section overlap).
5. `src/data/readmeCardMetrics.ts` holds the per-template card thumbnail heights
   captured from the live grid; card height is thumbnail + 82px (GitSkins) or
   +96px (community), which is the source's own formula.
6. `src/lib/markdown.ts` renders each template's markdown for the preview: raw HTML
   blocks pass through, headings/lists/quotes/fences/tables are converted, inline
   bold/italic/code/links/images are applied, and images get the preview document
   classes. `<source>` elements are dropped, as the source does.
7. Ten more stylesheets were vendored in `src/source/` (DirectTemplateBrowser,
   ProfilePublishPreview, templates, LikeButton, …) and imported in the page's
   captured order.

### Measured parity at 1440×1000

| Element | Source | Clone |
| --- | --- | --- |
| hero | 111 / 176 | 111 / 176 |
| profile bar | 287 / 78 | 287 / 78 |
| workspace | 379 / 3431 | 379 / 3431 |
| template panel | 379 / 1052 | 379 / 1052 |
| preview panel | 379 / 3431 | 379 / 3431 |
| template card (Showcase) | 253 (`--card-span: 262`) | 253 (`--card-span: 262`) |
| community card | 192 (`--card-span: 201`) | 192 (`--card-span: 201`) |
| README document | 2973 / 143 nodes | 2973 / 143 nodes |
| studio copy block | 3853 / 938 | 3853 / 938 |
| document height | 4791 | 4791 |

Filter counts match the catalog: 36 free, 20 animated, 24 community, 78 all,
0 reference. Search matches `label + description + category + author`. The default
selection is "Signature profile", and its "More like this" row is Holo Card,
Neon Skyline, Title Sequence, Code Pet, Aquarium, Mixtape — the same six as the
source.

### What is not 1:1 in the builder

- **Personalization**: the username form sends you to the source's builder with
  `?username=`; local previews stay on the Anthony Fu sample, because the markdown
  is generated server-side per profile.
- **Auth-gated actions**: "Use this template", "Import resume", "Find templates
  like my current README" and publish are inert or source-only.
- **URL state**: the source mirrors filters into `?mood=&colour=`; the clone keeps
  them in component state.
- **Saves/likes**: kept in `localStorage` and local state instead of an account.
