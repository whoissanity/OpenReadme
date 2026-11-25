/**
 * Edge cases + structural self-review for Collection F.
 * - empty profile (no pinned repos, no languages, no bio)
 * - a hostile profile (quotes, ampersands, angle brackets, long text, XSS attempt)
 * Verifies well-formed, single-root SVG, no attribute breakage.
 */
import { renderTemplate } from "./collection-f.mjs";

const TEMPLATES = [
  ["scoreboard", "neon"],
  ["campaign", "aurora"],
  ["speedrun", "satan"],
  ["viewport", "matrix"],
  ["tasting-menu", "satan"],
];

const emptyProfile = {
  name: "Jane", bio: "", avatarUrl: "", location: "", company: "",
  followers: 0, following: 0, totalContributions: 0, totalStars: 0, totalRepos: 0,
  languages: [], pinnedRepos: [],
};

const hostileProfile = {
  name: `Tom "the <&> hacker" Lee`,
  bio: `cross-<platform> & "edge" // builder'>`,
  avatarUrl: "https://e.io/a.png",
  location: `NY "HQ"`, company: "A&B <Co>", followers: 5, following: 3,
  totalContributions: 7, totalStars: 9999, totalRepos: 2,
  languages: [
    { name: `C&<C++>`, color: "#f34b7d", percentage: 60 },
    { name: `"Go" <lang>`, color: "#00add8", percentage: 40 },
  ],
  pinnedRepos: [
    { name: `a&<b onload=alert(1)>`, description: `quote " q & angle <all> <script>alert('x')</script>`, stars: 1, forks: 2, language: `C&<C++>`, url: "#", languageColor: "#fff", homepage: "", pushedAt: "" },
    { name: `repo "two" & <three>`, description: `a very long description that will need to wrap and wrap and keep wrapping far beyond any single label width to prove the wrapping path works`, stars: 3, forks: 4, language: `"Go"`, url: "#", languageColor: "#fff", homepage: "", pushedAt: "2024-01-01T00:00:00Z" },
  ],
};

function check(label, profile) {
  let okAll = true;
  console.log(`\n== ${label} ==`);
  for (const [slug, theme] of TEMPLATES) {
    let svg;
    try {
      svg = renderTemplate("f", slug, profile, theme);
    } catch (err) {
      console.log(`  ✗ ${slug}: THREW ${err.message}`);
      okAll = false;
      continue;
    }
    const open = (svg.match(/<svg/g) || []).length;
    const close = (svg.match(/<\/svg>/g) || []).length;
    // must not leak a raw '"', '&', '<', or '>' into an un-escaped text context.
    const withoutTags = svg.replace(/<[^>]*>/g, "");
    const strayAmp = (withoutTags.match(/&(?!amp;|lt;|gt;|quot;|apos;)/g) || []).length;
    const strayLt = (withoutTags.match(/[<>]/g) || []).length;
    // A REAL leak requires content to break out into an attribute or element.
    // Text is escaped once (escapeXml -> < > & " ' become entities), proven by
    // strayAmp/strayLt above. Only flag (a) a literal unescaped <script tag, or
    // (b) a raw quote break-out into an event handler: a literal `" onx=` or `' onx=`.
    // Escaped `&quot; onx=` is inert text and must NOT count.
    const scriptLeak = /<script/i.test(svg)
      || /(["'])\s+on[a-z]+\s*=/i.test(svg);
    const good = open === 1 && close === 1 && strayAmp === 0 && strayLt === 0 && !scriptLeak;
    console.log(`  ${good ? "✓" : "✗"} ${slug}  (open:${open} close:${close} strayAmp:${strayAmp} strayLt:${strayLt} leak:${scriptLeak})`);
    if (!good) okAll = false;
  }
  return okAll;
}

const e1 = check("empty profile", emptyProfile);
const e2 = check("hostile/XSS profile", hostileProfile);
const e3 = check("normal profile", {
  name: "Ava Reyes", bio: "calm interfaces", avatarUrl: "https://x/a.png", location: "PDX",
  company: "foundry", followers: 40817, following: 240, totalContributions: 3999,
  totalStars: 62958, totalRepos: 242,
  languages: [{ name: "TypeScript", color: "#3178c6", percentage: 100 }],
  pinnedRepos: [
    { name: "vitesse", description: "Vite starter", stars: 12000, forks: 400, language: "TypeScript", url: "#", languageColor: "#000", homepage: "", pushedAt: "2024-11-02T10:00:00Z" },
  ],
});

console.log(`\nempty:${e1} hostile:${e2} normal:${e3}`);
process.exit(e1 && e2 && e3 ? 0 : 1);