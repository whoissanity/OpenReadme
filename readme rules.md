# README Rules — what GitSkins PRO templates actually do

A measured study of the 42 paid ("PRO") README templates served by
`/readme-builder`, written as a rulebook you can build against.

- Measured: **2026-11-26**
- Sources: `GET /api/onboarding/templates?username=antfu` captured to
  `docs/research/gitskins/rb-templates.json` (78 templates, full markdown),
  plus **32 distinct live `/api/section/*` SVGs** (33 fetches) from
  `www.gitskins.com`.
- Scope: the **42 paid templates**. The 36 free templates are used only as a
  control group (§10).
- Companion file: `docs/research/gitskins/PRO-STUDY.md` (the first pass; its
  word counts include `alt` text, which inflates them by ~10 words/template.
  The numbers here are the canonical ones — see §0.2).

---

## 0. Method, definitions, honest limits

### 0.1 What was measured

| layer | how |
| --- | --- |
| markdown (all 78) | parsed from the captured payload; every count below is exhaustive, not sampled |
| `sections[]` metadata | same payload (`{id, type}` per section) |
| rendered SVG (32 endpoints) | fetched live, then grepped for `@keyframes`, `animation:`, `prefers-reduced-motion`, `width`/`height`, element tags, byte size |
| preview assets (42 paid) | scanned `public/template-previews/*` for `ANIM`/`ANMF` WebP chunks and GIF headers |

### 0.2 Definitions (so the numbers mean something)

- **visible words** — the markdown with *all* HTML tags removed (that includes
  `alt="..."` and `aria-label="..."`, which live inside tags), image syntax and
  link URLs removed, then split on whitespace. This is what a human *reads as
  text* when the images fail to load.
- **visible numbers** — `\d[\d,.]*` on the same cleaned string.
- **data params** — query parameters that carry data rather than presentation:
  `items`, `r`, `i`, `repos`, `label`, `style`, `color`, `avatar`.
- **endpoint** — a distinct `/api/section/<name>` path in the markdown.
- **animated** — the payload's own `animated: true` flag (not inferred).
- **loop** — one `animation:` shorthand rule. Every sampled SVG contains exactly
  one `animation:none!important` line (the reduced-motion kill switch), so
  `loops = animation: rules − 1`.

### 0.3 Limits — read these before quoting

- The markdown layer is a **full census**. The SVG internals are a **sample of
  32 of ~200 endpoints** across 22 worlds. Timings are exact for those 32.
- Motion is verified from the **CSS inside the SVG**, not by rendering it in a
  browser. No screenshot or headless render was used to confirm that the
  animation looks right, only that the keyframes and animation rules exist and
  are wired to element selectors.
- "PRO" here means `pricing !== "free"` in the payload. The builder labels vary
  (`paid`, `pro`), so pricing is the only reliable discriminator.

---

## 1. The population

| | paid | free |
| --- | --- | --- |
| templates | **42** | **36** |
| creative / technical / open-source / recruiter | 29 / 7 / 6 / 0 | 10 / 15 / 3 / 8 |
| theme `github-dark` | 31 (74%) | 20 |
| theme `aurora` / `neon` / `matrix` / `midnight` | 6 / 2 / 2 / 1 | 0 / 9 / 0 / 1 |
| theme `satan` / `zen` | 0 | 4 / 2 |
| `animated: true` | **20 (48%)** | **0** |
| `previewMode: full-readme` | 25 | 4 |
| `previewMode: section-stack` | 17 | 32 |
| avg saves | 10.9 | 12.1 |
| avg likes | 0.0 | 1.2 |

Three facts fall out immediately:

1. **`satan` and `zen` never appear in PRO.** Every dark-gimmick skin is free.
   PRO is 74% `github-dark` — the paid tier is not selling colour, it is selling
   *scenes*.
2. **Animated is a paid-only feature.** 20/42 paid, 0/36 free. It is the single
   cleanest product boundary in the whole catalogue.
3. **PRO is not more popular.** Paid saves 10.9 vs free 12.1, and free actually
   gathers likes (1.2 vs 0.0). Paid templates are showcases, not the templates
   people fork most.

---

## 2. One price tag, three different products

The 42 paid templates are not variations of one idea. They split cleanly by
markdown structure into:

| family | n | chars | `<img>` | `<picture>` | visible words | visible nums | endpoints | sections | animated | full-readme | avg saves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **World** — bespoke endpoints, drawn data | 25 | 2,690 | 6.2 | 5.8 | **23.7** | **0.6** | 4.9 | 6.3 | **19** | 24 | 9.0 |
| **Editorial** — generic endpoints + prose | 8 | 5,874 | 10.3 | 3.8 | **132** | **8.8** | 5.5 | 6.8 | 1 | 1 | 20.3 |
| **Person showcase** — `showcase-*` mirrors | 9 | 1,365 | 5.2 | **0** | **0** | **0** | 5.1 | 5.2 | **0** | 0 | 7.7 |

- **World (25):** `pixel-studio`, `contribution-city`, `repo-galaxy`,
  `holo-card`, `neon-skyline`, `signal-run`, `title-sequence`, `code-pet`,
  `aquarium`, `mixtape`, `solar-system`, `commit-metro`, `stock-ticker`,
  `retro-tv`, `arcade`, `year-in-slides`, `bar-chart-race`, `living-scene`,
  `project-map`, `character-sheet`, `neofetch`, `data-story`, `designed-page`,
  `magazine`, plus the community remix `…city-edition-9udn`.
- **Editorial (8):** `showcase`, `wow`, `aura`, `neon-circuit`, `space-shooter`,
  `oss`, `signature-cap-tip`, `terminal`. (Yes: the template whose id is exactly
  `showcase` is editorial, not part of the `showcase-*` family.)
- **Person showcase (9):** `showcase-mdfarid01`, `-arcade-trail`, `-game-night`,
  `-aurora-signal`, `-marcizhu`, `-kentcdodds`, `-gaearon`, `-sindresorhus`,
  `-torvalds`.

The paid tier is 60% worlds, 19% essays, 21% profile mirrors. **The 9 mirrors are
the weakest product in it**: paid, 0 words, 0 dark/light pairs, 0 preview
assets — they give strictly less than a free template (§11.7).

---

## 3. The information budget (the central finding)

Averages per template:

| metric | paid | free | ratio |
| --- | --- | --- | --- |
| markdown chars | 3,013 | 3,299 | 0.91× |
| `<img>` | 6.8 | 6.1 | 1.1× |
| `<picture>` (dark/light pair) | **4.2** | **0.3** | 14× |
| `alt` attributes | 6.8 | 4.6 | 1.5× |
| **visible words** | **39.3** | **106.4** | **0.37×** |
| **visible numbers** | **2.0** | **7.4** | **0.27×** |
| data params in URLs | **29.6** | **7.9** | **3.7×** |
| outbound links | **1.3** | **6.7** | 0.19× |
| `sections[]` | 6.1 | 5.3 | 1.15× |

Device counts (templates using them, paid of 42 vs free of 36):

