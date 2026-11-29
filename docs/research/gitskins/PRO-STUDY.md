# GitSkins PRO templates — pattern study

Measured 2026-11-26 against the captured builder payload
(`docs/research/gitskins/rb-templates.json`, 78 templates from
`GET /api/onboarding/templates?username=antfu`) plus 21 live
`/api/section/*` SVGs fetched from `www.gitskins.com`.

Scope: the **42 paid ("PRO") templates**. Free templates are used only as the
control group.

Caveat: the markdown is measured exhaustively (all 78). The rendered SVG
internals are sampled — 21 endpoints across 16 worlds, not all ~200 — so the
animation numbers describe the sampled sections, not a full census.

---

## 1. Population

| | paid | free |
| --- | --- | --- |
| templates | 42 | 36 |
| categories | creative 29, technical 7, open-source 6 | technical 15, creative 10, recruiter 8, open-source 3 |
| themes | github-dark 31, aurora 6, neon 2, matrix 2, midnight 1 | github-dark 20, neon 9, satan 4, zen 2, midnight 1 |
| `animated: true` | 20 | 0 |
| avg saves / likes | 10.9 / 0.0 | 12.1 / 1.2 |

`satan` and `zen` never appear in PRO. PRO is 74% `github-dark` and 69%
creative — the paid tier sells *worlds*, not skins.

## 2. Three families, not one

The 42 paid templates are three different products wearing one price tag:

| family | n | chars | imgs | `<picture>` | visible words | animated | full-readme | avg sections |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **World** (bespoke endpoints) | 25 | 2,690 | 6.2 | 5.8 | **28.7** | 19 | 24 | 6.3 |
| **Editorial** (generic endpoints + prose) | 8 | 5,874 | 10.3 | 3.8 | **170.5** | 1 | 1 | 6.8 |
| **Person showcase** (`showcase-*`) | 9 | 1,365 | 5.2 | 0 | **0** | 0 | 0 | 5.2 |

- **World**: `neon-skyline`, `holo-card`, `aquarium`, `solar-system`,
  `commit-metro`, `code-pet`, `pixel-studio`, `character-sheet`, `project-map`,
  `data-story`, `magazine`, `contribution-city`, … Almost no words; the
  information is drawn.
- **Editorial**: `showcase`, `wow`, `aura`, `neon-circuit`, `oss`, `terminal`,
  `signature-cap-tip`, `space-shooter`. Long-form, heading-driven, prose-heavy.
- **Person showcase**: `showcase-torvalds`, `-gaearon`, `-kentcdodds`,
  `-sindresorhus`, `-marcizhu`, `-mdfarid01`, `-game-night`, `-arcade-trail`,
  `-aurora-signal`. Zero visible words, zero `<picture>`; eight of the nine
  have no preview asset at all (the exception is a 390 KB GIF).

## 3. How much information they actually give

Averages per template, paid vs free:

| metric | paid | free |
| --- | --- | --- |
| markdown chars | 3,013 | 3,299 |
| `<img>` | 7 | 6 |
| `<picture>` (dark/light pair) | 4 | 0 |
| alt texts | 7 | 5 |
| **visible words** (tags stripped) | **49.5** | **157.3** |
| **visible numbers** | **2.0** | **8.2** |
| data params in URLs (`items`,`r`,`i`,`color`,`avatar`) | 29.6 | 7.9 |
| outbound links | 4 | 5 |
| sections | 6.1 | 5.3 |
| tables / badges / `<details>` | 8 / 2 / 2 of 42 | 19 / 17 / 7 of 36 |

The headline: **PRO ships less text and more rendered data.** It gives *more*
information than free (30 data params per template vs 8, every repo as its own
card, every language with a percentage, streak + active days), but almost none
of it is selectable text — it is inside the SVG. Free gives *more words*:
badges, tables, `<details>` collapses, prose paragraphs.

That is also the trade: PRO markdown is not copy-pasteable content, it is an
image manifest. Search engines and screen readers only get the `alt` and
`aria-label` strings.

### What a world's sections surface

`sections[]` types are always the same vocabulary: `header`, `about`,
`projects`, `skills`, `stats`, `heatmap`, `connect`, `custom`. A world maps each
type to its own endpoint, and each endpoint draws the same data in that world's
material:

| section | data drawn |
| --- | --- |
| `*-city` / `*-main` / `*-tank` | 26 weeks of contributions (one tower/fish/light per week), languages as billboards |
| `*-about` | role, location, current repo, one-line bio |
| `*-card` | one repo: name, description, language, stars, forks — repeated with `i=0..3`, `r=<repo>` |
| `*-stack` | top languages + percentages |
| `*-log` | streak, best streak, contributions this year, 182-cell heatmap |
| `*-connect` | social links |

The `aria-label` carries the data as text, e.g.:

- `Linus Torvalds's year as a neon skyline: a tower per week, 4,052 contributions`
- `Billboards: C 98%, Assembly 1%`
- `39-day streak, best 104 days, 4,052 contributions this year`
- `Linus Torvalds: level 20 C Warlock; STR 20 (4,043 commits), DEX 3 (1 pull requests), …`

