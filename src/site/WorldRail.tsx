// WorldRail — the "Browse all templates" strip on the landing page. It needs
// the full catalog (all worlds, community included), so it lazy-loads
// `readmeBuilder` in its own chunk. The hero above it now paints with just the
// sample profile and the eight featured previews.
import { useEffect, useState } from "react";
import type { RefObject } from "react";
import type { ReadmeTemplate } from "../data/readmeBuilder";

function templatePreview(template: ReadmeTemplate): string | null {
  const imageTag = /<img\b[^>]*\bsrc=["']([^"']+)["']/i.exec(template.markdown)?.[1];
  const markdownImage = /!\[[^\]]*\]\(([^)\s]+)/.exec(template.markdown)?.[1];
  const candidate = template.previewAsset ?? imageTag ?? markdownImage;
  return candidate && (/^https:\/\//i.test(candidate) || (candidate.startsWith("/") && !candidate.startsWith("//")))
    ? candidate
    : null;
}

export default function WorldRail({ viewportRef }: { viewportRef: RefObject<HTMLDivElement> }) {
  // Load the full catalog once, off the hero's critical path.
  const [templates, setTemplates] = useState<ReadmeTemplate[] | null>(null);

  useEffect(() => {
    let live = true;
    import("../data/readmeBuilder").then(({ templates }) => {
      if (live) setTemplates(templates);
    });
    return () => {
      live = false;
    };
  }, []);

  // Eased wheel glide: vertical wheel / trackpad drives the strip sideways,
  // the same feel the upstream landing page has.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    let target = viewport.scrollLeft;
    let raf = 0;
    let idle = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = () => {
      const diff = target - viewport.scrollLeft;
      if (Math.abs(diff) < 0.5) {
        viewport.scrollLeft = target;
        raf = 0;
        window.clearTimeout(idle);
        idle = window.setTimeout(() => viewport.classList.remove("is-gliding"), 140);
        return;
      }
      viewport.scrollLeft += diff * 0.16;
      raf = requestAnimationFrame(tick);
    };
    const onWheel = (event: WheelEvent) => {
      const raw = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const delta = raw * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 100 : 1);
      if (!delta || event.ctrlKey) return;
      const maxScroll = viewport.scrollWidth - viewport.clientWidth;
      if (!raf) target = viewport.scrollLeft;
      const atEdge = delta > 0 ? target >= maxScroll - 1 : target <= 1;
      if (atEdge) return; // let the page keep scrolling past the strip
      event.preventDefault();
      target = Math.max(0, Math.min(maxScroll, target + delta * 1.2));
      viewport.classList.add("is-gliding");
      if (reduce) {
        viewport.scrollLeft = target;
        return;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      viewport.removeEventListener("wheel", onWheel);
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
    };
  }, [viewportRef]);

  if (!templates) {
    return (
      <section className="or-index" aria-labelledby="or-worlds">
        <div className="or-index-head">
          <h2 className="or-section-title" id="or-worlds">
            Templates with a point of view
          </h2>
          <p className="or-section-note">Loading the full catalog…</p>
        </div>
      </section>
    );
  }

  return (
    <section className="or-index" aria-labelledby="or-worlds">
      <div className="or-index-head">
        <h2 className="or-section-title" id="or-worlds">
          Templates with a point of view
        </h2>
        <p className="or-section-note">
          Every world is a full set of layouts and type rules — the same profile, drawn in a different hand.
        </p>
      </div>

      <div
        className="or-worlds-viewport"
        role="region"
        aria-label="Browse all README templates"
        tabIndex={0}
        ref={viewportRef}
      >
        <ul className="or-worlds">
          {templates.map((template, index) => {
            const preview = templatePreview(template);
            return (
              <li key={template.id}>
                <a href={`/readme-builder?template=${encodeURIComponent(template.id)}`}>
                  {preview ? (
                    <span className="or-world-preview">
                      <img src={preview} alt={`${template.label} README preview`} loading="lazy" decoding="async" />
                    </span>
                  ) : (
                    <span className="or-world-preview or-world-preview--empty" aria-hidden="true">
                      Preview unavailable
                    </span>
                  )}
                  <span className="or-world-heading">
                    <span className="or-world-n">{String(index + 1).padStart(2, "0")}</span>
                    <span className="or-world-name">{template.label}</span>
                    <span className="or-world-arrow" aria-hidden="true">→</span>
                  </span>
                  <span className="or-world-cat">{template.category.replace(/-/g, " ")}</span>
                  <span className="or-world-desc">{template.description}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="or-scroll-hint">Scroll your mouse wheel over the strip to explore all {templates.length} templates →</p>
    </section>
  );
}
