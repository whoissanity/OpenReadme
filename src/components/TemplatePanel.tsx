import { useEffect, useRef } from "react";
import {
  CATEGORY_FILTERS,
  COLOURS,
  LOOKS,
  SORTS,
  type CategoryFilterId,
  type LookId,
  type ReadmeTemplate,
  type SortId,
} from "../data/readmeBuilder";
import TemplateCard from "./TemplateCard";
import { MicrographicMark } from "./Micrographics";

type Props = {
  templates: ReadmeTemplate[];
  visible: ReadmeTemplate[];
  category: CategoryFilterId;
  looks: LookId[];
  colours: string[];
  query: string;
  sort: SortId;
  selectedId: string | null;
  saved: Set<string>;
  liked: Set<string>;
  likes: Record<string, number>;
  availableColours: string[];
  onCategory: (id: CategoryFilterId) => void;
  onLook: (id: LookId) => void;
  onColour: (id: string) => void;
  onQuery: (value: string) => void;
  onSort: (id: SortId) => void;
  onSelect: (id: string) => void;
  onToggleSave: (id: string) => void;
  onToggleLike: (id: string) => void;
};

/**
 * Left-hand template panel: search, categories, look/colour filters, sort and
 * the masonry grid. Card heights come from the source's captured metrics
 * (thumbnail height plus its fixed metadata band), which is how the source
 * itself lays the grid out.
 */
export default function TemplatePanel({
  templates,
  visible,
  category,
  looks,
  colours,
  query,
  sort,
  selectedId,
  saved,
  liked,
  likes,
  availableColours,
  onCategory,
  onLook,
  onColour,
  onQuery,
  onSort,
  onSelect,
  onToggleSave,
  onToggleLike,
}: Props) {
  const swatches = COLOURS.filter((colour) => availableColours.includes(colour.id));
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const handleWheel = (event: WheelEvent) => {
      const horizontal = event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY);
      const axis = horizontal ? "scrollLeft" : "scrollTop";
      const delta = horizontal ? event.deltaX || event.deltaY : event.deltaY;
      if (delta === 0) return;

      const dimension = horizontal ? grid.clientWidth : grid.clientHeight;
      const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? dimension : 1;
      const maxScroll = horizontal
        ? grid.scrollWidth - grid.clientWidth
        : grid.scrollHeight - grid.clientHeight;
      const nextScroll = Math.max(0, Math.min(maxScroll, grid[axis] + delta * multiplier));
      if (nextScroll === grid[axis]) return;

      event.preventDefault();
      grid[axis] = nextScroll;
    };

    grid.addEventListener("wheel", handleWheel, { passive: false });
    return () => grid.removeEventListener("wheel", handleWheel);
  }, []);

  return (
    <section className="_templatePanel_81oiv_109" aria-labelledby="template-list-title">
      <div className="_panelHeading_81oiv_112">
        <div>
          <p className="_panelEyebrow_81oiv_17">Choose a starting point</p>
          <h2 id="template-list-title">
            Templates
            <span className="_sectionIndexMicro" aria-hidden="true">
              <MicrographicMark symbol="dotted-ring" />
              <span>01 / TEMPLATES</span>
            </span>
          </h2>
        </div>
        <span className="_templateCount_81oiv_117">
          {visible.length} of {templates.length} ·{" "}
          <a href="/community-templates" className="_submitTemplateLink_81oiv_116">
            Share your README
          </a>
        </span>
      </div>

      <div className="_searchRow_81oiv_118">
        <label className="_searchBox_81oiv_119">
          <span aria-hidden="true">⌕</span>
          <input
            placeholder="Search templates…"
            aria-label="Search templates"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
          />
        </label>
      </div>

      <div className="_filters_81oiv_125" role="group" aria-label="Template categories">
        {CATEGORY_FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            aria-pressed={category === filter.id}
            className={category === filter.id ? "_filterActive_81oiv_128" : undefined}
            onClick={() => onCategory(filter.id)}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="_discoveryRow_81oiv_298">
        <div className="_moodChips_81oiv_299" role="group" aria-label="Look">
          {LOOKS.map((look) => (
            <button
              key={look.id}
              type="button"
              aria-pressed={looks.includes(look.id)}
              onClick={() => onLook(look.id)}
            >
              {look.label}
            </button>
          ))}
        </div>
        <div className="_swatches_81oiv_302" role="group" aria-label="Colour">
          {swatches.map((colour) => (
            <button
              key={colour.id}
              type="button"
              aria-pressed={colours.includes(colour.id)}
              aria-label={colour.label}
              title={colour.label}
              style={{ background: colour.hex }}
              onClick={() => onColour(colour.id)}
            />
          ))}
        </div>
        <label className="_sortSelect_81oiv_306">
          <span>Sort</span>
          <select
            aria-label="Sort templates"
            value={sort}
            onChange={(event) => onSort(event.target.value as SortId)}
          >
            {SORTS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="_matchBox_81oiv_338">
        <p>
          <button type="button" className="_matchButton_81oiv_341">
            Find templates like my current README
          </button>
          <span> Enter your GitHub username above and we’ll read your profile README.</span>
        </p>
      </div>

      <div ref={gridRef} className="_templateGrid_81oiv_131">
        {visible.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            selected={template.id === selectedId}
            saved={saved.has(template.id)}
            liked={liked.has(template.id)}
            likes={likes[template.id] ?? template.likes}
            onSelect={() => onSelect(template.id)}
            onToggleSave={() => onToggleSave(template.id)}
            onToggleLike={() => onToggleLike(template.id)}
          />
        ))}
      </div>
    </section>
  );
}