| device | paid | free |
| --- | --- | --- |
| `<img>` at all | 42 | 33 |
| `<picture>` | 27 | 4 |
| `<table>` (22 vs 27 blocks) | 8 | 19 |
| shields-style badges | **2** | **17** |
| `<details>` (2 vs 20 blocks) | 2 | 7 |
| `<sub>` captions (107 vs 110 blocks) | 31 | 36 |
| `<pre>` / `<code>` | 1 / 5 | 3 / 6 |
| `<h2>` headings | 5 | 1 |
| `<blockquote>` | 1 | 0 |
| `<div align="center">` | 8 | 15 |

### 3.1 The inversion

Free is **text-first**: badges, tables, collapsible `<details>`, prose,
7 links per template. PRO is **render-first**: 3.7× more data in URL
parameters, 14× more dark/light pairs, 63% fewer words, 73% fewer numbers, 81%
fewer links.

PRO gives **more information** than free — every repository as its own card,
every language with a percentage, streak + best + year, 26 weeks of
contributions — but almost none of it is selectable text. It lives inside the
SVG. A paid template is an **image manifest**, not content.

That is the trade, and it has a real cost:

- Search engines and screen readers only receive `alt` and `aria-label`.
- A user who copies the markdown gets URLs, not content.
- If the API is down, a paid README becomes a page of broken-image icons with
  one-line alts; a free README still reads.

### 3.2 The text that *does* survive carries data

The paid templates are careful about the strings that remain. `aria-label`
inside the SVG is used as a compact second data layer:

```
Linus Torvalds's year as a neon skyline: a tower per week, 4,052 contributions
Billboards: C 98%, Assembly 1%
39-day streak, best 104 days, 4,052 contributions this year
Linus Torvalds: level 20 C Warlock; STR 20 (4,043 commits), DEX 3 (1 pull requests), …
```

And the markdown `alt` is not decoration either:

```
alt="linux: Linux kernel source tree"
alt="Languages: C, Assembly, Rust, Shell, Python, Makefile"
alt="The last 26 weeks of contributions, the streak and the year"
```

Every single paid template has an `alt` on its `<img>`. Exactly 1 of the 42 has
an empty `alt=""`. This is a deliberate layer, not an afterthought.

### 3.3 What data a paid template surfaces (the ceiling)

A fully-built world exposes, for one username:

- identity: name, role, location, avatar, current repo, one-line bio
- portfolio: 4 repositories — name, description, language, stars, forks, link
- skills: top 6 languages with integer percentages
- activity: 26 weeks of contributions, current streak, best streak, year total
- social: GitHub plus whichever links were configured
- meta: theme, section count, caption voice

…and zero of that arrives as markdown text except repo names/descriptions in the
editorial family.

---

## 4. Anatomy of a world, line by line

`neon-skyline` is the canonical world (paid, `github-dark`, creative,
`full-readme`, animated, 5 endpoints, 6.3 sections). Its metadata:

```json
"pricing": "paid", "theme": "github-dark", "category": "creative",
"previewMode": "full-readme", "animated": true,
"previewAsset": "/template-previews/neon-skyline.webp?v=3",
"sections": [
  {"id":"neon-main","type":"header"},
  {"id":"neon-about","type":"about"},
  {"id":"neon-projects","type":"projects"},
  {"id":"neon-stack","type":"skills"},
  {"id":"neon-log","type":"heatmap"},
  {"id":"neon-connect","type":"connect"},
  {"id":"neon-footer","type":"custom"}
]
```

Its markdown, reduced to structure:

```md
<picture>
  <source media="(prefers-color-scheme: light)"
          srcset="https://www.gitskins.com/api/section/neon-city?username=torvalds&mode=light&v=2026-11-11" />
  <img src="https://www.gitskins.com/api/section/neon-city?username=torvalds&mode=dark&v=2026-11-11"
       width="100%" alt="Linus Torvalds's year as a neon skyline" />
</picture>

<sub>Every tower is a week of my contributions; the billboards are the languages I write most.</sub>

<picture> … neon-about … width="100%" </picture>

<a href="https://github.com/torvalds/linux"><picture><source …light… /><img … width="49%" alt="linux: Linux kernel source tree" /></picture></a> <a href="…/GuitarPedal">…49%…</a>
<a href="…/uemacs">…49%…</a> <a href="…/AudioNoise">…49%…</a>

<picture> … neon-stack … width="100%" </picture>
<picture> … neon-log … width="100%" </picture>

<a href="https://github.com/torvalds">GitHub</a>

<sub>Neon Skyline · a tower per week · made with <a href="https://www.gitskins.com/readme-generator">GitSkins</a></sub>
```

That is 26 visible words, 3,299 chars, 8 images, 8 `<picture>` blocks, 5
endpoints, 7 sections. **The entire template is 26 words of copy plus 8 images
that each carry more data than the copy.**

### 4.1 Section type → endpoint → data mapping

The `sections[].type` vocabulary is fixed and small. Paid templates use it 258
times across 42 files (6.1 per template):

| type | used by (paid / free) | what the endpoint must draw |
| --- | --- | --- |
| `header` | 48 / 24 | avatar, name, role, the world's establishing shot |
| `about` | 25 / 22 | role, location, current repo, one-line bio |
| `projects` | 38 / 24 | 4 repo cards (name, desc, language, ★, forks) |
| `skills` | 31 / 21 | top 6 languages + percentages |
| `heatmap` | 34 / 11 | 26 weeks of contributions + streak + best + year |
| `connect` | 30 / 23 | social links |
| `custom` | 31 / 46 | footer / credit / dividers (free over-uses this) |
| `stats` | 16 / 18 | aggregate numbers (repos, stars, contributions, followers) |
| `highlights` | 5 / 0 | 3 current-focus items (paid-only type) |

Note `heatmap` is 34/42 paid but only 11/36 free: **the contribution graph is
promoted from optional to mandatory in PRO**, and in a world it is re-skinned
(neon-log, aqua-log, pixel-log, studio-log…).

Generic endpoint usage across the 42 paid files: `hero` 35, `social` 32,
`heatmap` 30, `stats` 28, `projects` 25, `stack` 23, `portrait` 4, `wordmark` 4,
`highlights` 5, `chess` 3, `city` 2.

---

## 5. The world grammar — the repeatable recipe

### 5.1 The six-slot skeleton

Measured across the 25 worlds: **4.9 distinct endpoints** (range 1–8), always in
this order:

```
<W>-main | -city | -tank | -room    hero / establishing shot     width="100%"
<W>-about                           identity strip              width="100%"
<W>-card?i=N&r=<repo>               one repo card, 2-up         width="49%"  ×4
<W>-stack                           language billboards         width="100%"
<W>-log                             heatmap + streak + year     width="100%"
<W>-connect | -footer               links + credit              inline + <sub>
```

Real suffix inventories observed:

