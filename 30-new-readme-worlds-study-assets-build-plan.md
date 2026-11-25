# 30 new README worlds

A study of how GitSkins actually makes its READMEs, what creative decisions sit behind them, what art we already own, and a concrete plan for 30 new templates that don't repeat any of the 78.

Evidence base: the full catalog payload (`src/data/readme-templates.json`, 78 templates with their generated markdown), the builder chunks, the 70 preview assets on disk, and live requests to the section endpoints. All numbers below are measured from those files.

---

## 1. How a GitSkins README is actually made

There is no single "template string". Every template is a **recipe** that picks one of two production pipelines.

### Pipeline A — image-led ("full-readme"), 29 of 78

The README is mostly large generated SVG panels with short captions. The markdown is thin (1.4k–4.8k chars, median ~2.3k) because the art carries the design.

```md
<picture>
  <source media="(prefers-color-scheme: light)" srcset="…/api/section/page-masthead?…&mode=light">
  <img src="…/api/section/page-masthead?…&mode=dark" width="100%" alt="…">
</picture>

<a href="https://github.com/antfu">GitHub</a> · <a href="https://antfu.me">Website</a>

<picture> … /api/section/page-rule?n=1&title=Now&mode=dark … </picture>
```

Each section is a server-rendered SVG with a query string for the username, theme, avatar, mode and a cache version. The markdown only contributes links, captions and the section order.

### Pipeline B — text-led ("section-stack"), 49 of 78

Real markdown plus a few hero images: headings, tables, `<details>` fold-outs, badge rows, `<sub>` captions, dividers. Bigger (2.2k–9.1k chars, median ~3k), easier to edit, safer if images fail.

### The "world" architecture

GitSkins ships ~22 visual worlds, and each world exposes 4–6 section endpoints:

| World | Sections |
| --- | --- |
| holo | holo-card, holo-id, holo-about, holo-stack, holo-log |
| neon | neon-city, neon-card, neon-about, neon-stack, neon-log |
| signal | signal-grid, signal-about, signal-list, signal-stack, signal-log |
| film | film-title, film-about, film-list, film-stack, film-log |
| pet / aqua / tape | pet-device, aqua-tank, mix-tape (+ about/stack/log) |
| solar / metro / stock / tv / arcade | solar-orbits, metro-map, stock-chart, tv-set, arcade-cabinet (+ about/stack/log) |
| slides / race / scene / map / sheet | slides-deck, race-bars, scene-sky, map-graph, sheet-main (+ …) |
| page / mag / city / pixel / neofetch / story | page-masthead, page-rule, page-work, mag-cover, city, pixel-room, neofetch, story-mast |

That is the real product insight: **a world is a skin over one shared data layer**, and the template list is just which world + which sections + which theme.

### The data layer every template shares

The API returns one profile object per username: name, bio, avatar, location, company, followers, contributions, stars, repos, languages with colours and percentages, pinned repos with stars/forks/pushedAt. Every section renderer reads from that.

### Section recipes

Across the 78, section types are used as: header 72, projects 62, connect 53, skills 52, about 47, heatmap 45, stats 34, highlights 5, custom 77. Most recipes are 7 sections (31 templates); 8 sections (9), 6 (11), 5 (13).

So the canonical recipe is: **header → about → skills → projects → stats → heatmap → connect**.

---

## 2. The creative decisions behind the good ones

1. **One metaphor, carried end to end.** Contribution City isn't a city hero with normal sections underneath; the year is a skyline, population is repos, landmarks are projects, "visit" is the CTA. The world is the information architecture.
2. **Theme = palette family, not a colour.** Seven families (terminal, jewel, ember, soft) with 20 themes; 51 of 78 default to `github-dark`, which is why the catalog feels samey — the light/ember themes are the unused range.
3. **Two type voices.** One display treatment (ASCII, mono caps, condensed, huge glyph) and one body voice. Never three.
4. **A fixed 5-beat rhythm.** Banner → 3–6 sections separated by rules → closing contact. The rule panel carries the section number and title, so the page has a table of contents by design.
5. **Density is a choice.** Image-led templates run ~2.3k chars; text-led run ~3k and up to 9k. Recruiter templates stay short and scannable; creative ones earn length with reveals.
6. **Real numbers only.** Every stat is the user's own (stars, contributions, languages). Placeholder copy is explicitly marked with ✏️ in community templates.
7. **Collapsible depth.** `<details>` is used 7 times, always for the long tail (more projects, achievements, archive), so the first screen stays clean.
8. **Dark and light are both first-class.** 31 templates ship `<picture>` + `prefers-color-scheme` with two generated variants.
9. **Motion inside the asset.** GitHub runs no JavaScript, so animation lives in the SVG (CSS/SMIL) or a GIF — the 20 "Animated" templates all do this.
10. **Copy is role-shaped.** Recruiter: name, role, proof, contact in the first 8 seconds. Founder: vision → product → proof. DevOps: pipeline, principles, uptime. Same data, different argument.
11. **Emoji as section glyphs, sparingly.** One per heading, used as a visual anchor in terminal/creative worlds, absent in recruiter worlds.
12. **Fallbacks are designed.** Case File is 100% text and still looks deliberate; every image carries alt text so the README survives a broken CDN.

