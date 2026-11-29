---
name: openreadme
description: >
  Build GitHub-profile README "worlds" for OpenReadme: one material rendered as a
  multi-panel set of data-drawing SVGs (hero, about, four repo cards, stack,
  contribution log, footer) plus a builder-catalogue entry. Use whenever the user
  asks to create, edit, review, or fix a world or README template, even if they
  only say "make a template", "redo this world", or "this looks bad". Encodes the
  measured structure of the human-made GitSkins pro templates. Do not invent a new
  world unless the user asks for one.
---

# OpenReadme: world-building workflow

A world is **a data contract plus art direction**. The contract (the panels and the
data each one must draw) is the same for every world and is not negotiable. The art
direction (the material, the scene, the details) is what makes each world different,
and it comes from the user's brief, not from you.

Why this skill exists: the first 30 worlds were one hero image plus prose. Measured
against the human-made GitSkins worlds they had 1 image instead of 6.2, 1 endpoint
instead of 4.9, no per-repo cards, no light/dark pairs, no real data drawn in the
images, and no motion. That is a missing-structure failure, not a taste failure. If
a world has fewer than five data-drawing panels, it is not a template yet.

Source analysis: `references/readme_rules.md` (measured from 42 paid and 36 free
GitSkins templates). Every rule below cites it. Read it when a rule is unclear.

## Scope

- Do only what the user asks. Do not create a new world unless asked.
- A world produces: README markdown, the SVG render functions (one per panel), and
  the builder entry. It does not produce the preview WebP (the existing pipeline,
  `tools/collections/render-webp.mjs`, does that).
- Used by the user and their agent only.

## Step 0: get the art direction before drawing anything

You cannot derive the scene from rules. Before writing code, you need these from the
user. If any are missing, propose three concrete options for the missing ones and ask.
Do not guess and proceed.

1. **Material and scene**: what is the single thing the hero shows (a skyline, an
   aquarium, a passport page, a cabinet)? One sentence.
2. **Three signature motifs** that recur across panels (a chip, a stamp, a serial
   number, a frame corner). They are what makes the six panels read as one place.
3. **Palette**: 3 to 5 colours from the theme ramp or given hex values.
4. **Caption voice**: one example caption in the world's voice (see Copy).
5. **Category**: technical, creative, recruiter, or open-source. Pick it from the
   material and say so; do not ask.

If the material already exists in the catalogue, say so and ask whether to
differentiate or pass.

## The contract (mandatory, every world)

Rule 39: build the contract once, then paint it. Six slots, in this order:

| slot | endpoint role | draws | width |
| --- | --- | --- | --- |
| 1 hero | establishing shot | avatar, name, role, the world's scene | 100% |
| 2 about | identity strip | role, location, current repo, one-line bio | 100% |
| 3 cards | four repo cards, 2x2 | name, description, language, stars, forks | 49% each |
| 4 stack | skills | top 6 languages with integer percentages | 100% |
| 5 log | activity | 26 weeks of contributions, streak, best streak, year total | 100% |
| 6 footer | credit | one `<sub>` signature line, never an image | inline |

Rules that follow from the measurements:

- **Five to eight sections** (rule 1). Fewer than five means you are building a hero.
- **Exactly four repo cards, 2x2 at 49%**, each wrapped in `<a>`, each with an `i=`
  slot (0 to 3) and `r=` repo slug (rule 5). Never one card, never a bare list. Each
  card is a numbered panel with its own frame, serial, or corner detail.
- **The heatmap is mandatory** and carries streak, best streak, and year (rule 4).
- **Name each endpoint inside the world's fiction** (`neon-city`, `aqua-tank`,
  `tape-list`), never a shared generic name.
- **Put data in the image, meaning in `alt`/`aria-label`** (rules 9, 10, 32, 33).
  Each SVG root has `role="img"` and an `aria-label` carrying the same numbers the
  drawing shows. `alt` describes data, not the picture.
