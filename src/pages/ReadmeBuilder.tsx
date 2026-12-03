import { useEffect, useMemo, useRef, useState } from "react";
import PreviewPanel from "../components/PreviewPanel";
import SiteNav from "../components/SiteNav";
import TemplatePanel from "../components/TemplatePanel";
import { MicrographicMark, MicrographicSprite } from "../components/Micrographics";
import { me, useAccount } from "../lib/auth";
import {
  carrySavedTemplates,
  listConfigs,
  removeConfig,
  saveConfig,
  type SavedConfig,
} from "../lib/configs";
import { loadGithubProfile, type LiveProfile } from "../lib/githubProfile";
import { renderSections } from "../lib/renderSections";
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
  const { account, ready: accountReady } = useAccount();
  const [configs, setConfigs] = useState<SavedConfig[]>([]);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [likes, setLikes] = useState<Record<string, number>>({});
  // Keep gallery links focused on their chosen template; fall back to the first featured card.
  const [selectedId, setSelectedId] = useState<string>(() => {
    const requested = new URLSearchParams(window.location.search).get("template");
    return requested && templates.some((template) => template.id === requested)
      ? requested
      : "foil-pass";
  });

  // Signed in, the account's rows are the only copy; signed out, the browser's.
  // Nothing is written until the sign-in check answers, so a click just after
  // load cannot land in storage and be missed by the migration.
  useEffect(() => {
    if (!accountReady || account) return;
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify([...saved]));
    } catch {
      /* storage may be unavailable */
    }
  }, [saved, account, accountReady]);

  useEffect(() => {
    if (!account) return;
    let active = true;
    void (async () => {
      await carrySavedTemplates();
      const rows = await listConfigs();
      if (!active || !rows) return;
      setConfigs(rows);
      setSaved(new Set(rows.map((row) => row.templateId)));
    })();
    return () => {
      active = false;
    };
  }, [account]);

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

  // One save/unsave in flight per template: a second click before that request
  // settles would race it and leave a row while the button says unsaved.
  const pendingSaves = useRef(new Set<string>());

  function toggleSave(id: string) {
    if (pendingSaves.current.has(id)) return;
    pendingSaves.current.add(id);

    const removing = saved.has(id);
    const template = templates.find((entry) => entry.id === id);
    setSaved((current) => {
      const next = new Set(current);
      if (removing) next.delete(id);
      else next.add(id);
      return next;
    });

    void (async () => {
      try {
        // Wait for the session check before choosing the account over storage.
        if (!(account ?? (await me()))) return;
        if (removing) {
          const row = configs.find((entry) => entry.templateId === id);
          if (!row) return;
          if (await removeConfig(row.id)) {
            setConfigs((rows) => rows.filter((entry) => entry.id !== row.id));
          } else {
            setSaved((current) => new Set(current).add(id));
          }
          return;
        }
        const created = await saveConfig(id, template?.label ?? id, { handle: live?.handle ?? null });
        if (created) {
          setConfigs((rows) => [created, ...rows.filter((row) => row.id !== created.id)]);
        } else {
          setSaved((current) => {
            const next = new Set(current);
            next.delete(id);
            return next;
          });
        }
      } finally {
        pendingSaves.current.delete(id);
      }
    })();
  }

  /** Reopen a saved config: its template and the profile it was saved with. */
  function openConfig(config: SavedConfig) {
    if (templates.some((entry) => entry.id === config.templateId)) setSelectedId(config.templateId);
    const handle =
      config.config && typeof config.config === "object"
        ? (config.config as { handle?: unknown }).handle
        : null;
    if (typeof handle === "string" && handle) void personalise(handle);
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

  // Personalization: a real GitHub profile loaded into the preview instead of
  // the sample. Starts as the site's sample (Anthony Fu) until the user types
  // their own handle.
  const [live, setLive] = useState<LiveProfile | null>(null);
  const [personalising, setPersonalising] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drawn, setDrawn] = useState<{ id: string; panels: Record<string, string> } | null>(null);
  const profile = live ?? sampleProfile;
  const username = live?.handle ?? sampleUsername;

  async function personalise(handle: string) {
    if (!handle) return;
    setPersonalising(true);
    setError(null);
    try {
      setLive(await loadGithubProfile(handle));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t load that profile.");
    } finally {
      setPersonalising(false);
    }
  }

  async function handlePersonalise(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.querySelector("input");
    await personalise((input?.value ?? "").trim().replace(/^@/, ""));
  }

  // Redraw the selected template's panels with the loaded profile's repos,
  // languages and calendar; the baked sample assets stay as the fallback.
  const selectedTemplate = selected;
  useEffect(() => {
    if (!live) {
      setDrawn(null);
      return;
    }
    let active = true;
    renderSections(selectedTemplate, live)
      .then((panels) => {
        if (active && Object.keys(panels).length) setDrawn({ id: selectedTemplate.id, panels });
      })
      .catch(() => {
        /* keep the sample panels if a world cannot be drawn */
      });
    return () => {
      active = false;
    };
  }, [live, selectedTemplate]);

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
            </div>
            <form
              className="_usernameForm_81oiv_20"
              onSubmit={handlePersonalise}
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
                <button type="submit" disabled={personalising}>
                  {personalising ? "Loading profile…" : "Personalize previews"}
                </button>
              </div>
              <small>{personalising ? "Reading public GitHub data…" : "Uses public GitHub profile data. No sign-in required to preview."}</small>
              {error && <small className="_personaliseError">{error}</small>}
            </form>
            <span className="_heroMicrographic" aria-hidden="true">
              <MicrographicMark symbol="registration" />
              <span>FORMAT / README.md</span>
              <MicrographicMark symbol="crosshair" />
            </span>
          </section>

          <section className="_profileBar_81oiv_41" aria-label="GitHub profile">
            <img alt="" width={52} height={52} src={profile.avatarUrl} />
            <div className="_profileIdentity_81oiv_43">
              <strong>{live ? profile.name : `Sample profile · ${profile.name}`}</strong>
              <span>
                @{username}
                {profile.location ? ` · ${profile.location}` : ""} ·{" "}
                <a
                  className="_profileLink_81oiv_48"
                  href={`https://github.com/${username}`}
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
                <b>{formatCompact(profile.totalRepos)}</b> repositories
              </span>
              <span>
                <b>{formatCompact(profile.followers)}</b> followers
              </span>
              <span>
                <b>{formatCompact(profile.totalContributions)}</b> contributions
              </span>
            </div>
          </section>

          <div className="_workspace_81oiv_108">
            <PreviewPanel
              template={selected}
              related={related}
              profile={profile}
              username={username}
              sections={drawn?.id === selected.id ? drawn.panels : undefined}
              saved={saved.has(selected.id)}
              onToggleSave={() => toggleSave(selected.id)}
              onSelect={setSelectedId}
              configs={configs.filter((config) =>
                templates.some((entry) => entry.id === config.templateId),
              )}
              onOpenConfig={openConfig}
            />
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
                  profile, from recruiter-ready layouts to animated ones like Night Route or
                  Fledgling.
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
                  README.md at the top of your profile. BetterReadme can create that repository
                  for you when you publish.
                </p>
              </details>
            </div>
            <p className="_related_1ma6o_65">
              More: <a href="/readme-builder">browse every template</a>,{" "}
              <a href="#studio-how">see how it works</a>, and{" "}
              <a href="/">read about the project</a>.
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
