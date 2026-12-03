# GitSkins template measurement study

Method: `node study/measure.mjs` parses the *saved local* captures
(`export/pro/<id>/`, `export/free/<id>/` — markdown.md + assets/*.svg + meta.json).
No network. Role of each SVG is **inferred from its endpoint token** in the filename
(`NN-<endpoint>-<theme>.svg`); words = text inside `<text>`/`<tspan>` (dark SVGs only,
light is a duplicate). All figures are scripted; nothing eyeballed.

**Scope (my assumption, before any code):** Pro = all 41 dirs under `export/pro/`
(all `pricing: paid`). Free = the 13 first-party dirs under `export/free/`
(`community-*` remixes are auto-generated forks, not human-made, so excluded).
The task's `/assets/<template-id>/` does not exist on disk; these are the real captures.
**Sample = 54 templates, 541 SVGs (296 dark), 296 size/word observations.**

## 1. Inventory (n=54)
| | total | paid (Pro) | free |
|---|---|---|---|
| technical | 12 | 7 | 5 |
| creative | 32 | 28 | 4 |
| open-source | 6 | 6 | 0 |
| recruiter | 4 | 0 | 4 |
Categories/tiers come from each `meta.json` `template.{category,pricing}`.

## 2. Per-template aggregates (min / p10 / median / p90 / max)
| metric | overall | Pro (41) | free (13) |
|---|---|---|---|
| sections (h2 blocks) | 1 / 5 / **7** / 8 / 8* | 1/5/7/7/8 | 5/5/7/8/8 |
| SVG count (dark) | 0 / 4 / **5** / 8 / 26 | 4/4/5/8/26 | 0/0/4/9/9 |
| markdown visible words | 0 / 0 / **30** / 145 / 187 | 0/0/26/145/187 | 59/72/**81**/129/149 |
| SVG words (dark) | 0 / 27 / **75** / 153 / 1990 | 27/54/82/159/1990 | 0/0/34/64/83 |
| total words | 54 / 70 / **110** / 281 / 2176 | 54/69/110/339/2176 | 81/83/122/179/213 |
| images per section | 0 / 0.33 / **0.71** / 1 / 10 | 0.57/0.71/0.86/1/10 | 0/0/0.43/0.71/0.86 |
| outbound links | 0 / 0 / **2** / 4 / 9 | 0/0/2/4/9 | 2/2/3/5/6 |
| layout tables | 0 / 0 / **0** / 2 / 7 | 0/0/0/2/5 | 0/0/**1**/2/7 |
| light/dark picture blocks | 0 / 0 / **2** / 6 / 8 | 0/0/**5**/6/8 | 0/0/0/0/4 |

\* `sections` is the `template.sections[].type` list; one Pro template declares a
single custom section. Pro widths are dominated by `100%`, with `49%` for two
repo cards side-by-side; a few fixed pixels (`620`, `680`, `860`). **40/41 Pro
templates use light/dark `<picture>` pairs; free templates put words in markdown
and barely use `<picture>` (median 0).**

## 3. Per-SVG, grouped by role (dark SVGs)
| role | n | words (med/p90) | numbers (med) | font min/med (px) | bytes (med) | elements (med) | keyframes (med) |
|---|---|---|---|---|---|---|---|
| hero | 42 | 15 / 36 | 1 | 10 / 12 | 14.5k | 30 | 8 |
| about | 19 | 18 / 20 | 3 | 12 / 17 | 6.6k | 10 | 1 |
| projects | 42 | 25 / 37 | 6 | 12 / 13 | 9.2k | 29 | 3 |
| skills | 38 | 1 / 8 | 1 | 12 / 14* | 3.3k | 5 | 0 |
| heatmap | 46 | 11 / 15 | 1 | 10 / 12 | 38k | 75 | 4 |
| stats | 7 | 2 / 35 | 1 | 9 / 11* | 0.5k | 5 | 0 |
| social | 26 | 5 / 5 | 0 | 10 / 13 | 7.7k | 18 | 8 |
| footer/wordmark | 15 | 1 / 1894 | 0 | 10 / 14 | 2.0k | 10 | 0 |
| portrait | 4 | 2 | 0 | 10 / 10 | 136k | 125 | 0 |
| game | 3 | 10 | 8 | 9 / 9 | 27k | 66 | 8 |
`*` skills/stats/social medians include shields-style language badges carrying
`font-size="100"` (28px badges drawn in path space); the true on-screen text font
is ~12–14px (`medianFontNoBadge` in console.log.txt).

Fields carried: hero carries name+handle+avatar+tagline+location+stars+followers;
projects carries pinned repo names + repo descriptions + numbers (stars/forks);
heatmap carries contribution + streak + contribution graph; skills carries
languages; stats carries followers/repos/stars/counts; social carries links.

## 4. Field placement map (% of n=54 templates; dominant position)
Every field's source (md text / svg text / alt-only / absent) and where it lives.
| field | md% | svg% | alt-only% | absent% | position |
|---|---|---|---|---|---|
| name | 44 | 94 | 0 | 0 | header |
| handle | 20 | 80 | 0 | 20 | header |
| avatar | 0 | 67 | 2 | 32 | — |
| tagline/role | 41 | 50 | 0 | 19 | header |
| bio | 32 | 48 | 0 | 46 | header |
| location | 41 | 70 | 0 | 6 | header |
| followers | 30 | 74 | 0 | 11 | header |
| repos | 35 | 78 | 0 | 11 | header |
| stars | 37 | 89 | 0 | 4 | header |
| contributions | 48 | 87 | 0 | 6 | header |
| streak | 17 | 37 | 0 | 48 | activity |
| languages | 59 | 94 | 0 | 0 | header |
| pinnedRepos | 52 | 70 | 0 | 6 | **projects** |
| repoDesc | 35 | 63 | 0 | 13 | **projects** |
| contribGraph | 7 | 63 | 6 | 30 | **activity** |
| links | 2 | 44 | 0 | 54 | **connect** |
Position = the template's section-type at the image index where the field matched
(svg), else the md segment attributed to the preceding image. "alt-only" is rare.

## 5. Order patterns (n=54)
Most common section sequences (exact `sections[].type` strings):
1. `header > about > projects > skills > heatmap > connect > custom` — **14 (25.9%)**; the canonical Pro order (34.1% of Pro).
2. `header > about > highlights > skills > projects > stats > heatmap > connect` — 2 (3.7%)
3. `header > about > skills > projects > stats > heatmap > connect` — 2 (3.7%)
4. `header > projects > skills > heatmap > custom` — 2 (3.7%)
5. `header > about > projects > skills > connect > custom` — 2 (3.7%; the free-dominant order)

Name + tagline + location sit **above the first image** (header section, i.e. in the
hero SVG or the prologue markdown before img #1). Bio sits in the header/hero or
the first about section. Pinned repo cards sit in the **projects** section
(positions show projects=26 vs header=12). Fields shown twice (md AND svg) is
common for name/languages/stars/repos/pinnedRepos (the md copy title echoes the
SVG), but the *first-class* copy is the SVG.

## 6. Ratios (min / p10 / median / p90 / max)
| ratio | overall | Pro | free |
|---|---|---|---|
| words per image (svg words / img count) | 0 / 6.4 / **15** / 31 / 392 | 2.7/10.8/15.8/33/392 | 0/0/11/13.5/13.8 |
| images per section | 0 / 0.33 / **0.71** / 1 / 10 | 0.57/0.71/0.86/1/10 | 0/0/0.43/0.71/0.86 |
| svg-text ÷ markdown-text | 0 / 0.35 / **2.6** / 80 / 1959 | 0.15/0.82/4.2/105/1959 | 0/0/0.38/0.75/0.86 |
Pro is image-first (svg words ~4× the markdown text); free is text-first (markdown ~2.6× the svg words).

## 7. Exemplars (top 5 by 4·sections + 3·roleDiversity + capped svg words)
| template | cat | sections (8 max) | svg roles → words |
|---|---|---|---|
| cinematic | creative | header>about>highlights>skills>projects>stats>heatmap>connect | hero=15, about=18, projects=26, heatmap=9, social=5, wordmark=1894 |
| wow-profile | creative | header>about>highlights>skills>projects>stats>heatmap>connect | about=19, about=49, projects=34, stats=11, heatmap=16, social=10 |
| stock-ticker | technical | header>about>projects>skills>heatmap>connect>custom | hero=72, about=19, projects=38, skills=8, heatmap=16 |
| year-in-slides | creative | header>about>projects>skills>heatmap>connect>custom | hero=73, about=17, projects=14, skills=7, heatmap=11 |
| data-story | technical | header>heatmap>stats>skills>highlights>custom | hero=14, about=50, projects=29, skills=19, stats=35 |
Each is a full-profile Pro README: a hero (name/slogan/image), about card, a row of
pinned-repo cards, a skills strip, a heatmap, and a social/footer row, wrapped in
`<picture>` light/dark pairs sizing at 100% (and 49% for card rows). Markdown copy
is a title + a one-line intro (≈8–30 md words for the non-wordmark Pro exemplars).

## 8. Outliers
- **animated-frontend, aurora-signal, cinematic, open-source-proof** — svg words
  ≈1940 each, ~20× the cohort, all from a **single shared `02-wordmark` SVG**
  (a `1140×316` 3D-ASCII "SANITY." banner, 1894 words / ~63KB) that inflates the total.
  Removing it drops each to the normal ~55–100 svg words. This is the main outlier driver.
- **signature-profile** — 26 SVGs (5× the median); a one-card page -style template that
  renders nearly every element as its own SVG. **signature-cap-tip** is its 10-SVG
  companion with word-light badges.
- **terminal, showcase, wow-profile** — the wordiest markdown (131–187 md words);
  they keep real sentence copy in markdown and let SVGs carry only identity.
- **game-night, chess-replay, space-shooter, arcade-trail, snake-trail** — markdown = 0
  visible words; 100% of the profile is drawn in SVGs (incl. game/hero).
- **contribution-city, repo-galaxy, neon-skyline** put no `width` attribute on their
  images; **magazine, living-scene, character-sheet** use only 4 SVGs (no social row).

## Notes / could not measure
- "Numbers shown" counts numeric tokens in `<text>`; badge percentages/star counts that
  live in matched `<path>`-drawn digits aren't counted (e.g. shields badges draw numbers
  as paths) — a small undercount only for the free language badges.
- The `stats` role is a small residual bucket (n=7); most stat numbers live inside hero
  and heatmap SVGs instead of a dedicated stats panel.
- Avatar detection scans nested `<image data:image/png…>` markup; 32% of templates don't
  embed an avatar in SVG (they use it only in markdown or not at all).
- Light SVGs were excluded from word/font/element metrics (they duplicate dark).