| world | hero | about | projects | skills | activity |
| --- | --- | --- | --- | --- | --- |
| neon | `neon-city` | `neon-about` | `neon-card` | `neon-stack` | `neon-log` |
| holo | `holo-id` | `holo-about` | `holo-card` | `holo-stack` | `holo-log` |
| aquarium | `aqua-tank` | `aqua-about` | `aqua-card` | `aqua-stack` | `aqua-log` |
| code-pet | `pet-device` | `pet-about` | `pet-card` | `pet-stack` | `pet-log` |
| mixtape | `mix-tape` | `tape-about` | `tape-list` | `tape-stack` | `tape-log` |
| solar | `solar-orbits` | `solar-about` | `solar-card` | `solar-stack` | `solar-log` |
| metro | `metro-map` | `metro-about` | `metro-card` | `metro-stack` | `metro-log` |
| stock | `stock-chart` | `stock-about` | `stock-list` | `stock-stack` | `stock-log` |
| retro-tv | `tv-set` | `tv-about` | `tv-list` | `tv-stack` | `tv-log` |
| arcade | `arcade-cabinet` | `arcade-about` | `arcade-scores` | `arcade-stack` | `arcade-log` |
| slides | `slides-deck` | `slides-about` | `slides-card` | `slides-stack` | `slides-log` |
| race | `race-bars` | `race-about` | `race-list` | `race-stack` | `race-log` |
| atlas/map | `map-graph` | `atlas-about` | `map-card` | `garden-stack` | `atlas-log` |
| RPG sheet | `sheet-main` | `sheet-quests` | `sheet-inventory` | `sheet-inventory` | `rpg-log` |
| magazine | `mag-cover` | `mag-shelf` | `mag-case` | `mag-langs` | — |

The suffix is **not** always the literal type (`tape-list`, `arcade-scores`,
`sheet-quests`, `mag-case`). The rule is *one endpoint per slot*, named inside
the world's fiction — never a shared generic name.

### 5.2 Per-repo cards are the load-bearing idea

10 of 42 paid templates emit a 4-card grid (`i=3` present); **no** paid template
emits a single card. Each card:

```md
<a href="https://github.com/u/repo"><picture>
  <source media="(prefers-color-scheme: light)" srcset="…/X-card?username=u&i=0&r=repo&mode=light&v=…" />
  <img src="…/X-card?username=u&i=0&r=repo&mode=dark&v=…" width="49%"
       alt="repo: one-line description" />
</picture></a>
```

- `i` = slot index (0..3) — the endpoint renders a numbered panel, not a list
  item, so each card can have its own frame/serial/corner detail.
- `r` = repo slug, so the card is self-describing and cacheable per repo.
- Wrapped in `<a>` so the *image* is the link (12 templates do this).
- Two per row at `49%` (72 card blocks = 36 image pairs).
- Every card carries the repo description as `alt`.

Four cards + the `repos=` list in the editorial family is why paid gives more
portfolio information than free despite less text.

### 5.3 Data drawn, not written

World endpoints repeat the same data set in their own material:

| endpoint slot | data actually rendered |
| --- | --- |
| `*-city` / `*-main` / `*-tank` / `*-room` | 26 weeks of contributions, one tower/fish/light per week; languages as billboards/signs |
| `*-about` | role, location, current repo, bio line |
| `*-card` | repo name, description, language, stars, forks |
| `*-stack` | top languages + integer percentages |
| `*-log` | streak, best streak, contributions this year, 182-cell heatmap |
| `*-connect` | social handles |

So the *information architecture* is identical in all 25 worlds; only the
material changes. That is the actual paid product: **a themeable renderer with a
five-panel data contract.**

---

## 6. Markup conventions (measured, not guessed)

### 6.1 The `<picture>` block is the atom

27/42 paid templates use `<picture>`, 175 blocks total. The pattern never
varies:

```html
<picture>
  <source media="(prefers-color-scheme: light)" srcset="…&mode=light&v=…" />
  <img src="…&mode=dark&v=…" width="100%" alt="…" />
</picture>
```

- light source **first**, dark `<img>` as the fallback — so a client that
  ignores `<picture>` and `prefers-color-scheme` still gets the dark render,
  which is the default look of the product.
- `mode=light` appears 175× in paid files, 4× in free. Dark/light pairing alone
  distinguishes PRO.
- no `loading=`, no `decoding=`, no `srcset` width descriptors — `width` is a
  literal CSS width string, because GitHub sanitises most of the rest.

### 6.2 The width ladder

Widths used across paid templates (attribute occurrences):

| width | count | what it is |
| --- | --- | --- |
| `100%` | 172 | full-bleed section |
| `49%` | 36 | repo card in a 2-up grid |
| `25%` | 16 | 4-up stat/table cell |
| `17%` | 12 | 6-up language cell (terminal) |
| `33%` | 9 | 3-up |
| `50%` | 8 | half |
| `20%` | 5 | 5-up |
| `62%` / `38%` | 3 / 3 | editorial asymmetric split |
| `58%` / `42%` | 2 / 2 | aura's split |
| `860`, `680`, `620`, `410`, `900` | 3 / 1 / 3 / 2 / 1 | fixed-pixel editorial panels |

Free uses a different ladder: `48` ×31 (avatars), `50%` ×18, `32%` ×16, `100%`
×17 — badge/avatar sizes, not panels.

**Rule:** percentages only, and only from `{100, 49, 33, 25, 20, 17}`; fixed
pixels reserved for a single editorial hero panel.

### 6.3 The `<table>` layout trick

Paid uses `<table>` in only 8 templates (22 blocks), and when it does it is
always layout, not data:

```html
<table width="100%" style="display:table;width:100%;table-layout:fixed;">
<tr>
<td width="58%" valign="top">…prose…</td>
<td width="42%" valign="top">…metadata…</td>
</tr>
</table>
```

`style="display:table;width:100%;table-layout:fixed;"` is repeated verbatim —
it is the only reliable way to get a two-column split that survives GitHub's
sanitiser. The other paid use is a semantic strip of 5–6 `<td>` cells for
language percentages (`17%`/`20%` each).

### 6.4 Captions and credit

- `<sub>` is the only text device PRO uses: 31/42 templates, 107 blocks, 2.5 per
  template (editorial family averages 9 per template; worlds 1.4; person 0).
- Captions are written **in the world's voice**, not as labels:
  `Every tower is a week of my contributions; the billboards are the languages I write most.`
  `Holo Card · collector's edition · made with GitSkins`
- 29/42 paid files end with `<sub>Name · tagline · made with <a …>GitSkins</a></sub>`
  (free: 12/36). The footer is a one-line signature, never a paragraph.

### 6.5 Cache-busting and signing

- `v=` appears in 41/42 paid templates — a date (`v=2026-11-11`) or a
  per-section slug (`v=terminal-portrait-1`, `v=cinematic-heatmap-2`).
- `pv=` (signed token) appears in 22/42 — only on templates that need
  server-side params echoed (`terminal`, `aura`, `oss`, `signature-cap-tip`).
- Neither appears in free (1 and 0 respectively).

### 6.6 What PRO refuses to use

- badges: 2/42 (free: 17/36)
- `<details>`: 2/42 (free: 7/36; 20 blocks total)
- outbound links: 1.3/template (free: 6.7)
- headings: `<h2>` in 5/42, `<h3>` in 4/42, `<h1>` in 4/42
- tables as data: 8/42

The paid aesthetic is: **no chrome, no badge wall, no collapsibles, almost no
prose.** Everything that isn't a picture is a caption.

---

## 7. The animation system

### 7.1 Mechanism

Animation is **CSS `@keyframes` embedded in the served SVG**. In all 32 sampled
sections:

- 0 SMIL `<animate>` elements
- 0 `<script>`
- 0 animated GIFs inside the SVG
- 0 `@font-face`
- 1 `@media (prefers-reduced-motion: reduce) { * { animation: none !important } }`
  block — present in **every** sampled section, including static ones