So the accessibility text is a second, compact data layer — not an afterthought.

## 4. The world grammar (repeatable recipe)

Five to eight endpoints per world, always the same shape:

```
<X>-main | -city | -tank | -room   →  hero / the world
<X>-about                          →  about block
<X>-card?i=N&r=<repo>              →  one card per repo (2-up at width="49%")
<X>-stack                          →  languages
<X>-log                            →  heatmap + streak
<X>-connect / -footer              →  links + credit
```

Measured: distinct endpoints per paid template 1–8, average **5.1**.

Each block is a `<picture>`: `prefers-color-scheme: light` source first, dark
`<img>` as the fallback, `width="100%"` (or `49%` for pairs), descriptive
`alt`, optional one-line `<sub>` caption in the world's voice, and the whole
markdown ends with `<sub>Neon Skyline · a tower per week · made with
<a href="https://www.gitskins.com/readme-generator">GitSkins</a></sub>`.

Layout widths actually used across paid templates: `100%` ×172, `49%` ×36,
`25%` ×16, `17%` ×12, `33%` ×9, `50%` ×8, `20%` ×5, `62/38` ×3, `58/42` ×2,
fixed `860` ×3, `620` ×3, `410` ×2, `680` ×1.

Other conventions, measured:

- dark/light pair: **27 of 42**
- cache-buster `v=` in the URL: **39 of 42**; signed `pv=` token: **22 of 42**
- GitSkins footer credit: **21 of 42**
- `<sub>` captions: 2.5 per paid template
- badges: **2 of 42** (it is a free-tier device); `<details>`: 2 of 42
- tables: 8 of 42 (the editorial family, for stat rows and split columns)

## 5. Animation system

Animation is **CSS `@keyframes` inside the served SVG**. No SMIL `<animate>`,
no GIF, no JS. The SVG is `role="img"` with a data-bearing `aria-label`, and
every animated section ships:

```css
@media (prefers-reduced-motion: reduce) { * { animation: none !important } }
```

Sampled sections:

| endpoint | size | elements | animations / keyframes |
| --- | --- | --- | --- |
| `neon-city` | 24 KB | 198 rects | 4 / 3 |
| `neon-log` | 24 KB | 184 rects | 4 / 3 |
| `holo-id` | 22 KB | 144 | 11 / 10 |
| `pixel-room` | 21 KB | 336 | 12 / 11 |
| `aqua-tank` | 21 KB | 244 | 7 / 6 |
| `city` | 299 KB | 3,745 (1,109 rects) | 9 / 8 |
| `sheet-main` | 91 KB | 1,469 | 4 / 3 |
| `portrait` | 115 KB | 1,890 | **0** |
| `neofetch` | 31 KB | 615 | **0** |
| `mag-cover`, `page-masthead` | 20 KB | 39 / 34 | **0** |

So a world is 3–12 independent loops, and **not every section moves** — the
static sections (portrait, neofetch, masthead, cover) are deliberate anchors.

### Motion vocabulary (measured durations)

| job | keyframes | timing |
| --- | --- | --- |
| neon sign hum | `neon` | 5s `steps(1)`, opacity 1 → .35 at 42% |
| broken tube flicker | `flick` | 2.4s `steps(1)` |
| traffic | `car` | 5s `linear`, `translateX(980px)` |
| hologram flicker | `hc0..hc3` | 0.171s `steps(1)`, one pass each |
| holo sheen | `sheen` | 4s `ease-in-out infinite` |
| idle sway | `sway` | 5–6s `ease-in-out infinite` |
| twinkle | `tw` | 2.4s `ease-in-out infinite` |
| bubbles | `bub` | `linear infinite` |
| light rays | `ray` | 7s `ease-in-out infinite` |
| seaweed | `weed` | 4s `ease-in-out infinite` |
| float | `bob` | 2.6s `ease-in-out infinite` |
| steam | `steam` | 2.4s `ease-out infinite` |
| breathing | `br` | 3.6s `ease-in-out infinite` |
| cat tail / sleep | `tail` 2.8s, `zzz` 3s | `ease-out infinite` |
| rain | `rain` | 1.2s `linear infinite` |
| snow | `snow` | 4s `linear infinite` |
| parallax scroll | `scroll` | 14s `linear infinite` |
| film roll | `roll` | 14s `linear infinite` |
| line draw-in | `draw` | 1.4s `ease-out forwards` |
| bar grow | `grow` | .9s `cubic-bezier(.2,.9,.3,1) forwards` |
| reveal | `fade` | .5s `ease-out forwards` |
| card scan-in | `scanin` | 1.4s `cubic-bezier(.4,0,.2,1) .2s both` |
| XP pop | `xp` | 2.2s `cubic-bezier(.2,.8,.3,1) 1.2s forwards` |
| hub pulse | `hubp` | 2.6s `ease-out 2s infinite` |