---

## 3. What we already have on hand

| Asset | Where | Size | What it unlocks |
| --- | --- | --- | --- |
| 78 templates with generated markdown | `src/data/readme-templates.json` | 329 KB | Reference corpus for structure, copy and density |
| 45 template previews | `public/template-previews/*.webp` | 2.7 MB | Quality bar for preview cards (1586×992) |
| 24 community covers | `public/media/template-covers/**` | 1.1 MB | Community-card art direction |
| Animated sample | `public/showcase/space-shooter-loop.gif` | 392 KB | Proof that a GIF fallback works in READMEs |
| README demo shots | `public/media/home/readme/*.webp` | 9 files | Marketing/preview art |
| Portfolio + home art | `public/media/**`, `public/portfolio-templates` | 5.5 MB | Section imagery, hero backgrounds |
| Fonts | `public/_next/static/media` | Geist, Geist Mono, Space Grotesk | Can be embedded in our SVGs (base64) |
| Logo | `public/logo-no-bg.png` | 12 KB | Badge/footer mark |
| Markdown renderer | `src/lib/markdown.ts` | — | Renders any candidate README to HTML |
| Live section generators | `gitskins.com/api/section/*` | 100+ endpoints | Working reference for geometry and data wiring |
| Free badge services | shields.io, skillicons.dev, vectorlogo.zone | — | Instant credibility rows |

**What this means in practice.** We can produce every asset a README needs ourselves: the data layer is public, the geometry is documented by the live endpoints, the fonts are local, and the preview image can be generated by rendering our own README to HTML and screenshotting it at 1586×992 — the same shape as the existing preview cards. The 70 previews are a quality reference, not something to ship again.

**What we should not do:** hotlink `gitskins.com/api/section/*` in our templates. It works today (public, no auth, SVG, correct content type) but it makes our product depend on their uptime and branding. Use it as a reference implementation, then own the renderer.

---

## 4. The design system for the next 30

**Surface constraints (these decide everything):** no JavaScript, no inline SVG, no external fonts; images must be URLs; `<picture>` + `prefers-color-scheme` gives light/dark; `<details>`, tables and a subset of HTML work; animation must live inside an SVG or a GIF.

**Anatomy — every world implements the same five beats:**

| Beat | Asset | Size | Job |
| --- | --- | --- | --- |
| 1 Hero | `<world>-hero` | 1200×400 | Name, role, the metaphor in one image |
| 2 Rule | `<world>-rule` | 1200×96 | Section number + title, the world's own divider |
| 3 Panel | `<world>-panel` | 1200×auto | About / stack / project content in the world's material |
| 4 Data | `<world>-stats` | 1200×200 | Contributions, stars, languages, real numbers |
| 5 Close | `<world>-close` | 1200×160 | Contact / CTA in the same language |

**One renderer, 30 skins.** Shared geometry (text layout, number formatting, avatar/logo placement, theme tokens, dark/light) + a skin module per world that draws the material: paper, blueprint, PCB, x-ray, dot-matrix. This mirrors how GitSkins' 22 worlds are built.

**Mode decides density.** Following the `impeccable` design skill's mode framing: recruiter templates are **Read** (structure, scannability, restraint, proof in the first screen); creative and open-source templates are **Experience** (the artifact leads, the interface recedes). Never both at once.

**Uniqueness rule.** A new template must introduce a material or document type the catalog does not already have — no second terminal, city, galaxy, card, TV, aquarium, cassette, metro, stock, slides, race, garden, map, RPG sheet, newspaper, magazine, pixel room, holo card, film title, pet, solar system, arcade, chess, snake, space shooter, neofetch, case file or designed page.

**Copy rules.** First person, short sentences, role-specific vocabulary; every number real; no lorem; at most one emoji per heading; alt text on every image; a text-only fallback path.

**Palette plan to fix the skew.** Today: github-dark 51, neon 11, aurora 6, satan 4, midnight 2, matrix 2, zen 2. The 30 below run: zen 7, midnight 5, satan 5, aurora 4, github-dark 3, matrix 3, neon 3 — 23% light themes instead of 3%.

---

## 5. The 30 concepts

`S` = 1–2 days, `M` = 3–5 days, `L` = 1–2 weeks (animated or multi-panel).

