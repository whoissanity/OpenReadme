// BetterReadme — Swiss editorial landing page.
// Poster surface (flat lavender blocks, paper grain, framed captions) on a
// strict 12-column grid with schoolbook hairlines. The hero visual is a real
// README sample drawn from the sample profile, not a photograph.
import { useEffect, useRef } from "react";
import { templates } from "../data/readmeBuilder";
import HeroDeck, { type DeckWorld } from "./HeroDeck";

const SOURCE = "https://www.gitskins.com";

function templatePreview(template: (typeof templates)[number]): string | null {
  const imageTag = /<img\b[^>]*\bsrc=["']([^"']+)["']/i.exec(template.markdown)?.[1];
  const markdownImage = /!\[[^\]]*\]\(([^)\s]+)/.exec(template.markdown)?.[1];
  const candidate = template.previewAsset ?? imageTag ?? markdownImage;
  return candidate && (/^https:\/\//i.test(candidate) || (candidate.startsWith("/") && !candidate.startsWith("//")))
    ? candidate
    : null;
}

const deckWorlds: DeckWorld[] = templates
  .flatMap((t) => {
    const preview = templatePreview(t);
    return preview ? [{ id: t.id, label: t.label, category: t.category, description: t.description, preview }] : [];
  })
  .slice(0, 8);

const steps = [
  {
    n: "01",
    title: "Pick a world",
    body: "Choose a layout, palette and type style for your profile page.",
  },
  {
    n: "02",
    title: "Enter your handle",
    body: "BetterReadme reads your public profile and draws repos, languages and contributions into the world.",
  },
  {
    n: "03",
    title: "Copy the markdown",
    body: "Paste it into your profile repository. No account, no tracking, no watermark.",
  },
];

export default function HomeMarkup() {
  const worldsViewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = worldsViewportRef.current;
    if (!viewport) return;

    // Eased wheel glide: vertical wheel / trackpad drives the strip sideways.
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
  }, []);

  return (
    <main className="or-page" id="main">
      <a className="or-skip" href="#or-hero">
        Skip to content
      </a>

      {/* Paper grain: ink multiply in light, pale screen in dark */}
      <div className="or-grain or-grain--light" aria-hidden="true">
        <svg xmlns="http://www.w3.org/2000/svg">
          <filter id="or-grain-light">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.9"
              numOctaves="2"
              stitchTiles="stitch"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.176 0 0 0 0 0.153 0 0 0 0 0.208 0 0 0 0.9 0"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#or-grain-light)" />
        </svg>
      </div>
      <div className="or-grain or-grain--dark" aria-hidden="true">
        <svg xmlns="http://www.w3.org/2000/svg">
          <filter id="or-grain-dark">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="2"
              stitchTiles="stitch"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.804 0 0 0 0 0.722 0 0 0 0 0.902 0 0 0 0.9 0"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#or-grain-dark)" />
        </svg>
      </div>

      {/* The grid: eleven pink hairlines, nothing diagonal */}
      <div className="or-grid" aria-hidden="true">
        {Array.from({ length: 11 }, (_, i) => (
          <span key={i} style={{ left: `${((i + 1) * 100) / 12}%` }} />
        ))}
      </div>

      <header className="or-head">
        <a className="or-brand" href="/">
          BetterReadme
        </a>
        <p className="or-head-note">GitHub profile READMEs · Free and open source</p>
        <nav className="or-nav" aria-label="Site">
          <a className="or-nav-builder" href="/readme-builder">
            Builder
          </a>
          <a href={`${SOURCE}/templates`}>Worlds</a>
          <a
            href="https://github.com/asamassekou10/GitSkins"
            rel="noopener noreferrer"
            target="_blank"
          >
            GitHub
          </a>
          <a className="or-account" href="/login" aria-label="Sign in" title="Sign in">
            <svg
              width={15}
              height={15}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx={12} cy={8} r={3.6} />
              <path d="M4.6 20a7.4 7.4 0 0 1 14.8 0" />
            </svg>
          </a>
        </nav>
      </header>

      <section className="or-hero" id="or-hero" aria-labelledby="or-title">
        <p className="or-kicker">Profile typesetting · Open source</p>

        <h1 className="or-title" id="or-title" aria-label="BetterReadme">
          <span>Better</span>
          <span>Readme</span>
        </h1>

        <div className="or-hero-body">
          <div className="or-intro">
            <p className="or-lede">
              GitHub profile READMEs in themed styles, generated from your
              public profile — free and open source.
            </p>
            <div className="or-actions">
              <a className="or-cta" href="/readme-builder">
                Build your README
              </a>
              <a className="or-ghost" href={`${SOURCE}/templates`}>
                Browse worlds
              </a>
            </div>
            <p className="or-note">
              Runs in the browser. Your markdown leaves with you; nothing is
              stored.
            </p>
          </div>

          <div className="or-stage">
            <div className="or-block" aria-hidden="true" />

            <HeroDeck worlds={deckWorlds} />

          </div>
        </div>
      </section>

      <section className="or-index" aria-labelledby="or-worlds">
        <div className="or-index-head">
          <h2 className="or-section-title" id="or-worlds">
            Templates with a point of view
          </h2>
          <p className="or-section-note">
            Every world is a full set of layouts and type rules — the same
            profile, drawn in a different hand.
          </p>
        </div>

        <div
          className="or-worlds-viewport"
          role="region"
          aria-label="Browse all README templates"
          tabIndex={0}
          ref={worldsViewportRef}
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

      <section className="or-steps-band" aria-labelledby="or-how">
        <h2 className="or-section-title" id="or-how">
          How it works
        </h2>
        <ol className="or-steps">
          {steps.map((step) => (
            <li key={step.n}>
              <span className="or-step-n" aria-hidden="true">
                {step.n}
              </span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="or-close" aria-labelledby="or-close-title">
        <h2 className="or-close-title" id="or-close-title">
          Your profile, typeset.
        </h2>
        <a className="or-cta" href="/readme-builder">
          Build your README
        </a>
      </section>

      <footer className="or-foot">
        <span>© 2026 BetterReadme</span>
        <span className="or-foot-links">
          <a href="/readme-builder">Build</a>
          <a href={`${SOURCE}/templates`}>Worlds</a>
          <a
            href="https://github.com/asamassekou10/GitSkins"
            rel="noopener noreferrer"
            target="_blank"
          >
            GitHub
          </a>
        </span>
      </footer>
    </main>
  );
}
