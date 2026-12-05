# Agent instructions & guardrails

These instructions apply to every session in this repository.

## 1. Always write code with Ponytail

The **`ponytail`** skill (`.agents/skills/ponytail/SKILL.md`) is the default coding mode
for all code written here. Before writing any code:

- Act as a lazy senior developer: solve the whole problem with the **smallest change** that
  fully solves it. The best code is the code never written.
- Prefer the least new code; reuse what already exists (the shared section kit, theme tokens,
  data layer and preview pipeline live in this repo).
- Keep replies to one readable glance; end with a line on what was skipped / not checked and
  any risk the user must know.
- Ponytail stays active for the whole session unless the user says "stop ponytail".

## 2. Cloudflare security-audit guardrails

Before and after any code that touches the network, auth, or user data, run the
**`security-audit`** skill (the Cloudflare security-audit skill). Apply its guardrails as a
checklist on every change:

- Review the attack surface of each new or edited surface: inputs, endpoints, and data flow.
- Check for secrets leakage — never commit keys, tokens or `.env` values into the repo
  (keep them in the encrypted connector store / local config only).
- Validate any image/URL handling against injection and unsafe-embedding risks before shipping.
- Where the audit flags a finding, fix it or explicitly surface it as a risk to the user before
  the change is considered done.

The `security-audit` skill is installed under `.agents/skills/security-audit/` (§4). Treat
its checklist as required, not optional.

## 3. Optimise replies with available skills

Always **discover the necessary skills** before answering, so every reply is written with the
best available skill loaded:

1. When a task starts, check which skills are available (search `discover_capabilities` / the
   `.agents/skills` catalogue) that match the work: e.g. `ponytail` for writing code,
   `ponytail-review` / `ponytail-audit` for reviewing, `planning-with-files` for multi-step
   work, `impeccable` / `frontend-design` / `canvas-design` for design, `reanimate` for motion,
   `reverse-engineer-anything` for
   analysis, `security-audit` (Cloudflare) for security.
2. Load and apply the matching skill before doing the work.
3. If a needed skill is missing, say so and offer to install it rather than proceeding without it.

## 4. Skill inventory (reference)

Installed skills include:
- `ponytail` + `ponytail-review`, `ponytail-audit`, `ponytail-debt`, `ponytail-gain`, `ponytail-help`
- `impeccable`
- `planning-with-files`
- `reanimate`
- `reverse-engineer-anything`, `rea-analysis-optimization`, `rea-tool-design`, `rea-changelog-update`, `rea-ci-tests-audit`
- `clone-website`
- `security-audit` — the Cloudflare security-audit skill (github.com/cloudflare/security-audit-skill); the guardrails in §2 refer to this skill
- `frontend-design` — Anthropic skill for distinctive, intentional visual design (React/HTML/CSS)
- `canvas-design` — Anthropic skill for visual art in .png/.pdf (bundled canvas-fonts)
- `caveman` — terse-response skill (talks like caveman; stays on until "stop caveman")
- `styleseed` — design-method engine (github.com/bitjaru/styleseed); owns the project design lock in §5

## 5. Design lock: the landing page is the visual canon

Every page and component reuses one system. Never introduce a second look.

- Lock: `STYLESEED.md` (human-readable) plus `.styleseed/project.json` (machine config).
- Colour canon: `src/site/tokens.json`, a DTCG mirror of `src/site/openreadme.css` —
  paper `#0b0a0e`, panel `#15121b`, ink `#f4f1ea`, muted `#a29aad`, frame `#2e2839`,
  lavender `#c9c1f4` carrying `#1d1a24` text. One accent; status colours only for real status.
- Before styling a screen, read the artifact bundle: `.styleseed/bundles/landing.md` for
  marketing pages, `.styleseed/bundles/builder.md` for product screens.
- House rules: square corners, hairline borders, flat surfaces (offset shadow only on hover),
  Unbounded caps for display, Archivo/Geist for text, 150ms transitions, no gradients or glow.
- Re-compile after a design change (`--check` reports drift):
  `node .agents/skills/styleseed/workflows/ss-resolve/scripts/resolve-context.mjs --project-root . --all --agent claude`
  (needs Node from `C:\Program Files\nodejs`).