- `role="img"` + data-bearing `aria-label` on the root

So a section is: static vector scene + N independent CSS loops + a kill switch.
Nothing else. No JS means GitHub's sanitizer cannot break it, and Camo caches it
as a plain image.

### 7.2 Budget per section

| endpoint | canvas | bytes | elements | keyframes | loops |
| --- | --- | --- | --- | --- | --- |
| `race-bars` | 880×426 | 38 KB | — | **96** | **96** (generated per bar) |
| `pet-device` | 880×480 | 12 KB | — | 14 | 14 |
| `slides-deck` | 880×480 | 19 KB | — | 13 | 13 |
| `pixel-room` | 880×480 | 21 KB | 336 | 11 | 12 |
| `holo-id` | 880×420 | 22 KB | 144 | 10 | 11 |
| `city` | 860×420 | **299 KB** | **3,745** | 8 | 9 |
| `tv-set` | 880×520 | 78 KB | — | 8 | 9 |
| `aqua-tank` | 880×460 | 21 KB | 244 | 6 | 7 |
| `arcade-cabinet` | 880×600 | 79 KB | — | 4 | 5 |
| `neon-city` / `neon-log` | 880×… | 24 KB | 198 rects | 3 | 4 |
| `mix-tape` | 880×470 | 29 KB | — | 4 | 5 |
| `sheet-main` | 880×… | 91 KB | 1,469 | 3 | 4 |
| `map-graph` | 880×560 | 22 KB | — | 3 | 4 |
| `solar-orbits` | 880×520 | 29 KB | — | 2 | 3 |
| `story-mast` | 880×250 | 2.4 KB | — | 0 | 0 |
| `sheet-quests` | 880×166 | 5.2 KB | — | 0 | 0 |
| `portrait` | — | 115 KB | 1,890 | 0 | 0 |
| `neofetch` | — | 31 KB | 615 | 0 | 0 |
| `mag-cover`, `page-masthead` | — | 20 KB | 39 / 34 | 0 | 0 |

Findings:

1. **Canvas is 880 px wide, essentially always.** Heights 166–600, chosen per
   panel (a strip is 166, a cabinet is 600). Fixed-width editorial panels
   (`680`, `860`) are the legacy exception.
2. **3–14 loops is the normal band**; 4 is the median. Two panels (race-bars,
   slides-deck) generate keyframes programmatically — one `@keyframes` per bar or
   per slide — which is how you get 96 loops without 96 hand-written animations.
3. **Not every panel moves.** `portrait`, `neofetch`, `mag-cover`,
   `page-masthead`, `story-mast` and `sheet-quests` ship zero loops. Static
   anchors are deliberate: the page needs quiet panels between moving ones.
4. **Element count beats keyframe count for weight**: `city` is 299 KB because of
   3,745 elements, not because of its 9 loops. Motion is cheap; detail is
   expensive.

### 7.3 Motion vocabulary (measured timings)

| job | keyframes | timing |
| --- | --- | --- |
| neon sign hum | `neon` | 5s `steps(1)`, opacity 1 → .35 at 42% |
| broken tube flicker | `flick` | 2.4s `steps(1)` |
| traffic | `car` | 5s `linear`, `translateX(980px)` |
| hologram frame flip | `hc0..hc3` | 0.171s `steps(1)` each, one pass |
| holo sheen | `sheen` | 4s `ease-in-out infinite` |
| idle sway | `sway` | 3–6s `ease-in-out infinite` |
| twinkle | `tw` | 2–2.4s `ease-in-out infinite` |
| bubbles | `bub` | `linear infinite` |
| light rays | `ray` | 7s `ease-in-out infinite` |
| seaweed | `weed` | 4s `ease-in-out infinite` |
| float | `bob` | 2.6s `ease-in-out infinite` |
| steam | `steam` | 2.4s `ease-out infinite` |
| breathing | `br` | 3.6–4s `ease-in-out infinite` |
| cat tail / sleep / blink | `tail` 2.8s, `zzz` 3s, `z` 3s, `blink` 4.5s `steps(1)` | `ease-out infinite` |
| rain | `rain` | 1.2s `linear infinite` |
| snow | `snow` | 4s `linear infinite` |
| parallax scroll | `scroll` | 14s `linear infinite` |
| film roll | `roll` | 5–14s `linear infinite` |
| comet / orbit | `cm` | 12s `linear infinite` |
| pulse | `pulse` | 4s `ease-in-out infinite` |
| TV channel cut | `ch0..ch3` | 14s `linear infinite` |
| tuning knob | `knob` | 14s `steps(4) infinite` |
| live dot | `live` | 1.6s `steps(1) infinite` |
| screensaver bounce | `fl` | 5s `ease-in-out infinite` |
| progress / autoplay | `pb0..pb5` | 21.6s `linear infinite` |
| race bar morph | `m0..m11`, `v*` | 15.4s `steps(1) infinite` |
| line draw-in | `draw` | 1.4s `ease-out forwards` |
| bar grow | `grow` | .9s `cubic-bezier(.2,.9,.3,1) forwards` |
| reveal | `fade` | .5s `ease-out forwards` |
| card scan-in | `scanin` | 1.4s `cubic-bezier(.4,0,.2,1) .2s both` |
| XP pop | `xp` | 2.2s `cubic-bezier(.2,.8,.3,1) 1.2s forwards` |
| overshoot pop | `pop` | .5s `cubic-bezier(.3,1.6,.5,1) both` |
| segment reveal | `seg` | .25s `ease-out both` |
| hop / shuffle | `hop`, `sh` | 1.6s `cubic-bezier(.3,.7,.4,1) infinite` |
| fly across | `fly` | 6s `ease-in-out infinite` |
| glow | `glow` | 2s `ease-in-out infinite` |
| spin (reel/record) | `spin` | 14s `linear infinite` |
| marquee | `marq` | `linear infinite` |
| hub pulse | `hubp` | 2.6s `ease-out 2s infinite` |

Three motion idioms sit under almost every loop:

- **`steps(1)` for discrete worlds** — neon tubes, hologram frames, TV cuts,
  race bars, blinking cursors. Flicker, not smoothness.
- **`ease-in-out infinite` for ambient life** — sway, bob, twinkle, breathe.
  3–14s, never faster than 2s except for sparkle.
- **`cubic-bezier(...) forwards/both` for entrances** — draw, grow, scan-in,
  pop. 0.25–1.4s, played once. These make the *first* frame feel authored.

A shared **staggered float kit** appears in `city`, `chess` and `galaxy`:
`float-a 9s`, `float-b 11s 1.1s`, `float-c 13s 0.6s` plus `ring`, `chip`,
`cursor`, `bar` — all `ease-in-out infinite`. Three animations with offset
delays make a dense scene read as alive; no bespoke keyframe per element.

### 7.4 What the motion is for (and what it is not)

Motion is **ambient world-building**, never information delivery:

- nothing animates *between* data points (no chart transitions, no counters)
- the contribution data never moves; the tower lights twinkle around it
- entrances (`draw`/`grow`/`scanin`) animate *chrome* — frame, bars, panels

So the animation is decorative and safe: if it is disabled, no information is
lost. That is exactly why `prefers-reduced-motion: reduce` can kill it globally.