`city`, `chess` and `galaxy` share one **staggered float kit** instead of
bespoke keyframes: `float-a 9s`, `float-b 11s 1.1s`, `float-c 13s 0.6s`, plus
`ring`, `chip`, `cursor`, `bar` — all `ease-in-out infinite`. That is the
cheapest way to make a dense scene feel alive.

No `@font-face` and no `font-family` in the sampled SVGs — they inherit the
viewer's default font. (This repo's own smoke test proved base64 fonts survive
GitHub and camo, so that is a choice, not a limitation.)

### Previews do not animate

All 42 paid cards were scanned: **0 animated WebP** (no `ANIM`/`ANMF` chunk),
33 still WebP, 1 GIF (`showcase-mdfarid01`, 390 KB), 8 with no preview asset at
all (all but one of the person showcases). The grid card is a poster; motion
only exists in the README.

## 6. Exceptions and uniques

1. **`terminal`** — 242 visible words, the most of any paid template. Its `<h2>`
   headings are shell commands: `$ tail -n 7 /var/log/build.log`, `$ git log
   --graph --all`, `$ ssh torvalds@github`. Prose-first in an image-first tier.
2. **`neon-circuit`** — 30 `<img>`, **0 `<picture>`**, no dark/light pair,
   206 words and 30 separate images. It is a badge-wall in PRO clothing (the
   only paid template that leans on shields-style density).
3. **`signature-cap-tip`** — 10 images, all from a single `portrait` endpoint,
   4,140 chars of pure signature layout, static, 204 words. One idea, executed
   once, at length.
4. **`wow`** — the biggest paid markdown (8,257 chars) and the most-saved paid
   template (40). 8 pictures + 213 words: the "editorial + images" maximum.
5. **`aura`** — the only template using a `◇` divider (`─────── ◇ ───────`) and
   `<blockquote>`; 8 `<picture>` blocks, `<table>` 58/42 splits,
   `<code>PROFILE</code>` labels, 215 words.
6. **`oss`** — terminal voice with an editorial spine: `system-scan` hero,
   `$ toolbox --list` heading, a 6-cell language table at `width="17%"`.
7. **`showcase-*` (9 templates)** — **0 visible words, 0 `<picture>`, 0
   preview assets**, 5 generic endpoints, 1.3 KB markdown. Paid, yet they give
   less than free. They are mirrors of real profiles, not worlds.
8. **`contribution-city`** — 0 visible numbers, 31 words, 1,565 chars, but its
   `city` SVG is **299 KB / 3,745 elements**. Also reused by the community remix
   `community-builder-s-workbench-city-edition-9udn`.
9. **`space-shooter`** — flagged `animated: true`, but its markdown uses only
   generic endpoints (`hero`, `about`, `stack`, `stats`, `projects`, `heatmap`,
   `social`). The animation lives in the hero plus a separate
   `/showcase/space-shooter-loop.gif`, not in a bespoke namespace.
10. **Static sections inside animated worlds** — `portrait`, `neofetch`,
    `mag-cover`, `page-masthead` serve 0 keyframes. `neofetch` and `magazine`
    are effectively still images with 21 and 7 words of caption.
11. **`repo-galaxy`** — only 4 images / 1,501 chars / static, yet a 296 KB
    preview. The smallest world footprint in the tier.
12. **`data-story`, `designed-page`, `magazine`** — static full-readme worlds
    with 14 / 17 / 7 visible words and **0 visible numbers**: every figure is
    drawn inside the image. Proof that "animated" is not the product;
    *rendered* is.

## 7. What our 30 worlds are missing

Measured gap against the world family (25 templates):

| | GitSkins world | our worlds |
| --- | --- | --- |
| images per template | 6.2 | 1 (hero only) |
| distinct endpoints | 5.1 | 1 |
| per-repo cards | 2–4 at `49%` | none |
| dark/light `<picture>` | 5.8 pairs | none |
| visible data (aria/alt) | repo + language + streak + counts | sample-profile prose |
| motion | 3–12 keyframed loops, reduced-motion guard | static WebP |
| caption + credit line | `<sub>` + "made with GitSkins" | partial |

The single biggest difference is not animation: it is **section count**. A
GitSkins world is a 5–8 panel composition where each panel re-renders the same
profile data in that world's material; ours is one hero plus copy. Animation is
the second difference, and it is cheap once the sections exist — 3–12 CSS
loops, 1–14s, with a reduced-motion kill switch.

## 8. Reproduce

```bash
# payload-level numbers (all 78)
node -e "const t=require('./docs/research/gitskins/rb-templates.json').templates; ..."

# one world's five sections
for ep in neon-city neon-about neon-card neon-stack neon-log; do
  curl -s "https://www.gitskins.com/api/section/$ep?username=torvalds&mode=dark" -o "/tmp/$ep.svg"
  grep -o '@keyframes [a-zA-Z0-9_-]*' "/tmp/$ep.svg" | sort -u
done
```
