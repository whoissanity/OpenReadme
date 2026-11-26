---
name: readmeskins
description: >
  Build GitHub-profile README "worlds" for ReadmeSkins. Each world is one material
  rendered as real-data SVG assets plus a builder-catalogue entry. Use for creating,
  editing, or reviewing any of the 30 existing worlds (collections A-F) or a new
  world the user asks for. Covers material/mode/theme choice, the anti-slop design
  bar, the section-kit helpers, and the builder-entry shape. Built and verified
  against the existing 30-template collection; do not invent a world unprompted.
---

# ReadmeSkins — world-building workflow

You are building GitHub-profile README **worlds**: one material per world, drawn
with real GitHub data, delivered as SVG assets plus a builder entry. This skill
codifies how the existing 30 templates (collections A–F) are built, so a new or
changed world matches them.

## Scope

- Cover **only what the user asks for**. Do not create a new world unless the user
  asks for one. The 30 templates are the existing, shipped set and the reference
  for how things are built.
- The 30 are used by the user and their agent only — **not published**.
- A world produces: the **README markdown**, the **SVG assets**, and the **builder
  entry** (id, label, description, category, pricing, theme, preview asset, sections
  recipe, uniqueness note).
- A world does **not** produce the preview WebP — the existing pipeline
  (`tools/collections/render-webp.mjs`) does that after the SVGs exist.

## What a world is

A world is one coherent **material** — a single metaphor drawn end to end — filled
with a person's real GitHub numbers. Material examples already shipped: engineering
blueprint (draft-table), nutrition label (spec-sheet), ledger (open-ledger), kanban
(sprint-board), thermal camera (thermal), paper chart (chart-room), passport
(passport), field notebook (expedition-log). The full list lives in the builder
entries for tools/collections/collection-<a|b|c|d|e|f>.mjs — read those for
complete grounding.

## The section kit (reuse, don't rebuild)

All colours and helpers come from `tools/section-kit/`:

- `tokensFor(theme, variant)` → a ramp: `surface, panel, ink, muted, accent,
  accent-2` + a computed `border`. Call it once per SVG, use `c.` everywhere.
- Builders in `builders.mjs`: `beatHero`, `beatRule`, `beatPanel`, `beatStats`,
  `beatClose` (the five beats).
- Helpers in `helpers.mjs`: `textWidth(text, px)`, `wrapText(text, maxW, px)`,
  `ellipsise`, `escapeXml`, `avatarClip`, `formatCompact`, `altFor`, `picture`.
- Fonts: `MONO` (ui-monospace/SFMono/Menlo) and `SANS`
  (-apple-system/Segoe UI/Roboto). Keep these names; they are the kit's voice.
- Every SVG is `width="1586" height="992"` with `viewBox="0 0 1586 992"`.

## Design — only when a world is made or changed

### Sections are a choice, not a checklist

Do **not** force the five beats (hero, rule, panel, stats, close). Keep the shared
geometry in the kit, but let a world **drop or add** sections. Precedent from the 30:
`branching` is one continuous DAG (no stats panel); `thermal` is a full plate (no
rule beat); `departures` is a single flap board. A section earns its place because
the material wants it, not because the kit has it.

### Material first

- **A world introduces a material the catalogue does not already have.** Check the
  existing 30 first (see §Builder entry for where the list lives). If the requested
  world's material already exists, say so and ask whether to differentiate or pass.
- **Theme (light, dark, or both) comes from the material.** e.g. a thermal plate
  reads dark; a nutrition label reads light. If the material makes sense in both,
  ship both and the uniqueness note says why.
- **Mode is Read or Experience, from the material — never both in one world, and
  never ask the user.** Read = a document you look at. Experience = a world that
  moves or responds. Both are already shipped in the 30: some instruments
  (`seismograph`, `radiograph`, `spectrogram`) and the `scoreboard` animate via SVG
  `@keyframes` or `<animate>` (Experience); a paper document like `spec-sheet` is
  static (Read). `departures` is *not* animated even though the plan called it so —
  a static split-flap board. Mode follows the material; if the material doesn't
  imply one, default to Read.

### SVG for every asset

Every asset is an **SVG**. Fall back to PNG or WebP only where SVG rendering on
GitHub fails (GitHub's sanitiser can strip inline SVG data-URIs — see `picture()`
in helpers.mjs, which requires two separate saved files). When you fall back, say
the reason in the uniqueness note.

## Data

- **No username** → render against the built-in sample profile. The sample is the
  `Anthony Fu` profile inlined at the top of `tools/collections/render-webp.mjs`
  (and echoed in the other render scripts); its shape matches the data layer
  (`tools/github-profile.mjs` output and the `SampleProfile` in
  `src/data/readmeBuilder.ts`).
- **With a username** → fetch that user's real profile (`tools/github-profile.mjs`)
  and personalize. **Use only real data.** Never invent numbers. If a field is
  missing, leave it out or use an honest placeholder ("n/a"), never a fake.