### 7.5 The preview cards do not animate

All 42 paid preview assets scanned: **0 animated WebP** (no `ANIM`/`ANMF`
chunk), 33 still WebP, 1 GIF (`showcase-mdfarid01`, 390 KB), 8 missing entirely.
The grid poster is a still; motion exists only in the README. Don't spend effort
on animated previews.

---

## 8. Editorial family anatomy

8 templates, 5,874 chars, 132 words, 8.8 numbers, 9 `<sub>` per template, 10.3
images. They are the only paid family with real prose, and they are the
**most-saved paid templates** (20.3 avg vs 9.0 for worlds): `wow` 40,
`aura` 21, `oss` 21, `signature-cap-tip` 19.

### 8.1 `terminal` — prose as a shell session

177 words, 16 numbers, 7,235 chars, 6 images, static. Every `<h2>` is a command:

```
<h2><code>$ tail -n 7 /var/log/build.log</code></h2>
<h2><code>$ which --all toolchain</code></h2>
<h2><code>$ git launchpad --all</code></h2>
<h2><code>$ git status --short</code></h2>
<h2><code>$ git log --graph --all</code></h2>
<h2><code>$ ssh torvalds@github</code></h2>
```

Under each command sits the *thing that command would print*: a `<pre><code>`
box-drawing telemetry panel, a 6-cell `17%` language table with `<sub>98%</sub>`,
a 5-column `20%` repo table (name, description, `C · ⭐ 256,638`, `open →`), a
stats image, a heatmap image, a social strip. The whole README is skimmable as
a terminal transcript, and the same data as a world is still all there.

**Rule:** an editorial template needs a *device* (shell, magazine, film,
letter), and every heading must belong to the device.

### 8.2 `aura` — the editorial maximum

158 words, 11 numbers, 7,838 chars, 8 `<picture>`, 8 sections, static. Its
signature moves:

```md
<p align="center"><sub>─────── ◇ ───────</sub></p>
```

used 7 times as a section rule, plus:

- `<blockquote>` for the point-of-view line (the only blockquote in the tier)
- `<code>PROFILE</code>` as a label
- a `58% / 42%` table: prose left, metadata right (`ROLE · … / BASED · … / FOCUS · C`)
- a `<sub>` stat strip: `9 public projects · 268,951 stars · 4,043 contributions · 333,028 followers`
- headings as magazine rubrics: *The point of view*, *In the current cut*,
  *Production palette*, *Featured reel*, *Contribution trail*, *Play the next move*

It is dense in *text* and still spends 8 images. This is the one paid family
that is information-rich in both channels.

### 8.3 `neon-circuit` — the badge wall in PRO clothing

157 words, 30 `<img>`, **0 `<picture>`**, 2 endpoints, 8 sections. The only paid
template that leans on shields-style density, and it does it without badges: 30
separate section images. Treat it as the cautionary exception, not the model.

### 8.4 `signature-cap-tip`

175 words, 4,140 chars, 10 images — all from **one** `portrait` endpoint,
repeated at 10 sizes/positions, 1 section. One idea executed at length. It has
no projects, no skills, no heatmap, and still earns 19 saves: proof that
composition can beat coverage when the idea is strong.

---

## 9. Person showcase anatomy (the paid floor)

9 templates, 1,365 chars, 5.2 images, **0 words**, **0 `<picture>`**, 5.2
sections, 5 generic endpoints, 8 of 9 with no preview asset.

```md
<img src="…/hero?username=…&style=…" width="100%" alt="…" />
<img src="…/projects?…&repos=…" width="100%" alt="…" />
<img src="…/stats?…" width="100%" alt="…" />
<img src="…/heatmap?…" width="100%" alt="…" />
<img src="…/social?…" width="100%" alt="…" />
```

No dark/light pair, no captions, no credit, no per-repo cards. They are mirrors
of specific real profiles (`torvalds`, `gaearon`, `sindresorhus`,
`kentcdodds`, `marcizhu`), sold as templates. **Paid, yet structurally below
free.** They are the clearest evidence that the price tag tracks *art direction*,
not information.

---

## 10. The free tier as control group (what "free" is structurally)

Free is not a worse world; it is a different product:

| free trait | number |
| --- | --- |
| words per template | 106.4 (2.7× paid) |
| outbound links | 6.7 (5× paid) |
| badges | 17/36 templates |
| `<details>` | 7 templates / 20 blocks |
| `<table>` | 19 templates / 27 blocks |
| `width="48"` avatars | 31 |
| `width="50%"` | 18 |
| `width="32%"` | 16 |
| dark/light `<picture>` | 4 templates / 10 blocks |
| animated | 0 |
| generic endpoints only (`hero`, `about`, `stack`, `stats`, `projects`, `heatmap`, `social`) | yes |
| no images at all | 3/36 |

Free READMEs are **documents**: badges, tables, `<details>` for the long parts,
a paragraph of bio, links out. They read fine with images off. They are also
structurally what a person would hand-write.

The paid tier removed exactly those affordances and replaced them with 5–8
painted panels. That is the entire upsell.

---

## 11. Exceptions and uniques (the things that break the pattern)

1. **`terminal` (paid, technical)** — 177 visible words, the most in PRO. Shell
   commands as headings, `<pre><code>` telemetry, a `17%` six-cell language
   table. Prose-first inside an image-first tier; 6 images, 0 animation.
2. **`neon-circuit`** — 30 `<img>`, **0 `<picture>`**, 0 dark/light, 157 words.
   Badge-wall density without badges; the only paid file that ignores the
   dark/light contract.
3. **`signature-cap-tip`** — 10 images from a single `portrait` endpoint, 1
   section, 175 words. The narrowest scope in the catalogue and still 19 saves.
4. **`wow`** — biggest paid markdown (8,257 chars) and most-saved paid template
   (40). 8 `<picture>` + 159 words. The editorial maximum by volume.
5. **`aura`** — the only `◇` divider, the only `<blockquote>`, the only
   `58/42` prose/metadata split. `showcase` (the id without a suffix) is also
   editorial, not a person mirror.
6. **`oss`** — terminal voice with an editorial spine: `system-scan` hero,
   `$ toolbox --list` heading, 6-cell `17%` language strip, `pv=` signed URLs.
7. **`showcase-*` (9 templates)** — 0 visible words, 0 `<picture>`, 8/9 without
   a preview asset, 5 generic endpoints, ~1.3 KB markdown. Paid, text-empty
   mirrors of real profiles. The tier's floor.
8. **`contribution-city`** — 26 words, 0 visible numbers, 1,565 chars, but its
   `city` SVG is **299 KB / 3,745 elements / 1,109 rects**. Also reused by
   `community-builder-s-workbench-city-edition-9udn` (paid, 2 images, 2
   sections) — the only paid community remix.
9. **`space-shooter`** — flagged `animated: true`, but its markdown uses only
   generic endpoints (`hero`, `about`, `stack`, `stats`, `projects`, `heatmap`,
   `social`). Animation lives in the hero plus a separate
   `/showcase/space-shooter-loop.gif`. The only animated template without a
   bespoke namespace.
10. **Static panels inside animated worlds** — `portrait`, `neofetch`,
    `mag-cover`, `page-masthead`, `story-mast`, `sheet-quests` serve 0 keyframes
    (but still ship the reduced-motion guard).
