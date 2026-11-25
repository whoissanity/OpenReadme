# How search works on gitskins.com

Captured 2026-11-25 against the live site with the local browser (DOM snapshot + network log)
and the production JS chunks downloaded from `/_next/static/chunks/`.

## 1. The search surface

There is no search page and no search API. Search is a global command palette in the
site header:

| Evidence | Value |
| --- | --- |
| Trigger button (`aria-label`) | `Search templates and pages` |
| Dialog (`aria-label`) | `Search themes and pages` |
| Input placeholder | `Search themes and pages...` |
| Shortcut | `Ctrl+K` / `Cmd+K`, or a `window` event named `open-command-palette` |
| Component file | `chunks/CommandPaletteWrapper-BCG3NQRO.js` |

From the chunk's wrapper:

```js
window.addEventListener(`keydown`, e => {
  (e.metaKey || e.ctrlKey) && e.key === `k` && (e.preventDefault(), t(!0))
});
window.addEventListener(`open-command-palette`, n);
```

The header button does not link anywhere — it dispatches `open-command-palette`, which is
why opening the palette produces no navigation and no request.

## 2. The index

Two in-memory arrays are concatenated at render time: navigation entries first, theme
entries second. Nothing is fetched.

```js
g = navItems.map(({ label, href }) => ({ type: `nav`, label, href }));
_ = themes.map(e => ({ type: `theme`, id: e.id, name: e.name,
                       description: e.description, href: `/themes/${e.id}` }));
v = [...g, ..._];
```

`navItems` comes from `chunks/nav-CtQEO4iV.js`; `themes` from
`chunks/landing-themes-C2mxqu9p.js` — both are bundled constants.

## 3. The matching rule

Verbatim from `CommandPaletteWrapper`:

```js
y = c.toLowerCase().trim(),
b = v.filter(e => {
  if (e.type === `nav`) {
    let t = a.find(t => t.href === e.href && t.label === e.label);
    return `${e.label} ${t?.keywords ?? ``}`.toLowerCase().includes(y)
  }
  return `${e.name} ${e.description}`.toLowerCase().includes(y)
})
```

So the whole algorithm is:

1. Normalize the query: `toLowerCase().trim()`.
2. Page/nav entries match against `label + " " + keywords`.
3. Theme entries match against `name + " " + description`.
4. Test with `String.includes` — plain substring, case-insensitive.
5. Keep the original array order; there is no score, sort, fuzzy match, tokenization,
   stemming or debounce.
6. An empty query matches everything (`"".includes("")` is true), which is why opening the
   palette lists the full catalog.

## 4. Observed behavior

- Open palette → ~50 entries listed (pages, templates, theme names such as `Satan`,
  `Neon`, `Dracula`, `Midnight`), grouped only by source order, not by headers.
- Type `neon` → exactly two results: `Neon Skyline template`, `Neon`.
- The network panel shows **no request** while typing; the only calls on the page are
  `api/stripe/plans`, `api/auth/session`, `api/entry-clicks` and Cloudflare RUM.
- The active row is the first result; `scrollIntoView({ block: "nearest" })` keeps it visible.

## 5. Keyboard and dismissal

```js
if (e.key === `Escape`)      { e.preventDefault(); t(); return }                 // close
if (e.key === `ArrowDown`)   { e.preventDefault(); d(i => (i+1) % Math.max(1, b.length)) }
if (e.key === `ArrowUp`)     { e.preventDefault(); d(i => (i-1+b.length) % Math.max(1, b.length)) }
if (e.key === `Enter` && b[S]) { e.preventDefault(); x(b[S]) }
if (e.key === `Tab`)         { /* wrap focus between first and last focusable */ }
```

Plus: backdrop click closes, `document.body.style.overflow = "hidden"` while open, the
previously focused element is restored on close, and the index is clamped with
`Math.min(active, Math.max(0, results.length - 1))`.

Selection routes in-app, except hash links:

```js
e.href.startsWith(`/#`) ? window.location.href = e.href : router.push(e.href)
```

## 6. Evidence files in this repo

- `home.html` — server-rendered HTML (74,692 bytes), includes the palette's `aria-label`
  and the nav trigger.
- `chunklist.txt` — the 45 script chunks the page loads.
- `chunks/CommandPaletteWrapper-BCG3NQRO.js` — the palette component (6,237 bytes).
- `chunks/nav-CtQEO4iV.js`, `chunks/landing-themes-C2mxqu9p.js` — the index data.

## 7. What this project implements

`src/lib/search.ts` reproduces the rule above: `normalizeQuery` (`toLowerCase().trim()`),
`haystack` (`label + keywords` for pages, `label + description` for skins), and
`searchEntries` (substring filter, index order preserved).

`src/CommandPalette.tsx` reproduces the interaction: `Ctrl/⌘+K` and a header button, flat
index rendered in two groups (Pages, then Skins), arrow-key wrap-around, `Enter` to select,
`Esc`/backdrop to close, active-row `scrollIntoView`, scroll lock and focus restore.

Deliberate additions (not present in the source): match highlighting via `<mark>`, group
headings, a visible result count, a "No results for …" state, and pointer hover syncing the
active row. No ranking was added, so result order still equals index order.
