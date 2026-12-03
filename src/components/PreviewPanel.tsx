import { useMemo, useState } from "react";
import { themeInfo, type ReadmeTemplate, type SampleProfile } from "../data/readmeBuilder";
import type { SavedConfig } from "../lib/configs";
import { renderReadme } from "../lib/markdown";
import { MicrographicMark } from "./Micrographics";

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

const ARROW = (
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
    <path d="M3 12h17" />
    <path d="m14 6 6 6-6 6" />
  </svg>
);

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
  saved,
  onToggleSave,
  onSelect,
  configs,
  onOpenConfig,
}: Props) {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const html = useMemo(() => renderReadme(template.markdown), [template.markdown]);
  const theme = themeInfo(template.theme);

  return (
    <section className="_previewPanel_81oiv_109" aria-labelledby="live-preview-title">
      <div className="_previewHeading_81oiv_112">
        <div>
          <p className="_panelEyebrow_81oiv_17">
            <span className="_liveDot_81oiv_171" /> Selected README
          </p>
          <h2 id="live-preview-title">
            {template.label}
            <span className="_sectionIndexMicro" aria-hidden="true">
              <MicrographicMark symbol="registration" />
              <span>01 / CANVAS</span>
            </span>
            <button
              type="button"
              className="_saveInline_81oiv_305 "
              aria-pressed={saved}
              onClick={onToggleSave}
            >
              Save
            </button>
          </h2>
          <p>{template.description}</p>
          <p className="_templateAuthor_81oiv_114">
            <a href={`/templates/${template.id}`}>Template details</a>
          </p>
        </div>
        <span className="_previewMeta_81oiv_117">{template.pricing === "paid" ? "Pro" : "Free"} · Sample profile</span>
      </div>

      <div className="_actionBar_81oiv_176">
        <span className="_readyState_81oiv_177">
          Sample preview · personalize with your GitHub username
        </span>
        <button className="_primaryAction_81oiv_25" type="button">
          Use this template {ARROW}
        </button>
      </div>

      <div className="_captionFrameWrap">
        <div className="_captionCornerTag" aria-hidden="true">
          <span>THEME / {template.theme}</span>
          <MicrographicMark symbol="bracket" />
        </div>
        <div className="_previewFrame_81oiv_172">
          <div
            className={`_profilePreview_1e818_1573${
              theme.surface === "dark" ? " _profilePreviewDark_1e818_1672" : ""
            }`}
          >
            <div className="_profilePreviewBar_1e818_1596">
              <span className="_profilePreviewDots_1e818_1597" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="_profilePreviewRepoMark_1e818_1602" aria-hidden="true">
                {REPO_MARK}
              </span>
              <img
                className="_profilePreviewAvatarMini_1e818_1604"
                alt=""
                width={24}
                height={24}
                src={profile.avatarUrl}
              />
              <span className="_profilePreviewPath_1e818_1605">
                {username} <b>/</b> README.md
              </span>
              <span className="_profilePreviewTabs_1e818_1608">
                <button
                  type="button"
                  className={tab === "preview" ? "_profilePreviewTabActive_1e818_1611" : undefined}
                  aria-pressed={tab === "preview"}
                  onClick={() => setTab("preview")}
                >
                  Preview
                </button>
                <button
                  type="button"
                  aria-pressed={tab === "code"}
                  onClick={() => setTab("code")}
                >
                  Code
                </button>
                <span aria-hidden="true">•••</span>
              </span>
            </div>
            <div className="_readmeDocumentViewport_1e818_1590">
              {tab === "preview" ? (
                <article
                  className="_readmeDocument_1e818_1590"
                  aria-label={`${username} README preview`}
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              ) : (
                <pre className="_readmeDocumentCode_1e818_1666" aria-label={`${username} README.md source`}>
                  <code>{template.markdown}</code>
                </pre>
              )}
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