11. **`repo-galaxy`** — 4 images, 1,501 chars, 4 endpoints, static, yet a 296 KB
    preview. Smallest world footprint in the tier (23 saves).
12. **`data-story`, `designed-page`, `magazine`** — static full-readme worlds
    with 12 / 16 / 6 visible words and **0 visible numbers**: every figure is
    inside the image. Proof the product is *rendered*, not *animated*.
13. **`bar-chart-race`** — 1 save (the least-saved paid template) despite 96
    generated keyframes. Motion volume ≠ popularity.
14. **`year-in-slides`** — 7 visible words, 8 images, 13 keyframes, incl.
    `pb0..pb5 21.6s linear infinite` (an autoplay timeline). The most
    "presentation-like" world.
15. **`arcade-cabinet`** — tallest canvas in the sample (880×600) and 79 KB; the
    only 600 px panel.
16. **`retro-tv`** — 78 KB, 8 keyframes incl. `knob … steps(4)` and
    `live 1.6s steps(1)`; a UI-inside-a-UI.
17. **`magazine`** — 5 sections, 6 words, 2,588 chars, static: a cover, a shelf,
    a case, a languages strip and a caption. The shortest *shelf life* of prose
    in the tier.

---

## 12. The rulebook

Derived only from what the 42 paid templates measurably do. Each rule cites its
evidence.

### Composition

1. **Five to eight sections.** 6.1 avg; 25/42 use 6–8; nothing ships fewer than
   5 except `signature-cap-tip` (1, deliberately).
2. **One section type per data concern, always from the fixed set** — `header`,
   `about`, `projects`, `skills`, `heatmap`, `stats`, `connect`, `highlights`,
   `custom`. Do not invent new types for data; invent new *endpoints* for the
   same types.
3. **Header first, footer last.** Header is `100%`; the footer is one `<sub>`
   line — never a section image.
4. **`heatmap` is mandatory in a world** (34/42 paid vs 11/36 free) and must
   carry streak, best and year.
5. **Exactly four repo cards, 2×2 at `49%`**, each wrapped in `<a>`, each with
   `i=` slot and `r=` slug. Never one card, never a bare list.
6. **Include one static anchor.** Every sampled world has at least one panel
   with zero loops; worlds that are all motion feel like a dashboard, not a
   place.
7. **If you cannot fill 5 panels with data, you are building a hero, not a
   template.** That is what the 9 `showcase-*` mirrors did, and they are the
   weakest paid product.

### Information

8. **Budget: 20–45 visible words.** World median 23.7; above 60 words you are
   in the editorial family and must commit to a prose device.
9. **Put the data in the image, the meaning in `alt`/`aria-label`.** 42/42 paid
   templates have `alt`; 1 empty `alt` in the whole tier.
10. **Numbers belong in the render, not the copy.** Worlds average 0.6 visible
    numbers while drawing 6+ figures each. If a number appears as text, it is
    either a caption stat strip (aura) or a table cell with a command above it
    (terminal).
11. **Every URL parameter either selects data (`r`, `i`, `items`, `repos`,
    `label`) or pins the cached render (`v`, `mode`).** 29.6 data params per
    paid template — that is where the information density actually lives.
12. **One line of copy per panel, maximum.** 2.5 `<sub>` per paid template; the
    caption is the only prose device a world may use.

### Markup

13. **Use `<picture>` with the light source first and the dark `<img>` as
    fallback**, `width` as a percentage string, no other attributes. 27/42 paid
    templates, 175 blocks, one shape.
14. **Widths come from the ladder** `100 | 49 | 33 | 25 | 20 | 17` (%); fixed
    pixels only for a single editorial hero panel (`860`, `680`, `620`, `410`).
15. **Two-column splits use the sanitizer-proof table**: `display:table;
    width:100%; table-layout:fixed;` with `58/42` or `62/38`. Tables are layout,
    not data (8/42).
16. **No badges, no `<details>`, no link lists.** 2/42, 2/42, 1.3 links/template.
    These are free-tier devices.
17. **End with a signature `<sub>`**: `Name · tagline · made with GitSkins`
    (29/42). One line, no paragraph.
18. **Cache-bust with `v=`** (41/42): a date or a per-section slug. Add `pv=`
    only when the endpoint echoes signed parameters (22/42).

### Motion

19. **Animation is CSS `@keyframes` inside the SVG.** No SMIL, no JS, no GIF.
20. **Ship `@media (prefers-reduced-motion: reduce){*{animation:none!important}}`
    in every section, animated or not.** 32/32 sampled.
21. **3–14 loops per panel, median 4.** More than ~15 needs generated keyframes
    (race-bars does 96 by emitting one per bar).
22. **Use `steps(1)` for anything mechanical** (neon, holo frames, TV cuts,
    race bars, blink) and `ease-in-out` 3–14s for ambient life (sway, bob,
    twinkle, breathe).
23. **Entrances are `cubic-bezier(...) forwards|both`, 0.25–1.4s, played once** —
    draw, grow, scan-in, pop. They are what make the first frame look authored.
24. **Canvas 880 px wide; height by content** (166 strip → 600 cabinet).
25. **Animate chrome, never data.** Nothing interpolates between values; if
    motion is off, no information is lost.
26. **Keep one panel still.** Static panels are 6 of the 32 sampled sections and
    include the most expensive ones (`portrait` 115 KB, `neofetch` 31 KB).
27. **Budget weight by element count, not animation.** 299 KB `city` = 3,745
    elements; 24 KB `neon-city` = 198 rects with 4 loops.
28. **Don't animate the preview asset.** 0/42 animated WebP; 1 GIF; 8 missing.

### Copy

29. **Write captions in the world's voice**, never as labels:
    "Every tower is a week of my contributions" beats "Contribution graph".
30. **Name the world in the footer tagline**, not in the body.
31. **No paragraph in a world.** Prose paragraphs exist only in editorial
    templates, and there they sit under a heading that belongs to a device.

### Accessibility & resilience

32. **`role="img"` + `aria-label` carrying the same numbers the drawing shows.**
    The label is a second data layer, not "chart".
33. **`alt` describes the data, not the picture**: `"linux: Linux kernel source
    tree"`, `"Languages: C, Assembly, Rust, Shell, Python, Makefile"`.
34. **Never ship an empty `alt`** (1 violation in the whole paid tier).
35. **Assume images may not load.** The markdown must still be a valid, if
    terse, README: 5 image blocks with alt text read as a five-line profile.

### Product

36. **Animation is a paid-only capability** (20/42 vs 0/36). If a template is
    free, ship it static on purpose.
37. **Dark/light pairing is a paid-only capability** (27/42 vs 4/36).
38. **Per-repo cards are a paid-only capability** (10/42 have `i=3`; 0/36 free).
39. **A template is a data contract plus art direction.** The contract (five
    panels, the same six data fields each) is identical across all 25 worlds;
    only the material changes. Build the contract once, then paint it.
40. **Information density does not predict popularity.** Paid saves 10.9 vs free
    12.1; `wow` (8.2 KB) has 40 saves, `bar-chart-race` (96 keyframes) has 1.
    Art direction and legibility win, not volume.

---

## 13. Pre-ship checklist

