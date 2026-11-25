# 30 New README Worlds — Build Plan (Agent-Execution Edition)

*Revision of the original study/build plan, reordered and re-timed for execution by 5–8h AI agent sessions rather than a human team.*

---

## 1. What changed from v1, and why

| Change | Reason |
| --- | --- |
| Phase 0 now opens with a one-asset smoke test on a real GitHub repo | SVG-font and image-proxy rendering risk was listed but never tested early; it's the one failure that invalidates everything built after it |
| Timeline no longer assumes effort shrinks linearly with agent speed | External waits (GitHub CDN image pickup) and visual-judgment loops (render → look → adjust) are serial and don't compress just because sessions are longer |
| Added a rework pass after Phase 1 | 30 templates share one section kit; the first 5 templates will surface kit bugs that ripple backward — budget for it instead of discovering it |
| Execution unit changed from S/M/L tier to **collection** | Collections A–F are already independent and share internal geometry (e.g. Collection B's chart grammar); one agent owns one collection end-to-end instead of context-switching across unrelated materials |
| Added an explicit light-theme audit as a Phase 4 gate | "7 light themes" was a target in v1, not something anyone checked before shipping |
| Added parallel-execution timeline alongside the solo-agent one | Templates are independent once Phase 0 ships — running several agents concurrently is the real lever, not faster single-session work |

---

## 2. The 30 templates (unchanged from v1)

`S` = 1–2 sessions, `M` = 3–5 sessions, `L` = 6–9 sessions (animated or multi-panel) — session counts replace day counts; see §5.

| # | Template | Material | Category | Theme | Mode | Signature asset | Tier |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Drafting Table | engineering blueprint | technical | midnight | full-readme | dimensioned hero + title block | L |
| 2 | Spec Sheet | nutrition label | recruiter | zen | section-stack | ingredient stack + contribution barcode | M |
| 3 | Open Ledger | accounting book | recruiter | zen | full-readme | debit/credit table + "balanced" stamp | M |
| 4 | Sprint Board | kanban | recruiter | aurora | section-stack | three columns, tickets = projects | M |
| 5 | Thermal | thermal camera | technical | satan | full-readme | heat-bloom contribution plate | L |
| 6 | Lab Report | research paper | technical | zen | full-readme | figure plates + methods table | M |
| 7 | Seismograph | drum recorder | technical | midnight | full-readme | animated seismogram of commit bursts | L |
| 8 | Patent Drawing | patent filing | technical | github-dark | full-readme | numbered figures + claims list | M |
| 9 | Radiograph | x-ray | technical | matrix | full-readme | glowing annotated scan of the stack | L |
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

Grouped into six independent collections — the real unit of agent assignment:

| Collection | Templates | Shared geometry |
| --- | --- | --- |
| A — Paper & Documents | 1–5 | typographic panels, title blocks, ledgers |
| B — Instruments | 6–10 | real chart grammar; 3 of 5 animate — flagship technical work |
| C — Places & Journeys | 11–15 | navigation/spatial metaphors |
| D — Systems & Code | 16–20 | generated almost entirely from real repo data |
| E — Objects & Print | 21–25 | high craft, low text, print-culture materials |
| F — Play & Screens | 26–30 | motion/game language, the animated "shareable" half |

---

## 3. Phase 0 — the kit, reordered to de-risk first

Everything below is shared by all 30, so it's built once — but the build order now front-loads the one assumption that can invalidate the whole plan.

1. **Smoke test (new, first thing done — half a session).** Build one `<world>-hero` SVG with embedded base64 font, push it in a `<picture>` + `prefers-color-scheme` block to a real GitHub repo, and view it on GitHub at 1280 and 375 wide, light and dark. This single check validates or kills the font-embedding and CDN-caching assumptions that sections 4–5 below depend on, for the cost of under an hour instead of discovering a failure after the full kit is built.
2. **Data layer** — one function that turns a GitHub username into the GitSkins-shape profile object (REST for profile/repos, GraphQL for contributions; cache to JSON so previews are reproducible).
3. **Theme tokens** — seven families / 20 themes as colour ramps (surface, panel, ink, muted, accent, accent-2), light + dark variant each.
4. **Section kit** — the five beats (`hero`, `rule`, `panel`, `stats`, `close`) as parameterised SVG builders: text measurement/wrapping, avatar clipping, number formatting, `<picture>` wrapper, alt text.
5. **Preview pipeline** — render a README via `src/lib/markdown.ts`, screenshot at 1586×992, export webp to `public/template-previews/<slug>.webp`.
6. **QA harness** — one page that renders every template light/dark at 1280 and 375 wide.

---

## 4. Phases 1–3 — now organized by collection, not by tier

Each collection (§2 table) is assigned to one agent end-to-end, so shared geometry (a chart grammar, a print texture) stays in one working context instead of being split across S/M/L session batches. Within a collection, still build cheapest-first (the S and M templates) before the L ones, to catch kit issues early and cheaply.

**Rework buffer (new).** After the first collection ships (recommend Collection D — Systems & Code, since templates 16/19 are S-tier and template 16 is the single cheapest template in the whole set), run one dedicated session auditing the shared section kit against everything built so far before releasing the remaining five agents. This is where kit bugs (text-wrap edge cases, avatar-clip regressions, theme-token drift) get caught once instead of six times.

**Per-template definition of "done enough to move on" inside a session:**

- Render in isolation (not yet pushed to GitHub) at both widths, both themes.
- One self-review pass: does this look like a designed document in its material, or does it look like a themed stats card? If the latter, one more iteration; if still the latter, flag for human review rather than looping indefinitely.
- Real GitHub push + CDN-pickup check is **batched**, not done per-template (see §5) — this is the part that doesn't compress with faster agents.

---

## 5. Phase 4 — finish, with an explicit light-theme gate

1. **Batch all 30 real-GitHub export checks together.** Push all pending templates in one commit cycle, then let CDN propagation happen in the background while other finishing work continues. This turns 30 serial wait-cycles into roughly one.
2. **Light-theme audit (new, explicit gate).** Count final theme distribution against the target (zen 7, midnight 5, satan 5, aurora 4, github-dark 3, matrix 3, neon 3 → 23% light vs. today's 3%). Do this as its own checklist item, not an assumption.
3. Alt-text pass, copy pass, mobile pass.
4. Builder entries: id, label, description, category, pricing, theme, preview asset, `sections` recipe, uniqueness note.

---

## 6. Revised timeline

The honest framing: a continuous 5–8h agent session removes *human* overhead (context-switching, meetings, waiting on review) but does **not** remove two genuinely serial costs — external CDN/render waits, and the render-look-adjust visual iteration loop. Expect roughly **1.5–3x** compression over the original human estimate, not an order of magnitude, and most of that gain comes from running agents in parallel across collections rather than from any single agent working faster.

### Scenario A — one agent, sequential

| Phase | Sessions (5–8h) | Notes |
| --- | --- | --- |
| 0 — Kit (incl. smoke test) | 2–3 | Smoke test first, half a session |
| 1 — Collection D first (rework buffer) | 4–6 | Includes the dedicated kit-audit session |
| 2 — Remaining 5 collections | 28–38 | \~5–8 sessions per collection depending on L-tier density (Collection B and F run heaviest) |
| 3 — Finish | 2–3 sessions + **3–5 calendar days** | Batched CDN checks are wall-clock, not compute |
| **Total** | **\~36–50 sessions** | **≈ 7–10 weeks** at one session/day |

This is only modestly faster than the original \~6.5-week human estimate — the per-template creative/visual-judgment work is the bottleneck, and one agent doesn't escape it any more than one person did.

### Scenario B — parallel agents by collection (recommended)

| Stage | Agents | Duration |
| --- | --- | --- |
| Phase 0 (kit + smoke test) | 1, sequential | 2–3 sessions (\~2–3 days) — cannot parallelize, everything downstream depends on it |
| Collection D + kit audit | 1, sequential | 4–6 sessions (\~1 week) — must finish before others start, since it's the rework gate |
| Collections A, B, C, E, F | 4–5, concurrent | 5–8 sessions each, run in parallel ≈ **1.5–2 weeks calendar time** |
| Phase 4 — finish | 1 agent + batched external waits | 2–3 session-equivalents + **3–5 calendar days** of CDN propagation |
| **Total** | — | **≈ 3–4 weeks**, down from \~6.5 |

### Practical adjustments for agent execution specifically

- **Don't stretch one session across unrelated templates.** Scope each session to 2–4 templates *within the same collection*, with the Phase 0 design-system doc pinned as reference — this bounds visual drift across the 30-template set better than maximizing session length.
- **Parallelize by collection, not by S/M/L tier.** Collections already group shared geometry; splitting by tier instead would force every agent to context-switch between unrelated materials (a blueprint and a tarot card) for no benefit.
- **Treat the CDN/export check as a batch job, not a per-template step.** It is the one part of the plan that does not get faster with better agents — isolate it so it doesn't serialize everything else.

---

## 7. Updated risks

| Risk | Mitigation |
| --- | --- |
| SVG fonts don't render on GitHub | **Now tested first**, not discovered late — see Phase 0 smoke test |
| GitHub image proxy caching | Version query string per asset (`?v=`); batch all export checks together |
| Shared section kit has a bug that only shows up in a later template | Dedicated rework-audit session after Collection D, before releasing remaining agents |
| Visual drift across 30 templates built by different agent sessions | Small per-session scope (2–4 templates, one collection) with the design-system doc pinned as reference |
| Themes collapse back to dark | Explicit light-theme count audit as a Phase 4 gate, not an assumption |
| Animation looks broken in reduced motion | Honour `prefers-reduced-motion` inside the SVG |
| 30 more worlds bloat the catalog | Ship in collections of five; keep each world to five sections |

---

## 8. Suggested execution order

1. Phase 0 smoke test (half session) → full kit (1.5–2 sessions).
2. Collection D (Systems & Code) — cheapest tier mix, real-data-driven, lowest visual-judgment risk. Ends with the kit-audit session.
3. Release agents on Collections A, B, C, E, F in parallel.
4. Batch Phase 4 finishing work; run the light-theme audit and the 30 GitHub export checks as one pass, not 30.
