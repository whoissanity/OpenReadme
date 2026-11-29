import { useEffect, useMemo, useState } from "react";
import PreviewPanel from "../components/PreviewPanel";
import SiteNav from "../components/SiteNav";
import TemplatePanel from "../components/TemplatePanel";
import { MicrographicMark, MicrographicSprite } from "../components/Micrographics";
import {
  CATEGORY_FILTERS,
  COLOURS,
  formatCompact,
  matchesCategoryFilter,
  matchesColours,
  matchesLook,
  relatedTemplates,
  sampleProfile,
  sampleUsername,
  searchTemplates,
  sortTemplates,
  templates,
  themeInfo,
  type CategoryFilterId,
  type LookId,
  type SortId,
} from "../data/readmeBuilder";

const SOURCE = "https://www.gitskins.com";
const SAVED_KEY = "gitskins_saved_templates";

function loadSaved(): Set<string> {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    const ids = raw ? (JSON.parse(raw) as string[]) : [];
    return new Set(ids);
  } catch {
    return new Set();
  }
}

/** `/readme-builder` — README Studio, cloned from the live page and its own catalog. */
export default function ReadmeBuilder() {
  const [category, setCategory] = useState<CategoryFilterId>("all");
  const [looks, setLooks] = useState<LookId[]>([]);
  const [colours, setColours] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortId>("featured");
  const [saved, setSaved] = useState<Set<string>>(loadSaved);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [likes, setLikes] = useState<Record<string, number>>({});
  // Keep gallery links focused on their chosen template; fall back to the first featured card.
  const [selectedId, setSelectedId] = useState<string>(() => {
    const requested = new URLSearchParams(window.location.search).get("template");
    return requested && templates.some((template) => template.id === requested)
      ? requested
      : "foil-pass";
  });

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify([...saved]));
    } catch {
      /* storage may be unavailable */
    }
  }, [saved]);

  const visible = useMemo(() => {
    const filtered = templates.filter(
      (template) =>
        matchesCategoryFilter(template, category, saved) &&
        looks.every((look) => matchesLook(template.theme, look)) &&
        matchesColours(template.theme, colours),
    );
    return sortTemplates(searchTemplates(filtered, query), sort);
  }, [category, looks, colours, query, sort, saved]);

  const availableColours = useMemo(
    () =>
      [
        ...new Set(
          templates
            .map((template) => themeInfo(template.theme).colour)
            .filter((id): id is string => Boolean(id)),
        ),
      ].sort((a, b) => COLOURS.findIndex((c) => c.id === a) - COLOURS.findIndex((c) => c.id === b)),
    [],
  );

  const selected = templates.find((template) => template.id === selectedId) ?? templates[0];
  const related = useMemo(
    () => relatedTemplates(selected, visible.length ? visible : templates),
    [selected, visible],
  );

  function toggleSave(id: string) {
    setSaved((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleLike(id: string) {
    setLiked((current) => {
      const next = new Set(current);
      const base = likes[id] ?? templates.find((template) => template.id === id)?.likes ?? 0;
      if (next.has(id)) {
        next.delete(id);
        setLikes((counts) => ({ ...counts, [id]: Math.max(0, (counts[id] ?? base) - 1) }));
      } else {
        next.add(id);
        setLikes((counts) => ({ ...counts, [id]: (counts[id] ?? base) + 1 }));
      }
      return next;
    });
  }

  function toggleLook(id: LookId) {
    setLooks((current) => (current.includes(id) ? current.filter((look) => look !== id) : [...current, id]));
  }

  function toggleColour(id: string) {
    setColours((current) =>
      current.includes(id) ? current.filter((colour) => colour !== id) : [...current, id],
    );
  }

  return (
    <main className="animate-fade-in">
      <MicrographicSprite />
      <div className="_page_81oiv_1">
        <SiteNav />
        <div className="_main_81oiv_15">
          <section className="_hero_81oiv_16">
            <div>
              <p className="_eyebrow_81oiv_17">The profile workshop · 01</p>
              <h1>Give your profile a front page.</h1>
              <p className="_heroCopy_81oiv_19">
                Start with a layout, then make the README feel unmistakably yours.
              </p>
              <button type="button" className="_demoLink_81oiv_280">
                <svg width={14} height={14} viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
                </svg>
                How it works · 2 min
              </button>
            </div>
            <form
              className="_usernameForm_81oiv_20"
              onSubmit={(event) => {
                event.preventDefault();
                const input = event.currentTarget.querySelector("input");
                const username = (input?.value ?? "").trim().replace(/^@/, "");
                window.location.href = username
                  ? `${SOURCE}/readme-builder?username=${encodeURIComponent(username)}`
                  : `${SOURCE}/readme-builder`;
              }}
            >
              <label htmlFor="direct-onboarding-username">Start with a GitHub profile</label>
              <div className="_usernameInputWrap_81oiv_22">
                <span aria-hidden="true">@</span>
                <input
                  id="direct-onboarding-username"
                  placeholder="your-username"
                  autoComplete="username"
                  spellCheck={false}
                />
                <button type="submit">Personalize previews</button>
              </div>
              <small>Uses public GitHub profile data. No sign-in required to preview.</small>
            </form>
            <span className="_heroMicrographic" aria-hidden="true">
              <MicrographicMark symbol="registration" />
              <span>FORMAT / README.md</span>
              <MicrographicMark symbol="crosshair" />
            </span>
          </section>

          <section className="_profileBar_81oiv_41" aria-label="GitHub profile">
            <img alt="" width={52} height={52} src={sampleProfile.avatarUrl} />
            <div className="_profileIdentity_81oiv_43">
              <strong>Sample profile · {sampleProfile.name}</strong>
              <span>
                @{sampleUsername}
                {sampleProfile.location ? ` · ${sampleProfile.location}` : ""} ·{" "}
                <a
                  className="_profileLink_81oiv_48"
                  href={`https://github.com/${sampleUsername}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub{" "}
                  <svg
                    aria-hidden="true"
                    focusable="false"
                    width="1em"
                    height="1em"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.1}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ display: "inline-block", verticalAlign: "middle", flexShrink: 0 }}
                  >
                    <path d="M5 19 19 5" />
                    <path d="M9 5h10v10" />
                  </svg>
                </a>
              </span>
            </div>
            <div className="_profileFacts_81oiv_46">
              <span>
                <b>{formatCompact(sampleProfile.totalRepos)}</b> repositories
              </span>
              <span>
                <b>{formatCompact(sampleProfile.followers)}</b> followers
              </span>
              <span>
                <b>{formatCompact(sampleProfile.totalContributions)}</b> contributions
              </span>
            </div>
            <div className="_addOns_81oiv_57" role="group" aria-label="Add to your README">
              <span className="_addOnsLabel_81oiv_58">Add to your README</span>
              <button type="button" className="_addOn_81oiv_57">
                <i aria-hidden="true">+</i>Import resume
              </button>
            </div>
          </section>

          <div className="_workspace_81oiv_108">
            <TemplatePanel
              templates={templates}
              visible={visible}
              category={category}
              looks={looks}
              colours={colours}
              query={query}
              sort={sort}
              selectedId={selected.id}
              saved={saved}
              liked={liked}
              likes={likes}
              availableColours={availableColours}
              onCategory={(id) => setCategory(id === category ? CATEGORY_FILTERS[0].id : id)}
              onLook={toggleLook}
              onColour={toggleColour}
              onQuery={setQuery}
              onSort={setSort}
              onSelect={setSelectedId}
              onToggleSave={toggleSave}
              onToggleLike={toggleLike}
            />
            <PreviewPanel
              template={selected}
              related={related}
              profile={sampleProfile}
              username={sampleUsername}
              saved={saved.has(selected.id)}
              onToggleSave={() => toggleSave(selected.id)}
              onSelect={setSelectedId}
            />
          </div>
        </div>
      </div>

      <div className="mk _page_1ma6o_1" style={{ minHeight: 0 }}>
        <div className="_shell_1ma6o_2">
          <section className="_block_1ma6o_24" aria-labelledby="studio-what">
            <h2 id="studio-what">
              A GitHub profile README generator that uses your real profile
            </h2>
            <p className="_lede_1ma6o_10">
              README Studio turns a GitHub username into a finished profile README. Choose from {templates.length} GitHub profile README templates, free and Pro, see each one with your own
              repositories and stats, then publish it to your profile or copy the Markdown.
            </p>
          </section>
          <section className="_block_1ma6o_24" aria-labelledby="studio-how">
            <h2 id="studio-how">How it works</h2>
            <ol className="_howTo_1ma6o_57">
              <li>
                <b>Type your GitHub username</b>
                <span>
                  README Studio reads your public profile: name, bio, pinned and top repositories,
                  languages, stars and your contribution calendar. No sign-in is needed to preview.
                </span>
              </li>
              <li>
                <b>Pick a template</b>
                <span>
                  Every template fills in with your own data, so you compare real versions of your
                  profile, from recruiter-ready layouts to animated ones like Contribution City or
                  Signal Run.
                </span>
              </li>
              <li>
                <b>Publish or copy the Markdown</b>
                <span>
                  Publish to your username/username repository in one click, or copy the README.md.
                  Cards and stats are images that refresh from your GitHub data after you publish.
                </span>
              </li>
            </ol>
          </section>
          <section className="_block_1ma6o_24" aria-labelledby="studio-faq">
            <h2 id="studio-faq">Questions</h2>
            <div className="_faqs_1ma6o_61">
              <details className="mk-card">
                <summary>Is this GitHub profile README generator free?</summary>
                <p>
                  Yes, for the free templates. Free templates can be previewed, copied and
                  published at no cost. Pro templates need a ReadmeSkins Pro plan or a one-time
                  README export, and every template can be previewed with your own profile first.
                </p>
              </details>
              <details className="mk-card">
                <summary>Do I have to write Markdown?</summary>
                <p>
                  No. The generator writes the README.md for you. You can edit any section before
                  publishing, or copy the Markdown and change it by hand.
                </p>
              </details>
              <details className="mk-card">
                <summary>Can a GitHub profile README be animated?</summary>
                <p>
                  Yes, with animated SVG images. Templates tagged Animated use them, for example a
                  3D contribution city or a ship flying across your contribution graph. GitHub does
                  not run JavaScript in a README.
                </p>
              </details>
              <details className="mk-card">
                <summary>Where does my profile README go?</summary>
                <p>
                  In a public repository named exactly like your GitHub username. GitHub shows its
                  README.md at the top of your profile. GitSkins can create that repository for you
                  when you publish.
                </p>
              </details>
            </div>
            <p className="_related_1ma6o_65">
              More: <a href="/templates">all GitHub profile README templates</a>,{" "}
              <a href="/blog/best-github-readme-animations">animated GitHub README ideas</a>,{" "}
              <a href="/github-3d-contribution-graph">a 3D contribution graph for your README</a> and{" "}
              <a href="/blog/best-github-profile-readme-generators">
                how README generators compare
              </a>
              .
            </p>
          </section>
          <footer className="_micrographicFooter" aria-hidden="true">
            <MicrographicMark symbol="barcode" />
            <span>INDEX / {templates.length} TEMPLATES · README.md</span>
          </footer>
        </div>
      </div>
    </main>
  );
}