Copy this into a PR description and tick it.

**Composition**
- [ ] 5–8 sections, ordered header → about → projects → skills → heatmap → connect → footer
- [ ] every section type comes from the fixed nine
- [ ] exactly 4 repo cards, 2×2 at `49%`, each wrapped in `<a>`
- [ ] heatmap present, with streak + best + year
- [ ] at least one static (0-loop) panel in an animated template

**Information**
- [ ] 20–45 visible words (world) or a committed editorial device
- [ ] every `alt` names real data; zero empty `alt`
- [ ] every data-carrying param is used (`i`, `r`, `repos`, `items`, `label`)
- [ ] ≤ 3 `<sub>` captions, each in the world's voice

**Markup**
- [ ] `<picture>` everywhere, light `<source>` first, `width` percentage only
- [ ] widths from `{100, 49, 33, 25, 20, 17}`
- [ ] `v=` cache-buster on every URL
- [ ] one signature `<sub>` line at the end
- [ ] zero badges, zero `<details>`, ≤ 2 outbound links

**Motion**
- [ ] CSS only; no SMIL, JS or GIF
- [ ] reduced-motion guard in every section
- [ ] 3–14 loops per panel, all `steps(1)` or long `ease-in-out`
- [ ] canvas 880 px wide
- [ ] nothing animates between data values

**Fallback**
- [ ] with all images broken, the README still reads as a five-line profile

---

## 14. Anti-patterns measured in our own 30 worlds

Against the world family (25 templates):

| | GitSkins world | our worlds | gap |
| --- | --- | --- | --- |
| images per template | 6.2 | 1 (hero only) | 6× |
| distinct endpoints | 4.9 | 1 | 5× |
| per-repo cards | 4 at `49%` | none | missing |
| dark/light `<picture>` | 5.8 pairs | none | missing |
| data drawn | repo, language, streak, counts | sample-profile prose | missing |
| motion | 3–14 keyframed loops + guard | static WebP | missing |
| caption + credit | 1.4 `<sub>` + signature | partial | missing |

The dominant difference is **section count**, not animation. A GitSkins world is
a five-to-eight panel composition where each panel re-renders the same profile
data in a different material. Ours is one hero plus copy. Animation is the
second difference, and it is cheap once the panels exist: 3–14 CSS loops,
1–14s, one reduced-motion block.

The failure mode to avoid is copying the *motion* without the *panels* — that
produces a twitching hero over an empty page, which is exactly what a static
screenshot of `bar-chart-race` (1 save) looks like next to `contribution-city`
(29 saves, no loops in the markdown at all).

---

## 15. Reproduce the numbers

```bash
# population + per-template counts (all 78)
node -e "
const T=require('./docs/research/gitskins/rb-templates.json').templates;
const md=t=>t.markdown||'';
const vis=s=>s.replace(/<[^>]*>/g,' ')
  .replace(/!\[[^\]]*\]\([^)]*\)/g,' ')
  .replace(/\[([^\]]*)\]\([^)]*\)/g,'\$1')
  .replace(/[\`*_#>|]/g,' ').replace(/\s+/g,' ').trim();
for(const t of T) console.log(t.pricing, t.id,
  vis(md(t)).split(' ').filter(w=>/[a-zA-Z]/.test(w)).length,
  (md(t).match(/<picture/g)||[]).length,
  (t.sections||[]).length);
"

# one world's six panels
for ep in neon-city neon-about neon-card neon-stack neon-log neon-connect; do
  curl -s "https://www.gitskins.com/api/section/$ep?username=torvalds&mode=dark" -o "/tmp/$ep.svg"
done

# motion census of a section
grep -o '@keyframes [a-zA-Z0-9_-]*' /tmp/neon-city.svg | sort -u
grep -o 'animation:[^;}]*'         /tmp/neon-city.svg | sort -u
grep -c 'prefers-reduced-motion'   /tmp/neon-city.svg
grep -o 'width="[0-9]*" height="[0-9]*"' /tmp/neon-city.svg | head -1
```

---

## Appendix A — all 42 paid templates (measured)

`words` = visible words; `nums` = visible numbers; `eps` = distinct endpoints;
`pic` = `<picture>` blocks; `anim` = payload flag; `prev` = preview asset exists.

