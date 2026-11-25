import type { CSSProperties } from "react";
import { cardMetrics } from "../data/readmeCardMetrics";
import {
  isNewThisWeek,
  savesLabel,
  usesLabel,
  type ReadmeTemplate,
} from "../data/readmeBuilder";

type Props = {
  template: ReadmeTemplate;
  selected: boolean;
  saved: boolean;
  likes: number;
  liked: boolean;
  onSelect: () => void;
  onToggleSave: () => void;
  onToggleLike: () => void;
};

/** Fallback thumbnail: the first image inside the template's own markdown. */
function previewSource(template: ReadmeTemplate): string | null {
  if (template.previewAsset) return template.previewAsset;
  const html = /<img\b[^>]*\bsrc=["']([^"']+)["']/i.exec(template.markdown)?.[1];
  if (html) return html;
  return /!\[[^\]]*\]\(([^)\s]+)/.exec(template.markdown)?.[1] ?? null;
}

export default function TemplateCard({
  template,
  selected,
  saved,
  likes,
  liked,
  onSelect,
  onToggleSave,
  onToggleLike,
}: Props) {
  const src = previewSource(template);
  const metrics = cardMetrics(template.id, template.source === "community");
  const tag = template.animated
    ? "Animated"
    : template.source === "community"
      ? "Community"
      : template.category;

  return (
    <div
      id={`template-${template.id}`}
      data-card=""
      className={`_templateCard_81oiv_132 ${selected ? "_templateCardSelected_81oiv_140" : ""}`}
      style={{ "--card-h": `${metrics.height}px`, "--card-span": metrics.span } as CSSProperties}
    >
      <div
        data-thumb=""
        className={`_templateThumbnail_81oiv_142${src ? " _templateThumbnailImage_81oiv_144" : ""}`}
        style={{ "--thumb-h": `${metrics.thumb}px` } as CSSProperties}
      >
        {src ? <img alt={`${template.label} preview`} loading="lazy" src={src} /> : null}
      </div>
      <button
        type="button"
        className="_saveButton_81oiv_305 "
        aria-pressed={saved}
        aria-label={`Save ${template.label}`}
        onClick={(event) => {
          event.stopPropagation();
          onToggleSave();
        }}
      >
        Save
      </button>
      <div className="_templateCardMeta_81oiv_157">
        <div className="_templateCardTitle_81oiv_158">
          <button
            type="button"
            className="_cardSelect_81oiv_135"
            aria-pressed={selected}
            onClick={onSelect}
          >
            <strong>{template.label}</strong>
          </button>
        </div>
        <span>{template.description}</span>
        {template.source === "community" ? (
          <span className="_templateAuthor_81oiv_114">
            by @{template.author} · {usesLabel(template.uses ?? 0)}
            {isNewThisWeek(template) ? (
              <span className="_newThisWeek_81oiv_356">New this week</span>
            ) : null}
          </span>
        ) : null}
        <div className="_templateTags_81oiv_139">
          <small className={template.pricing === "paid" ? "_paidTag_81oiv_163" : "_freeTag_81oiv_163"}>
            {template.pricing === "paid" ? "Pro" : "Free"}
          </small>
          {template.animated ? (
            <small className="_animatedTag_81oiv_317">Animated</small>
          ) : (
            <small>{tag}</small>
          )}
          <small>{savesLabel(template.saves)}</small>
          {template.source === "community" ? (
            <button
              type="button"
              className="_like_1x1uo_2 _sm_1x1uo_2"
              aria-pressed={liked}
              title="Like this template"
              aria-label={`Like this template, ${likes} likes`}
              onClick={(event) => {
                event.stopPropagation();
                onToggleLike();
              }}
            >
              <span aria-hidden="true">{liked ? "♥" : "♡"}</span> {likes} like{likes === 1 ? "" : "s"}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
