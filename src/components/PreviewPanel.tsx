import { useMemo, useState } from "react";
import { formatCompact, themeInfo, type ReadmeTemplate, type SampleProfile } from "../data/readmeBuilder";
import type { SavedConfig } from "../lib/configs";
import { personaliseReadme, renderReadme } from "../lib/markdown";
import { withAbsoluteUrls, withRenderedSections, withSvgApiUrls } from "../lib/renderSections";

type Props = {
  template: ReadmeTemplate;
  related: ReadmeTemplate[];
  profile: SampleProfile;
  username: string;
  /** Live panel SVGs for this template, once a real profile is loaded. */
  sections?: Record<string, string>;
  saved: boolean;
  onToggleSave: () => void;
  onSelect: (id: string) => void;
  /** The signed-in account's configs, already filtered to known templates. */
  configs: SavedConfig[];
  onOpenConfig: (config: SavedConfig) => void;
};

const REPO_MARK = (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 .7a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.1.7-3.8-1.3-3.8-1.3-.5-1.3-1.2-1.6-1.2-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 .1 1.5-1 1.5-1 .4-.8 1-1 1-1-2.5-.3-5.1-1.2-5.1-5.5 0-1.2.4-2.2 1.1-3-.1-.3-.5-1.4.1-3 0 0 .9-.3 3.1 1.1a10.7 10.7 0 0 1 5.6 0C15.3 5 16.2 5.3 16.2 5.3c.6 1.6.2 2.7.1 3 .7.8 1.1 1.8 1.1 3 0 4.3-2.6 5.2-5.1 5.5.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A12 12 0 0 0 12 .7Z" />
  </svg>
);

