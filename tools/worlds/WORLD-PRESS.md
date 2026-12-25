# World press — brief in, whole readme out

A **readme world** on this site is one spec: four panels (hero, about, skills, activity)
plus four project cards, rendered as dark/light SVG pairs, assembled into six markdown
blocks the builder copies. The 37 free worlds are this exact machine; the press is the
front door to it.

**Invariant:** nothing reaches the site until the user has seen the review sheet and said
yes. `publish` refuses without `--yes`.

---

## Commands

```bash
node tools/worlds/press.mjs new tools/worlds/briefs/<id>.json   # stage a draft
node tools/worlds/press.mjs hero tools/worlds/briefs/<id>.json  # hero-only draft
node tools/worlds/press.mjs check <id>                          # re-run the gates
node tools/worlds/preview.mjs <id>                              # worlds/<id>/preview.html
node tools/worlds/press.mjs publish <id> --yes                  # write to the site
node tools/worlds/press.mjs list                                # drafts + status
```

**Every review hand-off is `worlds/<id>/preview.html`**, not a folder of SVGs:
one self-contained file (the panels inlined) that shows the real panels in the
builder's markdown order — GitHub light and dark on GitHub's own backgrounds at
its 1012px width, then inside our site's preview chrome, each at 1280 and 375.
A hero-first draft shows the hero alone.

`hero` writes the same draft layout as `new`, with `sections/<panel>-{dark,light}.svg`
for the hero only, so `preview` reads both stages the same way.

`new` writes only inside `.drafts/<id>/` (gitignored):

| file | what it is |
| --- | --- |
| `world.json` | the resolved spec — exactly what publish appends to `FREE_WORLDS` |
| `profile.json` | the deterministic sample persona the panels were drawn from |
| `sections/*.svg` | 16 files: 4 panels + 4 cards, dark and light |
| `readme.md` | the full README markdown, `/sections/<id>/…` paths and all |
| `review.html` | one self-contained page: palette, checks, every panel dark/light at 880 (stacks to phone width under 720px), the markdown |
| `report.json` | the same checks, machine-readable |

---

## The brief

Copy `tools/worlds/briefs/_template.json` to `briefs/<id>.json`. Only these are required:
`id`, `genre`, `label`, `name`, `handle`. Everything else falls back to the genre preset.

| field | meaning |
| --- | --- |
| `id` | kebab-case, unique; becomes `/sections/<id>/` and the template id |
| `genre` | one key from the table below — sets palette, motif, layouts, stack, projects, copy defaults |
| `label` | the world's name, e.g. "Harbour Lights" |
| `kicker` | small caps line beside the label in the hero |
| `name`, `handle` | the persona the panels are drawn for |
| `bio`, `company`, `location` | profile copy; `location` shows under the handle |
| `caption` | the one line under the hero (≥30 chars); what the world *is* |
| `tagline` | footer line (≤34 chars) |
| `theme` | any of the 20 kit themes — overrides the preset |
| `paper` | `#rrggbb` paper tint; only applied to the dark variant |
| `motif` | hero ornament; must be one of the kit's motifs |
| `heroLayout` | `band` / `poster` / `left` |
| `side` | `left` / `right` — which side the name sits on in `left` layout |
| `skillsLayout` | `bars` / `chips` / `columns` |
| `activityLayout` | `grid` / `bars` / `curve` |
| `animated` | true = at least two moving panels and one still panel |
| `motion` | `{ hero: sweep\|pulse\|orbit\|drift\|blink\|null, skills: "fade"\|null, activity: "blink"\|"march"\|null }` |
| `panels` | `{ hero, about, skills, activity }` file names (defaults from the genre); an optional `connect` adds a fifth panel before the footer |
| `noun` | what a card is called in its caption, e.g. "voyage" |
| `stack` | `[["TypeScript", 44], …]` — overrides the preset skills |
| `projects` | `[[name, description, language], …]` up to four — overrides the preset cards |
| `profile` | any real profile object (see `tools/collections/render-free-worlds.mjs`) — **use this for a real person** |
| `images`, `notes` | for the brief only; not rendered |

`images` is a record of what was looked at, not something the script reads. The AI opening
the assignment is the one that turns an image into a palette, a motif and a genre.

### Genres

| genre | category | theme | motif | hero | skills | activity |
| --- | --- | --- | --- | --- | --- | --- |
| `cyberpunk` | creative | neon | skyline | poster | bars | grid |
| `terminal` | technical | matrix | terminal | band | bars | grid |
| `editorial` | creative | pastel | columns | band | columns | curve |
| `zen` | open-source | zen | quiet | left | chips | grid |
| `retro` | creative | retro | arcs | band | bars | bars |
| `botanical` | creative | spring | hexes | poster | chips | curve |
| `space` | technical | midnight | orbit | poster | bars | grid |
| `ocean` | creative | ocean | boat | poster | bars | curve |
| `mountain` | technical | winter | route | band | bars | curve |
| `music` | creative | dracula | arcs | poster | columns | bars |
| `cinema` | creative | minimal | frames | band | columns | curve |
| `academic` | technical | autumn | notebook | band | columns | bars |
| `recruiter` | recruiter | github-dark | sheet | left | bars | bars |
| `commons` | open-source | github-dark | hub | band | chips | grid |
| `data` | technical | github-dark | scatter | band | bars | curve |
| `brutalist` | open-source | minimal | tiles | band | bars | grid |
| `cottage` | creative | autumn | notebook | left | chips | curve |
| `sports` | recruiter | sunset | route | band | bars | bars |

