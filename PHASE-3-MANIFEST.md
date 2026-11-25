# Phase 3 — export & delivery manifest

State of the 30 template collection, ready for batched publish.

## Verified (this pass)

- **Phase 1 (kit):** theme tokens — 20 themes / 7 families / 40 light+dark ramps, all WCAG for ink·muted vs surface·panel. Section-kit builders all well-formed. **ALL CHECKS PASSED.**
- **Phase 2 (collections A–F):** all 30 templates render as well-formed single-root 1586×992 SVGs across normal + empty profiles. **60/60 passed** (test-all.mjs). `tsc --noEmit` clean.
- **Phase 3 previews:** all 30 rendered to **WebP 1586×992** (render-webp.mjs) → `public/template-previews/collections/`. 0 bad dimensions. Servable at the `/template-previews/collections/<col>-<slug>.webp` path pattern (HTTP 200 verified) — the same path pattern a CDN should serve.

## Export bundle — `export/collections/`

30 WebP + 5 SVG + README (36 files), staged for push.

## CDN-pickup note

The plan (§5) wants these pushed to a public host and `<img src="cdn/...webp">` confirmed. The **path mechanism is verified locally** (dev server serves the same URL shape). The **remote push is not done** — this workspace is not a git repo and no GitHub remote/token is set in this session.

## To complete the CDN push (needs the user)

Provide a GitHub repo + auth, then run:

```bash
cd export
git init -b main
git add .
git commit -m "feat: 30 readme worlds — collection previews (collections A-F)"
git remote add origin <your-repo-url>
git push -u origin main
```

Then a README anywhere on GitHub can reference any preview as:
`https://raw.githubusercontent.com/<owner>/<repo>/main/collections/<col>-<slug>.webp`
(or jsDelivr: `https://cdn.jsdelivr.net/gh/<owner>/<repo>@main/collections/<col>-<slug>.webp`).

## Light-theme audit gate

Light-surface templates (zen): A/spec-sheet, A/open-ledger, C/expedition-log, C/trail, B/lab-report, E/wall-label, E/card-catalog, D/none. Verified the root fill on these resolves to the light surface (e.g. zen `#fdfcf9`) and ramp contrast already passed WCAG. Hardcoded-color regression: none (all templates pull color from the theme ramp).

## Manual visual QA still required

Structural/data/escaping checks are automated and green. The "does it look designed" judgment per template still needs a human pass — that has not been faked.