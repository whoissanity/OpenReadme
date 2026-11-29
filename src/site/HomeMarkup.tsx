// BetterReadme — Swiss editorial landing page.
// Poster surface (flat lavender blocks, paper grain, framed captions) on a
// strict 12-column grid with schoolbook hairlines. The hero visual is a real
// README sample drawn from the sample profile, not a photograph.
import { useEffect, useRef } from "react";
import { sampleProfile, sampleUsername, templates } from "../data/readmeBuilder";

const SOURCE = "https://www.gitskins.com";

function templatePreview(template: (typeof templates)[number]): string | null {
  const imageTag = /<img\b[^>]*\bsrc=["']([^"']+)["']/i.exec(template.markdown)?.[1];
  const markdownImage = /!\[[^\]]*\]\(([^)\s]+)/.exec(template.markdown)?.[1];
  const candidate = template.previewAsset ?? imageTag ?? markdownImage;
  return candidate && (/^https:\/\//i.test(candidate) || (candidate.startsWith("/") && !candidate.startsWith("//")))
    ? candidate
    : null;
}

const exact = new Intl.NumberFormat("en");
const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const languages = sampleProfile.languages
  .filter((language) => language.percentage > 0)
  .slice(0, 4);

const pinned = sampleProfile.pinnedRepos.slice(0, 2);

const monogram = sampleProfile.name
  .split(/\s+/)
  .map((part) => part[0])
  .join("")
  .slice(0, 2)
  .toUpperCase();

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

    const onWheel = (event: WheelEvent) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (!delta) return;

      const maxScroll = viewport.scrollWidth - viewport.clientWidth;
      const canScroll = delta > 0 ? viewport.scrollLeft < maxScroll : viewport.scrollLeft > 0;
      if (!canScroll) return;

      event.preventDefault();
      viewport.scrollLeft += delta;
    };

    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheel);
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

            <figure className="or-sheet-fig">
              <article
                className="or-sheet"
                aria-label={`Sample README preview built from the sample profile, ${sampleProfile.name}`}
              >
                <div className="or-sheet-band">
                  <span className="or-monogram" aria-hidden="true">
                    {monogram}
                  </span>
                  <span className="or-band-cut or-band-cut--a" aria-hidden="true" />
                  <span className="or-band-cut or-band-cut--b" aria-hidden="true" />
                  <svg className="or-halftone" aria-hidden="true">
                    <defs>
                      <pattern
                        id="or-halftone-dots"
                        width="9"
                        height="9"
                        patternUnits="userSpaceOnUse"
                      >
                        <circle cx="2.5" cy="2.5" r="1.9" fill="currentColor" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#or-halftone-dots)" />
                  </svg>
                </div>

                <div className="or-sheet-body">
                  <div className="or-sheet-head">
                    <h2>{sampleProfile.name}</h2>
                    <p>
                      @{sampleUsername} · {sampleProfile.location}
                    </p>
                  </div>

                  <p className="or-bio">{sampleProfile.bio}</p>

                  <ul className="or-stats" aria-label="Sample profile figures">
                    <li>
                      <b>{exact.format(sampleProfile.totalRepos)}</b>
                      <span>Repositories</span>
                    </li>
                    <li>
                      <b>{exact.format(sampleProfile.totalStars)}</b>
                      <span>Stars</span>
                    </li>
                    <li>
                      <b>{exact.format(sampleProfile.followers)}</b>
                      <span>Followers</span>
                    </li>
                    <li>
                      <b>{exact.format(sampleProfile.totalContributions)}</b>
                      <span>Contributions</span>
                    </li>
                  </ul>

                  <ul className="or-langs" aria-label="Top languages">
                    {languages.map((language) => (
                      <li key={language.name}>
                        <span className="or-lang-name">{language.name}</span>
                        <span className="or-lang-pct">{language.percentage}%</span>
                        <span
                          className="or-lang-bar"
                          aria-hidden="true"
                          style={{ width: `${language.percentage}%` }}
                        />
                      </li>
                    ))}
                  </ul>

                  <ul className="or-pins" aria-label="Pinned repositories">
                    {pinned.map((repo) => (
                      <li key={repo.name}>
                        <span className="or-pin-name">{repo.name}</span>
                        <span className="or-pin-desc">{repo.description}</span>
                        <span className="or-pin-meta">
                          ★ {compact.format(repo.stars)} · {repo.language}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <p className="or-sheet-foot">
                    Generated with BetterReadme · sample profile @antfu
                  </p>
                </div>
              </article>

              <figcaption className="or-cap or-cap--a">
                Fig. 01 — The rendered README, set from the sample profile.
              </figcaption>
            </figure>

            <p className="or-cap or-cap--b">
              Fig. 02 — Duotone on paper, halftone in the dark.
            </p>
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
        <p className="or-scroll-hint">Scroll sideways to explore all {templates.length} templates →</p>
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