Each preset also carries a default kicker, caption, tagline, stack and four projects, so a
five-field brief already renders a complete world.

---

## Workflow for an assignment

1. **Look at what was given.** An image or two, a genre name, or a paragraph. If there are
   images, read them and write down: the ground colour, the accent, the subject that could
   become a motif, the layout they suggest.
2. **Pick the closest genre.** Copy its defaults; override only what the assignment changes
   (theme, paper, motif, layouts). Do not invent a new art direction in the brief unless the
   genre table genuinely has no match.
3. **Write the copy.** `label`, `kicker`, `caption`, `tagline`, `noun`, and the four
   `projects` descriptions. Caption says what the world is made of; tagline is the footer
   line; card descriptions are one sentence, concrete, no adjectives doing the work of facts.
4. **Stage it.**
   ```bash
   node tools/worlds/press.mjs new tools/worlds/briefs/<id>.json
   ```
5. **Fix until every line says PASS.** The check names point at the field: a failing
   `text contrast` means the theme/paper pair is wrong, a failing `motion budget` means the
   `animated` flag and `motion` disagree, `svg structure` means a persona field is being
   drawn outside its box (`long`, `non-ASCII`, `empty` profiles are all in the swap test).
6. **Show the user.** Open `.drafts/<id>/review.html` in the preview panel and ask for a
   yes. Do not describe the sheet instead of showing it.
7. **Publish only on yes.**
   ```bash
   node tools/worlds/press.mjs publish <id> --yes
   node tools/worlds/worldcheck.mjs <id>
   npm run typecheck
   ```

---

## Gates `new` runs

- 16 files: 4 panels + 4 cards, dark and light.
- One root `<svg>`, exact `viewBox`/size, `role="img"`, aria label with a real number.
- No `NaN`/`undefined`/`Infinity`/`[object Object]`, no stray `&`, no `<image>`, no
  `<script>`/SMIL/`<foreignObject>`.
- Motion only with a `prefers-reduced-motion` guard; animated worlds need ≥2 moving and ≥1
  still panel; still worlds must have none.
- Five-profile swap (sample, empty, long name, one repo, non-ASCII) must produce five
  distinct outputs and leak no sample values.
- Text contrast: `ink` and `muted` ≥4.5:1 and `accent` ≥3:1 on both paper and panel.
- Panel names unique, kebab-case, and never `card-NN`.

`publish` re-runs them, then writes and calls `worldcheck` (17 checks including the 20-theme
matrix and the `<picture>` assembly) and `materials.mjs`.

---

## Publish footprint

| path | change |
| --- | --- |
| `public/sections/<id>/` | 16 new SVG files |
| `tools/collections/free-worlds.mjs` | one spec appended to `FREE_WORLDS` |
| `src/data/free-worlds.json` | one manifest row (the site's template list) |
| `tools/worlds/materials.json` | regenerated (inventory row) |

Nothing else. `src/data/readmeBuilder.ts` maps `free-worlds.json` into templates already, so
a published world appears in the builder, gets its `<picture>` blocks, a preview asset and
its section list with no code change.

Revert:

```bash
git checkout -- tools/collections/free-worlds.mjs src/data/free-worlds.json tools/worlds/materials.json
rm -rf public/sections/<id>
```

---

## Rules that keep it honest

- **Data.** Without a `profile` block every number is synthetic but deterministic (same id →
  same numbers). That is what a template preview is. For a real person's own readme, fill
  `profile` with their values — never ship invented numbers as someone's stats.
- **Copy.** Never lift wording from a reference image or a captured template. The caption
  describes the mechanism ("a skyline whose towers are weeks"), not a mood.
- **Alt text.** The draft `readme.md` carries per-world alt text with real numbers; the site
  rebuilds markdown with the shared `batch4Alt` strings. Visual output is identical; only the
  alt wording differs.
- **Two accents.** Worlds that never paint `accent-2` collapse `halloween` into `autumn` and
  fail `theme:matrix`. Check with `worldcheck <id>` before telling the user it shipped.

## Extending

- **New genre:** one object in `tools/worlds/genres.mjs` — everything is validated against
  the real kit on the next run.
- **New motif:** it has to exist in `free-kit.mjs`'s `MOTIFS` first, then be added to
  `MOTIFS` in `genres.mjs` (the press rejects names the kit cannot draw).
- **New layout:** add it to the kit and to the arrays at the top of `genres.mjs`.

## Limits

- The script does not read images; the AI writing the brief does. `images` is only a record.
- Panels are 880px fixed — the phone view is the same SVG scaled, not a second layout.
- Publishing is per-world; there is no batch import (run `new` once per brief).
