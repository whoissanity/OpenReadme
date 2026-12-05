/**
 * Free-world kit — the 37 free GitSkins templates, redrawn.
 *
 * The free captures all share one generated section grammar (header, about,
 * skills, stats, projects, heatmap, connect), so each world here is one art
 * direction: its own palette tint, motif, three layout choices and two moving
 * parts. Panels are 880 wide, cards 420x148, light + dark pairs.
 *
 * Built on the shared primitives in _scene.mjs.
 */
import {
  tokensFor, W, PAD, MONO, SANS, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal,
  grouped, pctOf, weekRows, weekTotals, mix, rect, circle, line, path, text, label, open,
  page, clampLines, ellipsise, formatCompact, levelFill,
} from "./_scene.mjs";
import { contrast, luminance } from "../section-kit/tokens.mjs";

export const HERO = 430;
export const ABOUT = 156;
export const CARD_W = 420;
export const CARD_H = 148;
export const SKILLS = 264;
export const ACT = 288;

/* ------------------------------------------------------------------ *
 * Palette — the theme tokens with a world-specific paper tint
 * ------------------------------------------------------------------ */
/** Mute that clears `min` against the lightest ground it will sit on. */
function legible(fg, grounds, to, min) {
  const ground = grounds.reduce((a, b) => (luminance(a) >= luminance(b) ? a : b));
  if (contrast(fg, ground) >= min) return fg;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 14; i += 1) {
    const mid = (lo + hi) / 2;
    if (contrast(mix(fg, to, mid), ground) >= min) hi = mid;
    else lo = mid;
  }
  return mix(fg, to, hi);
}

export function paletteOf(spec, variant, theme) {
  // The caller's theme wins; spec.theme is only the world's own default. Without
  // this, a request for any other theme silently drew in the spec's palette.
  const c = tokensFor(theme ?? spec.theme, variant);
  const light = variant === "light";
  // The paper tint is a dark ground: applied in the light variant it mixed the
  // theme's white surface 10% toward a near-black hex, so light renders stayed
  // dark. Light takes the theme's own surface instead.
  const paper = !light && spec.paper ? mix(c.surface, spec.paper, 0.9) : c.surface;
  const panel = light ? mix(c.panel, "#ffffff", 0.45) : mix(c.panel, "#15131a", 0.4);
  return {
    light,
    paper,
    panel,
    ink: c.ink,
    // Two light ramps (ember) land muted under 4.5:1 on their own surface; the
    // theme accent cannot carry body text, so muted is the one that has to move.
    muted: light ? legible(c.muted, [paper, panel], c.ink, 4.5) : c.muted,
    rule: mix(c.panel, c.ink, light ? 0.26 : 0.2),
    accent: c.accent,
    second: c["accent-2"],
    empty: mix(light ? c.surface : c.panel, c.ink, light ? 0.07 : 0.13),
  };
}

/* ------------------------------------------------------------------ *
 * Motion — each returns a CSS rule pair and the element it drives
 * ------------------------------------------------------------------ */
const KEY = (name, body, timing) => ({
  css: `@keyframes ${name}{${body}} .${name}{animation:${name} ${timing}}`,
});

function heroMotion(kind, p, b) {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  switch (kind) {
    case "sweep": {
      const k = KEY("w-sweep", `from{transform:translateX(0)}to{transform:translateX(${b.w}px)}`, "7s linear infinite");
      return { css: k.css, el: rect(b.x, b.y, 1.5, b.h, p.accent, 'class="w-sweep" opacity="0.45"') };
    }
    case "pulse": {
      const k = KEY("w-pulse", "0%,100%{opacity:.15}50%{opacity:.75}", "4s ease-in-out infinite");
      return { css: k.css, el: circle(cx, cy, Math.min(b.w, b.h) * 0.34, "none", `class="w-pulse" stroke="${p.accent}" stroke-width="1.2"`) };
    }
    case "orbit": {
      const k = KEY("w-orbit", "from{transform:rotate(0)}to{transform:rotate(360deg)}", "18s linear infinite");
      return {
        css: k.css,
        el: `<g class="w-orbit" style="transform-origin:${cx}px ${cy}px">${circle(cx + Math.min(b.w, b.h) * 0.3, cy, 3, p.accent)}</g>`,
      };
    }
    case "drift": {
      const k = KEY("w-drift", "0%,100%{transform:translateX(0)}50%{transform:translateX(18px)}", "9s ease-in-out infinite");
      return { css: k.css, el: circle(b.x + 12, b.y + 12, 3, p.second, 'class="w-drift" opacity="0.8"') };
    }
    default: {
      const k = KEY("w-blink", "0%,60%{opacity:1}70%,100%{opacity:.2}", "2.4s steps(1) infinite");
      return { css: k.css, el: circle(b.x + b.w - 10, b.y + 10, 3, p.accent, 'class="w-blink"') };
    }
  }
}

function skillsMotion(kind) {
  if (kind !== "fade") return { css: "" };
  return KEY("w-fade", "0%,100%{opacity:.45}50%{opacity:1}", "5s ease-in-out infinite");
}

