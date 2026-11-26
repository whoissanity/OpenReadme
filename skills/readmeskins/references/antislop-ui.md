# Reference — anti-slop UI, translated for README worlds

Source: [miqdadbadjuber/anti-slop — skills/antislop-ui/SKILL.md](https://github.com/miqdadbadjuber/anti-slop/blob/main/skills/antislop-ui/SKILL.md)

`readmeskins/SKILL.md` states the README-world translation of these rules. This file
records the source, the rules that most often apply to ReadmeSkins worlds, and how
the existing 30 templates currently sit against them.

## Why this reference exists

The anti-slop skill is written for web UIs (landing pages, dashboards). ReadmeSkins
worlds are **single-document SVG READMEs** for a GitHub profile. The rules transfer,
but a few "tells" are legitimate when they are the material's own surface. This file
flags where the default rule applies and where a world can keep a pattern on-purpose.

## The rules that matter most for worlds

| Anti-slop rule (source) | Applies to a world as… |
|---|---|
| Blue-Purple Gradient / rainbow | Never. Pull colour from the theme ramp only. |
| Neon / pastel by default | Only when the material is neon (scoreboard, radiograph). Write it in the note. |
| Glow everywhere | Max 1–2 focal elements, only when the material glows. |
| Glassmorphism | Not used in worlds (SVG); if a world wants a translucent card, cap at 1. |
| Border radius everywhere | Set a small set of radii deliberately, not one pill per shape. |
| Background grid (paper/graph/blueprint) | **Allowed only when the grid is the material's own surface** (a real blueprint, a real graph). Otherwise it is "texture without intent" — avoid. |
| Dark mode default for no reason | Theme comes from the material, not "because it looks tech". |
| Too many colours / accent everywhere | Keep accent to key numbers and focal marks; ramp has accent + accent-2 only. |
| Sterile default (flat white, no identity) | The material must give the world an identity; a blank panel is a direction problem. |
| Monotonous template layout | Don't force the five beats. Drop sections that don't earn their place. |
| Copy-paste feature cards / bento | Vary card weight; a flagship gets full-width, supports become a list. |
| Uniform spacing | Vary rhythm within a world (many shipped worlds are naturally uneven documents). |
| "Trusted By" / pricing tiers / fake stats | Never — worlds use real profile numbers or nothing. |
| Generic AI icons (sparkle/star) | No. `★`/`σ`/`⇢` are typographic and fine; emoji glyphs need the material's approval, max one per heading. |
| Emoji as decoration | Max one emoji in a heading, only if the material calls for it. |
| Uppercase mono / wide-tracked labels | Allowed only for printed-technical-document materials; must be noted as on-material. |
| Fake terminal window | No traffic-light costume. A terminal world is real or not at all. |
| Filler data (John Doe) | Never — real profile data, or an honest placeholder. |
| Endless animation | `prefers-reduced-motion` honours a user's `reduce` setting. |

## Where the current 30 sit against the rules (honest audit)

Shipped in Phase 2 and verified structurally (60/60). The following are **known
flags, some already justified by material, some not yet resolved** — track them:

1. **`collection-d.mjs` `schema`** — FK/PK columns previously used `🔑` and `⇢` key-markers.
   **Resolved:** `🔑` is replaced with a drawn SVG key glyph (`keyGlyph`); `⇢` kept (typographic).
2. **`collection-c.mjs` `chart-room`** — `⚓` anchor glyph on the first repo was decorative
   emoji. **Resolved:** replaced with a drawn SVG anchor glyph (`anchorGlyph`).
3. **`collection-a.mjs` `draft-table`** — blueprint `gridBackground()` is the
   material's own surface (a real engineering drawing has one), so it is *allowed
   with the note written* (the SKILL.md and this file state the reason). **Justified,
   keep, and ensure the note stays.**
4. **`collection-d.mjs` `runbook` / `postmortem`** — `SYSTEM:`, `ESCALATION`,
   `ROOT CAUSE`, `ACTION ITEMS`, `SECTION A-A` are uppercase-mono labels. These are
   on-material for printed technical documents, but they sit close to the "generic
   AI typography" tell. **Resolved:** the builder-entry header in `collection-d.mjs`
   now records the material justification (they are in-house technical-document
   typography for a runbook and an incident postmortem), per the antislop "reason
   written down" rule.
5. **`collection-b.mjs` `seismograph` / `radiograph` / `spectrogram`, and
   `collection-f.mjs` `scoreboard`** — these **are** animated (Experience): SVG
   `@keyframes` (seismograph, radiograph, spectrogram) and `<animate>` (scoreboard).
   **Resolved:** each world's motion is now gated by `@media (prefers-reduced-motion:
   no-preference)` (the `<animate>` blink on scoreboard was converted to a gated CSS
   keyframe since SMIL cannot be disabled by media queries), so reduced-motion users
   get the static resting state. (`collection-c.mjs` `departures` remains static
   despite the plan describing it as animated.)

## How to carry this forward

When building or changing a world, read `readmeskins/SKILL.md` for the process, use
this file as the translation table, and keep the uniqueness note honest about any
material-owned exception (grid, mono labels, neon, one emoji).