/** Right-hand live preview: README document, Code tab, and related templates. */
export default function PreviewPanel({
  template,
  related,
  profile,
  username,
  sections,
  saved,
  onToggleSave,
  onSelect,
  configs,
  onOpenConfig,
}: Props) {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");

  // The template's own copy, swapped to the typed-in profile. Without a live
  // profile this is the sample, and the swap is a no-op.
  const markdown = useMemo(
    () =>
      personaliseReadme(template.markdown, {
        ...profile,
        username,
        streak: (profile as { streak?: number }).streak ?? 0,
        bestStreak: (profile as { bestStreak?: number }).bestStreak ?? 0,
      }),
    [template.markdown, profile, username],
  );
  const html = useMemo(
    () => renderReadme(sections ? withRenderedSections(markdown, template.id, sections) : markdown),
    [markdown, sections, template.id],
  );
  const theme = themeInfo(template.theme);

  const copyMarkdown = async () => {
    const origin = window.location.origin;
    const snippet = withAbsoluteUrls(
      withSvgApiUrls(markdown, template.id, { origin, username, theme: template.theme }),
      origin,
    );
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied("copied");
    } catch {
      setCopied("failed");
    }
    setTimeout(() => setCopied("idle"), 2500);
  };

  return (
    <section className="_previewPanel_81oiv_109" aria-labelledby="live-preview-title">
      <div className="_previewHeading_81oiv_112">
        <div>
          <h2 id="live-preview-title">
            {template.label}
            <button
              type="button"
              className="_saveInline_81oiv_305"
              aria-pressed={saved}
              onClick={onToggleSave}
            >
              {saved ? "Saved" : "Save"}
            </button>
          </h2>
          <p>{template.description}</p>
          <p className="_templateAuthor_81oiv_114">
            <a href={`/templates/${template.id}`}>Template details</a>
          </p>
        </div>
        <span className="_previewMeta_81oiv_117">{template.pricing === "paid" ? "Pro" : "Free"} · {template.theme}</span>
      </div>

      <div className="_actionBar_81oiv_176">
        <span className="_readyState_81oiv_177">
          Sample preview · personalize with your GitHub username
        </span>
        <button className="_primaryAction_81oiv_25" type="button" onClick={copyMarkdown}>
          {copied === "copied" ? "Copied" : copied === "failed" ? "Copy failed" : "Use this template"}
        </button>
      </div>

      <div className="_captionFrameWrap">
        <div className="_previewFrame_81oiv_172">
          <div
            className={`_profilePreview_1e818_1573 rb-gh-shell${
              theme.surface === "dark" ? " _profilePreviewDark_1e818_1672 rb-gh-dark" : ""
            }`}
          >
            <div className="rb-gh-topbar">
              <div className="rb-gh-brand">
                <span className="rb-gh-octo" aria-hidden="true">
                  {REPO_MARK}
                </span>
                <span className="rb-gh-user">{username}</span>
              </div>
              <div className="rb-gh-nav" aria-hidden="true">
                <span className="rb-gh-nav-active">Overview</span>
                <span>
                  Repositories <small>{formatCompact(profile.totalRepos)}</small>
                </span>
                <span>Projects</span>
                <span>Stars</span>
              </div>
            </div>

            <div className="_readmeDocumentViewport_1e818_1590 rb-gh-viewport">
              <div className="rb-gh-layout">
                <aside className="rb-gh-sidebar" aria-label="GitHub profile summary">
                  <img
                    className="rb-gh-avatar"
                    alt=""
                    width={96}
                    height={96}
                    src={profile.avatarUrl}
                  />
                  <div className="rb-gh-names">
                    <strong>{profile.name}</strong>
                    <span>{username}</span>
                  </div>
                  <span className="rb-gh-follow" aria-hidden="true">
                    Follow
                  </span>
                  {profile.bio ? <p className="rb-gh-bio">{profile.bio}</p> : null}
                  <p className="rb-gh-meta">
                    <b>{formatCompact(profile.followers)}</b> followers ·{" "}
                    <b>{formatCompact(profile.following)}</b> following
                  </p>
                  {profile.company ? <p className="rb-gh-detail">{profile.company}</p> : null}
                  {profile.location ? <p className="rb-gh-detail">{profile.location}</p> : null}
                </aside>

                <div className="rb-gh-main">
                  <div className="rb-gh-readme-box">
                    <div className="rb-gh-readme-head">
                      <span className="rb-gh-readme-path">
                        {username} <b>/</b> README.md
                      </span>
                      <span className="rb-gh-readme-tabs">
                        <button
                          type="button"
                          className={tab === "preview" ? "is-active" : undefined}
                          aria-pressed={tab === "preview"}
                          onClick={() => setTab("preview")}
                        >
                          Preview
                        </button>
                        <button
                          type="button"
                          className={tab === "code" ? "is-active" : undefined}
                          aria-pressed={tab === "code"}
                          onClick={() => setTab("code")}
                        >
                          Code
                        </button>
                      </span>
                    </div>
                    {tab === "preview" ? (
                      <article
                        className="_readmeDocument_1e818_1590 rb-gh-readme-body"
                        aria-label={`${username} README preview`}
                        dangerouslySetInnerHTML={{ __html: html }}
                      />
                    ) : (
                      <pre
                        className="_readmeDocumentCode_1e818_1666 rb-gh-readme-code"
                        aria-label={`${username} README.md source`}
                      >
                        <code>{markdown}</code>
                      </pre>
                    )}
                  </div>

                  {profile.pinnedRepos?.length ? (
                    <section className="rb-gh-pinned" aria-label="Pinned repositories">
                      <h4>Pinned</h4>
                      <div className="rb-gh-pinned-grid">
                        {profile.pinnedRepos.slice(0, 4).map((repo) => (
                          <div key={repo.name} className="rb-gh-repo-card">
                            <strong>{repo.name}</strong>
                            {repo.description ? <p>{repo.description}</p> : null}
                            <div className="rb-gh-repo-meta">
                              {repo.language ? <span>{repo.language}</span> : null}
                              <span>★ {formatCompact(repo.stars)}</span>
                              <span>⑂ {formatCompact(repo.forks)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="_previewHint_81oiv_179">
        This is a sample, not your profile. Enter your username to personalize it before exporting.
      </p>

      {configs.length ? (
        <section className="_related_81oiv_305" aria-labelledby="saved-configs-title">
          <h3 id="saved-configs-title">Your saved configs</h3>
          <div className="_relatedList_81oiv_305">
            {configs.map((config) => (
              <button key={config.id} type="button" onClick={() => onOpenConfig(config)}>
                <b>{config.name}</b>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <section className="_related_81oiv_305" aria-labelledby="more-like-this">
        <h3 id="more-like-this">More like this</h3>
        <div className="_relatedList_81oiv_305">
          {related.map((item) => (
            <button key={item.id} type="button" onClick={() => onSelect(item.id)}>
              <i aria-hidden="true" style={{ background: themeInfo(item.theme).hex }} />
              <b>{item.label}</b>
            </button>
          ))}
        </div>
      </section>
    </section>
  );
}