- **Keep at least one static panel** with zero loops (rule 6).
- **Data comes only from the profile.** No username: render the built-in sample
  profile. With a username: fetch the real profile and personalize. Never invent a
  number. If a field is missing, leave it out or use an honest placeholder.
- A world may drop a slot only when the user explicitly asks (for example a
  one-idea "signature" piece). Say what was dropped and why.

## Drawing each panel

- Canvas is **880 px wide**; height is chosen per panel (a strip is about 166, a
  hero about 420 to 520). Use `viewBox`, no fixed pixel width in the markdown.
- Pull all colours from the kit: `tokensFor(theme, variant)`. Never hardcode a
  colour. Helpers in `tools/section-kit/helpers.mjs`: `textWidth`, `wrapText`,
  `ellipsise`, `escapeXml`, `formatCompact`, `altFor`, `picture`. Verify these paths
  exist before relying on them.
- Weight comes from element count, not animation (rule 27). Keep each panel lean;
  detail is expensive, motion is cheap.
- Draw real data: the contribution graph is 26 weeks of real cells, repo cards use
  real names and counts, language bars use real percentages.
- Every panel has a distinct composition. Same data, different material. Do not
  repeat one layout with new colours.

## Light and dark

Ship a `mode=light` and `mode=dark` render of every panel by default (rule 37). A
world may be deliberately one-mode if the material demands it (a thermal plate is
dark); in that case say why in the uniqueness note and use the same render for both.

## Markup

```html
<picture>
  <source media="(prefers-color-scheme: light)" srcset="…&mode=light&v=DATE" />
  <img src="…&mode=dark&v=DATE" width="100%" alt="…" />
</picture>
```

- Light source first, dark `<img>` as fallback; `width` as a percentage string; no
  other attributes (rule 13).
- Widths only from `100 | 49 | 33 | 25 | 20 | 17` (rule 14).
- `v=` cache-buster on every URL (rule 18).
- Two-column splits use `style="display:table;width:100%;table-layout:fixed;"`
  tables as layout only (rule 15).
- No badges, no `<details>`, no link lists, at most 2 outbound links (rule 16).
- End with one signature line: `<sub>Name · tagline · made with OpenReadme</sub>` (rule 17).
- Assume images may not load: with every image broken, the README still reads as a
  five-line profile through its alt text (rule 35).

## Motion (optional; add after the static world is approved)

Build and approve the static six-panel world first. Motion is the second-order
difference and is cheap once the panels exist (section 14 of the analysis).

- CSS `@keyframes` inside the SVG only. No SMIL, no JS, no GIF (rule 19).
- Put `@media (prefers-reduced-motion: reduce){*{animation:none!important}}` in
  **every** section, animated or not (rule 20).
- A world listed as `animated: true` must actually move: at least two of its
  panels carry `@keyframes`, and at least one panel stays still. A world listed
  as still carries none. `render-redrawn-3.mjs` fails the build when this drifts,
  so the catalogue flag and the files cannot disagree.
- 3 to 14 loops per panel, median 4 (rule 21). More than about 15 needs generated
  keyframes.
- `steps(1)` for mechanical things (neon, blink, cuts). `ease-in-out infinite`, 3 to
  14 s, for ambient life (sway, bob, twinkle). Entrances use
  `cubic-bezier(...) forwards`, 0.25 to 1.4 s, played once (rules 22, 23).
- Animate chrome, never data: nothing interpolates between values, and if motion is
  off no information is lost (rule 25).
- Do not animate the preview asset (rule 28).
- Never copy motion without the panels. A twitching hero over an empty page is the
  failure mode of section 14.

## Copy

- 20 to 45 visible words total (rule 8). One line of copy per panel, at most (rule 12).
- Captions are in the world's voice, never labels: "Every tower is a week of my
  contributions", not "Contribution graph" (rule 29).
- No paragraphs in a world (rule 31). Numbers belong in the render, not the copy.
- Name the world in the footer tagline, not in the body (rule 30).

## Avoid list (anti-slop)

- AI-default palettes: blue-purple, purple-pink, or rainbow gradients; neon or pastel
  by default. Neon only when the material is neon, with the reason in the note.