## Quality bar — the anti-slop rules, translated for READMEs

Apply these (read the source in `references/antislop-ui.md`). The tell/why/fix shape
is there; these are the README-world translations:

- **No AI-default palettes.** No blue-purple / purple-pink / rainbow gradients, no
  neon or pastel *by default.* Neon is fine only when the material is neon (a
  scoreboard) and the uniqueness note says why. Pull colours from the theme ramp,
  never hardcode a generic gradient.
- **No glow, no glass, no shadows by default.** A matte paper world stays flat.
  Reserve glow for at most one focal element when the material asks (neon board,
  radiograph). Dose cap: 1–2.
- **No emoji in headings or bullets.** At most one emoji in a heading, and only if
  the material calls for it (e.g. a stamp mark). `★`/`σ` are typographic symbols and
  fine; an actual emoji glyph needs the material's approval. No sparkle / star /
  rocket / robot icons.
- **No fake terminal windows**, even though many worlds are developer tools. A real
  terminal world shows a real glyph, not a traffic-light costume.
- **No bento grids, no identical feature cards.** Vary card weight by content.
- **No three pricing tiers; no "Trusted By" bars; no invented stats, no fake
  activity feeds, no placeholder people** (no John Doe, no johndoe@example.com).
- **No generic AI typography as mood.** Uppercase mono labels and wide letter-spacing
  are only allowed when the material is a printed technical document; the uniqueness
  note records that these are on-material, not default.
- **Background grids** (blueprint lines, graph paper) only when the grid is the
  material's own surface (a real blueprint has one) — never as generic "make it look
  technical" texture. Write the reason in the note.
- **At most one emoji per heading; alt text on every image; a text-only fallback;
  `prefers-reduced-motion` for animated (Experience) worlds.**
  *Known gap:* the shipped Experience worlds (`seismograph`, `radiograph`,
  `spectrogram`, `scoreboard`) animate but do **not** yet respect
  `prefers-reduced-motion`. Before adding motion to any world, gate it — wrap the
  `@keyframes`/`<animate>` in a `@media (prefers-reduced-motion: no-preference)`
  block — so these converge on the requirement. `departures` is static (no motion
  to gate), despite the build plan describing it as animated.
- **Copy:** first person, short sentences, role-specific vocabulary, every number
  real, no lorem.

## Process — when a world is built or changed

1. **Name the material, mode, and theme(s). Write the uniqueness note** (why this
   material isn't in the catalogue, why this theme, why this mode, and any SVG
   fallback reason).
2. **Sketch the sections and drop any that don't earn their place.** You are not
   bound to the five beats.
3. **Build the SVG assets and README markdown from the kit.** One `render<World>`
   function per asset, fetching real data, escaping with `escapeXml`.
4. **Write the builder entry** (fields in §Builder entry).
5. **Self-check:** below.
6. **Show the user a short summary and ask before finishing.**

## Builder entry

One record per world, matching the existing shape from the 30:

```jsonc
{
  "id": "draft-table",          // matches the id used in tools/collections/<col>.mjs renderTemplate
  "label": "Drafting Table",
  "description": "Engineering blueprint: dimensioned hero + title block + section drawings.",
  "category": "technical",      // technical | creative | recruiter | open-source
  "pricing": "free",            // free | pro
  "theme": "midnight",          // one theme id, or an array of two when the world ships light+dark:
                                  // ["zen", "midnight"] = a light variant then a dark variant
  "previewAsset": "A-draft-table.webp",   // <col>-<slug>.webp
  "sections": ["hero", "title-block", "drawings", "rule"],  // the actual sections
  "uniquenessNote": "Blueprint grid is the material's own surface (a real drawing has one); dark-only because a thermal/ink-blueprint reads dark; static Read mode."
}
```

## Self-check (before you show the user)

- [ ] **Uniqueness** — material not already in the 30.
- [ ] **Mode consistent** — Read or Experience, not both.
- [ ] **Theme justified** — written in the uniqueness note.
- [ ] **No avoid-list violations** — the anti-slop list above.
- [ ] **Real data** — every number came from the profile; nothing invented.
- [ ] **Alt text on every image** + a text-only fallback.
- [ ] **Reduced motion** — added for Experience worlds.
- [ ] **Renders at 1280 and 375 wide, in each theme** the world ships.
- [ ] **Builder entry** complete and matching the shape above.

## Precedent vs. constraint

Where the 30 set a precedent (section structure, kit helper names, asset naming
`<col>-<slug>.webp`), reuse it. Where a pattern from the 30 **conflicts** with these
constraints, follow **the constraints** and note the difference in the uniqueness note.

## Verification

After changes, `node tools/collections/test-all.mjs` must still pass (60/60 for the
30), and `npm run typecheck` must be clean. A new world should be added to that test
with `normal` and `empty` (edge) profiles, throwing on neither.