| id | theme | cat | words | nums | chars | img | pic | secs | eps | anim | saves | prev |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| showcase | aurora | creative | 120 | 9 | 5021 | 7 | 2 | 8 | 7 | – | 14 | ✓ |
| wow | aurora | creative | 159 | 10 | 8257 | 8 | 8 | 8 | 7 | – | 40 | ✓ |
| pixel-studio | github-dark | creative | 32 | 0 | 3720 | 9 | 9 | 6 | 6 | ✓ | 14 | ✓ |
| contribution-city | aurora | creative | 26 | 0 | 1565 | 5 | 0 | 6 | 5 | – | 29 | ✓ |
| showcase-mdfarid01 | github-dark | creative | 0 | 0 | 1244 | 5 | 0 | 5 | 5 | – | 10 | GIF |
| repo-galaxy | midnight | creative | 33 | 5 | 1501 | 4 | 0 | 7 | 4 | – | 23 | ✓ |
| aura | aurora | creative | 158 | 11 | 7838 | 8 | 8 | 8 | 8 | – | 21 | ✓ |
| neon-circuit | neon | creative | 157 | 7 | 6688 | 30 | 0 | 8 | 2 | – | 17 | ✓ |
| holo-card | github-dark | creative | 8 | 0 | 3197 | 8 | 8 | 7 | 5 | ✓ | 8 | ✓ |
| neon-skyline | github-dark | creative | 26 | 0 | 3299 | 8 | 8 | 7 | 5 | ✓ | 6 | ✓ |
| signal-run | github-dark | technical | 25 | 0 | 2265 | 5 | 5 | 7 | 5 | ✓ | 8 | ✓ |
| title-sequence | github-dark | creative | 14 | 0 | 2195 | 5 | 5 | 7 | 5 | ✓ | 6 | ✓ |
| code-pet | github-dark | creative | 44 | 1 | 3360 | 8 | 8 | 7 | 5 | ✓ | 7 | ✓ |
| aquarium | github-dark | creative | 25 | 0 | 3306 | 8 | 8 | 7 | 5 | ✓ | 4 | ✓ |
| mixtape | github-dark | creative | 18 | 0 | 2205 | 5 | 5 | 7 | 5 | ✓ | 9 | ✓ |
| solar-system | github-dark | creative | 27 | 0 | 3516 | 8 | 8 | 7 | 5 | ✓ | 20 | ✓ |
| commit-metro | github-dark | open-source | 29 | 0 | 3344 | 8 | 8 | 7 | 5 | ✓ | 7 | ✓ |
| stock-ticker | github-dark | technical | 24 | 1 | 2276 | 5 | 5 | 7 | 5 | ✓ | 9 | ✓ |
| retro-tv | github-dark | creative | 19 | 0 | 2181 | 5 | 5 | 7 | 5 | ✓ | 7 | ✓ |
| arcade | github-dark | creative | 24 | 1 | 2254 | 5 | 5 | 7 | 5 | ✓ | 5 | ✓ |
| year-in-slides | github-dark | creative | 7 | 0 | 3214 | 8 | 8 | 7 | 5 | ✓ | 5 | ✓ |
| bar-chart-race | github-dark | technical | 19 | 0 | 2234 | 5 | 5 | 7 | 5 | ✓ | 1 | ✓ |
| living-scene | github-dark | creative | 44 | 0 | 2670 | 6 | 6 | 5 | 4 | ✓ | 6 | ✓ |
| project-map | github-dark | open-source | 13 | 0 | 3366 | 8 | 8 | 5 | 5 | ✓ | 4 | ✓ |
| character-sheet | github-dark | creative | 17 | 2 | 1745 | 4 | 4 | 5 | 4 | ✓ | 11 | ✓ |
| neofetch | github-dark | technical | 16 | 0 | 2202 | 4 | 4 | 6 | 4 | ✓ | 13 | ✓ |
| space-shooter | github-dark | creative | 0 | 0 | 1784 | 7 | 0 | 7 | 7 | ✓ | 16 | ✓ |
| showcase-arcade-trail | github-dark | creative | 0 | 0 | 1271 | 5 | 0 | 5 | 4 | – | 1 | ✗ |
| showcase-game-night | github-dark | creative | 0 | 0 | 1499 | 6 | 0 | 6 | 6 | – | 2 | ✗ |
| showcase-aurora-signal | aurora | creative | 0 | 0 | 1296 | 5 | 0 | 5 | 5 | – | 2 | ✗ |
| oss | neon | open-source | 110 | 14 | 6026 | 6 | 6 | 7 | 6 | – | 21 | ✓ |
| signature-cap-tip | github-dark | creative | 175 | 3 | 4140 | 10 | 0 | 1 | 1 | – | 19 | ✓ |
| showcase-marcizhu | github-dark | creative | 0 | 0 | 1543 | 6 | 0 | 6 | 6 | – | 6 | ✗ |
| showcase-kentcdodds | matrix | open-source | 0 | 0 | 1364 | 5 | 0 | 5 | 5 | – | 9 | ✗ |
| terminal | github-dark | technical | 177 | 16 | 7235 | 6 | 6 | 7 | 6 | – | 14 | ✓ |
| showcase-gaearon | aurora | technical | 0 | 0 | 1380 | 5 | 0 | 5 | 5 | – | 12 | ✗ |
| showcase-sindresorhus | matrix | open-source | 0 | 0 | 1378 | 5 | 0 | 5 | 5 | – | 13 | ✗ |
| showcase-torvalds | github-dark | open-source | 0 | 0 | 1314 | 5 | 0 | 5 | 5 | – | 14 | ✗ |
| data-story | github-dark | technical | 12 | 0 | 2289 | 6 | 6 | 6 | 6 | – | 4 | ✓ |
| designed-page | github-dark | creative | 16 | 0 | 4696 | 11 | 11 | 6 | 5 | – | 2 | ✓ |
| magazine | github-dark | creative | 6 | 0 | 2588 | 6 | 6 | 5 | 4 | – | 2 | ✓ |
| community-builder-s-workbench-city-edition-9udn | github-dark | creative | 69 | 4 | 2062 | 2 | 0 | 2 | 6 | – | 15 | ✓ |

## Appendix B — all 36 free templates (control group)

| id | theme | cat | words | chars | secs |
| --- | --- | --- | --- | --- | --- |
| recruiter | github-dark | recruiter | 154 | 5812 | 7 |
| everything-hub | neon | recruiter | 79 | 2664 | 7 |
| creative-portfolio | neon | creative | 84 | 2244 | 6 |
| founder | satan | creative | 84 | 1915 | 6 |
| case-file | github-dark | recruiter | 88 | 1691 | 5 |
| front-page | github-dark | creative | 90 | 1693 | 5 |
| plain-terminal | github-dark | technical | 83 | 1800 | 7 |
| devops | github-dark | technical | 89 | 2318 | 8 |
| indie-hacker | satan | creative | 89 | 2183 | 7 |
| student | neon | recruiter | 113 | 2444 | 8 |
| backend | satan | technical | 67 | 2036 | 8 |
| data-lab | neon | technical | 80 | 1881 | 7 |
| frontend | neon | technical | 82 | 2231 | 6 |
| community-data-forge-fg9f | github-dark | technical | 106 | 2286 | 2 |
| community-quietly-technical-3w63 | github-dark | open-source | 196 | 3780 | 2 |
| community-creative-dev-rt3x | github-dark | creative | 40 | 7607 | 2 |
| community-night-shift-zckz | github-dark | creative | 123 | 6748 | 2 |
| community-recruiter-ready-danv | satan | recruiter | 53 | 1891 | 7 |
| community-cat-fullstack-read-me-4a6c | github-dark | technical | 120 | 7066 | 2 |
| community-student-remix-xzws | zen | technical | 120 | 2901 | 8 |
| community-recruiter-ready-remix-dl0a | github-dark | recruiter | 93 | 2378 | 6 |
| community-ashish-singh-chauhan-vfvk | github-dark | technical | 53 | 2107 | 7 |
| community-jose-guilherme-paes-rodrigues-9v2b | neon | creative | 50 | 2061 | 7 |
| community-light-one-vkwm | neon | creative | 163 | 5644 | 2 |
| community-sachit-9ki0 | github-dark | open-source | 112 | 4879 | 2 |
| community-not-your-average-readme-40hi | github-dark | technical | 293 | 8382 | 2 |
| community-mani-developer-portfolio-pz5g | github-dark | creative | 47 | 2068 | 7 |
| community-abhishek-s-a7r4 | zen | technical | 52 | 2053 | 7 |
| community-sri-charan-machabhakthuni-eeip | github-dark | technical | 180 | 2820 | 2 |
| community-akshay-kumar-k-887g | neon | creative | 47 | 2025 | 7 |
| community-yashzz-tcfw | github-dark | technical | 174 | 5144 | 2 |
| community-devops-remix-s4kg | github-dark | technical | 98 | 2587 | 8 |
| community-recruiter-ready-remix-ck3z | github-dark | recruiter | 93 | 2545 | 7 |
| community-data-lab-remix-1yji | neon | technical | 91 | 2174 | 7 |
| community-marzzzsiam-hashtag-001-3slh | github-dark | open-source | 86 | 5243 | 2 |
| community-mohit-bajiya-u3wt | midnight | recruiter | 257 | 3469 | 2 |

## Appendix C — sampled SVG inventory

32 distinct endpoints fetched (`username=torvalds`, `mode=dark`), all
`image/svg+xml`:

`neon-city`, `neon-about`, `neon-card`, `neon-stack`, `neon-log`,
`pixel-room`, `holo-id`, `aqua-tank`, `metro-map`, `sheet-main`,
`story-rhythm`, `page-masthead`, `mag-cover`, `neofetch`, `system-scan`,
`portrait`, `wordmark`, `chess`, `galaxy`, `city`, `pet-device`, `pet-about`,
`pet-card`, `solar-orbits`, `race-bars`, `tv-set`, `arcade-cabinet`,
`slides-deck`, `mix-tape`, `story-mast`, `map-graph`, `sheet-quests`.

Not sampled: the remaining ~170 endpoints (all `*-about`, `*-connect`,
`*-footer` variants and the `showcase-*` heroes). Their markdown role is known
from Appendix A; their internals are not.