- Glow, glass, and shadows by default. At most one glowing focal element.
- Emoji in headings or bullets; sparkle, star, rocket, or robot decoration.
- Fake terminal windows with traffic-light dots, bento grids, identical cards.
- Invented stats, fake activity feeds, placeholder people (John Doe).
- Background grids or dot patterns used only to look technical.
- Uppercase mono labels with wide tracking as the default mood.

## Quality workflow (the part that decides the result)

1. **Hero first, approved by the user.** Build slot 1 alone, render it, and show it.
   Do not build the other five until the user approves the hero. Panels 2 to 6 inherit
   its palette, motifs, and caption voice.
2. **Study real source, not descriptions.** Before drawing, read at least two live
   reference SVGs as code (commands in section 15 of the analysis, e.g. `neon-city`,
   `holo-id`, `aqua-tank`). Note their layer order, how data is placed, and how loops
   are written. Use them as structure examples, not to copy art.
3. **One panel at a time.** Build, render to PNG, check, then move on.
4. **You cannot judge your own visuals.** After each panel, render a PNG and ask the
   user (or a vision-capable reviewer) to look. Give them a short checklist: Does it
   read as the material? Is it crowded or flat? Does the data look real? Pass their
   feedback back as text. Do not approve your own panels.
5. **Automate every check that can be automated.** Write a script that verifies the
   pre-ship checklist below (section count, widths, `alt`, `v=`, `picture` order,
   reduced-motion block, canvas width, loop count, no empty alt). Run it before every
   handoff.
6. **Finish one world completely before starting another.** Three strong worlds beat
   thirty weak ones.
7. **Handoff:** show the checklist results, the uniqueness note, and any panel you are
   unsure about. Ask before finishing.

## Pre-ship checklist (from section 13 of the analysis)

Composition
- [ ] 5 to 8 sections, ordered header, about, projects, skills, heatmap, connect, footer
- [ ] exactly 4 repo cards, 2x2 at 49%, each in `<a>`
- [ ] heatmap present with streak, best, and year
- [ ] at least one static panel if the world animates

Information
- [ ] 20 to 45 visible words
- [ ] every `alt` names real data; no empty `alt`
- [ ] every data-carrying param is used (`i`, `r`, `items`, `label`)
- [ ] at most 3 `<sub>` captions, in the world's voice

Markup
- [ ] `<picture>` everywhere, light source first, percentage widths from the ladder
- [ ] `v=` on every URL
- [ ] one signature `<sub>` at the end
- [ ] zero badges and zero `<details>`

Motion (if present)
- [ ] CSS only; reduced-motion guard in every section
- [ ] 3 to 14 loops per panel; nothing animates between data values
- [ ] canvas 880 px wide

Fallback
- [ ] with all images broken, the README still reads as a five-line profile

Design
- [ ] material is not already in the catalogue; uniqueness note written
- [ ] palette from the kit ramp; no avoid-list violations
- [ ] panels have distinct compositions, not one layout recoloured
- [ ] user approved the hero before panels 2 to 6 were built

## Builder entry

```jsonc
{
  "id": "draft-table",
  "label": "Drafting Table",
  "description": "One-line description of the material.",
  "category": "technical",          // technical | creative | recruiter | open-source
  "pricing": "free",
  "theme": "midnight",              // theme id from tokens.mjs
  "previewAsset": "A-draft-table.webp",
  "sections": ["header", "about", "projects", "skills", "heatmap", "connect", "footer"],
  "uniquenessNote": "Why this material is new, why this theme, any one-mode or SVG fallback reason."
}
```

## Verification

After changes, `node tools/collections/test-all.mjs` must pass and
`npm run typecheck` must be clean. Add a new world to that test with `normal` and
`empty` profiles; it must throw on neither.

## Where precedent and rules disagree

Where an earlier OpenReadme template conflicts with this skill (for example a world
with one hero image), follow this skill and note the difference. The contract above
overrides any earlier instruction to "drop or add sections".