function actMotion(kind, p, box) {
  if (kind === "blink") {
    const k = KEY("w-beat", "0%,70%{opacity:1}75%,100%{opacity:.25}", "3.2s ease-in-out infinite");
    return { css: k.css, el: rect(box.x + box.w - 13, box.y + box.h - 13, 11, 11, p.accent, 'class="w-beat" rx="2"') };
  }
  if (kind === "march") {
    const k = KEY("w-march", "to{stroke-dashoffset:-64}", "3s linear infinite");
    return { css: k.css, el: line(box.x, box.y + box.h - 8, box.x + box.w, box.y + box.h - 8, p.accent, 'class="w-march" stroke-width="1.2" stroke-dasharray="6 10"') };
  }
  return { css: "", el: "" };
}

/* ------------------------------------------------------------------ *
 * Motifs — one drawn ornament per world, all from real values
 * ------------------------------------------------------------------ */
function hexAt(x, y, r) {
  const pts = [];
  for (let i = 0; i < 6; i += 1) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    pts.push(`${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

const MOTIFS = {
  racks(p, b, ctx) {
    const out = [];
    const n = 3;
    const cw = b.w / n;
    for (let i = 0; i < n; i += 1) {
      out.push(rect(b.x + i * cw + 4, b.y, cw - 10, b.h, p.panel, `rx="3" stroke="${p.rule}"`));
      for (let r = 0; r < 5; r += 1) {
        const y = b.y + 16 + r * ((b.h - 30) / 5);
        out.push(rect(b.x + i * cw + 14, y, cw - 30, 1.4, p.rule));
        out.push(circle(b.x + i * cw + 20, y - 4, 2, r % 2 ? p.accent : p.second));
      }
    }
    return out.join("");
  },
  pipes(p, b, ctx) {
    const y = (t) => b.y + b.h * t;
    const nodes = [[b.x + 18, y(0.5)], [b.x + b.w * 0.42, y(0.2)], [b.x + b.w * 0.42, y(0.8)], [b.x + b.w - 18, y(0.45)]];
    const out = [path(`M${nodes[0][0]} ${nodes[0][1]} H${nodes[1][0] - 26} Q${nodes[1][0]} ${nodes[1][1]} ${nodes[1][0]} ${nodes[1][1] + 12} V${nodes[1][1]}` , `fill="none" stroke="${p.rule}" stroke-width="1.6"`)];
    out.push(path(`M${nodes[1][0]} ${nodes[1][1]} H${nodes[3][0] - 20}`, `fill="none" stroke="${p.rule}" stroke-width="1.6"`));
    out.push(path(`M${nodes[2][0]} ${nodes[2][1]} H${nodes[3][0] - 20}`, `fill="none" stroke="${p.rule}" stroke-width="1.6"`));
    out.push(path(`M${nodes[0][0]} ${nodes[0][1]} V${nodes[2][1]}`, `fill="none" stroke="${p.rule}" stroke-width="1.6"`));
    nodes.forEach(([x, ny], i) => {
      out.push(circle(x, ny, 9, p.paper, `stroke="${i === 3 ? p.accent : p.rule}" stroke-width="1.4"`));
      out.push(circle(x, ny, 3, i === 3 ? p.accent : p.second));
    });
    ctx.repos.slice(0, 3).forEach((r, i) => out.push(text(b.x + 30 + i * (b.w - 70) / 2, b.y + b.h - 6, ellipsise(clean(r.name, "job"), 90, 7).text, { size: 7, fill: p.muted })));
    return out.join("");
  },
  beakers(p, b, ctx) {
    const out = [];
    const n = Math.max(2, Math.min(4, ctx.langs.length || 3));
    const cw = b.w / n;
    for (let i = 0; i < n; i += 1) {
      const x = b.x + i * cw + 12;
      const w = cw - 26;
      const h = b.h * 0.72;
      const top = b.y + b.h - h;
      out.push(path(`M${x + w * 0.32} ${top} h${w * 0.36} l${w * 0.14} ${h - 10} q${-w * 0.32} 10 ${-w * 0.64} 0 z`, `fill="${p.panel}" stroke="${p.rule}"`));
      const pct = pctOf(ctx.langs[i] || {}, ctx.langs) || 30;
      out.push(rect(x + w * 0.24, top + h * (1 - pct / 130) - 6, w * 0.52, h * (pct / 130), i % 2 ? p.accent : p.second, 'rx="2" opacity="0.75"'));
      out.push(text(x + w / 2, b.y + b.h + 2, ellipsise(clean(ctx.langs[i]?.name, "mix"), w, 7).text, { size: 7, fill: p.muted, anchor: "middle" }));
    }
    return out.join("");
  },
  browsers(p, b, ctx) {
    const out = [];
    [0, 1].forEach((i) => {
      const x = b.x + i * 26;
      const y = b.y + i * 20;
      const w = b.w - 52;
      const h = b.h - 34;
      out.push(rect(x, y, w, h, p.panel, `rx="4" stroke="${i ? p.accent : p.rule}"`));
      out.push(line(x, y + 16, x + w, y + 16, p.rule));
      for (let d = 0; d < 3; d += 1) out.push(circle(x + 10 + d * 8, y + 8, 1.8, d === 0 ? p.accent : p.muted));
      for (let r = 0; r < 4; r += 1) out.push(rect(x + 12, y + 26 + r * 12, (w - 24) * (0.9 - r * 0.14), 2, r === 0 ? p.ink : p.rule));
    });
    return out.join("");
  },
  frames(p, b, ctx) {
    const out = [];
    const n = 3;
    const cw = b.w / n;
    for (let i = 0; i < n; i += 1) {
      const x = b.x + i * cw + 8;
      const w = cw - 18;
      out.push(rect(x, b.y + 6, w, b.h - 16, p.panel, `rx="2" stroke="${p.rule}"`));
      out.push(rect(x + 6, b.y + 12, w - 12, b.h - 40, i === 1 ? p.accent : p.empty, 'rx="1" opacity="0.6"'));
      if (i % 2 === 0) out.push(circle(x + w / 2, b.y + (b.h - 28) / 2, Math.min(w, b.h) * 0.16, p.paper, 'opacity="0.85"'));
      else out.push(rect(x + w * 0.28, b.y + b.h * 0.34, w * 0.44, b.h * 0.26, p.paper, 'opacity="0.8"'));
      out.push(text(x + w / 2, b.y + b.h - 4, ellipsise(clean(ctx.repos[i]?.name, "piece"), w, 7).text, { size: 7, fill: p.muted, anchor: "middle" }));
    }
    return out.join("");
  },
  orbit(p, b, ctx) {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const out = [];
    for (let i = 1; i <= 3; i += 1) out.push(`<ellipse cx="${cx}" cy="${cy}" rx="${(b.w / 2 - 6) * i / 3}" ry="${(b.h / 2 - 6) * i / 3}" fill="none" stroke="${p.rule}"/>`);
    out.push(circle(cx, cy, 6, p.accent));
    ctx.repos.slice(0, 4).forEach((r, i) => {
      const a = (Math.PI / 2) * i + 0.4;
      const rr = 0.55 + (i % 2) * 0.3;
      out.push(circle(cx + Math.cos(a) * (b.w / 2 - 8) * rr, cy + Math.sin(a) * (b.h / 2 - 8) * rr, 2 + Math.min(5, Number(r.stars || 0) / 12000), i % 2 ? p.second : p.accent));
    });
    return out.join("");
  },
  boat(p, b, ctx) {
    const out = [];
    const x = b.x;
    const y = b.y;
    out.push(path(`M${x + b.w * 0.1} ${y + b.h * 0.55} h${b.w * 0.8} l${-b.w * 0.12} ${b.h * 0.16} h${-b.w * 0.56} z`, `fill="${p.ink}" opacity="0.9"`));
    out.push(line(x + b.w * 0.5, y + b.h * 0.55, x + b.w * 0.5, y + b.h * 0.12, p.muted, 'stroke-width="1.4"'));
    out.push(path(`M${x + b.w * 0.52} ${y + b.h * 0.12} l${b.w * 0.22} ${b.h * 0.4} h${-b.w * 0.22} z`, `fill="${p.accent}" opacity="0.85"`));
    out.push(path(`M${x + b.w * 0.46} ${y + b.h * 0.2} l${-b.w * 0.16} ${b.h * 0.32} h${b.w * 0.16} z`, `fill="${p.second}" opacity="0.7"`));
    for (let i = 0; i < 3; i += 1) out.push(path(`M${x} ${y + b.h * (0.78 + i * 0.07)} q${b.w * 0.12} -4 ${b.w * 0.24} 0 t${b.w * 0.24} 0 t${b.w * 0.24} 0 t${b.w * 0.24} 0`, `fill="none" stroke="${p.rule}"`));
    return out.join("");
  },
  notebook(p, b, ctx) {
    const out = [rect(b.x, b.y, b.w, b.h, p.panel, `rx="3" stroke="${p.rule}"`)];
    for (let i = 0; i < 7; i += 1) out.push(circle(b.x + 10, b.y + 14 + i * ((b.h - 24) / 7), 4, "none", `stroke="${p.muted}"`));
    out.push(line(b.x + 30, b.y, b.x + 30, b.y + b.h, p.accent, 'opacity="0.35"'));
    for (let i = 0; i < 6; i += 1) out.push(line(b.x + 42, b.y + 22 + i * ((b.h - 32) / 6), b.x + b.w - 16, b.y + 22 + i * ((b.h - 32) / 6), i === 1 ? p.ink : p.rule, i === 1 ? 'opacity="0.7"' : ""));
    ctx.repos.slice(0, 2).forEach((r, i) => out.push(text(b.x + 46, b.y + 44 + i * 22, ellipsise(clean(r.name, "note"), 180, 8).text, { size: 8, fill: i ? p.muted : p.accent })));
    return out.join("");
  },
  sheet(p, b, ctx) {
    const out = [rect(b.x, b.y, b.w, b.h, p.panel, `rx="2" stroke="${p.rule}"`)];
    out.push(rect(b.x + 14, b.y + 14, b.w * 0.42, 5, p.ink));
    out.push(rect(b.x + 14, b.y + 28, b.w * 0.28, 2, p.rule));
    for (let i = 0; i < 4; i += 1) {
      const y = b.y + 48 + i * ((b.h - 58) / 4);
      out.push(rect(b.x + 14, y - 6, 7, 7, "none", `stroke="${p.accent}"`));
      if (i < 2) out.push(path(`M${b.x + 15.5} ${y - 2.5} l2 2 l4 -5`, `fill="none" stroke="${p.accent}" stroke-width="1.2"`));
      out.push(rect(b.x + 30, y - 3, b.w * (0.36 - i * 0.05), 2, p.rule));
    }
    out.push(line(b.x + b.w * 0.56, b.y + 14, b.x + b.w * 0.56, b.y + b.h - 12, p.rule));
    ctx.repos.slice(0, 3).forEach((r, i) => out.push(text(b.x + b.w * 0.6, b.y + 34 + i * 24, ellipsise(clean(r.name, "role"), 130, 8).text, { size: 8, fill: i ? p.muted : p.ink })));
    return out.join("");
  },
  hub(p, b, ctx) {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const out = [];
    for (let i = 0; i < 6; i += 1) {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      const x = cx + Math.cos(a) * Math.min(b.w, b.h) * 0.42;
      const y = cy + Math.sin(a) * Math.min(b.w, b.h) * 0.42;
      out.push(line(cx, cy, x, y, p.rule, 'stroke-width="1.2"'));
      out.push(circle(x, y, 7 + Math.min(6, Number(ctx.repos[i % Math.max(1, ctx.repos.length)]?.stars || 0) / 8000), p.panel, `stroke="${i % 2 ? p.second : p.accent}"`));
    }
    out.push(circle(cx, cy, 14, p.accent));
    out.push(circle(cx, cy, 5, p.paper));
    return out.join("");
  },
  terminal(p, b, ctx) {
    const out = [rect(b.x, b.y, b.w, b.h, p.panel, `rx="4" stroke="${p.rule}"`)];
    out.push(line(b.x, b.y + 18, b.x + b.w, b.y + 18, p.rule));
    for (let d = 0; d < 3; d += 1) out.push(circle(b.x + 12 + d * 9, b.y + 9, 2, d === 0 ? p.accent : p.muted));
    const rows = [`$ gh repo list ${clean(ctx.handle, "you")}`, ...ctx.repos.slice(0, 3).map((r) => `  ${clean(r.name, "repo")}  ${formatCompact(Number(r.stars) || 0)}★`)];
    rows.forEach((row, i) => out.push(text(b.x + 14, b.y + 40 + i * 20, ellipsise(row, b.w - 30, 9).text, { size: 9, fill: i === 0 ? p.accent : p.muted })));
    out.push(rect(b.x + 14, b.y + 40 + rows.length * 20 - 9, 6, 9, p.accent, 'opacity="0.7"'));
    return out.join("");
  },
  columns(p, b, ctx) {
    const out = [];
    const colW = b.w / 3;
    for (let i = 0; i < 3; i += 1) {
      const x = b.x + i * colW + 8;
      out.push(rect(x, b.y + 4, colW - 18, 5, i === 0 ? p.ink : p.rule));
      for (let r = 0; r < 8; r += 1) out.push(rect(x, b.y + 18 + r * 12, (colW - 18) * (r === 7 ? 0.5 : 0.96), 1.6, p.rule));
    }
    for (let i = 0; i < 4; i += 1) out.push(rect(b.x + colW + 8 + i * 14, b.y + b.h - 12 - (i + 1) * 9, 9, (i + 1) * 9, i % 2 ? p.second : p.accent, 'opacity="0.8"'));
    return out.join("");
  },
  skyline(p, b, ctx) {
    const totals = weekTotals(ctx.profile);
    const out = [];
    const n = Math.max(6, Math.min(12, totals.length || 9));
    const bw = b.w / n;
    for (let i = 0; i < n; i += 1) {
      const val = totals[i] ?? ((i * 7) % 15);
      const h = b.h * (0.24 + Math.min(1, val / 18) * 0.72);
      const x = b.x + i * bw + 3;
      out.push(rect(x, b.y + b.h - h, bw - 6, h, p.panel, `rx="1" stroke="${p.rule}"`));
      for (let r = 0; r < Math.floor(h / 16); r += 1) {
        for (let c = 0; c < 2; c += 1) {
          const lit = (i + r * 2 + c) % 3 === 0;
          out.push(rect(x + 4 + c * (bw - 16), b.y + b.h - h + 8 + r * 16, 4, 5, lit ? p.accent : p.empty, 'opacity="0.85"'));
        }
      }
    }
    return out.join("");
  },
  scatter(p, b, ctx) {
    const out = [line(b.x, b.y + b.h, b.x + b.w, b.y + b.h, p.rule), line(b.x, b.y, b.x, b.y + b.h, p.rule)];
    ctx.langs.slice(0, 8).forEach((l, i) => {
      const x = b.x + 16 + (pctOf(l, ctx.langs) / 100) * (b.w - 30);
      const y = b.y + b.h - 12 - ((i * 37) % 80) / 100 * (b.h - 26);
      out.push(circle(x, y, 3.5, i % 2 ? p.second : p.accent, 'opacity="0.85"'));
    });
    out.push(path(`M${b.x + 8} ${b.y + b.h * 0.7} Q${b.x + b.w * 0.4} ${b.y + b.h * 0.5} ${b.x + b.w - 8} ${b.y + b.h * 0.2}`, `fill="none" stroke="${p.ink}" stroke-dasharray="3 5"`));
    return out.join("");
  },
  moon(p, b, ctx) {
    const cx = b.x + b.w * 0.42;
    const cy = b.y + b.h * 0.44;
    const r = Math.min(b.w, b.h) * 0.3;
    const out = [circle(cx, cy, r, p.accent), circle(cx + r * 0.42, cy - r * 0.22, r * 0.88, p.paper)];
    for (let i = 0; i < 9; i += 1) {
      const a = i * 1.7;
      out.push(circle(cx + Math.cos(a) * (r * 1.7 + (i % 3) * 16), cy + Math.sin(a) * (r * 1.5 + (i % 2) * 12), i % 4 === 0 ? 2 : 1.2, i % 3 ? p.muted : p.second));
    }
    return out.join("");
  },
  hexes(p, b, ctx) {
    const out = [];
    const r = Math.min(b.w / 10, b.h / 6);
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 6; col += 1) {
        const x = b.x + r * 1.8 + col * r * 1.75 + (row % 2 ? r * 0.9 : 0);
        const y = b.y + r * 1.2 + row * r * 1.6;
        const lit = (row + col) % 5 === 0;
        out.push(`<polygon points="${hexAt(x, y, r)}" fill="${lit ? p.accent : p.panel}" stroke="${p.rule}" ${lit ? 'opacity="0.85"' : ""}/>`);
      }
    }
    return out.join("");
  },
  sparks(p, b, ctx) {
    const cx = b.x + b.w * 0.45;
    const cy = b.y + b.h * 0.55;
    const out = [];
    for (let i = 0; i < 16; i += 1) {
      const a = (Math.PI * 2 * i) / 16;
      const r1 = 10 + (i % 3) * 6;
      const r2 = r1 + 18 + (i % 5) * 10;
      out.push(line(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, i % 3 ? p.rule : p.accent, `stroke-width="${i % 3 ? 1 : 1.6}"`));
      out.push(circle(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, 1.8, i % 4 ? p.muted : p.second));
    }
    out.push(circle(cx, cy, 7, p.accent));
    return out.join("");
  },
  arcs(p, b, ctx) {
    const cx = b.x + b.w * 0.5;
    const cy = b.y + b.h;
    const out = [];
    for (let i = 1; i <= 4; i += 1) {
      const r = (Math.min(b.w, b.h * 1.6) / 2) * (i / 4);
      out.push(path(`M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}`, `fill="none" stroke="${i === 3 ? p.accent : p.rule}" stroke-width="${i === 3 ? 1.8 : 1}"`));
    }
    out.push(text(cx, cy - 6, `${ctx.langs.length} languages`, { size: 8, fill: p.muted, anchor: "middle" }));
    return out.join("");
  },
  tiles(p, b, ctx) {
    const out = [];
    const cols = 5;
    const rows = 3;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const w = (b.w - 10) / cols;
        const h = (b.h - 8) / rows;
        out.push(rect(b.x + c * w + 3, b.y + r * h + 3, w - 6, h - 6, mix(p.empty, (r + c) % 3 ? p.accent : p.second, 0.15 + ((r * cols + c) % 5) * 0.14), 'rx="2"'));
      }
    }
    return out.join("");
  },
  route(p, b, ctx) {
    const pts = [[0.08, 0.7], [0.28, 0.34], [0.5, 0.66], [0.72, 0.26], [0.92, 0.5]];
    const out = [];
    const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${b.x + b.w * x} ${b.y + b.h * y}`).join(" ");
    out.push(path(d, `fill="none" stroke="${p.rule}" stroke-width="1.6" stroke-dasharray="5 5"`));
    pts.forEach(([x, y], i) => {
      out.push(circle(b.x + b.w * x, b.y + b.h * y, i === pts.length - 1 ? 6 : 4, i % 2 ? p.second : p.accent));
      if (i < 3) out.push(text(b.x + b.w * x + 8, b.y + b.h * y - 6, ellipsise(clean(ctx.repos[i]?.name, "stop"), 80, 7).text, { size: 7, fill: p.muted }));
    });
    return out.join("");
  },
  quiet(p, b, ctx) {
    const out = [];
    for (let i = 0; i < 3; i += 1) out.push(line(b.x + 20, b.y + 24 + i * 26, b.x + b.w * (0.66 + i * 0.08), b.y + 24 + i * 26, p.rule));
    out.push(circle(b.x + 20, b.y + b.h - 24, 3, p.accent));
    out.push(path(`M${b.x + b.w * 0.7} ${b.y + b.h - 18} a${b.w * 0.12} ${b.w * 0.12} 0 0 1 ${b.w * 0.24} 0`, `fill="none" stroke="${p.muted}"`));
    return out.join("");
  },
};