| # | Template | World / material | Cat | Theme | Mode | Signature asset | Effort |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Drafting Table | engineering blueprint | technical | midnight | full-readme | dimensioned hero + title block + section drawings | L |
| 2 | Spec Sheet | nutrition label | recruiter | zen | section-stack | ingredient stack panel + contribution barcode | M |
| 3 | Open Ledger | accounting book | recruiter | zen | full-readme | debit/credit table + "balanced" stamp | M |
| 4 | Sprint Board | kanban | recruiter | aurora | section-stack | three columns, tickets = projects | M |
| 5 | Thermal | thermal camera | technical | satan | full-readme | heat-bloom contribution plate + temperature scale | L |
| 6 | Lab Report | research paper | technical | zen | full-readme | figure plates + methods table | M |
| 7 | Seismograph | drum recorder | technical | midnight | full-readme | animated seismogram of commit bursts | L |
| 8 | Patent Drawing | patent filing | technical | github-dark | full-readme | numbered figures + claims list | M |
| 9 | Radiograph | x-ray | technical | matrix | full-readme | glowing scan of the stack, annotated | L |
| 10 | Spectrogram | audio analysis | technical | neon | full-readme | animated frequency bands per language | L |
| 11 | Chart Room | nautical chart | creative | midnight | full-readme | compass rose + depth soundings + route | M |
| 12 | Passport | travel document | recruiter | aurora | section-stack | visa stamps per milestone + MRZ line | M |
| 13 | Expedition Log | field notebook | open-source | zen | section-stack | handwritten log + specimen tags | S |
| 14 | Trail | topo elevation | open-source | zen | full-readme | elevation profile of the year | M |
| 15 | Departures | split-flap board | creative | github-dark | section-stack | animated flap rows per project | L |
| 16 | Pull Request | unified diff | open-source | github-dark | section-stack | career as a diff: +added, −removed | S |
| 17 | Branching | git DAG | open-source | matrix | full-readme | commit graph with merges and tags | M |
| 18 | Schema | ERD | technical | neon | full-readme | table cards + foreign-key lines | M |
| 19 | Runbook | on-call doc | technical | satan | section-stack | numbered runbook + escalation ladder | S |
| 20 | Postmortem | incident report | technical | midnight | full-readme | timeline + root cause + action items | M |
| 21 | Wall Label | museum | creative | zen | full-readme | framed works + wall labels | M |
| 22 | Specimen Sheet | type specimen | creative | satan | full-readme | giant glyph + baseline grid | L |
| 23 | Seed Catalog | vintage seed packet | creative | aurora | section-stack | packet art + growing zones | M |
| 24 | Arcana | tarot card | creative | midnight | section-stack | the card + a suit-by-suit reading | L |
| 25 | Card Catalog | library index | recruiter | zen | section-stack | index cards + checkout dates | S |
| 26 | Scoreboard | LED dot matrix | creative | neon | full-readme | animated dot-matrix board | L |
| 27 | Campaign | hex map board game | creative | aurora | section-stack | hex tiles + quest log | L |
| 28 | Speedrun | timer HUD | creative | satan | section-stack | split timer + personal-best table | M |
| 29 | Viewport | 3D wireframe | technical | matrix | full-readme | wireframe mesh + axis gizmo | L |
| 30 | Tasting Menu | restaurant menu | creative | satan | section-stack | menu card + courses | S |
|  |  |  |  |  |  |  |  |

Totals: 11 L, 14 M, 5 S · technical 11, creative 10, recruiter 5, open-source 4 · 7 light themes.

### Collection A — Paper & Documents (1–5)

The light, scannable half of the catalog. Everything is a document a recruiter already knows how to read, so the metaphor does the wayfinding: a blueprint has a title block, a spec sheet has an ingredients panel, a ledger balances, a board has columns, a thermal print has a scale. Assets are mostly typographic — cheap to build, and they fix the light-theme gap.

### Collection B — Instruments (6–10)

Data as a measurement. Each world has a real chart grammar (figure plates, a seismogram drum, patent figures, an x-ray, a spectrogram) so the user's numbers become the drawing. Three of the five animate inside the SVG; these are the flagship technical pieces.

### Collection C — Places & Journeys (11–15)

Navigation metaphors: a chart, a passport, a field log, an elevation profile, a departure board. They give career narrative a spatial form — where you came from, what you crossed, where you're going — without repeating the existing city/metro/galaxy worlds.

### Collection D — Systems & Code (16–20)

Developer-native documents: a pull request, a git graph, an ERD, a runbook, a postmortem. This collection is the strongest differentiator because it borrows the *actual artefacts* of engineering work rather than a visual theme. All five can be generated almost entirely from real repo data.

### Collection E — Objects & Print (21–25)

Tactile print culture: a museum wall label, a type specimen, a seed packet, a tarot card, a library card catalog. High craft, low text — these are the "portfolio piece" templates that make the catalog look designed rather than generated.

