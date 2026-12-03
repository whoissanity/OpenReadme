// HeroDeck — the interactive hero visual: the sample profile rendered in
// different README worlds. Pick a world from the chips (or arrow keys),
// shuffle, and the deck tilts toward the cursor.
import { useEffect, useMemo, useRef, useState } from "react";
import { sampleProfile, sampleUsername } from "../data/readmeBuilder";
import "./hero-deck.css";

export interface DeckWorld {
  id: string;
  label: string;
  category: string;
  description: string;
  preview: string;
}

const exact = new Intl.NumberFormat("en");

function useCountUp(value: number, run: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1400);
      setN(Math.round(value * (1 - Math.pow(1 - p, 4))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, run]);
  return n;
}

export default function HeroDeck({ worlds }: { worlds: DeckWorld[] }) {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const deckRef = useRef<HTMLDivElement>(null);

  useEffect(() => setReady(true), []);

  const stars = useCountUp(sampleProfile.totalStars, ready);
  const followers = useCountUp(sampleProfile.followers, ready);
  const commits = useCountUp(sampleProfile.totalContributions, ready);

  const count = worlds.length;
  const current = worlds[active];
  const behind = useMemo(
    () => [1, 2].map((o) => worlds[(active + o) % count]).filter(Boolean) as DeckWorld[],
    [active, count, worlds],
  );

  // Cursor tilt, written straight to CSS variables (no re-render per move).
  useEffect(() => {
    const deck = deckRef.current;
    if (!deck || !window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stage = deck.parentElement ?? deck;
    const onMove = (e: PointerEvent) => {
      const r = deck.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      deck.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
      deck.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
      deck.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
      deck.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
    };
    const onLeave = () => {
      deck.style.setProperty("--rx", "0deg");
      deck.style.setProperty("--ry", "0deg");
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  if (!current) return null;

  const go = (i: number) => setActive(((i % count) + count) % count);
  const shuffle = () => {
    if (count < 2) return;
    let next = active;
    while (next === active) next = Math.floor(Math.random() * count);
    setActive(next);
  };

  return (
    <div className="hd">
      <div
        className="hd-deck"
        ref={deckRef}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(active + 1);
          if (e.key === "ArrowLeft") go(active - 1);
        }}
      >
        {behind
          .slice()
          .reverse()
          .map((w, i) => (
            <div key={w.id} className={`hd-card hd-card--back hd-card--b${behind.length - i}`} aria-hidden="true">
              <img src={w.preview} alt="" loading="lazy" decoding="async" />
            </div>
          ))}

        <a
          className="hd-card hd-card--front"
          href={`/readme-builder?template=${encodeURIComponent(current.id)}`}
          aria-label={`Open ${current.label} in the builder`}
        >
          <span className="hd-chrome" aria-hidden="true">
            <i /><i /><i />
            <span className="hd-path">{sampleUsername} / README.md</span>
            <span className="hd-world-tag">{current.label}</span>
          </span>
          <span className="hd-screen">
            {worlds.map((w, i) => (
              <img
                key={w.id}
                src={w.preview}
                alt={i === active ? `${w.label} README preview for ${sampleProfile.name}` : ""}
                className={i === active ? "is-on" : ""}
                loading={i < 3 ? "eager" : "lazy"}
                decoding="async"
              />
            ))}
            <span className="hd-glare" aria-hidden="true" />
          </span>
        </a>

        <div className="hd-sticker" aria-label="Sample profile figures">
          <span><b>{exact.format(stars)}</b> stars</span>
          <span><b>{exact.format(followers)}</b> followers</span>
          <span><b>{exact.format(commits)}</b> commits</span>
        </div>
      </div>

      <div className="hd-controls">
        <div className="hd-now">
          <span className="hd-now-n">{String(active + 1).padStart(2, "0")}/{String(count).padStart(2, "0")}</span>
          <span className="hd-now-name">{current.label}</span>
          <span className="hd-now-desc">{current.description}</span>
        </div>
        <div className="hd-chips" role="tablist" aria-label="Try a world">
          {worlds.map((w, i) => (
            <button
              key={w.id}
              type="button"
              role="tab"
              aria-selected={i === active}
              className="hd-chip"
              onClick={() => go(i)}
              onMouseEnter={() => go(i)}
            >
              {w.label}
            </button>
          ))}
          <button type="button" className="hd-chip hd-chip--shuffle" onClick={shuffle}>
            Shuffle ↻
          </button>
        </div>
      </div>
    </div>
  );
}
