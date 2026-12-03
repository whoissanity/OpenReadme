// PreviewStrip — a horizontal gallery of every template README preview.
//
// Behaviour (desktop, as requested):
//  • Scroll the mouse wheel (or trackpad) over the panel and the strip
//    glides sideways with an eased "scroll animation" — big flicks ease in
//    smoothly instead of snapping. Page scroll is suppressed while the
//    cursor is on the panel so nothing is lost to the page.
//  • Or click + drag it by hand. Both input types loop forever: the list
//    is rendered twice and the position is rewound across the seam.
//  • It NEVER moves on its own — no autoplay, no hover motion.
//  • Touch (coarse) pointers keep the native swipe; wheel logic is skipped.
//  • prefers-reduced-motion disables the easing (instant steps, no drift).
import { useEffect, useLayoutEffect, useRef } from "react";

export interface PreviewStripItem {
  src: string;
  title: string;
  collection: boolean;
}

interface PreviewStripProps {
  items: PreviewStripItem[];
}

const EASE = 0.001; // frame-rate-independent easing base

export default function PreviewStrip({ items }: PreviewStripProps) {
  const stripRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);  
  const listRef = useRef(items);

  useEffect(() => {
    listRef.current = items;
  }, [items]);

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const zone = stripRef.current;
    if (!scroller || !zone) return;

    let half = Math.max(1, scroller.scrollWidth / 2);

    const measure = () => {
      const track = scroller.firstElementChild as HTMLElement | null;
      const cards = track ? Array.from(track.children) : [];
      const n = cards.length / 2;
      const a = (cards[0] as HTMLElement)?.offsetLeft ?? 0;
      const b = (cards[n] as HTMLElement)?.offsetLeft ?? 0;
      const step = b - a;
      half = step > 0 ? step : Math.max(1, scroller.scrollWidth / 2);
    };
    measure();

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(pointer: fine)");

    // --- state: target is where the strip should be; current eases toward it ---
    let target = 0; // desired position, always kept in [0, half)
    let vel = 0; // drag flick velocity, px/s
    let raf = 0;
    let last = 0;
    let dragging = false;
    let lastPointer = 0;
    let lastTime = 0;

    const mod = (n: number, m: number) => ((n % m) + m) % m;

    const step = (t: number) => {
      raf = 0;
      if (!last) last = t;
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;

      // decay drag flick
      vel *= Math.pow(0.05, dt); // ease-out over ~1s
      if (Math.abs(vel) < 1) vel = 0;

      const next = mod(target + vel * dt, half);
      const cur = scroller.scrollLeft;
      const diff = mod(next - cur, half);

      // at rest: no flick and target reached -> park on target, stop the loop
      if (!dragging && vel === 0 && diff < 0.5) {
        scroller.scrollLeft = next;
        return;
      }

      // reduced-motion or active drag: instant step; otherwise ease in
      if (reduce.matches || dragging) {
        scroller.scrollLeft = next;
      } else {
        const ease = 1 - Math.pow(EASE, dt); // fast, frame-rate independent
        scroller.scrollLeft = cur + diff * ease;
      }
      raf = requestAnimationFrame(step);
    };

    const ensureRaf = () => {
      if (raf === 0) {
        last = 0;
        raf = requestAnimationFrame(step);
      }
    };
    const settle = () => {
      // stop the loop once we're at the target and not moving
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
      scroller.scrollLeft = mod(target, half);
    };

    const onWheel = (e: WheelEvent) => {
      if (!fine.matches) return; // touch: native swipe handles it
      e.preventDefault();
      // trackpad horizontal + vertical both drive the strip
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      target = mod(target + delta, half);
      ensureRaf();
    };

    const onDown = (e: PointerEvent) => {
      if (!fine.matches) return;
      dragging = true;
      lastPointer = e.clientX;
      lastTime = e.timeStamp;
      vel = 0;
      scroller.setPointerCapture(e.pointerId);
      ensureRaf();
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastPointer;
      const dts = (e.timeStamp - lastTime) / 1000;
      lastPointer = e.clientX;
      lastTime = e.timeStamp;
      target = mod(target - dx, half);
      if (dts > 0.001 && dx !== 0) vel = -dx / dts;
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      try {
        scroller.releasePointerCapture(e.pointerId);
      } catch {
        /* noop */
      }
      // keep a small flick velocity for momentum
      ensureRaf();
      // schedule a settle once things slow down
      window.setTimeout(() => {
        if (!dragging && Math.abs(vel) < 1 && mod(scroller.scrollLeft - mod(target, half), half) < 1) {
          settle();
        } else {
          ensureRaf();
        }
      }, 600);
    };

    zone.addEventListener("wheel", onWheel, { passive: false });
    scroller.addEventListener("pointerdown", onDown);
    scroller.addEventListener("pointermove", onMove);
    scroller.addEventListener("pointerup", onUp);
    scroller.addEventListener("pointercancel", onUp);
    // Keep the position inside one copy even for non-wheel input (e.g.
    // keyboard) so the wrap stays seamless. While our own rAF is moving the
    // strip we leave it alone; it never parks outside [0, half) visibly.
    const onScroll = () => {
      const x = scroller.scrollLeft;
      if (x >= half && raf === 0 && !dragging) {
        target = mod(x, half);
        scroller.scrollLeft = target;
      }
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });

    const onResize = () => {
      measure();
      target = mod(target, half);
      scroller.scrollLeft = target;
    };
    window.addEventListener("resize", onResize);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      zone.removeEventListener("wheel", onWheel);
      scroller.removeEventListener("pointerdown", onDown);
      scroller.removeEventListener("pointermove", onMove);
      scroller.removeEventListener("pointerup", onUp);
      scroller.removeEventListener("pointercancel", onUp);
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Render two identical copies so the wrap is seamless.
  const half = [...listRef.current, ...listRef.current];

  return (
    <div
      className="or-strip"
      role="region"
      aria-label="All README worlds, scroll or drag to move sideways"
      ref={stripRef}
    >
      <div className="or-strip-hint" aria-hidden="true">
        <span>Every world · scroll or drag to move <em>→</em></span>
        <span className="or-strip-hint-arrow">◦ ◦ ◦</span>
      </div>
      <div className="or-strip-scroller" tabIndex={0} ref={scrollerRef}>
        <div className="or-strip-track" ref={trackRef}>
          {half.map((it, i) => (
            <figure className="or-strip-card" key={`${it.src}-${i}`}>
              <img
                src={it.src}
                alt={`${it.title} README template preview`}
                loading="lazy"
                decoding="async"
              />
              <figcaption className="or-strip-caption">
                <span className="or-strip-name">{it.title}</span>
                <span className="or-strip-tag">
                  {it.collection ? "Collection" : "World"}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}