### Collection F — Play & Screens (26–30)

Motion and game language: an LED scoreboard, a hex campaign map, a speedrun HUD, a 3D wireframe viewport, a tasting menu. The animated half of the set, built to be screenshotted and shared.

---

## 6. Build plan

### Phase 0 — the kit (2–3 days)

Everything below is shared by all 30, so it gets built once.

1. **Data layer** — one function that turns a GitHub username into the profile object GitSkins uses (REST for profile/repos, GraphQL for contributions; cache to JSON so previews are reproducible).
2. **Theme tokens** — the seven families and 20 themes as colour ramps (surface, panel, ink, muted, accent, accent-2), with a light and dark variant each.
3. **Section kit** — the five beats (`hero`, `rule`, `panel`, `stats`, `close`) as parameterised SVG builders: text measurement, wrapping, avatar clipping, number formatting, `<picture>` wrapper, alt text.
4. **Preview pipeline** — render a README with the existing `src/lib/markdown.ts`, screenshot at 1586×992, export webp into `public/template-previews/<slug>.webp`. This is how we get 30 unique preview cards without stock art.
5. **QA harness** — a page that renders every template in light and dark at 1280 and 375 wide, so one look reviews all of them.

### Phase 1 — the five S templates (1 week)

Expedition Log, Pull Request, Runbook, Card Catalog, Tasting Menu. These are text-led, prove the copy system, and give the catalog five new voices before any heavy art. Ship them first.

### Phase 2 — the 14 M templates (2 weeks)

Spec Sheet, Open Ledger, Sprint Board, Lab Report, Patent Drawing, Chart Room, Passport, Trail, Branching, Schema, Postmortem, Wall Label, Seed Catalog, Speedrun. Five static SVG panels each, shared geometry.

### Phase 3 — the 11 L templates (3 weeks)

Drafting Table, Thermal, Seismograph, Radiograph, Spectrogram, Departures, Specimen Sheet, Arcana, Scoreboard, Campaign, Viewport. Animated or multi-panel; build two at a time, each with a GIF fallback where the animation is the point.

### Phase 4 — finish (3 days)

Preview cards for all 30, alt text pass, copy pass, light/dark pass, mobile pass, README-export check on a real GitHub repo, and the builder entries (id, label, description, category, pricing, theme, preview asset, `sections` recipe).

### Suggested first five

If we want the most visible change per day of work: **Pull Request**, **Runbook**, **Spec Sheet**, **Drafting Table**, **Wall Label**. Two are text-only and land in a day each; the other three are the strongest new visual identities in the set.

### Definition of done for each template

- Renders correctly on GitHub in light and dark, at 1280 and 375 wide.
- Every number is real for the sample profile; no placeholder copy outside explicit ✏️ fields.
- All images have alt text and explicit `width` attributes; no layout shift.
- Text still reads as a profile if images fail (the Case File test).
- Preview card exported at 1586×992 and visible in the builder grid.
- Added to the catalog with a `sections` recipe and a uniqueness note.

### Risks

| Risk | Mitigation |
| --- | --- |
| SVG fonts don't render on GitHub | Embed the font subset as base64 in the SVG, or convert display text to paths |
| GitHub image proxy caching | Version query string per asset (`?v=`), same as the source |
| 30 more worlds bloat the catalog | Ship in collections of five; keep each world to five sections |
| Animation looks broken in reduced motion | Honour `prefers-reduced-motion` inside the SVG |
| Themes collapse back to dark | Palette quota enforced in the plan (7 light) |

---

## 7. Skills used, and what I did not use

| Skill | Why |
| --- | --- |
| `impeccable` | Design direction: mode framing (Read vs Experience), one point of view per surface, the rule that ambition scales to the surface. Its own instructions say not to load the craft floor for planning-only work, so I did not run the UI launcher. |
| `planning-with-files` | Structure for a multi-step plan: phases with status, a definition of done, a risk table. |
| `reverse-engineer-anything` (earlier) | Produced the evidence this plan rests on: the catalog payload, the section endpoint map, the builder behaviour. |
| `reanimate` | Not used now, but it is the right tool for Phase 3: it clones motion frame by frame and verifies with a comparison, which is exactly how the animated SVG worlds should be checked. |
| `clone-website` | Not needed: the visual references here are READMEs, not pages. |

---

## 8. What this changes about the product

Right now the catalog is 51/78 dark, 39/78 creative, and most worlds are variations on "hero image + stats + project cards". The 30 above give it: a light-theme quarter, five recruiter-grade documents that read in eight seconds, a developer-native set that borrows real engineering artefacts, and eleven animated flagships. The build cost is dominated by Phase 0 — after the kit exists, a new world is a skin, not a project.