/* ------------------------------------------------------------------ *
 * Panels
 * ------------------------------------------------------------------ */
function heroBox(spec) {
  if (spec.heroLayout === "band") return { x: PAD, y: 58, w: W - PAD * 2, h: 148 };
  // Poster keeps the motif in the upper band only: at h 196 the box reached y 270,
  // under the poster's 52px name, so the motif's bars drew through the letters.
  if (spec.heroLayout === "poster") return { x: PAD, y: 74, w: W - PAD * 2, h: 166 };
  return spec.side === "right" ? { x: PAD, y: 78, w: 388, h: 224 } : { x: 452, y: 78, w: 396, h: 224 };
}

export function heroPanel(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const box = heroBox(spec);
  const langs = langsOf(profile);
  const ctx = { profile, langs, repos: reposOf(profile), handle: handleOf(profile), p };
  const art = (MOTIFS[spec.motif] || MOTIFS.quiet)(p, box, ctx);
  const motion = spec.motion.hero ? heroMotion(spec.motion.hero, p, box) : { css: "", el: "" };
  const style = `<style>${motion.css}@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>`;
  const body = [style, page(p, { H: HERO, label: `${spec.label.toUpperCase()} · ${spec.kicker.toUpperCase()}`, handle: handleOf(profile) })];

  const name = nameOf(profile);
  const bio = clampLines(clean(profile.bio, "No bio on file; the numbers below do the talking."), 380, 10, 2);
  const typeX = spec.heroLayout === "band" || spec.heroLayout === "poster" ? PAD : spec.side === "right" ? 452 : PAD;
  const nameY = spec.heroLayout === "band" ? 276 : spec.heroLayout === "poster" ? 292 : 168;
  const nameSize = spec.heroLayout === "poster" ? 52 : spec.heroLayout === "band" ? 44 : 38;

  body.push(art);
  if (motion.el) body.push(motion.el);

  if (spec.heroLayout === "poster") {
    body.push(text(PAD, 62, "A PROFILE IN ONE PLACE", { size: 7, fill: p.muted, spacing: 2.2 }));
    body.push(text(PAD, nameY, ellipsise(name, 800, nameSize).text, { size: nameSize, family: SANS, weight: 700, fill: p.ink, spacing: -1.6 }));
  } else {
    body.push(text(typeX, nameY, ellipsise(name, spec.heroLayout === "band" ? 780 : 390, nameSize).text, { size: nameSize, family: SANS, weight: 700, fill: p.ink, spacing: -0.8 }));
  }
  body.push(text(typeX, nameY + 22, `@${handleOf(profile)} · ${clean(profile.location, "somewhere")}`, { size: 9, fill: p.muted }));
  bio.forEach((row, i) => body.push(text(typeX, nameY + 44 + i * 13, row, { size: 10, fill: p.muted })));

  const counters = [
    ["REPOS", grouped(num(profile, "totalRepos"))],
    ["STARS", formatCompact(num(profile, "totalStars"))],
    ["THIS YEAR", grouped(yearTotal(profile))],
    ["FOLLOWERS", formatCompact(num(profile, "followers"))],
  ];
  // Poster draws its name at y=168 and its handle/bio block from nameY=342, so
  // counters at 380 landed on the bio lines (386/399). They sit between the two.
  const cyTop = spec.heroLayout === "poster" ? 380 : 356;
  counters.forEach(([k, v], i) => {
    const x = typeX + i * (spec.heroLayout === "band" ? 200 : 96);
    body.push(text(x, cyTop, v, { size: spec.heroLayout === "band" ? 24 : 19, family: SANS, weight: 700, fill: i === 2 ? p.accent : p.ink }));
    body.push(text(x, cyTop + 13, k, { size: 6, fill: p.muted, spacing: 1.6 }));
  });
  // page() already ends its handle line at (W - PAD, HERO - 16); this was drawn at
  // the same baseline and anchor, so the two superimposed in every hero.
  body.push(text(PAD, HERO - 16, `${langs.length} languages · ${num(profile, "streak")} day streak`, { size: 7, fill: p.muted, opacity: p.light ? 1 : 0.75 }));

  return `${open(W, HERO, `${name}: ${spec.label} — ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${yearTotal(profile)} contributions this year, ${langs.length} languages, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

export function aboutPanel(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const langs = langsOf(profile);
  const repos = reposOf(profile);
  const lead = repos[0] || {};
  const bio = clampLines(clean(profile.bio, "No statement on file."), 430, 9.5, 2);
  const body = [page(p, { H: ABOUT, label: `THE BRIEFING · ${spec.label.toUpperCase()}`, handle: handleOf(profile) })];
  body.push(text(PAD, 76, ellipsise(nameOf(profile), 380, 16).text, { size: 16, family: SANS, weight: 700, fill: p.ink }));
  bio.forEach((row, i) => body.push(text(PAD, 94 + i * 12, row, { size: 9.5, fill: p.muted })));
  body.push(text(PAD, 136, `${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")} · lead ${clean(lead.name, "none pinned")}`, { size: 7.6, fill: p.muted }));
  const figs = [
    ["FOLLOWERS", formatCompact(num(profile, "followers"))],
    ["FOLLOWING", grouped(num(profile, "following"))],
    ["LANGS", `${langs.length}`],
    ["BEST", `${num(profile, "bestStreak")}d`],
  ];
  figs.forEach(([k, v], i) => {
    const x = 470 + i * 104;
    body.push(line(x - 12, 58, x - 12, 134, p.rule));
    body.push(text(x, 76, k, { size: 5.6, fill: p.muted, spacing: 1.5 }));
    body.push(text(x, 98, v, { size: 13, family: SANS, fill: i === 2 ? p.accent : p.ink }));
  });
  body.push(text(470, 126, `${yearTotal(profile)} contributions this year`, { size: 7.2, fill: p.muted }));
  return `${open(W, ABOUT, `${nameOf(profile)} briefing: ${clean(profile.bio, "no bio")}, ${clean(profile.location, "unlisted")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${langs.length} languages, lead repository ${clean(lead.name, "none")}`)}${body.join("")}</svg>`;
}

export function cardPanel(spec, repo, index, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const name = clean(repo.name, "untitled");
  const lines = clampLines(clean(repo.description, "No description on this repository."), 330, 9.5, 2);
  const stars = Number(repo.stars) || 0;
  const body = [
    rect(0.5, 0.5, CARD_W - 1, CARD_H - 1, p.panel, 'rx="3"'),
    rect(0.5, 0.5, CARD_W - 1, CARD_H - 1, "none", `stroke="${p.rule}"`),
    rect(0, 0, 3, CARD_H, index % 2 ? p.second : p.accent, 'opacity="0.85"'),
  ];
  body.push(text(16, 28, `0${index + 1}`, { size: 9, family: SANS, weight: 700, fill: index % 2 ? p.second : p.accent }));
  body.push(text(CARD_W - 14, 28, `${clean(repo.language, "mixed").toUpperCase()}`, { size: 5.8, fill: p.muted, spacing: 1.2, anchor: "end" }));
  body.push(text(16, 60, ellipsise(name, 380, 21).text, { size: 21, family: SANS, weight: 700, fill: p.ink, spacing: -0.4 }));
  lines.forEach((row, i) => body.push(text(16, 80 + i * 12, row, { size: 9.5, fill: p.muted })));
  body.push(line(16, 108, CARD_W - 16, 108, p.rule));
  body.push(text(16, 126, `★ ${formatCompact(stars)}`, { size: 10, family: SANS, fill: p.ink }));
  body.push(text(104, 126, `${formatCompact(Number(repo.forks) || 0)} forks`, { size: 8.5, fill: p.muted }));
  body.push(text(CARD_W - 16, 126, clean(repo.pushedAt).slice(0, 10) || "undated", { size: 6.4, fill: p.muted, anchor: "end" }));
  body.push(text(16, 140, `${spec.noun} ${index + 1} of 4 · ${clean(repo.language, "mixed")}`, { size: 6, fill: p.muted, spacing: 0.4 }));
  return `${open(CARD_W, CARD_H, `${name}: ${spec.noun} ${index + 1}, ${clean(repo.language, "mixed")}, ${stars} stars, ${Number(repo.forks) || 0} forks, last push ${clean(repo.pushedAt).slice(0, 10) || "undated"}`)}${body.join("")}</svg>`;
}

export function skillsPanel(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const all = langsOf(profile);
  const langs = all.slice(0, 6);
  const motion = spec.motion.skills ? `<style>${skillsMotion(spec.motion.skills).css}@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>` : "";
  const body = [motion, page(p, { H: SKILLS, label: `THE STACK · ${spec.label.toUpperCase()}`, handle: handleOf(profile) })];
  body.push(text(PAD, 72, langs.length ? `${all.length} languages, by share of code` : "No languages on file", { size: 14, family: SANS, weight: 700, fill: p.ink }));
  const fade = (i) => (spec.motion.skills ? ` class="w-fade" style="animation-delay:${(i * 0.3).toFixed(1)}s"` : "");

  if (spec.skillsLayout === "chips") {
    langs.forEach((l, i) => {
      const pct = pctOf(l, all);
      const x = PAD + (i % 3) * 272;
      const y = 100 + Math.floor(i / 3) * 62;
      body.push(rect(x, y, 250, 46, p.panel, `rx="23" stroke="${p.rule}"`));
      body.push(rect(x + 4, y + 4, 238 * (pct / 100), 38, mix(p.empty, i % 2 ? p.second : p.accent, 0.3), `rx="19" opacity="0.55"${fade(i)}`));
      body.push(text(x + 18, y + 22, ellipsise(clean(l.name), 150, 12).text, { size: 12, family: SANS, weight: 700, fill: p.ink }));
      body.push(text(x + 18, y + 37, `${pct}% of code`, { size: 7, fill: p.muted }));
      body.push(text(x + 234, y + 29, `${pct}%`, { size: 12, fill: p.ink, anchor: "end" }));
    });
  } else if (spec.skillsLayout === "columns") {
    const base = 204;
    langs.forEach((l, i) => {
      const pct = pctOf(l, all);
      const w = 92;
      const x = PAD + i * 132;
      const h = Math.max(10, (pct / 100) * 112);
      body.push(rect(x, base - h, w, h, mix(p.empty, i % 2 ? p.second : p.accent, 0.55), `rx="2"${fade(i)}`));
      body.push(text(x + w / 2, base + 14, `${pct}%`, { size: 9, fill: p.ink, anchor: "middle" }));
      body.push(text(x + w / 2, base + 28, ellipsise(clean(l.name), w + 20, 8.5).text, { size: 8.5, fill: p.muted, anchor: "middle" }));
    });
    body.push(line(PAD, base, W - PAD, base, p.rule));
  } else {
    langs.forEach((l, i) => {
      const pct = pctOf(l, all);
      const y = 106 + i * 22;
      body.push(text(PAD, y, ellipsise(clean(l.name), 200, 11).text, { size: 11, family: SANS, weight: 700, fill: p.ink }));
      body.push(rect(240, y - 9, 470, 8, p.empty, 'rx="4"'));
      body.push(rect(240, y - 9, Math.max(4, (470 * pct) / 100), 8, i % 2 ? p.second : p.accent, `rx="4" opacity="0.85"${fade(i)}`));
      body.push(text(W - PAD, y, `${pct}%`, { size: 9, fill: p.muted, anchor: "end" }));
    });
    if (!langs.length) body.push(text(PAD, 120, "nothing measured yet", { size: 10, fill: p.muted }));
  }
  body.push(line(PAD, 238, W - PAD, 238, p.rule));
  body.push(text(PAD, 254, `${all.length} languages · ${grouped(yearTotal(profile))} contributions · ${num(profile, "totalRepos")} repositories`, { size: 6.8, fill: p.muted, spacing: 0.5 }));
  return `${open(W, SKILLS, `${spec.label} stack: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

export function activityPanel(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const weeks = weekRows(profile);
  const totals = weekTotals(profile);
  const box = { x: 44, y: 92, w: 700, h: 150 };
  const motion = spec.motion.activity ? actMotion(spec.motion.activity, p, box) : { css: "", el: "" };
  const body = [`<style>${motion.css}@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>`, page(p, { H: ACT, label: `THE YEAR · ${spec.label.toUpperCase()}`, handle: handleOf(profile) })];
  body.push(text(PAD, 72, `${grouped(yearTotal(profile))} contributions across 26 weeks`, { size: 14, family: SANS, weight: 700, fill: p.ink }));

  if (spec.activityLayout === "curve") {
    const max = Math.max(1, ...totals);
    const pts = totals.length
      ? totals.map((t, i) => [box.x + (i / Math.max(1, totals.length - 1)) * box.w, box.y + box.h - (t / max) * box.h])
      : [[box.x, box.y + box.h], [box.x + box.w, box.y + box.h]];
    const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
    body.push(path(`${d} L${box.x + box.w} ${box.y + box.h} L${box.x} ${box.y + box.h} Z`, `fill="${p.accent}" opacity="0.12"`));
    body.push(path(d, `fill="none" stroke="${p.accent}" stroke-width="1.8"`));
    pts.forEach(([x, y], i) => { if (i % 4 === 0) body.push(circle(x, y, 2.4, p.second)); });
    body.push(line(box.x, box.y + box.h, box.x + box.w, box.y + box.h, p.rule));
  } else if (spec.activityLayout === "bars") {
    const max = Math.max(1, ...totals);
    const n = Math.max(1, totals.length);
    const bw = box.w / n;
    totals.forEach((t, i) => {
      const h = Math.max(2, (t / max) * box.h);
      body.push(rect(box.x + i * bw + 2, box.y + box.h - h, bw - 5, h, i === n - 1 ? p.accent : mix(p.empty, p.second, 0.35), 'rx="1"'));
    });
    body.push(line(box.x, box.y + box.h, box.x + box.w, box.y + box.h, p.rule));
  } else {
    if (!weeks.length) body.push(text(PAD, 140, "no calendar on file", { size: 10, fill: p.muted }));
    weeks.forEach((week, col) => week.forEach((lvl, row) => {
      body.push(rect(box.x + col * 26 + 2, box.y + row * 20 + 2, 16, 14, lvl ? levelFill(p.empty, p.accent, lvl) : p.empty, lvl ? 'rx="1"' : `rx="1" stroke="${p.rule}"`));
    }));
    body.push(text(box.x, box.y + box.h + 18, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
    body.push(text(box.x + box.w, box.y + box.h + 18, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  }
  if (motion.el) body.push(motion.el);

  const stats = [
    ["CURRENT STREAK", `${num(profile, "streak")} days`],
    ["BEST STREAK", `${num(profile, "bestStreak")} days`],
    ["THIS YEAR", grouped(yearTotal(profile))],
  ];
  stats.forEach(([k, v], i) => {
    body.push(text(768, 108 + i * 46, k, { size: 5.8, fill: p.muted, spacing: 1.3, anchor: "end" }));
    body.push(text(768, 130 + i * 46, v, { size: 15, family: SANS, weight: 700, fill: i === 2 ? p.accent : p.ink, anchor: "end" }));
  });
  body.push(text(PAD, 266, `26 weeks · 182 cells · every cell a real day · ${num(profile, "followers")} followers`, { size: 6.6, fill: p.muted, spacing: 0.4 }));
  return `${open(W, ACT, `${spec.label} year: 26 weeks, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/** [name, render, width, height, cards?] — the same tuple the pro drivers use. */
export function worldPanels(spec) {
  const legend = spec.panels;
  return [
    [legend.hero, (profile, theme, variant) => heroPanel(spec, profile, variant, theme), W, HERO],
    [legend.about, (profile, theme, variant) => aboutPanel(spec, profile, variant, theme), W, ABOUT],
    ["card", (repo, index, theme, variant) => cardPanel(spec, repo, index, variant, theme), CARD_W, CARD_H, true],
    [legend.skills, (profile, theme, variant) => skillsPanel(spec, profile, variant, theme), W, SKILLS],
    [legend.activity, (profile, theme, variant) => activityPanel(spec, profile, variant, theme), W, ACT],
  ];
}
