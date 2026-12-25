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
import { pixelText } from "../section-kit/pixel-font.mjs";
import { textWidth } from "../section-kit/helpers.mjs";
import { tokensFor, W, PAD, MONO, SANS, SERIF, clean, num, nameOf, handleOf, reposOf, langsOf, yearTotal,
  grouped, pctOf, weekRows, weekTotals, mix, legible, luminance, rect, circle, line, path, text, label, open,
  page, clampLines, ellipsise, formatCompact, levelFill, mosaic, GUARD,
} from "./_scene.mjs";

export const HERO = 430;
/** The cyber layout drops the hero to this: a compact readme header, not a poster. */
export const HERO_CYBER = 320;
/** The y2k layout puts a whole desktop in the hero: a window, a disc, popups, a taskbar. */
export const HERO_Y2K = 340;
/** The subject layout is a dossier card set as a poster: a field table, a photo slot, a numeral. */
export const HERO_SUBJECT = 460;
/** The icons layout is an old desktop: a title bar, an icon shelf, a sheet, a status bar. */
export const HERO_ICONS = 372;
/** The chart layout is an engraved star plate: a rule, two discs, a legend strip. */
export const HERO_CHART = 476;
export const ABOUT = 156;
export const CARD_W = 420;
export const CARD_H = 148;
export const SKILLS = 264;
export const ACT = 288;

/* ------------------------------------------------------------------ *
 * Palette — the theme tokens with a world-specific paper tint
 * ------------------------------------------------------------------ */
export function paletteOf(spec, variant, theme) {
  // The caller's theme wins; spec.theme is only the world's own default. Without
  // this, a request for any other theme silently drew in the spec's palette.
  const c = tokensFor(theme ?? spec.theme, variant);
  const light = variant === "light";
  // The paper tint is a dark ground: applied in the light variant it mixed the
  // theme's white surface 10% toward a near-black hex, so light renders stayed
  // dark. Light takes the theme's own surface instead.
  // Three specs carry a light `paper`, and tinting a dark surface 90% toward it
  // produced a light plate under dark ink (1.1:1). A light tint only applies to light.
  const paper = !light && spec.paper && luminance(spec.paper) < 0.5 ? mix(c.surface, spec.paper, 0.9) : c.surface;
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
  globe(p, b, ctx) {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const r = Math.min(b.w, b.h) * 0.42;
    const out = [circle(cx, cy, r, "none", `stroke="${p.accent}"`) ];
    for (let i = 1; i <= 3; i += 1) {
      out.push(`<ellipse cx="${cx}" cy="${cy}" rx="${((r * i) / 4).toFixed(1)}" ry="${r}" fill="none" stroke="${p.accent}" opacity="0.65"/>`);
      out.push(`<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${((r * i) / 4).toFixed(1)}" fill="none" stroke="${p.accent}" opacity="0.45"/>`);
    }
    out.push(`<ellipse cx="${cx}" cy="${cy}" rx="${(r * 1.42).toFixed(1)}" ry="${(r * 0.34).toFixed(1)}" fill="none" stroke="${p.second}" transform="rotate(-16 ${cx} ${cy})" opacity="0.85"/>`);
    out.push(circle(cx + r * 0.62, cy - r * 0.5, 2.6, p.second));
    return out.join("");
  },
  disc(p, b, ctx) {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const r = Math.min(b.w, b.h) * 0.44;
    const out = [];
    for (let i = 0; i < 5; i += 1) {
      const rr = r * (0.48 + i * 0.13);
      out.push(circle(cx, cy, rr, "none", `stroke="${i % 2 ? p.second : p.accent}" stroke-width="2.2" stroke-dasharray="24 13" stroke-dashoffset="${i * 11}" opacity="0.8"`));
    }
    out.push(circle(cx, cy, r * 0.24, "none", `stroke="${p.rule}"`));
    out.push(circle(cx, cy, r * 0.09, p.accent));
    return out.join("");
  },
  scan(p, b, ctx) {
    const cy = b.y + b.h * 0.58;
    const step = b.w / 10;
    const out = [line(b.x, cy, b.x + b.w, cy, p.rule, 'stroke-dasharray="2 6"')];
    let d = `M${b.x} ${cy}`;
    for (let i = 0; i < 10; i += 1) {
      const x = b.x + i * step;
      const up = i % 3 === 0 ? 24 : i % 3 === 1 ? 10 : 4;
      d += ` L${(x + step * 0.3).toFixed(1)} ${cy} L${(x + step * 0.42).toFixed(1)} ${cy - up} L${(x + step * 0.56).toFixed(1)} ${(cy + up * 0.55).toFixed(1)} L${(x + step * 0.78).toFixed(1)} ${cy}`;
    }
    out.push(path(d, `fill="none" stroke="${p.accent}" stroke-width="1.6"`));
    ["ERR 0x01", "NO SIGNAL", "RETRY"].forEach((row, i) => out.push(text(b.x + 2, b.y + 14 + i * 13, row, { size: 6.6, fill: i === 0 ? p.second : p.muted, spacing: 1.2 })));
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
      // Building edges are the data here, so they get the 3:1 graphic floor the
      // hairline rule colour (1.8:1) was never meant to carry.
      out.push(rect(x, b.y + b.h - h, bw - 6, h, p.panel, `rx="1" stroke="${legible(p.rule, [p.paper], p.ink, 3)}"`));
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

/* ------------------------------------------------------------------ *
 * Cyber hero — the compact header: Y2K window chrome, a glitch title, a
 * vertical CJK strip and scanlines, at 320 instead of the 430 poster.
 * ------------------------------------------------------------------ */
function cyberMark(p) {
  return [
    line(830, 20, 848, 20, p.accent, 'stroke-width="1.2"'),
    line(848, 20, 848, 38, p.accent, 'stroke-width="1.2"'),
    circle(847, 21, 1.5, p.second),
  ].join("");
}

/**
 * The cyber ground: the reference collages' Y2K flats — cobalt sky, printed
 * halftone, an indigo plate, chrome type — as hard-edged shapes over blueprint
 * paper. The radial neon blooms the first pass used are what read as generic
 * AI neon; these are the picture's own colours instead. The light variant is
 * the same drawing at paper weight. Only `heroLayout: "cyber"` calls this.
 */
function cyberColor(p) {
  // Sampled off the three collages, not off a neon preset: the Y2K page's
  // cobalt and pistachio, the glitch page's violet-black and magenta, the
  // portal page's lilac white. `lime` is the note that keeps it from reading
  // as generic blue/pink AI neon.
  return p.light
    ? {
        field: "#e9e8ff",
        sky: "#ccd6ff",
        screen: "#f8f7ff",
        plate: "#ded1ff",
        ink: "#0b0620",
        cool: "#2a44d6",
        pop: "#8d22cf",
        lime: "#4f6b00",
        mute: "#585087",
        frost: "#5b6dd6",
        dot: "#2a44d6",
        dotOp: 0.18,
        grid: 0.14,
        ramp: ["#2a44d6", "#8d22cf", "#4f6b00", "#5b6dd6", "#5b21b6", "#585087"],
      }
    : {
        field: "#08040f",
        sky: "#1d3ac9",
        screen: "#0d0826",
        plate: "#4a1a8f",
        ink: "#efe9ff",
        cool: "#6f8bff",
        pop: "#c54bff",
        lime: "#c9e07d",
        mute: "#9b92c2",
        frost: "#ced7ff",
        dot: "#d9ddff",
        dotOp: 0.2,
        grid: 0.1,
        ramp: ["#6f8bff", "#c54bff", "#c9e07d", "#ced7ff", "#9b6bff", "#8e86b8"],
      };
}

const CYBER_CSS = "@keyframes cy-marquee{from{transform:translateY(0)}to{transform:translateY(-36px)}}.cy-marquee{animation:cy-marquee 16s linear infinite}";

function cyberGround(p, { H, width = W, cap, handle, radius = 14, plate = null }) {
  const c = cyberColor(p);
  // Chrome: metallic stops that stay light on the cobalt sky (dark) or dark on
  // the pale one, so the name keeps its contrast wherever the gradient lands.
  const chrome = p.light
    ? ["#0b0620", "#4a1a8f", "#0b0620", "#2a44d6"]
    : ["#8ea2ff", "#ffffff", "#cfc0ff", "#efe9ff"];
  const grad = (id, colors, dir) =>
    `<linearGradient id="${id}" ${dir}>${colors.map((s, i) => `<stop offset="${(i / (colors.length - 1)).toFixed(2)}" stop-color="${s}"/>`).join("")}</linearGradient>`;
  const out = [
    "<defs>",
    grad("cy-sky", [c.sky, c.field], 'x1="0" y1="0" x2="0" y2="1"'),
    grad("cy-chrome", chrome, 'x1="0" y1="0" x2="0.9" y2="1"'),
    grad("cy-bar", [c.cool, c.pop], 'x1="0" y1="0" x2="1" y2="0"'),
    `<pattern id="cy-dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.15" fill="${c.dot}" opacity="${c.dotOp}"/></pattern>`,
    `<clipPath id="cy-clip"><rect x="0.5" y="0.5" width="${width - 1}" height="${H - 1}" rx="${radius}"/></clipPath>`,
    "</defs>",
    '<g clip-path="url(#cy-clip)">',
    rect(0.5, 0.5, width - 1, H - 1, "url(#cy-sky)"),
  ];
  // Blueprint paper: one line weight throughout, like the collage's graph page.
  for (let x = 0; x < width; x += 44) out.push(line(x, 0, x, H, c.cool, `opacity="${c.grid}"`));
  for (let y = 0; y < H; y += 30) out.push(line(0, y, width, y, c.cool, `opacity="${c.grid * 0.8}"`));
  // A printed halftone screen in the corner: a hard rectangle, never a glow.
  if (H >= 200) {
    out.push(rect(width - 196, 0, 196, 122, "url(#cy-dots)"));
    out.push(line(width - 196, 0, width - 196, 122, c.cool, 'opacity="0.5"'));
  }
  // The reference's second flat: an indigo plate under one block of type.
  if (plate) {
    out.push(rect(plate.x, plate.y, plate.w, plate.h, c.plate));
    out.push(rect(plate.x, plate.y, plate.w, plate.h, "url(#cy-dots)", 'opacity="0.32"'));
    out.push(rect(plate.x, plate.y, plate.w, 2, "url(#cy-bar)"));
  }
  out.push(rect(0, 0, 108, 3, c.pop, 'opacity="0.95"'));
  out.push(rect(0, 0, 3, 54, c.pop, 'opacity="0.95"'));
  out.push("</g>");
  out.push(rect(0.5, 0.5, width - 1, H - 1, "none", `rx="${radius}" stroke="${p.rule}"`));
  out.push(label(PAD, 34, cap, p));
  out.push(text(width - PAD, H - 16, `github.com/${handle}`, { size: 8.5, fill: c.mute, anchor: "end", opacity: p.light ? 1 : 0.85 }));
  return out.join("");
}

function cyberHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = cyberColor(p);
  const langs = langsOf(profile);
  const frame = { x: 452, y: 44, w: 348, h: 218 };
  const inner = { x: frame.x + 16, y: frame.y + 42, w: frame.w - 32, h: frame.h - 58 };
  const ctx = { profile, langs, repos: reposOf(profile), handle: handleOf(profile), p };
  const motion = spec.motion.hero ? heroMotion(spec.motion.hero, p, frame) : { css: "", el: "" };
  const body = [
    `<style>${motion.css}${CYBER_CSS}@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>`,
    cyberGround(p, { H: HERO_CYBER, cap: `001 // ${spec.label.toUpperCase()}`, handle: ctx.handle, radius: 6, plate: { x: PAD - 14, y: 222, w: 420, h: 70 } }),
  ];

  // The browser window: title bar, traffic lights, screen, scanlines, progress.
  body.push(rect(frame.x, frame.y, frame.w, frame.h, c.screen, `rx="3" stroke="${c.cool}" opacity="0.96"`));
  body.push(rect(frame.x, frame.y, frame.w, 22, c.plate, 'rx="3"'));
  body.push(line(frame.x, frame.y + 20, frame.x + frame.w, frame.y + 20, "url(#cy-bar)", 'opacity="0.8"'));
  for (let i = 0; i < 3; i += 1) body.push(circle(frame.x + 13 + i * 9, frame.y + 11, 2.4, [c.pop, c.cool, c.frost][i], 'opacity="0.95"'));
  body.push(text(frame.x + 44, frame.y + 15, "night-drive.exe", { size: 7, fill: c.ink, spacing: 0.6 }));
  body.push(text(frame.x + frame.w - 12, frame.y + 15, "-  [] x", { size: 7, fill: c.ink, anchor: "end", opacity: "0.8" }));
  // The motif draws from the theme's accents; on this world it draws from the
  // picture's cobalt and magenta, so the globe is never the only off-palette bit.
  const motifP = { ...p, accent: c.cool, second: c.pop, rule: c.cool, ink: c.ink, muted: c.mute, paper: c.screen };
  body.push((MOTIFS[spec.motif] || MOTIFS.globe)(motifP, inner, ctx));
  for (let y = inner.y; y < inner.y + inner.h; y += 7) body.push(rect(inner.x, y, inner.w, 1, c.frost, 'opacity="0.09"'));
  body.push(rect(frame.x + 16, frame.y + frame.h - 12, frame.w - 32, 2, c.plate));
  body.push(rect(frame.x + 16, frame.y + frame.h - 12, (frame.w - 32) * 0.62, 2, "url(#cy-bar)"));
  if (motion.el) body.push(motion.el);

  // Vertical CJK strip: a small screen of its own, the reference's side label.
  body.push(rect(816, 44, 32, 96, c.screen, `stroke="${c.cool}"`));
  body.push(rect(816, 44, 32, 2, c.pop, 'opacity="0.95"'));
  ["\u30dd", "\u30fc", "\u30bf", "\u30eb"].forEach((ch, i) => body.push(text(825, 66 + i * 21, ch, { size: 12, fill: c.ink })));

  // Glitched name: two offset ghosts, then ink, with two slice cuts.
  // The collage's repeating PLAY: a slow marquee down the left margin.
  const strip = [];
  for (let y = 26; y < HERO_CYBER + 44; y += 36) strip.push(text(9, y, "PLAY", { size: 7, fill: c.cool, spacing: 1.4, opacity: 0.5 }));
  body.push(`<g class="cy-marquee">${strip.join("")}</g>`);

  const name = ellipsise(nameOf(profile), 380, 44).text;
  const glitch = { size: 44, family: SANS, weight: 700, spacing: -1.6 };
  body.push(text(PAD - 3, 150, name, { ...glitch, fill: c.cool, opacity: 0.7 }));
  body.push(text(PAD + 3, 150, name, { ...glitch, fill: c.pop, opacity: 0.65 }));
  body.push(text(PAD, 150, name, { ...glitch, fill: "url(#cy-chrome)" }));
  // Two thin signal bars over the name: datamosh, without erasing the glyphs
  // (a paper-coloured slice read as a typo at 440px).
  // The bars sit above the cap height: at 132 they cut through the glyphs.
  body.push(rect(PAD + 18, 106, 92, 2, c.pop, 'opacity="0.9"'));
  body.push(rect(PAD + 18, 111, 46, 2, c.lime, 'opacity="0.85"'));

  body.push(text(PAD, 174, `@${ctx.handle} \u00b7 ${clean(profile.location, "somewhere")}`, { size: 9, fill: c.mute }));
  const bio = clampLines(clean(profile.bio, "No bio on file; the numbers below do the talking."), 380, 9.5, 2);
  bio.forEach((row, i) => body.push(text(PAD, 196 + i * 13, row, { size: 9.5, fill: c.mute })));

  const counters = [
    ["REPOS", grouped(num(profile, "totalRepos"))],
    ["STARS", formatCompact(num(profile, "totalStars"))],
    ["THIS YEAR", grouped(yearTotal(profile))],
    ["FOLLOWERS", formatCompact(num(profile, "followers"))],
  ];
  const tally = [c.ink, c.cool, c.pop, c.ink];
  counters.forEach(([k, v], i) => {
    const x = PAD + i * 104;
    if (i) body.push(line(x - 16, 232, x - 16, 278, c.cool, 'opacity="0.45"'));
    body.push(text(x, 258, v, { size: 21, family: SANS, weight: 700, fill: tally[i] }));
    body.push(text(x, 272, k, { size: 5.8, fill: c.mute, spacing: 1.5 }));
    body.push(rect(x, 281, 22, 2, "url(#cy-bar)", 'opacity="0.9"'));
  });
  body.push(text(PAD, 296, `${langs.length} languages \u00b7 ${ctx.repos.length} pinned`, { size: 7, fill: c.mute }));
  body.push(cyberMark(p));

  return `${open(W, HERO_CYBER, `${nameOf(profile)}: ${spec.label} \u2014 ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${yearTotal(profile)} contributions this year, ${langs.length} languages, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * Y2K hero — a windowed desktop, not a terminal: an original title bar
 * with a close box, a menu row, a status bar, a taskbar and a cascading
 * popup stack over a cracked disc, at 340 instead of 430.
 * Only `heroLayout: "y2k"` calls this.
 * ------------------------------------------------------------------ */
function y2kColor(p) {
  // Violet-magenta on black, read off the glitch collage: violet chrome, a
  // hot magenta signal, lilac ink, and one icy cyan only on the disc sheen
  // and the scanline. The light variant is the same ink at paper weight.
  return p.light
    ? {
        field: "#efe8f8",
        screen: "#fdfaff",
        plate: "#e2d4f2",
        ink: "#140523",
        violet: "#6512b8",
        pop: "#b00f6e",
        cyan: "#0a6480",
        mute: "#5b4076",
        rule: "#b9a3d2",
        hi: "#ffffff",
        lo: "#a98bc4",
        titleInk: "#fdfaff",
        // The theme's second accent, mixed into the world's violet: halloween
        // and autumn differ only in accent-2, so a world that never paints it
        // renders those two themes byte-identically.
        second: mix("#6512b8", p.second, 0.28),
        dot: 0.13,
        grid: 0.09,
      }
    : {
        field: "#08030f",
        screen: "#100624",
        plate: "#230d38",
        ink: "#f2e8ff",
        violet: "#a55cff",
        pop: "#ff46b0",
        cyan: "#7ce9ff",
        mute: "#b49bd4",
        rule: "#3d2160",
        hi: "#5b3387",
        lo: "#04000a",
        titleInk: "#14061f",
        second: mix("#a55cff", p.second, 0.28),
        dot: 0.18,
        grid: 0.07,
      };
}

const Y2K_CSS = [
  "@keyframes yk-glint{from{transform:rotate(0)}to{transform:rotate(360deg)}}",
  ".yk-glint{animation:yk-glint 26s linear infinite}",
  "@keyframes yk-scan{from{transform:translateY(0)}to{transform:translateY(190px)}}",
  ".yk-scan{animation:yk-scan 6s linear infinite}",
  "@keyframes yk-pop{0%,40%{transform:translateY(0)}45%,85%{transform:translateY(-6px)}90%,100%{transform:translateY(0)}}",
  ".yk-pop{animation:yk-pop 9s steps(1) infinite}",
  "@media (prefers-reduced-motion: reduce){*{animation:none!important}}",
].join("");

function y2kHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = y2kColor(p);
  const langs = langsOf(profile);
  const repos = reposOf(profile);
  const handle = handleOf(profile);
  const name = nameOf(profile);
  const total = yearTotal(profile);
  const win = { x: 32, y: 44, w: 556, h: 254 };          // 44 → 298
  const bodyTop = win.y + 42;                            // below title + menu
  const statusTop = win.y + win.h - 18;
  const task = { y: 312, h: 28 };
  const disc = { cx: 726, cy: 108, r: 78 };
  const motion = heroMotion(spec.motion.hero, p, { x: win.x + 4, y: win.y + 6, w: 12, h: 12 });

  // Bevel: one light edge, one dark edge — the generic raised-chrome cue, drawn
  // from scratch. No window glyphs or icons are traced from any real UI.
  const bevel = (x, y, w, h) => [
    line(x, y, x + w, y, c.hi), line(x, y, x, y + h, c.hi),
    line(x, y + h, x + w, y + h, c.lo), line(x + w, y, x + w, y + h, c.lo),
  ].join("");
  const titleBtn = (x, y, fill, glyph) => {
    const out = [rect(x, y, 14, 14, fill), bevel(x, y, 14, 14)];
    if (glyph === "close") {
      out.push(line(x + 4, y + 4, x + 10, y + 10, c.ink, 'stroke-width="1.6"'));
      out.push(line(x + 10, y + 4, x + 4, y + 10, c.ink, 'stroke-width="1.6"'));
    } else {
      out.push(rect(x + 4, y + 10, 6, 1.6, c.ink));
    }
    return out.join("");
  };

  const body = [
    `<style>${motion.css}${Y2K_CSS}</style>`,
    "<defs>",
    `<linearGradient id="yk-title" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.violet}"/><stop offset="1" stop-color="${c.pop}"/></linearGradient>`,
    `<pattern id="yk-dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="${c.violet}" opacity="${c.dot}"/></pattern>`,
    `<pattern id="yk-scanlines" width="4" height="3" patternUnits="userSpaceOnUse"><rect x="0" y="0" width="4" height="1" fill="${c.ink}" opacity="0.5"/></pattern>`,
    `<clipPath id="yk-clip"><rect x="0.5" y="0.5" width="${W - 1}" height="${HERO_Y2K - 1}" rx="6"/></clipPath>`,
    `<clipPath id="yk-win"><rect x="${win.x + 1}" y="${win.y + 24}" width="${win.w - 2}" height="${win.h - 25}"/></clipPath>`,
    "</defs>",
    '<g clip-path="url(#yk-clip)">',
    rect(0.5, 0.5, W - 1, HERO_Y2K - 1, c.field),
  ];
  for (let x = 0; x < W; x += 44) body.push(line(x, 0, x, HERO_Y2K, c.violet, `opacity="${c.grid}"`));
  for (let y = 0; y < HERO_Y2K; y += 30) body.push(line(0, y, W, y, c.violet, `opacity="${c.grid * 0.8}"`));
  body.push(rect(596, 0, 284, 34, "url(#yk-dots)"));
  body.push(rect(0, 0, 96, 3, c.second));
  body.push(rect(0, 0, 3, 46, c.second));
  body.push(text(PAD, 30, `001 // ${spec.label.toUpperCase()}`, { size: 8.5, fill: c.mute, spacing: 2.4 }));

  /* The window --------------------------------------------------------- */
  body.push(rect(win.x, win.y, win.w, win.h, c.screen));
  body.push(bevel(win.x, win.y, win.w, win.h));
  body.push(rect(win.x, win.y, win.w, 24, "url(#yk-title)"));
  body.push(text(win.x + 30, win.y + 15.5, `${handle}.profile`, { size: 7.6, fill: c.titleInk, spacing: 0.6 }));
  body.push(titleBtn(win.x + win.w - 36, win.y + 5, c.plate, "min"));
  body.push(titleBtn(win.x + win.w - 18, win.y + 5, c.pop, "close"));
  if (motion.el) body.push(motion.el);

  body.push(rect(win.x + 1, win.y + 24, win.w - 2, 18, c.plate));
  body.push(line(win.x + 1, win.y + 41, win.x + win.w - 1, win.y + 41, c.rule));
  ["file", "edit", "view", "help"].forEach((item, i) =>
    body.push(text(win.x + 12 + i * 34, win.y + 36, item, { size: 7.4, fill: i === 0 ? c.ink : c.mute })),
  );


  // Avatar: a raised plate with the name's initials set in the 5x7 pixel font.
  const av = { x: 48, y: 94, w: 76, h: 76 };
  const words = name.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
  let initials = words.length > 1 ? `${words[0][0]}${words[1][0]}` : (words[0] || "").slice(0, 2);
  if (!initials) initials = handle.replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 2) || "AK";
  body.push(rect(av.x, av.y, av.w, av.h, c.plate));
  body.push(bevel(av.x, av.y, av.w, av.h));
  body.push(rect(av.x + 4, av.y + 4, av.w - 8, av.h - 8, c.screen));
  body.push(pixelText(initials, { x: av.x + 10, y: av.y + 20, cell: 5, gap: 1, fill: c.ink }));
  body.push(rect(av.x + 5, av.y + av.h - 2, 26, 2, c.pop, 'opacity="0.9"'));

  // Tagline in dot-matrix, then the name with two ghost copies and a tear.
  body.push(pixelText(spec.kicker, { x: 140, y: 102, cell: 2, gap: 1, fill: c.pop }));
  const shown = ellipsise(name, 396, 31).text;
  const type = { size: 31, family: SANS, weight: 700, spacing: -1.2 };
  body.push(text(138, 150, shown, { ...type, fill: c.violet, opacity: 0.55 }));
  body.push(text(142, 150, shown, { ...type, fill: c.pop, opacity: 0.5 }));
  body.push(text(140, 150, shown, { ...type, fill: c.ink }));
  body.push(text(140, 166, `@${handle} \u00b7 ${clean(profile.location, "somewhere")}`, { size: 8.6, fill: c.mute }));
  const bio = clampLines(clean(profile.bio, "No bio on file; the numbers below do the talking."), 400, 9.4, 2);
  bio.forEach((row, i) => body.push(text(140, 180 + i * 12, row, { size: 9.4, fill: c.mute })));

  body.push(line(48, 202, 576, 202, c.rule));
  const counters = [
    ["REPOS", grouped(num(profile, "totalRepos"))],
    ["STARS", formatCompact(num(profile, "totalStars"))],
    ["THIS YEAR", grouped(total)],
    ["FOLLOWERS", formatCompact(num(profile, "followers"))],
  ];
  counters.forEach(([k, v], i) => {
    const x = 48 + i * 131;
    body.push(text(x, 232, v, { size: 19, family: SANS, weight: 700, fill: i === 2 ? c.pop : c.ink }));
    body.push(text(x, 244, k, { size: 6.2, fill: c.mute, spacing: 1.4 }));
    body.push(rect(x, 250, 24, 2, i === 0 ? c.violet : i === 2 ? c.pop : c.cyan, 'opacity="0.85"'));
  });

  // Crash: the frame stopped mid-render — three datamosh slices, a shard the
  // window left behind, and a cursor caught over it. Nothing claims a fake
  // number or error code.
  body.push(rect(48, 262, 212, 3, mix(c.screen, c.violet, 0.5), 'opacity="0.55"'));
  body.push(rect(64, 263, 92, 1, c.cyan, 'opacity="0.55"'));
  body.push(rect(360, 262, 88, 1.5, c.pop, 'opacity="0.5"'));
  body.push(rect(430, 266, 26, 2, c.violet, 'opacity="0.4"'));
  body.push(rect(548, 258, 10, 3, c.pop, 'opacity="0.5"'));
  // The frame itself failed: a bite out of the right edge, a fragment drifting off.
  body.push(rect(win.x + win.w - 1, 232, 2, 16, c.screen));
  body.push(rect(win.x + win.w + 1, 236, 2, 8, c.pop, 'opacity="0.6"'));

  // Scanlines over the body and one band that keeps travelling down it.
  body.push(rect(win.x + 1, bodyTop, win.w - 2, statusTop - bodyTop, "url(#yk-scanlines)", 'opacity="0.07"'));
  body.push(`<g clip-path="url(#yk-win)">${rect(win.x + 1, win.y + 80, win.w - 2, 2, c.cyan, 'class="yk-scan" opacity="0.35"')}</g>`);

  body.push(rect(win.x + 1, statusTop, win.w - 2, 17, c.plate));
  body.push(line(win.x + 1, statusTop, win.x + win.w - 1, statusTop, c.hi));
  body.push(text(win.x + 10, statusTop + 11.5, `${langs.length} languages`, { size: 6.8, fill: c.mute }));
  body.push(line(win.x + 104, statusTop + 3, win.x + 104, statusTop + 14, c.rule));
  body.push(text(win.x + 112, statusTop + 11.5, `${repos.length} pinned`, { size: 6.8, fill: c.mute }));


  /* The disc ------------------------------------------------------------ */
  const at = (rad, deg) => [
    disc.cx + rad * Math.cos((deg * Math.PI) / 180),
    disc.cy + rad * Math.sin((deg * Math.PI) / 180),
  ];
  const wedge = (a0, a1, inner, outer) => {
    const [x0, y0] = at(inner, a0);
    const [x1, y1] = at(outer, a0);
    const [x2, y2] = at(outer, a1);
    const [x3, y3] = at(inner, a1);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)} L${x1.toFixed(1)} ${y1.toFixed(1)} A${outer} ${outer} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L${x3.toFixed(1)} ${y3.toFixed(1)} A${inner} ${inner} 0 0 0 ${x0.toFixed(1)} ${y0.toFixed(1)} Z`;
  };
  body.push(`<defs><radialGradient id="yk-disc" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${c.plate}"/><stop offset="0.5" stop-color="${c.screen}"/><stop offset="1" stop-color="${mix(c.plate, c.screen, 0.35)}"/></radialGradient>`);
  body.push(`<linearGradient id="yk-holo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.violet}"/><stop offset="0.42" stop-color="${c.cyan}"/><stop offset="0.72" stop-color="${c.pop}"/><stop offset="1" stop-color="${c.violet}"/></linearGradient>`);
  body.push(`<clipPath id="yk-discclip"><circle cx="${disc.cx}" cy="${disc.cy}" r="${disc.r}"/></clipPath></defs>`);
  body.push(circle(disc.cx, disc.cy, disc.r, "url(#yk-disc)", `stroke="${c.violet}" stroke-width="1.2"`));
  body.push(`<g clip-path="url(#yk-discclip)">${rect(disc.cx - disc.r, disc.cy - disc.r, disc.r * 2, disc.r * 2, "url(#yk-holo)", 'opacity="0.22"')}</g>`);
  body.push(circle(disc.cx, disc.cy, disc.r - 6, "none", `stroke="${c.rule}"`));
  body.push(circle(disc.cx, disc.cy, disc.r * 0.62, "none", `stroke="${c.pop}" opacity="0.35"`));
  // Sheen: two soft wedges that rotate slowly, the holographic playback side.
  const glint = [wedge(-128, -86, disc.r * 0.24, disc.r * 0.97), wedge(24, 62, disc.r * 0.24, disc.r * 0.97)]
    .map((d, i) => path(d, `fill="${i ? c.cyan : c.violet}" opacity="0.14"`))
    .join("");
  body.push(`<g class="yk-glint" style="transform-origin:${disc.cx}px ${disc.cy}px">${glint}</g>`);
  body.push(circle(disc.cx, disc.cy, 19, c.plate, `stroke="${c.violet}"`));
  for (let i = 0; i < 3; i += 1) body.push(circle(disc.cx, disc.cy, 14 - i * 3, "none", `stroke="${c.mute}" opacity="0.45"`));
  body.push(circle(disc.cx, disc.cy, 6, c.field, `stroke="${c.rule}"`));
  const crack = [[-74, -20], [-46, -12], [-52, 8], [-26, 20], [-30, 52]]
    .map(([dx, dy], i) => `${i ? "L" : "M"}${(disc.cx + dx).toFixed(1)} ${(disc.cy + dy).toFixed(1)}`).join(" ");
  body.push(path(crack, `fill="none" stroke="${c.cyan}" stroke-width="1.2" opacity="0.7"`));
  body.push(path(`M${disc.cx - 46} ${disc.cy - 12} l16 -20 l12 6`, `fill="none" stroke="${c.cyan}" stroke-width="0.9" opacity="0.5"`));
  body.push(path(`M${disc.cx - 30} ${disc.cy + 52} l-14 14`, `fill="none" stroke="${c.cyan}" stroke-width="0.9" opacity="0.45"`));

  /* Popups: three system boxes, cascading, each drawing one real number. */
  const dialog = (x, y, w, key, value, accent) => {
    const h = 36;
    return [
      rect(x, y, w, h, c.screen),
      bevel(x, y, w, h),
      rect(x, y, w, 13, c.plate),
      text(x + 6, y + 9.4, key, { size: 6.4, fill: c.ink, spacing: 1.2 }),
      rect(x + w - 12, y + 3.5, 7, 7, accent),
      text(x + 8, y + 28, value, { size: 14, family: SANS, weight: 700, fill: c.ink }),
    ].join("");
  };
  const streak = num(profile, "streak");
  const stack = [
    ["REPOS", grouped(num(profile, "totalRepos")), c.violet],
    ["STARS", formatCompact(num(profile, "totalStars")), c.pop],
    ["STREAK", `${streak} DAY${streak === 1 ? "" : "S"}`, c.cyan],
  ];
  body.push(`<g class="yk-pop">${stack
    .map(([key, value, accent], i) => dialog(634 + i * 9, 196 + i * 32, 196, key, value, accent))
    .join("")}</g>`);

  /* Taskbar ------------------------------------------------------------- */
  body.push(rect(0, task.y, W, task.h, c.plate));
  body.push(rect(0, task.y, W, 2, "url(#yk-title)"));
  body.push(rect(8, task.y + 5, 24, 18, c.screen));
  body.push(bevel(8, task.y + 5, 24, 18));
  [[13.5, task.y + 9], [20.5, task.y + 9], [13.5, task.y + 16], [20.5, task.y + 16]]
    .forEach(([x, y], i) => body.push(rect(x, y, 5, 5, [c.violet, c.pop, c.cyan, c.ink][i])));
  const chips = [[handle, 96], ...repos.slice(0, 2).map((repo) => [clean(repo.name, "repo"), 108])];
  let chipX = 40;
  chips.forEach(([textValue, w], i) => {
    body.push(rect(chipX, task.y + 5, w, 18, i === 0 ? c.screen : mix(c.screen, c.plate, 0.5), `stroke="${c.rule}"`));
    body.push(rect(chipX + 6, task.y + 11, 6, 6, i === 0 ? c.pop : c.mute));
    body.push(text(chipX + 17, task.y + 17.5, ellipsise(textValue, w - 26, 7).text, { size: 7, fill: i === 0 ? c.ink : c.mute }));
    chipX += w + 6;
  });
  body.push(text(W - 10, task.y + 17.5, `github.com/${handle}`, { size: 7.2, fill: c.mute, anchor: "end" }));

  body.push("</g>");
  body.push(rect(0.5, 0.5, W - 1, HERO_Y2K - 1, "none", 'rx="6" stroke="' + p.rule + '"'));

  return `${open(W, HERO_Y2K, `${name}: ${spec.label} \u2014 ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${total} contributions this year, ${num(profile, "streak")} day streak, ${langs.length} languages, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * Y2K panels — the hero's desktop chrome carried through every section:
 * the same bevel, title bar, menu row, status bar, dot grid, scanline and
 * corner rules, at the same palette. Only the content changes.
 * ------------------------------------------------------------------ */
const Y2K_ABOUT = 200;
const Y2K_SKILLS = 280;
const Y2K_ACT = 300;
const Y2K_CONNECT = 168;
const Y2K_CARD_H = 150;

function y2kBevel(c, x, y, w, h) {
  return [
    line(x, y, x + w, y, c.hi), line(x, y, x, y + h, c.hi),
    line(x, y + h, x + w, y + h, c.lo), line(x + w, y, x + w, y + h, c.lo),
  ].join("");
}

function y2kInitials(name, handle) {
  const words = String(name).toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
  const initials = words.length > 1 ? `${words[0][0]}${words[1][0]}` : (words[0] || "").slice(0, 2);
  return initials || String(handle).replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 2) || "AK";
}

/** Ground, grid, corner rules and the panel label — the hero's field, reused. */
function y2kPanel(c, p, H, cap, draw) {
  const body = [
    "<defs>",
    `<linearGradient id="yk-title" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.violet}"/><stop offset="1" stop-color="${c.pop}"/></linearGradient>`,
    `<pattern id="yk-dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="${c.violet}" opacity="${c.dot}"/></pattern>`,
    `<pattern id="yk-scanlines" width="4" height="3" patternUnits="userSpaceOnUse"><rect x="0" y="0" width="4" height="1" fill="${c.ink}" opacity="0.5"/></pattern>`,
    `<clipPath id="yk-clip"><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="6"/></clipPath>`,
    "</defs>",
    '<g clip-path="url(#yk-clip)">',
    rect(0.5, 0.5, W - 1, H - 1, c.field),
  ];
  for (let x = 0; x < W; x += 44) body.push(line(x, 0, x, H, c.violet, `opacity="${c.grid}"`));
  for (let y = 0; y < H; y += 30) body.push(line(0, y, W, y, c.violet, `opacity="${c.grid * 0.8}"`));
  body.push(rect(0, 0, 96, 3, c.pop));
  body.push(rect(0, 0, 3, 46, c.pop));
  body.push(text(PAD, 30, cap, { size: 8.5, fill: c.mute, spacing: 2.4 }));
  body.push(...draw());
  body.push("</g>");
  // The theme's own rule colour, so a theme swap still repaints the world.
  body.push(rect(0.5, 0.5, W - 1, H - 1, "none", `rx="6" stroke="${p.rule}"`));
  return body;
}

/** Title bar with a close box, the menu row — the hero's window, reused. */
function y2kWindow(c, { x, y, w, h, title }) {
  const out = [
    rect(x, y, w, h, c.screen),
    y2kBevel(c, x, y, w, h),
    rect(x, y, w, 24, "url(#yk-title)"),
    text(x + 30, y + 15.5, title, { size: 7.6, fill: c.titleInk, spacing: 0.6 }),
    rect(x + w - 36, y + 5, 14, 14, c.plate), y2kBevel(c, x + w - 36, y + 5, 14, 14),
    rect(x + w - 32, y + 15, 6, 1.6, c.ink),
    rect(x + w - 18, y + 5, 14, 14, c.pop), y2kBevel(c, x + w - 18, y + 5, 14, 14),
    line(x + w - 14, y + 9, x + w - 8, y + 15, c.ink, 'stroke-width="1.6"'),
    line(x + w - 8, y + 9, x + w - 14, y + 15, c.ink, 'stroke-width="1.6"'),
    rect(x + 1, y + 24, w - 2, 18, c.plate),
    line(x + 1, y + 41, x + w - 1, y + 41, c.rule),
  ];
  ["file", "edit", "view", "help"].forEach((item, i) =>
    out.push(text(x + 12 + i * 34, y + 36, item, { size: 7.4, fill: i === 0 ? c.ink : c.mute })),
  );
  return out;
}

function y2kStatus(c, x, y, w, left, right) {
  return [
    rect(x + 1, y, w - 2, 17, c.plate),
    line(x + 1, y, x + w - 1, y, c.hi),
    text(x + 10, y + 11.5, left, { size: 6.8, fill: c.mute }),
    text(x + w - 10, y + 11.5, right, { size: 6.8, fill: c.mute, anchor: "end" }),
  ];
}

function y2kAbout(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = y2kColor(p);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const langs = langsOf(profile);
  const repos = reposOf(profile);
  const win = { x: 32, y: 44, w: 816, h: 140 };
  const statusTop = win.y + win.h - 18;
  const body = y2kPanel(c, p, Y2K_ABOUT, `002 // ${spec.label.toUpperCase()}`, () => {
    const out = y2kWindow(c, { x: win.x, y: win.y, w: win.w, h: win.h, title: "about.txt" });
    const av = { x: 48, y: 96, w: 48, h: 48 };
    out.push(rect(av.x, av.y, av.w, av.h, c.plate), y2kBevel(c, av.x, av.y, av.w, av.h));
    out.push(rect(av.x + 3, av.y + 3, av.w - 6, av.h - 6, c.screen));
    out.push(pixelText(y2kInitials(name, handle), { x: av.x + 8, y: av.y + 14, cell: 4, gap: 1, fill: c.ink }));
    out.push(text(112, 116, ellipsise(name, 300, 20).text, { size: 20, family: SANS, weight: 700, fill: c.ink, spacing: -0.6 }));
    out.push(text(112, 132, `@${handle} \u00b7 ${clean(profile.location, "unlisted")}`, { size: 8.6, fill: c.mute }));
    const bio = clampLines(clean(profile.bio, "No bio on file."), 380, 9, 2);
    bio.forEach((row, i) => out.push(text(112, 146 + i * 11, row, { size: 9, fill: c.mute })));
    const figs = [
      ["FOLLOWERS", formatCompact(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["LANGS", String(langs.length)],
      ["BEST", `${num(profile, "bestStreak")}D`],
    ];
    figs.forEach(([k, v], i) => {
      const x = 520 + i * 76;
      if (i) out.push(line(x - 14, 100, x - 14, 140, c.rule));
      out.push(text(x, 120, v, { size: 15, family: SANS, weight: 700, fill: i === 1 ? c.pop : c.ink }));
      out.push(text(x, 132, k, { size: 5.6, fill: c.mute, spacing: 1.3 }));
      out.push(rect(x, 138, 20, 2, i === 1 ? c.pop : c.violet, 'opacity="0.85"'));
    });
    out.push(rect(win.x + 1, win.y + 42, win.w - 2, statusTop - win.y - 42, "url(#yk-scanlines)", 'opacity="0.06"'));
    out.push(...y2kStatus(c, win.x, statusTop, win.w, `${repos.length} pinned \u00b7 read-only`, `github.com/${handle}`));
    return out;
  });
  return `${open(W, Y2K_ABOUT, `${name} briefing: ${clean(profile.bio, "no bio")}, ${clean(profile.location, "unlisted")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${langs.length} languages, best ${num(profile, "bestStreak")} days`)}${body.join("")}</svg>`;
}

function y2kCard(spec, repo, index, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = y2kColor(p);
  const name = clean(repo.name, "untitled");
  const lines = clampLines(clean(repo.description, "No description on this repository."), 340, 9, 2);
  const stars = Number(repo.stars) || 0;
  const forks = Number(repo.forks) || 0;
  const accent = index % 2 ? c.pop : c.violet;
  const statusTop = Y2K_CARD_H - 18;
  const body = [
    "<defs>",
    `<linearGradient id="yk-title" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.violet}"/><stop offset="1" stop-color="${c.pop}"/></linearGradient>`,
    `<pattern id="yk-dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="${c.violet}" opacity="${c.dot}"/></pattern>`,
    "</defs>",
    rect(0.5, 0.5, CARD_W - 1, Y2K_CARD_H - 1, c.screen),
    y2kBevel(c, 0.5, 0.5, CARD_W - 1, Y2K_CARD_H - 1),
    rect(0, 0, 3, Y2K_CARD_H, accent),
    rect(0, 0, CARD_W, 18, "url(#yk-title)"),
    text(10, 12.5, `window-0${index + 1}`, { size: 7, fill: c.titleInk, spacing: 0.5 }),
    rect(CARD_W - 16, 3, 12, 12, c.pop), y2kBevel(c, CARD_W - 16, 3, 12, 12),
    line(CARD_W - 13, 6, CARD_W - 7, 12, c.ink, 'stroke-width="1.4"'),
    line(CARD_W - 7, 6, CARD_W - 13, 12, c.ink, 'stroke-width="1.4"'),
    rect(CARD_W - 64, 18, 64, 44, "url(#yk-dots)", 'opacity="0.6"'),
    text(14, 44, ellipsise(name, 300, 17).text, { size: 17, family: SANS, weight: 700, fill: c.ink, spacing: -0.4 }),
  ];
  lines.forEach((row, i) => body.push(text(14, 60 + i * 12, row, { size: 9, fill: c.mute })));
  body.push(line(14, 88, CARD_W - 14, 88, c.rule));
  body.push(text(14, 104, `\u2605 ${formatCompact(stars)}`, { size: 10, family: SANS, fill: c.pop }));
  body.push(text(96, 104, `${formatCompact(forks)} forks`, { size: 8.5, fill: c.mute }));
  body.push(text(CARD_W - 14, 104, clean(repo.language, "mixed").toUpperCase(), { size: 6, fill: c.mute, spacing: 1.1, anchor: "end" }));
  body.push(rect(0, statusTop, CARD_W, 18, c.plate));
  body.push(line(0, statusTop, CARD_W, statusTop, c.hi));
  body.push(text(10, statusTop + 11.5, `${spec.noun} ${index + 1} of 4`, { size: 6.6, fill: c.mute }));
  body.push(text(CARD_W - 10, statusTop + 11.5, clean(repo.pushedAt).slice(0, 10) || "undated", { size: 6.6, fill: c.mute, anchor: "end" }));
  return `${open(CARD_W, Y2K_CARD_H, `${name}: ${spec.noun} ${index + 1}, ${clean(repo.language, "mixed")}, ${stars} stars, ${forks} forks, last push ${clean(repo.pushedAt).slice(0, 10) || "undated"}`)}${body.join("")}</svg>`;
}

function y2kSkills(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = y2kColor(p);
  const all = langsOf(profile);
  const langs = all.slice(0, 6);
  const tones = [c.violet, c.pop, mix(c.violet, c.pop, 0.45), mix(c.pop, c.violet, 0.45), c.violet, c.pop];
  const win = { x: 32, y: 44, w: 816, h: 220 };
  const statusTop = win.y + win.h - 18;
  const motion = spec.motion.skills ? skillsMotion(spec.motion.skills) : { css: "" };
  const body = [`<style>${motion.css}${GUARD}</style>`];
  body.push(...y2kPanel(c, p, Y2K_SKILLS, `003 // ${spec.label.toUpperCase()}`, () => {
    const out = y2kWindow(c, { x: win.x, y: win.y, w: win.w, h: win.h, title: "stack.sys" });
    out.push(text(48, 104, langs.length ? `${all.length} languages, by share of code` : "No languages on file", { size: 13, family: SANS, weight: 700, fill: c.ink }));
    if (!langs.length) out.push(text(48, 130, "nothing measured yet", { size: 9, fill: c.mute }));
    langs.forEach((l, i) => {
      const pct = pctOf(l, all);
      const y = 126 + i * 20;
      const filled = Math.max(1, Math.round(pct / 10));
      out.push(text(48, y, ellipsise(clean(l.name), 170, 10.5).text, { size: 10.5, family: SANS, weight: 700, fill: c.ink }));
      for (let seg = 0; seg < 10; seg += 1) {
        const on = seg < filled;
        out.push(rect(240 + seg * 46, y - 8, 44, 8, on ? tones[i] : c.plate,
          on ? `opacity="0.9"${motion.css ? ` class="w-fade" style="animation-delay:${(i * 0.3).toFixed(1)}s"` : ""}` : `stroke="${c.rule}"`));
      }
      out.push(text(800, y, `${pct}%`, { size: 9, fill: c.mute, anchor: "end" }));
    });
    out.push(rect(win.x + 1, win.y + 42, win.w - 2, statusTop - win.y - 42, "url(#yk-scanlines)", 'opacity="0.06"'));
    out.push(...y2kStatus(c, win.x, statusTop, win.w,
      `${all.length} languages \u00b7 ${grouped(yearTotal(profile))} contributions`, `${num(profile, "totalRepos")} repositories`));
    return out;
  }));
  return `${open(W, Y2K_SKILLS, `${spec.label} stack: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

function y2kActivity(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = y2kColor(p);
  const weeks = weekRows(profile);
  const win = { x: 32, y: 44, w: 816, h: 240 };
  const statusTop = win.y + win.h - 18;
  const grid = { x: 48, y: 118, cw: 20, ch: 18, w: 16, h: 14 };
  const motion = spec.motion.activity === "blink"
    ? { css: "@keyframes w-beat{0%,70%{opacity:1}75%,100%{opacity:.25}} .w-beat{animation:w-beat 3.2s ease-in-out infinite}" }
    : { css: "" };
  const body = [`<style>${motion.css}${GUARD}</style>`];
  body.push(...y2kPanel(c, p, Y2K_ACT, `004 // ${spec.label.toUpperCase()}`, () => {
    const out = y2kWindow(c, { x: win.x, y: win.y, w: win.w, h: win.h, title: "year.log" });
    out.push(text(48, 104, `${grouped(yearTotal(profile))} contributions across 26 weeks`, { size: 13, family: SANS, weight: 700, fill: c.ink }));
    if (!weeks.length) out.push(text(48, 140, "no calendar on file", { size: 9, fill: c.mute }));
    weeks.forEach((week, col) => week.forEach((lvl, row) => {
      const x = grid.x + col * grid.cw;
      const y = grid.y + row * grid.ch;
      const last = col === weeks.length - 1 && row === 6;
      const fill = lvl === 0 ? c.plate : lvl >= 3 ? mix(c.violet, c.pop, 0.35 + (lvl - 3) * 0.5) : mix(c.screen, c.violet, 0.3 + lvl * 0.22);
      out.push(rect(x, y, grid.w, grid.h, fill,
        lvl === 0 ? `stroke="${c.rule}"` : last && motion.css ? 'class="w-beat"' : ""));
    }));
    out.push(text(grid.x, grid.y + 7 * grid.ch + 12, "WEEK 1", { size: 6, fill: c.mute, spacing: 1.3 }));
    out.push(text(grid.x + 26 * grid.cw - 4, grid.y + 7 * grid.ch + 12, "WEEK 26", { size: 6, fill: c.mute, spacing: 1.3, anchor: "end" }));
    const stats = [
      ["CURRENT STREAK", `${num(profile, "streak")} day${num(profile, "streak") === 1 ? "" : "s"}`],
      ["BEST STREAK", `${num(profile, "bestStreak")} days`],
      ["THIS YEAR", grouped(yearTotal(profile))],
    ];
    stats.forEach(([k, v], i) => {
      out.push(text(800, 132 + i * 46, k, { size: 5.8, fill: c.mute, spacing: 1.3, anchor: "end" }));
      out.push(text(800, 154 + i * 46, v, { size: 15, family: SANS, weight: 700, fill: i === 2 ? c.pop : c.ink, anchor: "end" }));
    });
    out.push(rect(win.x + 1, win.y + 42, win.w - 2, statusTop - win.y - 42, "url(#yk-scanlines)", 'opacity="0.06"'));
    out.push(...y2kStatus(c, win.x, statusTop, win.w,
      "26 weeks \u00b7 182 cells \u00b7 every cell a real day", `${num(profile, "followers")} followers`));
    return out;
  }));
  return `${open(W, Y2K_ACT, `${spec.label} year: 26 weeks, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

function y2kConnect(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = y2kColor(p);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const win = { x: 32, y: 44, w: 816, h: 108 };
  const statusTop = win.y + win.h - 18;
  const body = y2kPanel(c, p, Y2K_CONNECT, `005 // ${spec.label.toUpperCase()}`, () => {
    const out = y2kWindow(c, { x: win.x, y: win.y, w: win.w, h: win.h, title: "connect.exe" });
    out.push(text(48, 108, `@${handle}`, { size: 17, family: SANS, weight: 700, fill: c.ink, spacing: -0.4 }));
    out.push(text(48, 124, `github.com/${handle}`, { size: 8.4, fill: c.mute }));
    const figs = [
      ["FOLLOWERS", formatCompact(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["PINNED", String(repos.length)],
    ];
    figs.forEach(([k, v], i) => {
      const x = 520 + i * 100;
      if (i) out.push(line(x - 16, 92, x - 16, 128, c.rule));
      out.push(text(x, 108, v, { size: 14, family: SANS, weight: 700, fill: i === 1 ? c.pop : c.ink }));
      out.push(text(x, 122, k, { size: 5.6, fill: c.mute, spacing: 1.3 }));
    });
    out.push(...y2kStatus(c, win.x, statusTop, win.w,
      `github.com/${handle}`, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`));
    return out;
  });
  return `${open(W, Y2K_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${repos.length} pinned repositories`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * Subject File hero — a biometric ID card laid out as a maximalist
 * collage poster: a field table with dotted leaders, a stippled photo
 * slot, an inset fingerprint, boxed tags, a plus-sign grid, corner
 * registration marks and one oversized numeral.
 *
 * Cobalt and cream on deep indigo, dark only: the palette is sampled off
 * the collage poster (cobalt #2020c0, pale periwinkle #b4b8ff, cream type,
 * white rules), so the light variant is the same drawing (the world's
 * uniqueness note says why). The only theme-dependent slot is the outer
 * rule, which keeps a theme swap honest without recolouring the poster.
 * ------------------------------------------------------------------ */
const JP = "'Hiragino Kaku Gothic ProN', 'Yu Gothic', 'Noto Sans JP', sans-serif";

function subjectColor(p) {
  // Sampled off image 2, the SUBJECT A-34 card, not off a theme preset: a
  // near-black ground, thin cyan-white lines, a bright phosphor ink, and almost
  // no solid fill (the blue tint lives inside the dot-matrix photograph only).
  // Measured from the file: ground #08090b / #12100e, lines #8cb3bf to #c2ebfd,
  // ink #d5faff to #edffff. Every data colour here is fixed to those values.
  return {
    field: "#08090b",
    screen: "#0d1114",
    plate: "#101820",
    ink: "#d8f2ff",
    cyan: "#9adcf2",
    dim: "#3e7d92",
    mute: "#6f97a6",
    hair: "#173038",
    rule: p.rule,
    // The only two theme-dependent marks: a 2px cap tick, and a 35% tint in the
    // plus grid. Everything the card is built from stays the reference cyan.
    accent: p.second,
    // The theme accent, kept at 20% so it never introduces a second hue into a
    // single-hue card: it reads as the cyan with a trace of the theme in it.
    stamp: mix("#9adcf2", p.accent, 0.2),
    grid: mix("#9adcf2", p.second, 0.35),
  };
}

/** A plus sign on the drawing's own 40px lattice — a grid node, not a wash. */
function subjectPlus(c, x, y, r = 5) {
  return path(`M${x - r} ${y}h${r * 2}M${x} ${y - r}v${r * 2}`, `fill="none" stroke="${c.grid}" stroke-width="1" opacity="0.8"`);
}

/** The iris as a graphic mark: two dotted rings and a crosshair. */
function subjectIrisMark(c, cx, cy, r, tone = c.cyan) {
  const out = [
    circle(cx, cy, r, "none", `stroke="${tone}" stroke-width="1" opacity="0.75"`),
    circle(cx, cy, r * 0.4, c.stamp, 'opacity="0.9"'),
    line(cx - r * 1.6, cy, cx + r * 1.6, cy, tone, 'stroke-width="1" opacity="0.3"'),
    line(cx, cy - r * 1.6, cx, cy + r * 1.6, tone, 'stroke-width="1" opacity="0.3"'),
  ];
  for (let k = 0; k < 12; k += 1) {
    const a = (k * Math.PI) / 6;
    out.push(circle(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72, 0.8, tone, 'opacity="0.8"'));
  }
  return out.join("");
}

/** The iris as a texture: concentric dotted rings, for a shape behind type. */
function subjectIrisField(c, cx, cy, r, tone, opacity) {
  const out = [`<g opacity="${opacity}">`];
  // Wide dots on a 9px pitch: at the card's real size a 1px dot at 0.13
  // opacity disappeared into the ground, so the rings read as empty space.
  for (let i = 2; i <= 7; i += 1) {
    const rr = (r * i) / 7;
    const n = Math.max(12, Math.round((2 * Math.PI * rr) / 9));
    for (let k = 0; k < n; k += 1) {
      const a = (k * 2 * Math.PI) / n + i * 0.55;
      out.push(circle(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, i > 4 ? 1.5 : 1, tone));
    }
  }
  out.push("</g>");
  return out.join("");
}

/** A barcode strip — collage furniture, not data. */
function subjectBarcode(c, x, y, w, h) {
  const out = [];
  for (let i = 0, px = 0; px < w; i += 1, px += 4) {
    out.push(rect(x + px, y, ((i * 7) % 3) + 1, h, c.mute, `opacity="${i % 4 ? 0.75 : 0.4}"`));
  }
  return out.join("");
}

/** A five-point star, filled or hollow — the ID-card rating mark, not a score. */
function subjectStar(cx, cy, r, filled, c) {
  const pts = [];
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 ? r * 0.42 : r;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return path(`M${pts.join(" L")} Z`, filled ? `fill="${c.cyan}"` : `fill="none" stroke="${c.dim}" stroke-width="0.9"`);
}

const SUBJECT_ABOUT = 210;
const SUBJECT_SKILLS = 300;
const SUBJECT_ACT = 320;
const SUBJECT_CONNECT = 180;
const SUBJECT_CARD_H = 160;

/** A boxed label tag — the collage tag, reused by every panel. */
function subjectTag(c, x, y, w, bodyText, tone) {
  return [
    rect(x, y, w, 22, "none", `stroke="${tone}" stroke-width="1"`),
    text(x + 8, y + 15, bodyText, { size: 8, fill: tone, spacing: 0.8 }),
  ].join("");
}

/** Label, dotted leader, right-aligned value, hairline — the dossier row. */
function subjectRow(c, colL, colR, y, key, value, size = 11) {
  const out = [text(colL, y, key, { size: 7.4, spacing: 1.7, fill: c.mute })];
  const from = colL + textWidth(key, 7.4) + key.length * 1.7 + 10;
  const to = colR - textWidth(value, size) - 10;
  if (to > from) out.push(line(from, y - 3, to, y - 3, c.dim, 'stroke-width="1" stroke-dasharray="1 4" opacity="0.7"'));
  out.push(text(colR, y, value, { size, fill: c.ink, anchor: "end" }));
  out.push(line(colL, y + 9, colR, y + 9, c.hair, 'opacity="0.7"'));
  return out.join("");
}

/** The corner registration crosshair. */
function subjectCross(c, x, y) {
  return [
    line(x - 8, y, x + 8, y, c.cyan, 'stroke-width="1" opacity="0.7"'),
    line(x, y - 8, x, y + 8, c.cyan, 'stroke-width="1" opacity="0.7"'),
  ].join("");
}

/**
 * A stippled eye, scaled to its box: the photo slot's subject. This is the
 * reference card's own illustration — a dot-matrix eye, not a portrait — so
 * the slot reads as a close-up scan rather than a headshot.
 */
function subjectEye(c, x, y, w, h) {
  const cx = x + w / 2;
  const cy = y + h * 0.52;
  const halfW = w * 0.58;      // the almond's corners sit outside the box
  const lidH = h * 0.315;      // opening half-height at the centre
  const irisR = h * 0.38;      // close-up: the iris fills the opening
  const pupilR = irisR * 0.34;
  const glint = { x: cx - irisR * 0.44, y: cy - irisR * 0.5, r: 7 };
  const dot = (px, py, r, o, fill = c.cyan) => circle(px, py, r, fill, `opacity="${Number(o).toFixed(2)}"`);
  // The opening's half-height at a given x. The almond closes outside the box,
  // so the lash line never meets itself: this is a cropped close-up.
  const lid = (px) => {
    const u = (px - cx) / halfW;
    return Math.abs(u) >= 1 ? 0 : lidH * Math.sqrt(1 - u * u);
  };
  const open = (px, py) => Math.abs(py - cy) <= lid(px);
  const out = [];
  // Skin: a sparse stipple outside the opening. The reference photograph is
  // high-key, so the field around the eye is the brightest part of the slot.
  for (let gy = y + 4; gy < y + h - 4; gy += 11) {
    for (let gx = x + 4; gx < x + w - 4; gx += 11) {
      if (open(gx, gy)) continue;
      out.push(dot(gx, gy, 1.1, 0.34, c.mute));
    }
  }
  // Iris: concentric rings of dots, so the fibres read radially and never moiré.
  // The pupil's edge is its own even ring of dots: an offset ring left a ragged
  // boundary that read as a bite out of the pupil.
  for (let a = 0; a < Math.PI * 2; a += (Math.PI * 2) / 56) {
    out.push(dot(cx + Math.cos(a) * pupilR, cy + Math.sin(a) * pupilR, 1.5, 0.9));
  }
  for (let r = pupilR + 3; r <= irisR; r += 2.6) {
    const rim = r > irisR - 4;
    // A full turn of evenly spaced dots. Each ring starts at its own phase, so
    // the dots do not line up into radial spokes.
    const n = Math.max(14, Math.min(60, Math.round((2 * Math.PI * r) / 4.4)));
    const phase = (r * 2.399963) % (Math.PI * 2);
    for (let i = 0; i < n; i += 1) {
      const a = phase + (i * 2 * Math.PI) / n;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (px < x || px > x + w || py < y || py > y + h) continue;
      if (!open(px, py)) continue;
      if (Math.hypot(px - glint.x, py - glint.y) < glint.r) continue;
      out.push(dot(px, py, rim ? 1.6 : 1.2, rim ? 0.95 : 0.6 + 0.3 * (r / irisR)));
    }
  }
  // Sclera: the sliver between iris and lid, sparser than the iris.
  for (let gy = cy - lidH; gy <= cy + lidH; gy += 6) {
    for (let gx = cx - halfW; gx <= cx + halfW; gx += 6) {
      if (!open(gx, gy)) continue;
      if (Math.hypot(gx - cx, gy - cy) < irisR + 1.5) continue;
      out.push(dot(gx, gy, 0.9, 0.4));
    }
  }
  // Lash line: the opening's edge, drawn as one continuous line each side — the
  // reference's eye has a hard lid edge, not a dotted one.
  out.push(circle(cx, cy, pupilR * 0.96, c.field));
  // Heavy enough to hold the shape when the card is scaled down: the eye is
  // read from its lid, so the lid is the one line on the plate with weight.
  out.push(path(`M${(cx - halfW).toFixed(1)} ${cy.toFixed(1)} A ${halfW.toFixed(1)} ${lidH.toFixed(1)} 0 0 0 ${(cx + halfW).toFixed(1)} ${cy.toFixed(1)}`,
    `fill="none" stroke="${c.cyan}" stroke-width="3" opacity="0.95"`));
  out.push(path(`M${(cx - halfW).toFixed(1)} ${cy.toFixed(1)} A ${halfW.toFixed(1)} ${lidH.toFixed(1)} 0 0 0 ${(cx + halfW).toFixed(1)} ${cy.toFixed(1)}`,
    `fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.8"`));
  out.push(path(`M${(cx - halfW).toFixed(1)} ${cy.toFixed(1)} A ${halfW.toFixed(1)} ${lidH.toFixed(1)} 0 0 1 ${(cx + halfW).toFixed(1)} ${cy.toFixed(1)}`,
    `fill="none" stroke="${c.cyan}" stroke-width="2" opacity="0.7"`));
  // Catchlight: two cream dots, with no iris dots behind them.
  out.push(dot(glint.x, glint.y, 2.6, 0.95, c.ink), dot(glint.x + 4, glint.y - 3, 1.6, 0.7, c.ink));
  return out.join("");
}

/** The fingerprint: concentric dotted ridges, scaled to its box. */
function subjectPrint(c, x, y, w, h) {
  const fx = x + w / 2;
  const fy = y + h / 2;
  const out = [rect(x, y, w, h, c.field), rect(x, y, w, h, "none", `stroke="${c.cyan}" stroke-width="1" opacity="0.8"`)];
  for (let i = 1; i <= 8; i += 1) {
    out.push(`<ellipse cx="${fx}" cy="${fy}" rx="${(i * w * 0.0447).toFixed(1)}" ry="${(i * h * 0.0539).toFixed(1)}" fill="none" stroke="${c.cyan}" stroke-width="0.9" stroke-dasharray="1.6 2.6" opacity="${(0.85 - i * 0.06).toFixed(2)}"/>`);
  }
  out.push(`<ellipse cx="${fx}" cy="${fy}" rx="${(w * 0.0316).toFixed(1)}" ry="${(h * 0.0421).toFixed(1)}" fill="none" stroke="${c.cyan}" stroke-width="0.9"/>`);
  return out.join("");
}

/** Ground, plus grid, header cap, scanlines, outer rule — the hero's frame. */
function subjectFrame(c, p, H, cap, draw) {
  const body = [
    GUARD,
    "<defs>",
    `<pattern id="sf-plus" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M20 14.5v11M14.5 20h11" stroke="${c.grid}" stroke-width="1" opacity="0.55"/></pattern>`,
    `<pattern id="sf-scan" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000000" opacity="0.6"/></pattern>`,
    `<clipPath id="sf-card"><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="3"/></clipPath>`,
    "</defs>",
    '<g clip-path="url(#sf-card)">',
    rect(0.5, 0.5, W - 1, H - 1, c.field),
    rect(10, 10, W - 20, H - 20, "url(#sf-plus)", 'opacity="0.22"'),
    text(40, 44, cap, { size: 21, family: SANS, weight: 700, spacing: 1.2, fill: c.ink }),
    rect(40, 52, Math.round(textWidth(cap, 21)) + 10, 2, c.accent, 'opacity="0.9"'),
  ];
  body.push(...draw());
  body.push(rect(0, 0, W, H, "url(#sf-scan)", 'opacity="0.16"'));
  body.push("</g>");
  body.push(rect(0.5, 0.5, W - 1, H - 1, "none", `rx="3" stroke="${c.rule}"`));
  return body;
}

/** 002 — the record: identity block, fingerprint, four more fields. */
function subjectAbout(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = subjectColor(p);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const langs = langsOf(profile);
  const repos = reposOf(profile);
  const loc = clean(profile.location, "unlisted");
  const bio = clampLines(clean(profile.bio, "No statement on file."), 340, 9.5, 2);
  const body = subjectFrame(c, p, SUBJECT_ABOUT, "RECORD", () => {
    const out = [subjectPrint(c, 40, 84, 64, 64)];
    out.push(text(120, 104, ellipsise(name, 300, 22).text, { size: 22, family: SANS, weight: 700, spacing: -0.5, fill: c.ink }));
    out.push(text(120, 120, `@${handle} \u00b7 ${loc}`, { size: 8.6, fill: c.mute }));
    bio.forEach((row, i) => out.push(text(120, 136 + i * 11, row, { size: 9.5, fill: c.mute })));
    out.push(subjectRow(c, 500, 848, 96, "COMPANY", ellipsise(clean(profile.company, "independent"), 240, 11).text));
    out.push(subjectRow(c, 500, 848, 122, "FOLLOWING", grouped(num(profile, "following"))));
    out.push(subjectRow(c, 500, 848, 148, "BEST STREAK", `${num(profile, "bestStreak")} days`));
    out.push(subjectRow(c, 500, 848, 174, "LANGUAGES", `${langs.length} \u00b7 ${repos.length} pinned`));
    out.push(line(40, 190, 848, 190, c.hair));
    out.push(text(40, 202, `github.com/${handle}`, { size: 7.6, fill: c.mute }));
    out.push(text(848, 202, `${grouped(yearTotal(profile))} CONTRIBUTIONS \u00b7 2026`, { size: 7.2, spacing: 1.4, fill: c.mute, anchor: "end" }));
    return out;
  });
  return `${open(W, SUBJECT_ABOUT, `${name} record: ${clean(profile.bio, "no statement")}, ${loc}, ${num(profile, "following")} following, best ${num(profile, "bestStreak")} days, ${langs.length} languages, ${repos.length} pinned`)}${body.join("")}</svg>`;
}

/** A repository as an exhibit card: the same frame, one field table. */
function subjectCard(spec, repo, index, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = subjectColor(p);
  const name = clean(repo.name, "untitled");
  const lines = clampLines(clean(repo.description, "No description on this repository."), 330, 9, 2);
  const stars = Number(repo.stars) || 0;
  const forks = Number(repo.forks) || 0;
  const pushed = clean(repo.pushedAt).slice(0, 10) || "undated";
  const body = [
    GUARD,
    "<defs>",
    `<pattern id="sf-plus" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M20 14.5v11M14.5 20h11" stroke="${c.grid}" stroke-width="1" opacity="0.55"/></pattern>`,
    `<pattern id="sf-scan" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000000" opacity="0.6"/></pattern>`,
    "</defs>",
    rect(0.5, 0.5, CARD_W - 1, SUBJECT_CARD_H - 1, c.field),
    rect(10, 10, CARD_W - 20, SUBJECT_CARD_H - 20, "url(#sf-plus)", 'opacity="0.2"'),
    text(14, 22, `EXHIBIT 0${index + 1}`, { size: 7.4, spacing: 1.8, fill: c.cyan }),
    text(CARD_W - 14, 22, ellipsise(clean(repo.language, "mixed").toUpperCase(), 150, 6.4).text, { size: 6.4, spacing: 1.4, fill: c.mute, anchor: "end" }),
    line(14, 28, CARD_W - 14, 28, c.accent, 'opacity="0.8"'),
    text(14, 52, ellipsise(name, 340, 17).text, { size: 17, family: SANS, weight: 700, spacing: -0.4, fill: c.ink }),
  ];
  lines.forEach((row, i) => body.push(text(14, 68 + i * 12, row, { size: 9, fill: c.mute })));
  body.push(line(14, 96, CARD_W - 14, 96, c.hair, 'opacity="0.7"'));
  body.push(subjectRow(c, 14, CARD_W - 14, 112, "STARS", formatCompact(stars)));
  body.push(subjectRow(c, 14, CARD_W - 14, 134, "FORKS", formatCompact(forks)));
  body.push(text(14, 154, pushed, { size: 6.6, spacing: 1.2, fill: c.mute }));
  body.push(text(CARD_W - 14, 154, `${spec.noun} ${index + 1} of 4`, { size: 6.6, spacing: 1.2, fill: c.mute, anchor: "end" }));
  body.push(rect(0, 0, CARD_W, SUBJECT_CARD_H, "url(#sf-scan)", 'opacity="0.14"'));
  body.push(rect(0.5, 0.5, CARD_W - 1, SUBJECT_CARD_H - 1, "none", `stroke="${c.rule}"`));
  return `${open(CARD_W, SUBJECT_CARD_H, `${name}: exhibit ${index + 1} of 4, ${clean(repo.language, "mixed")}, ${stars} stars, ${forks} forks, last push ${pushed}`)}${body.join("")}</svg>`;
}

/** 003 — the waveform: 26 real week totals, then the stack as dot bars. */
function subjectSkills(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = subjectColor(p);
  const all = langsOf(profile);
  const langs = all.slice(0, 6);
  const totals = weekTotals(profile);
  const plot = { x: 40, y: 84, w: 480, h: 150 };
  const body = subjectFrame(c, p, SUBJECT_SKILLS, "WAVEFORM", () => {
    const out = [
      rect(plot.x, plot.y, plot.w, plot.h, c.screen),
      rect(plot.x, plot.y, plot.w, plot.h, "none", `stroke="${c.dim}" stroke-width="1"`),
    ];
    for (let gx = plot.x + 20; gx < plot.x + plot.w; gx += 20) out.push(line(gx, plot.y, gx, plot.y + plot.h, c.hair, 'opacity="0.8"'));
    for (let gy = plot.y + 20; gy < plot.y + plot.h; gy += 20) out.push(line(plot.x, gy, plot.x + plot.w, gy, c.hair, 'opacity="0.8"'));
    const max = Math.max(1, ...totals);
    const pts = totals.map((t, i) => [
      plot.x + 8 + (i / Math.max(1, totals.length - 1)) * (plot.w - 16),
      plot.y + plot.h - 12 - (t / max) * (plot.h - 28),
    ]);
    if (pts.length) {
      out.push(line(plot.x + 8, plot.y + plot.h - 12, plot.x + plot.w - 8, plot.y + plot.h - 12, c.dim, 'opacity="0.6"'));
      out.push(path(pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" "), `fill="none" stroke="${c.cyan}" stroke-width="1.6"`));
      pts.forEach(([x, y]) => out.push(circle(x, y, 1.8, c.cyan, 'opacity="0.9"')));
    } else {
      out.push(text(plot.x + 16, plot.y + plot.h / 2, "no calendar on file", { size: 9, fill: c.mute }));
    }
    out.push(text(plot.x + 8, plot.y + plot.h + 14, "WEEK 1", { size: 6, spacing: 1.4, fill: c.mute }));
    out.push(text(plot.x + plot.w - 8, plot.y + plot.h + 14, "WEEK 26", { size: 6, spacing: 1.4, fill: c.mute, anchor: "end" }));
    // The readout row: every fourth week's own total, under its point.
    totals.forEach((t, i) => {
      if (i % 4) return;
      out.push(text(
        plot.x + 8 + (i / Math.max(1, totals.length - 1)) * (plot.w - 16),
        plot.y + plot.h + 28, String(t), { size: 6.5, fill: c.mute, anchor: "middle" },
      ));
    });
    langs.forEach((l, i) => {
      const pct = pctOf(l, all);
      const y = 104 + i * 26;
      out.push(text(560, y, ellipsise(clean(l.name), 150, 10.5).text, { size: 10.5, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(848, y, `${pct}%`, { size: 9, fill: c.mute, anchor: "end" }));
      const filled = Math.max(1, Math.round((pct / 100) * 20));
      for (let k = 0; k < 20; k += 1) {
        out.push(rect(560 + k * 14.4, y + 5, 12, 4, k < filled ? c.cyan : c.hair, k < filled ? 'opacity="0.9"' : ""));
      }
    });
    if (!langs.length) out.push(text(560, 120, "nothing measured yet", { size: 9, fill: c.mute }));
    out.push(line(40, 268, 848, 268, c.hair));
    out.push(text(40, 280, `26 WEEKS \u00b7 ${grouped(yearTotal(profile))} CONTRIBUTIONS`, { size: 7.2, spacing: 1.4, fill: c.mute }));
    out.push(text(848, 280, `${all.length} LANGUAGES`, { size: 7.2, spacing: 1.4, fill: c.mute, anchor: "end" }));
    return out;
  });
  return `${open(W, SUBJECT_SKILLS, `${spec.label} waveform: 26 weeks, ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

/** 004 — the calendar: 26 weeks of real cells, then the three streaks. */
function subjectActivity(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = subjectColor(p);
  const weeks = weekRows(profile);
  const grid = { x: 40, y: 96, cw: 21, ch: 18, w: 17, h: 14 };
  const body = subjectFrame(c, p, SUBJECT_ACT, "CALENDAR", () => {
    const out = [];
    weeks.forEach((week, col) => week.forEach((lvl, row) => {
      const x = grid.x + col * grid.cw;
      const y = grid.y + row * grid.ch;
      out.push(rect(x, y, grid.w, grid.h, lvl ? mix(c.screen, c.cyan, 0.2 + lvl * 0.2) : c.screen,
        lvl ? "" : `stroke="${c.hair}"`));
    }));
    if (!weeks.length) out.push(text(grid.x, grid.y + 40, "no calendar on file", { size: 9, fill: c.mute }));
    out.push(text(grid.x, grid.y + 7 * grid.ch + 14, "WEEK 1", { size: 6, spacing: 1.4, fill: c.mute }));
    out.push(text(grid.x + 26 * grid.cw - 4, grid.y + 7 * grid.ch + 14, "WEEK 26", { size: 6, spacing: 1.4, fill: c.mute, anchor: "end" }));
    out.push(text(grid.x, 262, "LESS", { size: 6, spacing: 1.4, fill: c.mute }));
    for (let i = 0; i < 5; i += 1) out.push(rect(70 + i * 20, 254, 16, 10, i ? mix(c.screen, c.cyan, 0.2 + i * 0.2) : c.screen, i ? "" : `stroke="${c.hair}"`));
    out.push(text(176, 262, "MORE", { size: 6, spacing: 1.4, fill: c.mute }));
    const stats = [
      ["CURRENT STREAK", `${num(profile, "streak")} day${num(profile, "streak") === 1 ? "" : "s"}`],
      ["BEST STREAK", `${num(profile, "bestStreak")} days`],
      ["THIS YEAR", grouped(yearTotal(profile))],
    ];
    stats.forEach(([key, value], i) => {
      out.push(text(848, 110 + i * 66, key, { size: 6.4, spacing: 1.8, fill: c.mute, anchor: "end" }));
      out.push(text(848, 136 + i * 66, value, { size: 26, family: SANS, weight: 700, fill: i === 2 ? c.cyan : c.ink, anchor: "end" }));
    });
    out.push(line(40, 296, 848, 296, c.hair));
    out.push(text(40, 308, "26 WEEKS \u00b7 182 CELLS \u00b7 EVERY CELL A REAL DAY", { size: 7.2, spacing: 1.4, fill: c.mute }));
    out.push(text(848, 308, `${num(profile, "followers")} FOLLOWERS`, { size: 7.2, spacing: 1.4, fill: c.mute, anchor: "end" }));
    return out;
  });
  return `${open(W, SUBJECT_ACT, `${spec.label} calendar: 26 weeks, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

/** 005 — contact: the handle, the fingerprint, the last three fields. */
function subjectConnect(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = subjectColor(p);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const body = subjectFrame(c, p, SUBJECT_CONNECT, "CONTACT", () => {
    const out = [
      text(40, 104, `@${ellipsise(handle, 240, 24).text}`, { size: 24, family: SANS, weight: 700, spacing: -0.6, fill: c.ink }),
      text(40, 122, `github.com/${handle}`, { size: 9, fill: c.mute }),
      subjectPrint(c, 300, 84, 56, 56),
      subjectRow(c, 400, 848, 96, "FOLLOWERS", formatCompact(num(profile, "followers"))),
      subjectRow(c, 400, 848, 120, "FOLLOWING", grouped(num(profile, "following"))),
      subjectRow(c, 400, 848, 144, "PINNED", String(repos.length)),
      line(40, 160, 848, 160, c.hair),
      text(40, 172, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`, { size: 7.2, spacing: 1.2, fill: c.mute }),
      text(848, 172, `${clean(spec.category, "creative").toUpperCase()} \u00b7 2026`, { size: 7.2, spacing: 1.4, fill: c.mute, anchor: "end" }),
    ];
    return out;
  });
  return `${open(W, SUBJECT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${repos.length} pinned repositories`)}${body.join("")}</svg>`;
}

function subjectHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = subjectColor(p);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const langs = langsOf(profile);
  const repos = reposOf(profile);
  const total = yearTotal(profile);
  const streak = num(profile, "streak");
  const best = num(profile, "bestStreak");
  const loc = clean(profile.location, "unlisted");
  const top = langs[0];
  const bio = clampLines(clean(profile.bio, "No statement on file."), 200, 9.6, 3);

  // A collage grid, not a field table: the photo is pasted at an angle, the
  // field plates are stacked at three offsets, and the type jumps scale four
  // times inside one panel (6.2px labels, 11px values, 32px name, 132px numeral).
  const slot = { x: 28, y: 80, w: 222, h: 240 };
  const print = { x: 232, y: 282, w: 76, h: 76 };
  const plates = [
    { x: 566, y: 86, w: 282, h: 76, rot: 0, key: "PRIMARY", value: top ? clean(top.name) : "n/a", pct: top ? `${pctOf(top, langs)}%` : "n/a" },
    { x: 556, y: 174, w: 292, h: 70, rot: -0.7, key: "LANGUAGES", value: String(langs.length), pct: "", sub: langs.slice(0, 4).map((l) => `${clean(l.name).slice(0, 2).toUpperCase()} ${pctOf(l, langs)}`).join(" \u00b7 ") },
    { x: 576, y: 256, w: 272, h: 84, rot: 0.5, key: "STREAK", value: String(streak), pct: `BEST ${best}` },
  ];

  const body = [
    "<defs>",
    `<pattern id="sf-dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="0.9" fill="${c.cyan}" opacity="0.5"/></pattern>`,
    `<pattern id="sf-scan" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000000" opacity="0.6"/></pattern>`,
    `<clipPath id="sf-card"><rect x="0.5" y="0.5" width="${W - 1}" height="${HERO_SUBJECT - 1}" rx="3"/></clipPath>`,
    `<clipPath id="sf-slot"><rect x="${slot.x}" y="${slot.y}" width="${slot.w}" height="${slot.h}"/></clipPath>`,
    // The ring texture stops at the counter band: dots over 6.2px labels ate
    // the words they crossed, so the rings stay inside the plate stack.
    `<clipPath id="sf-iris"><rect x="542" y="78" width="326" height="268"/></clipPath>`,
    "</defs>",
    '<g clip-path="url(#sf-card)">',
    rect(0.5, 0.5, W - 1, HERO_SUBJECT - 1, c.field),
    /* The iris as a texture, behind the plate stack: motif pass one of three. */
    `<g clip-path="url(#sf-iris)">${subjectIrisField(c, 700, 300, 132, c.cyan, 0.42)}</g>`,
  ];

  const big = grouped(total);

  /* Collage furniture: a torn strip top-left, a dotted edge beside the plates */
  body.push(rect(0, 0, 392, 13, c.plate));
  body.push(subjectBarcode(c, 262, 3, 112, 7));
  body.push(rect(546, 80, 12, 260, "url(#sf-dots)", 'opacity="0.35"'));

  /* Header strip ------------------------------------------------------- */
  body.push(text(33, 49, "SUBJECT FILE", { size: 22, family: SANS, weight: 700, spacing: 1.2, fill: c.cyan, opacity: 0.2 }));
  body.push(text(30, 46, "SUBJECT FILE", { size: 22, family: SANS, weight: 700, spacing: 1.2, fill: c.ink }));
  // The theme's own accent, in the one place a stamped card would carry it: a
  // short ink tick and the pupil of the corner iris mark. Nothing else moves.
  body.push(rect(30, 54, 28, 2, c.stamp, 'opacity="0.9"'));
  body.push(rect(64, 51, 9, 6, c.stamp, 'opacity="0.7"'));
  const tag = (x, y, w, bodyText, tone) => subjectTag(c, x, y, w, bodyText, tone);
  body.push(tag(206, 28, 104, `@${ellipsise(handle, 88, 8).text}`, c.cyan));
  body.push(`<g transform="rotate(-2 366 32)">${tag(318, 21, 96, ellipsise(loc.toUpperCase(), 80, 8).text, c.mute)}</g>`);
  body.push(tag(424, 32, 50, "2026", c.dim));
  body.push(text(848, 24, "CONSISTENCY", { size: 6.4, spacing: 1.8, fill: c.mute, anchor: "end" }));
  for (let i = 0; i < 5; i += 1) body.push(subjectStar(848 - 8 - (4 - i) * 19, 38, 6.4, i < Math.min(5, streak), c));
  body.push(text(848, 56, `${streak} DAY${streak === 1 ? "" : "S"} \u00b7 BEST ${best}`, { size: 7.4, fill: c.cyan, anchor: "end" }));
  body.push(line(28, 66, 848, 66, c.hair));
  // Grid nodes along that rule: the plus lattice shows where the columns fall.
  [268, 348, 428, 508, 588, 668, 748].forEach((x) => body.push(subjectPlus(c, x, 66, 4)));

  /* Photo slot: a pasted panel, tilted, with a cyan edge behind it ------- */
  const slotCx = slot.x + slot.w / 2;
  const slotCy = slot.y + slot.h / 2;
  body.push(`<g transform="rotate(-1.4 ${slotCx} ${slotCy})">`);
  body.push(rect(slot.x + 7, slot.y + 7, slot.w, slot.h, "none", `stroke="${c.cyan}" stroke-width="1" opacity="0.45"`));
  body.push(rect(slot.x, slot.y, slot.w, slot.h, c.plate));
  body.push(rect(slot.x, slot.y, slot.w, slot.h, "url(#sf-dots)", 'opacity="0.18"'));
  body.push(`<g clip-path="url(#sf-slot)">${subjectEye(c, slot.x, slot.y, slot.w, slot.h)}${rect(slot.x, slot.y, slot.w, slot.h, "url(#sf-scan)", 'opacity="0.22"')}</g>`);
  body.push(rect(slot.x, slot.y, slot.w, slot.h, "none", `stroke="${c.dim}" stroke-width="1"`));
  const bracket = (x, y, sx, sy) => [
    line(x, y, x + sx * 14, y, c.cyan, 'stroke-width="1" opacity="0.75"'),
    line(x, y, x, y + sy * 14, c.cyan, 'stroke-width="1" opacity="0.75"'),
  ].join("");
  body.push(bracket(slot.x + 6, slot.y + 6, 1, 1), bracket(slot.x + slot.w - 6, slot.y + 6, -1, 1));
  body.push(bracket(slot.x + 6, slot.y + slot.h - 6, 1, -1), bracket(slot.x + slot.w - 6, slot.y + slot.h - 6, -1, -1));
  body.push(text(slot.x + 12, slot.y + 18, "SCAN", { size: 6, spacing: 1.6, fill: c.mute }));
  body.push("</g>");

  /* Motif pass two: a small iris mark, the panel's own corner stamp ------ */
  body.push(subjectIrisMark(c, 276, 258, 8));
  body.push(text(290, 261, "IDENTITY MATCH", { size: 6.2, spacing: 1.6, fill: c.mute }));

  /* The oversized numeral, set across the empty third of the panel ------- */
  // It fills a fixed 272px band, so the size follows the digit count: a
  // four-digit total (4,032) at 132px ran under the counters' own baseline.
  const bigSize = Math.min(132, Math.round(272 / (Math.max(1, Array.from(big).length) * 0.62)));
  body.push(text(268, 400, big, {
    size: bigSize, family: SANS, weight: 700, spacing: -(bigSize * 0.045), fill: "none",
    style: `stroke="${c.cyan}" stroke-width="1.4" opacity="0.5"`,
  }));
  body.push(text(272, 416, "CONTRIBUTIONS \u00b7 2026", { size: 6.6, spacing: 2, fill: c.mute }));
  body.push(subjectPlus(c, 508, 400, 5));

  /* The fingerprint, breaking out of the slot's lower corner ------------ */
  body.push(subjectPrint(c, print.x, print.y, print.w, print.h));

  /* Name plate: mixed scale, a ghost copy under it ---------------------- */
  const nm = ellipsise(name, 250, 32).text;
  body.push(text(271, 135, nm, { size: 32, family: SANS, weight: 700, spacing: -0.9, fill: c.cyan, opacity: 0.14 }));
  body.push(text(268, 132, nm, { size: 32, family: SANS, weight: 700, spacing: -0.9, fill: c.ink }));
  body.push(text(268, 150, `@${handle}`, { size: 9, fill: c.mute }));
  bio.forEach((row, i) => body.push(text(268, 176 + i * 13, row, { size: 9.6, fill: c.mute })));
  body.push(line(268, 212, 540, 212, c.hair));

  /* The one leader row the reference card is built on ------------------- */
  body.push(text(268, 230, "THREAT ASSESSMENT", { size: 7.4, spacing: 1.7, fill: c.mute }));
  body.push(line(404, 227, 512, 227, c.dim, 'stroke-width="1" stroke-dasharray="1 4" opacity="0.7"'));
  body.push(text(540, 230, "n/a", { size: 10, fill: c.ink, anchor: "end" }));

  /* A rotated tag straddling the plates' edge --------------------------- */
  body.push(`<g transform="rotate(-6 500 246)">${tag(452, 236, 96, "RECORD 2026", c.cyan)}</g>`);

  /* Field plates: three offsets, three internal structures -------------- */
  plates.forEach((pl) => {
    body.push(`<g transform="rotate(${pl.rot} ${pl.x + pl.w / 2} ${pl.y + pl.h / 2})">`);
    body.push(rect(pl.x, pl.y, pl.w, pl.h, c.plate));
    body.push(rect(pl.x, pl.y, pl.w, pl.h, "none", `stroke="${c.dim}" stroke-width="1" opacity="0.8"`));
    body.push(subjectPlus(c, pl.x, pl.y, 4));
    body.push(text(pl.x + 14, pl.y + 20, pl.key, { size: 6.2, spacing: 2, fill: c.mute }));
    body.push(text(pl.x + 14, pl.y + pl.h - 14, pl.value, { size: 30, family: SANS, weight: 700, spacing: -1, fill: c.ink }));
    if (pl.pct) body.push(text(pl.x + pl.w - 14, pl.y + pl.h - 16, pl.pct, { size: 13, fill: c.cyan, anchor: "end" }));
    if (pl.sub) body.push(text(pl.x + pl.w - 14, pl.y + 20, pl.sub, { size: 6, spacing: 1, fill: c.mute, anchor: "end" }));
    body.push("</g>");
  });

  /* The counters: three sizes side by side, a scale jump in one band ---- */
  const counters = [
    ["STARS", grouped(num(profile, "totalStars")), 40, 566],
    ["REPOS", String(num(profile, "totalRepos")), 24, 700],
    ["FOLLOWERS", formatCompact(num(profile, "followers")), 24, 780],
  ];
  counters.forEach(([key, value, size, x], i) => {
    body.push(text(x, 366, key, { size: 6.2, spacing: 1.8, fill: c.mute }));
    body.push(text(x, 400, String(value), { size, family: SANS, weight: 700, spacing: -1, fill: i === 1 ? c.cyan : c.ink }));
    body.push(rect(x, 406, 22, 1, i === 1 ? c.cyan : c.dim, 'opacity="0.9"'));
  });
  body.push(subjectPlus(c, 546, 366, 4), subjectPlus(c, 546, 400, 4));

  /* Motif pass three: the iris as a mark beside the plate stack -------- */
  body.push(subjectIrisMark(c, 806, 352, 9, c.dim));

  /* Margins: the confirmed label, a registration scale, corner crosses -- */
  body.push(line(14, 96, 14, 124, c.dim, 'stroke-width="1" opacity="0.6"'));
  ["\u8a18", "\u9332"].forEach((glyph, i) =>
    body.push(text(14, 142 + i * 20, glyph, { size: 15, family: JP, fill: c.cyan, anchor: "middle" })));
  body.push(line(14, 182, 14, 210, c.dim, 'stroke-width="1" opacity="0.6"'));
  body.push(line(864, 80, 864, 300, c.dim, 'stroke-width="1" stroke-dasharray="2 5" opacity="0.6"'));
  for (let y = 92; y < 300; y += 24) body.push(line(858, y, 864, y, c.dim, 'opacity="0.6"'));
  body.push(subjectPlus(c, 546, 80, 4), subjectPlus(c, 546, 200, 4), subjectPlus(c, 546, 340, 4));
  body.push(subjectCross(c, 10, 10), subjectCross(c, W - 10, 10), subjectCross(c, 10, HERO_SUBJECT - 10), subjectCross(c, W - 10, HERO_SUBJECT - 10));

  /* Footer strip and the screen texture --------------------------------- */
  body.push(line(28, 420, 848, 420, c.hair));
  body.push(text(28, 434, `github.com/${handle} \u00b7 ${clean(profile.company, "independent").toUpperCase()}`, { size: 7.6, fill: c.mute }));
  body.push(text(848, 434, `${langs.length} LANGUAGES \u00b7 ${repos.length} PINNED`, { size: 7, spacing: 1.4, fill: c.mute, anchor: "end" }));
  body.push(rect(0, 0, W, HERO_SUBJECT, "url(#sf-scan)", 'opacity="0.12"'));

  body.push("</g>");
  body.push(rect(0.5, 0.5, W - 1, HERO_SUBJECT - 1, "none", `rx="3" stroke="${c.rule}"`));

  return `${open(W, HERO_SUBJECT, `${name}: ${spec.label} \u2014 ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${total} contributions this year, ${streak} day streak, best ${best}, ${langs.length} languages, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * Icons hero — an old desktop as an icon shelf: grey chrome bevels, a
 * dithered ground, 12x12 lattice icons, one dashed selection, one pixel
 * cursor, a properties sheet and a status bar. No window stack and no disc:
 * that is the y2k world. No OS wordmark, logo or icon is copied — the chrome
 * here is generic bevel, and every glyph comes from the kit's 5x7 font.
 * ------------------------------------------------------------------ */
function iconColor(p) {
  const l = p.light;
  return {
    light: l,
    field: l ? "#c2cbcd" : "#0c2a2e",
    dither: l ? "#b4bfc1" : "#082226",
    // The light face is a step darker than the white icon fills, or the icons
    // vanish into their own plate. Amber goes dark in the light variant: the
    // bright one was unreadable as a number over a grey plate.
    face: l ? "#c6ccce" : "#414a52",
    hi: l ? "#ffffff" : "#8b969e",
    lo: l ? "#7b858b" : "#14181b",
    ink: l ? "#12181b" : "#f2f5f6",
    mute: l ? "#2f3d43" : "#b9c4ca",
    key: l ? "#12181b" : "#0a0d0f",
    white: l ? "#ffffff" : "#e6ecee",
    amber: l ? "#7d4a00" : "#ffc233",
    cyan: l ? "#0a5f6c" : "#57d7e6",
    rule: p.rule,
    // The theme's own colours, kept at 22-30% of each icon accent so the amber
    // and cyan still carry the art while every theme stays distinguishable. The
    // second one matters: halloween and autumn differ only in accent-2, and a
    // world that never paints it renders those two themes identically.
    stamp: mix("#ffc233", p.accent, 0.22),
    stamp2: mix(l ? "#0a5f6c" : "#57d7e6", p.second, 0.16),
  };
}

/** A raised grey plate: key outline, one light edge, one dark edge. */
function iconPlate(c, x, y, w, h) {
  return [
    rect(x, y, w, h, c.face),
    line(x, y, x + w, y, c.hi), line(x, y, x, y + h, c.hi),
    line(x, y + h, x + w, y + h, c.lo), line(x + w, y, x + w, y + h, c.lo),
    rect(x, y, w, h, "none", `stroke="${c.key}" stroke-width="1"`),
  ].join("");
}

/** One 12x12 icon, drawn as rects on a 7px lattice — pixel art, no curves. */
function iconArt(c, kind, x, y, s = 7) {
  const P = (gx, gy, gw, gh, fill) => rect(x + gx * s, y + gy * s, gw * s, gh * s, fill);
  // A 2px key outline, not a 1-cell frame: at 84px a 7px black border read as a
  // picture frame instead of the reference's thin outline.
  const out = [
    rect(x, y, s * 12, s * 12, c.face),
    rect(x, y, s * 12, s * 12, "none", `stroke="${c.key}" stroke-width="2"`),
    P(1, 1, 10, 1, c.hi), P(1, 1, 1, 10, c.hi),
    P(1, 10, 10, 1, c.lo), P(10, 1, 1, 10, c.lo),
  ];
  if (kind === "disk") {
    out.push(P(3, 2, 6, 4, c.white), P(4, 3, 4, 1, c.key), P(4, 4, 4, 1, c.key));
    out.push(P(3, 7, 6, 3, c.amber), P(4, 8, 1, 2, c.key), P(7, 8, 1, 2, c.key));
  } else if (kind === "calc") {
    out.push(P(2, 2, 8, 3, c.cyan), P(3, 3, 4, 1, c.key));
    [[2, 6], [5, 6], [8, 6], [2, 9], [5, 9]].forEach(([gx, gy]) => out.push(P(gx, gy, 2, 2, c.key)));
    out.push(P(8, 8, 2, 3, c.amber));
  } else if (kind === "cal") {
    out.push(P(2, 2, 8, 2, c.amber), P(2, 4, 8, 6, c.white));
    [[3, 5], [6, 5], [3, 7], [6, 7], [3, 8]].forEach(([gx, gy]) => out.push(P(gx, gy, 2, 1, c.key)));
    out.push(P(6, 8, 2, 1, c.cyan));
  } else if (kind === "pad") {
    out.push(P(2, 2, 8, 3, c.cyan), P(3, 3, 5, 1, c.key));
    out.push(P(2, 5, 8, 5, c.white), P(3, 6, 6, 1, c.mute), P(3, 8, 4, 1, c.mute));
  } else if (kind === "disc") {
    [[4, 2, 4], [3, 3, 6], [2, 4, 8], [2, 5, 8], [2, 6, 8], [3, 7, 6], [4, 8, 4]]
      .forEach(([gx, gy, gw]) => out.push(P(gx, gy, gw, 1, c.white)));
    out.push(P(7, 4, 3, 1, c.cyan), P(7, 6, 3, 1, c.cyan), P(5, 5, 2, 2, c.key));
  } else {
    // A tab over a body: without the tab the folder read as a white block.
    out.push(P(1, 2, 5, 2, c.white), P(1, 4, 10, 6, c.white), P(1, 4, 10, 1, c.key), P(2, 6, 7, 1, c.mute));
  }
  return out.join("");
}

/** The arrow cursor: a stepped triangle and a short tail, drawn as lattice rects. */
function iconCursor(c, x, y, s = 4) {
  const out = [];
  for (let r = 0; r < 9; r += 1) out.push(rect(x, y + r * s, Math.min(r + 1, 5) * s, s, c.white));
  out.push(rect(x + s, y + 9 * s, s, s * 2, c.white));
  for (let r = 0; r < 9; r += 1) out.push(rect(x + Math.min(r + 1, 5) * s, y + r * s, s, s, c.key));
  return out.join("");
}

function iconHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = iconColor(p);
  const langs = langsOf(profile);
  const repos = reposOf(profile);
  const handle = handleOf(profile);
  const name = nameOf(profile);
  const total = yearTotal(profile);
  const streak = num(profile, "streak");

  const s = 7;                                  // lattice cell: a 12x12 icon is 84px
  const cols = [44, 168, 292];
  const rowsY = [62, 196];
  const sheet = { x: 414, y: 40, w: 428, h: 300 };
  const bar = { y: 348, h: 24 };

  const shelf = [
    ["disk", "REPOS", String(num(profile, "totalRepos"))],
    ["calc", "STARS", grouped(num(profile, "totalStars"))],
    ["cal", "2026", String(total)],
    ["pad", "LANGS", String(langs.length)],
    ["disc", "PINS", String(repos.length)],
    ["folder", "STREAK", `${streak}D`],
  ];

  const body = [
    "<defs>",
    `<pattern id="os-dither" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="${c.dither}"/><rect x="4" y="4" width="4" height="4" fill="${c.dither}"/></pattern>`,
    `<clipPath id="os-card"><rect x="0.5" y="0.5" width="${W - 1}" height="${HERO_ICONS - 1}"/></clipPath>`,
    "</defs>",
    '<g clip-path="url(#os-card)">',
    rect(0.5, 0.5, W - 1, HERO_ICONS - 1, c.field),
    rect(0, 26, W, bar.y - 26, "url(#os-dither)"),
  ];

  /* Title bar: the desk's name, the year, and the one theme-coloured pixel. */
  body.push(iconPlate(c, 0, 0, W, 26));
  body.push(rect(6, 8, 10, 10, c.stamp), rect(6, 8, 10, 10, "none", `stroke="${c.key}"`));
  body.push(pixelText("ICON SHELF", { x: 24, y: 8, cell: 2, gap: 1, fill: c.ink }));
  body.push(pixelText(`${total} THIS YEAR`, { x: 190, y: 8, cell: 2, gap: 1, fill: c.mute }));
  body.push(iconPlate(c, 736, 4, 136, 18));
  body.push(line(792, 4, 792, 22, c.lo));
  body.push(pixelText(String(streak), { x: 748, y: 8, cell: 2, gap: 1, fill: c.ink }));
  body.push(pixelText("DAYS", { x: 802, y: 8, cell: 2, gap: 1, fill: c.mute }));

  /* The shelf: six icons, each with a label and one real number under it. */
  shelf.forEach(([kind, key, value], i) => {
    const x = cols[i % 3];
    const y = rowsY[Math.floor(i / 3)];
    body.push(iconArt(c, kind, x, y, s));
    body.push(pixelText(key, { x: x + 2, y: y + s * 12 + 8, cell: 2, gap: 1, fill: c.ink }));
    body.push(pixelText(value, { x: x + 2, y: y + s * 12 + 30, cell: 2, gap: 1, fill: c.amber }));
  });

  /* One icon is selected: a dashed marquee and the cursor over its corner. */
  const sel = { x: cols[0], y: rowsY[1] };
  body.push(rect(sel.x - 6, sel.y - 6, s * 12 + 12, s * 12 + 12, "none", `stroke="${c.stamp2}" stroke-width="1" stroke-dasharray="3 3"`));
  // The cursor sits on the icon's own face, so it never covers the label under it.
  body.push(iconCursor(c, sel.x + 58, sel.y + 34, 3));

  /* The properties sheet: name in the 5x7 font, then four counted cells. */
  body.push(iconPlate(c, sheet.x, sheet.y, sheet.w, sheet.h));
  body.push(iconPlate(c, sheet.x + 4, sheet.y + 4, sheet.w - 8, 20));
  body.push(pixelText("PROPERTIES", { x: sheet.x + 12, y: sheet.y + 9, cell: 2, gap: 1, fill: c.ink }));
  body.push(iconPlate(c, sheet.x + sheet.w - 24, sheet.y + 7, 14, 14));
  body.push(line(sheet.x + sheet.w - 21, sheet.y + 10, sheet.x + sheet.w - 13, sheet.y + 18, c.key, 'stroke-width="2"'));
  body.push(line(sheet.x + sheet.w - 13, sheet.y + 10, sheet.x + sheet.w - 21, sheet.y + 18, c.key, 'stroke-width="2"'));

  // The pfp sits on the sheet's own 7px lattice, so it is the same size as a
  // shelf icon: a 28x28 portrait at 3px a cell is 84px, like every 12x12 tile.
  body.push(iconPortrait(c, profile, sheet.x + 18, sheet.y + 44, 3));
  const typeX = sheet.x + 18 + 96;
  const upper = name.toUpperCase();
  const nameCell = Math.max(2, Math.min(4, Math.floor(296 / (Math.max(1, upper.length) * 6))));
  body.push(pixelText(upper, { x: typeX, y: sheet.y + 46, cell: nameCell, gap: 1, fill: c.ink }));
  body.push(text(typeX, sheet.y + 46 + nameCell * 7 + 16, `@${handle} \u00b7 ${clean(profile.location, "unlisted")}`, { size: 10, fill: c.mute }));
  const bio = clampLines(clean(profile.bio, "No statement on file."), 290, 10, 2);
  bio.forEach((row, i) => body.push(text(typeX, sheet.y + 46 + nameCell * 7 + 34 + i * 13, row, { size: 10, fill: c.mute })));

  const figs = [
    ["REPOS", grouped(num(profile, "totalRepos"))],
    ["STARS", grouped(num(profile, "totalStars"))],
    ["THIS YEAR", grouped(total)],
    ["FOLLOWERS", formatCompact(num(profile, "followers"))],
  ];
  figs.forEach(([key, value], i) => {
    const x = sheet.x + 18 + (i % 2) * 202;
    const y = sheet.y + 136 + Math.floor(i / 2) * 60;
    body.push(iconPlate(c, x, y, 190, 52));
    body.push(pixelText(key, { x: x + 10, y: y + 10, cell: 2, gap: 1, fill: c.mute }));
    body.push(pixelText(value, { x: x + 10, y: y + 26, cell: 3, gap: 1, fill: i === 2 ? c.amber : c.ink }));
  });
  body.push(text(sheet.x + 18, sheet.y + sheet.h - 14, `github.com/${handle}`, { size: 8, fill: c.mute }));
  body.push(text(sheet.x + sheet.w - 18, sheet.y + sheet.h - 14, `${langs.length} languages \u00b7 ${repos.length} pinned`, { size: 8, fill: c.mute, anchor: "end" }));

  /* Status bar: what the desk holds, and what is picked. */
  body.push(iconPlate(c, 0, bar.y, W, bar.h));
  body.push(pixelText(`${num(profile, "totalRepos")} OBJECTS`, { x: 10, y: bar.y + 5, cell: 2, gap: 1, fill: c.ink }));
  body.push(line(140, bar.y + 4, 140, bar.y + bar.h - 4, c.lo), line(141, bar.y + 4, 141, bar.y + bar.h - 4, c.hi));
  body.push(pixelText("1 SELECTED", { x: 152, y: bar.y + 5, cell: 2, gap: 1, fill: c.ink }));
  body.push(line(286, bar.y + 4, 286, bar.y + bar.h - 4, c.lo), line(287, bar.y + 4, 287, bar.y + bar.h - 4, c.hi));
  body.push(pixelText(`${langs.length} LANGUAGES`, { x: 298, y: bar.y + 5, cell: 2, gap: 1, fill: c.mute }));
  body.push(rect(842, bar.y + 7, 10, 10, c.stamp), rect(842, bar.y + 7, 10, 10, "none", `stroke="${c.key}"`));
  // Right-aligned, because the pixel font has no anchor: measure, then subtract.
  const followerLine = `${num(profile, "followers")} FOLLOWERS`;
  body.push(pixelText(followerLine, { x: 826 - (Array.from(followerLine).length * 6 * 2 - 2), y: bar.y + 5, cell: 2, gap: 1, fill: c.mute }));

  body.push("</g>");
  body.push(rect(0.5, 0.5, W - 1, HERO_ICONS - 1, "none", `stroke="${c.rule}"`));

  return `${open(W, HERO_ICONS, `${name}: ${spec.label} \u2014 ${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${total} contributions this year, ${streak} day streak, ${langs.length} languages, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/* The icon sheets: a properties dialog, four tiles, a disk map, a year map and
 * a connect sheet. Same chrome as the hero (title bar, dithered ground, status
 * bar), a different composition in each, and the pfp drawn on the same lattice. */
const ICON_ABOUT = 208;
const ICON_SKILLS = 268;
const ICON_ACT = 300;
const ICON_CONNECT = 184;
const ICON_CARD_H = 168;

/** The pixel font has no anchor: measure, then subtract. */
function pixelRight(str, cell, gap = 1) {
  return Array.from(String(str)).length * (5 * cell + gap) - gap;
}

/** A 28x28 portrait on the desk: the pfp, or a drawn bust when none is captured. */
function iconPortrait(c, profile, x, y, cell = 3) {
  const size = 28 * cell;
  const grid = Array.isArray(profile?.avatarGrid) ? profile.avatarGrid : null;
  const out = [rect(x, y, size, size, c.face)];
  if (grid) {
    out.push(mosaic(grid, { x, y, cell }));
  } else {
    const g = size / 28;
    const P = (gx, gy, gw, gh, fill) => rect(x + gx * g, y + gy * g, gw * g, gh * g, fill);
    out.push(P(8, 4, 12, 3, c.key), P(6, 7, 16, 10, c.mute), P(10, 11, 2, 2, c.key), P(15, 11, 2, 2, c.key),
      P(11, 15, 6, 1, c.key), P(4, 19, 20, 9, c.lo), P(12, 17, 4, 2, c.hi));
  }
  out.push(rect(x, y, size, size, "none", `stroke="${c.key}" stroke-width="2"`));
  out.push(line(x + 2, y + 2, x + size - 2, y + 2, c.hi), line(x + 2, y + 2, x + 2, y + size - 2, c.hi));
  return out.join("");
}

/** Ground, title bar, status bar, outer key rule — what every icon sheet shares. */
function iconSheet(c, H, cap, id, draw) {
  const body = [
    GUARD,
    "<defs>",
    `<pattern id="${id}-dither" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="${c.dither}"/><rect x="4" y="4" width="4" height="4" fill="${c.dither}"/></pattern>`,
    `<clipPath id="${id}-clip"><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}"/></clipPath>`,
    "</defs>",
    `<g clip-path="url(#${id}-clip)">`,
    rect(0.5, 0.5, W - 1, H - 1, c.field),
    rect(0, 24, W, H - 46, `url(#${id}-dither)`),
    iconPlate(c, 0, 0, W, 24),
    rect(8, 7, 10, 10, c.stamp),
    rect(8, 7, 10, 10, "none", `stroke="${c.key}"`),
    pixelText(cap, { x: 26, y: 7, cell: 2, gap: 1, fill: c.ink }),
    iconPlate(c, 0, H - 22, W, 22),
  ];
  body.push(...draw());
  body.push("</g>");
  body.push(rect(0.5, 0.5, W - 1, H - 1, "none", `stroke="${c.rule}"`));
  return body;
}

/** 002 — the properties dialog: the pfp, the name, and the counted fields. */
function iconAbout(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = iconColor(p);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const langs = langsOf(profile);
  const repos = reposOf(profile);
  const body = iconSheet(c, ICON_ABOUT, "PROPERTIES", "os-about", () => {
    const out = [
      iconPlate(c, 28, 42, 116, 124),
      iconPortrait(c, profile, 44, 58, 3),
      pixelText("PICTURE", { x: 44, y: 148, cell: 2, gap: 1, fill: c.mute }),
    ];
    const upper = name.toUpperCase();
    const nameCell = Math.max(2, Math.min(4, Math.floor(380 / Math.max(1, Array.from(upper).length * 6))));
    out.push(pixelText(upper, { x: 166, y: 46, cell: nameCell, gap: 1, fill: c.ink }));
    out.push(text(166, 46 + nameCell * 7 + 18, `@${handle}` + ` \u00b7 ${clean(profile.location, "unlisted")}`, { size: 10, fill: c.mute }));
    const bio = clampLines(clean(profile.bio, "No statement on file."), 350, 10, 2);
    bio.forEach((row, i) => out.push(text(166, 46 + nameCell * 7 + 38 + i * 13, row, { size: 10, fill: c.mute })));
    out.push(pixelText(`${num(profile, "totalRepos")} OBJECTS`, { x: 166, y: 148, cell: 2, gap: 1, fill: c.mute }));

    const fields = [
      ["COMPANY", clean(profile.company, "independent")],
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["LANGUAGES", String(langs.length)],
      ["PINNED", String(repos.length)],
      ["BEST STREAK", `${num(profile, "bestStreak")}D`],
    ];
    fields.forEach(([key, value], i) => {
      const y = 52 + i * 22;
      out.push(pixelText(key, { x: 560, y, cell: 2, gap: 1, fill: c.mute }));
      out.push(text(846, y + 8, ellipsise(String(value), 200, 10.5).text, { size: 10.5, fill: c.ink, anchor: "end" }));
      out.push(line(560, y + 16, 846, y + 16, c.stamp2, 'opacity="0.6"'));
    });
    // Status bar: the two buttons a dialog ends on, and the year. All still.
    out.push(pixelText(`${grouped(yearTotal(profile))} THIS YEAR`, { x: 10, y: ICON_ABOUT - 17, cell: 2, gap: 1, fill: c.mute }));
    const okW = pixelRight("OK", 2) + 20;
    out.push(iconPlate(c, 846 - okW, ICON_ABOUT - 19, okW, 16));
    out.push(pixelText("OK", { x: 846 - okW + 10, y: ICON_ABOUT - 17, cell: 2, gap: 1, fill: c.ink }));
    return out;
  });
  return `${open(W, ICON_ABOUT, `${name} properties: ${clean(profile.bio, "no statement on file")}, ${clean(profile.location, "unlisted")}, ${num(profile, "totalRepos")} repositories, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${langs.length} languages, best streak ${num(profile, "bestStreak")} days, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

/** 003-006 — a repository as a desktop tile: icon, name, description, counts. */
function iconCard(spec, repo, index, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = iconColor(p);
  const kinds = ["disk", "calc", "cal", "pad"];
  const name = clean(repo.name, "untitled");
  const lower = name.toUpperCase();
  const cell = Math.max(1, Math.min(3, Math.floor(240 / Math.max(1, Array.from(lower).length * 6))));
  const lines = clampLines(clean(repo.description, "No description on this repository."), 250, 9.5, 2);
  const stars = Number(repo.stars) || 0;
  const forks = Number(repo.forks) || 0;
  const pushed = clean(repo.pushedAt).slice(0, 10) || "undated";
  const body = [
    GUARD,
    "<defs>",
    `<pattern id="os-card-dither" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="${c.dither}"/><rect x="4" y="4" width="4" height="4" fill="${c.dither}"/></pattern>`,
    `<clipPath id="os-card-clip"><rect x="0.5" y="0.5" width="${CARD_W - 1}" height="${ICON_CARD_H - 1}"/></clipPath>`,
    "</defs>",
    `<g clip-path="url(#os-card-clip)">`,
    rect(0.5, 0.5, CARD_W - 1, ICON_CARD_H - 1, c.field),
    rect(0, 22, CARD_W, ICON_CARD_H - 42, "url(#os-card-dither)"),
    iconPlate(c, 0, 0, CARD_W, 22),
    pixelText(`ICON 0${index + 1}`, { x: 10, y: 6, cell: 2, gap: 1, fill: c.ink }),
    pixelText(clean(repo.language, "mixed").toUpperCase(), { x: CARD_W - 10 - pixelRight(clean(repo.language, "mixed").toUpperCase(), 1), y: 8, cell: 1, gap: 1, fill: c.mute }),
    iconArt(c, kinds[index % kinds.length], 20, 36, 7),
    pixelText(lower, { x: 120, y: 36, cell, gap: 1, fill: c.ink }),
  ];
  lines.forEach((row, i) => body.push(text(120, 62 + cell * 7 + i * 13, row, { size: 9.5, fill: c.mute })));
  body.push(rect(120, 104, 280, 1, c.lo, 'opacity="0.6"'));
  body.push(pixelText("STARS", { x: 120, y: 112, cell: 1, gap: 1, fill: c.mute }));
  body.push(pixelText(formatCompact(stars), { x: 120, y: 122, cell: 2, gap: 1, fill: c.amber }));
  body.push(pixelText("FORKS", { x: 250, y: 112, cell: 1, gap: 1, fill: c.mute }));
  body.push(pixelText(formatCompact(forks), { x: 250, y: 122, cell: 2, gap: 1, fill: c.stamp2 }));
  body.push(iconPlate(c, 0, ICON_CARD_H - 20, CARD_W, 20));
  body.push(pixelText(`${spec.noun.toUpperCase()} ${index + 1} OF 4`, { x: 10, y: ICON_CARD_H - 15, cell: 2, gap: 1, fill: c.ink }));
  // The last push date belongs on the status line, not beside the fork count:
  // it was the third number in one 14px row and read as a third stat.
  body.push(pixelText(`PUSHED ${pushed}`, { x: CARD_W - 10 - pixelRight(`PUSHED ${pushed}`, 1), y: ICON_CARD_H - 14, cell: 1, gap: 1, fill: c.ink }));
  body.push("</g>");
  body.push(rect(0.5, 0.5, CARD_W - 1, ICON_CARD_H - 1, "none", `stroke="${c.rule}"`));
  return `${open(CARD_W, ICON_CARD_H, `${name}: ${spec.noun} ${index + 1} of 4, ${clean(repo.language, "mixed")}, ${stars} stars, ${forks} forks, last push ${pushed}`)}${body.join("")}</svg>`;
}

/** 007 — the disk map: one bar cut into language partitions, then the sectors. */
function iconSkills(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = iconColor(p);
  const all = langsOf(profile);
  const langs = all.slice(0, 6);
  // Two accents and four greys, ordered light/dark/light/dark so neighbouring
  // partitions never share a tone and every label lands on a readable fill.
  const tones = [
    c.amber, c.cyan,
    mix(c.face, c.white, 0.8), mix(c.face, c.key, 0.7),
    mix(c.face, c.white, 0.45), mix(c.face, c.key, 0.25),
  ];
  const body = iconSheet(c, ICON_SKILLS, "DISK MAP", "os-skills", () => {
    const out = [
      iconPlate(c, 24, 36, 832, 54),
      rect(28, 40, 824, 46, c.field),
      rect(28, 40, 824, 46, "none", `stroke="${c.key}" stroke-width="2"`),
    ];
    let cursor = 30;
    const inner = 820;
    langs.forEach((l, i) => {
      const pct = pctOf(l, all);
      const w = Math.max(14, (inner * pct) / 100);
      out.push(rect(cursor, 42, w - 2, 42, tones[i % tones.length]));
      out.push(rect(cursor, 42, w - 2, 42, "none", `stroke="${c.key}"`));
      const label = clean(l.name).toUpperCase().slice(0, Math.max(1, Math.floor((w - 16) / 12)));
      // The label takes the tone that the fill does not: white on the dark amber
      // and cyan, key on the pale grey partitions, in both variants.
      const onFill = luminance(tones[i % tones.length]) < 0.36 ? c.white : c.key;
      if (w > 60) out.push(pixelText(label, { x: cursor + 8, y: 48, cell: 2, gap: 1, fill: onFill }));
      if (w > 60) out.push(pixelText(`${pct}%`, { x: cursor + 8, y: 66, cell: 2, gap: 1, fill: onFill }));
      cursor += w;
    });
    if (!langs.length) out.push(text(40, 68, "no partitions on file", { size: 10, fill: c.mute }));

    langs.forEach((l, i) => {
      const pct = pctOf(l, all);
      const y = 116 + i * 24;
      const filled = Math.max(1, Math.round((pct / 100) * 32));
      out.push(pixelText(`0${i + 1}`, { x: 24, y: y - 7, cell: 2, gap: 1, fill: c.mute }));
      out.push(text(66, y, ellipsise(clean(l.name), 150, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink }));
      for (let k = 0; k < 32; k += 1) {
        out.push(rect(230 + k * 15, y - 10, 12, 10, k < filled ? tones[i % tones.length] : c.face, `stroke="${c.key}"`));
      }
      const pctLabel = `${pct}%`;
      out.push(text(846, y, pctLabel, { size: 11, fill: c.ink, anchor: "end" }));
    });
    out.push(text(24, 214, `${all.length} partitions \u00b7 ${grouped(yearTotal(profile))} blocks written this year \u00b7 ${num(profile, "totalRepos")} objects`, { size: 8, fill: c.mute }));
    out.push(pixelText(`${langs.length} PARTITIONS`, { x: 10, y: ICON_SKILLS - 17, cell: 2, gap: 1, fill: c.ink }));
    const right = `${num(profile, "totalRepos")} OBJECTS`;
    out.push(pixelText(right, { x: 846 - pixelRight(right, 2), y: ICON_SKILLS - 17, cell: 2, gap: 1, fill: c.mute }));
    return out;
  });
  return `${open(W, ICON_SKILLS, `${spec.label} disk map: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} blocks written this year, ${num(profile, "totalRepos")} repositories`)}${body.join("")}</svg>`;
}

/** 008 — the year map: 26 weeks of tiles, then the three streaks as readouts. */
function iconActivity(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = iconColor(p);
  const weeks = weekRows(profile);
  const cell = { x: 24, y: 44, cw: 18, ch: 17, w: 14, h: 13 };
  const body = iconSheet(c, ICON_ACT, "YEAR MAP", "os-act", () => {
    const out = [];
    weeks.forEach((week, col) => week.forEach((lvl, row) => {
      const x = cell.x + col * cell.cw;
      const y = cell.y + row * cell.ch;
      out.push(rect(x, y, cell.w, cell.h, lvl ? mix(c.face, lvl >= 3 ? c.amber : c.cyan, 0.25 + lvl * 0.17) : c.field, `stroke="${c.key}"`));
    }));
    if (!weeks.length) out.push(text(cell.x, 110, "no calendar on file", { size: 10, fill: c.mute }));
    out.push(pixelText("WEEK 01", { x: cell.x, y: cell.y + 7 * cell.ch + 8, cell: 1, gap: 1, fill: c.mute }));
    out.push(pixelText("WEEK 26", { x: cell.x + 26 * cell.cw - pixelRight("WEEK 26", 1) - 2, y: cell.y + 7 * cell.ch + 8, cell: 1, gap: 1, fill: c.mute }));
    out.push(pixelText("LESS", { x: cell.x, y: cell.y + 7 * cell.ch + 28, cell: 1, gap: 1, fill: c.mute }));
    for (let i = 0; i < 5; i += 1) {
      out.push(rect(cell.x + 44 + i * 16, cell.y + 7 * cell.ch + 26, 12, 10, i ? mix(c.face, c.cyan, 0.25 + i * 0.17) : c.field, `stroke="${c.key}"`));
    }
    out.push(pixelText("MORE", { x: cell.x + 128, y: cell.y + 7 * cell.ch + 28, cell: 1, gap: 1, fill: c.mute }));

    const stats = [
      ["STREAK", `${num(profile, "streak")}D`],
      ["BEST", `${num(profile, "bestStreak")}D`],
      ["THIS YEAR", grouped(yearTotal(profile))],
    ];
    stats.forEach(([key, value], i) => {
      const y = 36 + i * 54;
      out.push(iconPlate(c, 600, y, 256, 46));
      out.push(pixelText(key, { x: 612, y: y + 9, cell: 1, gap: 1, fill: c.mute }));
      out.push(pixelText(value, { x: 612, y: y + 22, cell: 3, gap: 1, fill: i === 2 ? c.amber : i === 1 ? c.stamp2 : c.ink }));
    });
    // Below the third readout, not on its bottom edge: the caption was drawn at
    // y=200 while the plate ended at 198, so the two nearly touched.
    out.push(text(600, 212, "26 weeks \u00b7 182 cells \u00b7 every cell a real day", { size: 8, fill: c.mute }));
    out.push(pixelText("26 WEEKS", { x: 10, y: ICON_ACT - 17, cell: 2, gap: 1, fill: c.ink }));
    const right = `${num(profile, "followers")} FOLLOWERS`;
    out.push(pixelText(right, { x: 846 - pixelRight(right, 2), y: ICON_ACT - 17, cell: 2, gap: 1, fill: c.mute }));
    return out;
  });
  return `${open(W, ICON_ACT, `${spec.label} year map: 26 weeks, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} contributions this year, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/** 009 — connect: the pfp, the handle and the address, in one small dialog. */
function iconConnect(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = iconColor(p);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const body = iconSheet(c, ICON_CONNECT, "CONNECT", "os-connect", () => {
    const out = [
      iconPlate(c, 24, 36, 116, 116),
      iconPortrait(c, profile, 36, 48, 3),
      pixelText("PICTURE", { x: 36, y: 140, cell: 1, gap: 1, fill: c.mute }),
    ];
    const upper = handle.toUpperCase();
    const cell = Math.max(2, Math.min(3, Math.floor(300 / Math.max(1, Array.from(upper).length * 6))));
    out.push(pixelText(`@${upper}`, { x: 164, y: 44, cell, gap: 1, fill: c.ink }));
    out.push(text(164, 44 + cell * 7 + 18, `github.com/${handle}`, { size: 10, fill: c.mute }));
    out.push(text(164, 44 + cell * 7 + 34, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`, { size: 10, fill: c.mute }));

    const rows = [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["PINNED", String(repos.length)],
    ];
    rows.forEach(([key, value], i) => {
      const y = 46 + i * 28;
      out.push(pixelText(key, { x: 560, y, cell: 1, gap: 1, fill: c.mute }));
      out.push(text(846, y + 8, value, { size: 14, fill: c.ink, anchor: "end" }));
      out.push(line(560, y + 18, 846, y + 18, c.stamp2, 'opacity="0.6"'));
    });
    out.push(pixelText("1 ADDRESS", { x: 10, y: ICON_CONNECT - 17, cell: 2, gap: 1, fill: c.mute }));
    const openLabel = "OPEN";
    const w = pixelRight(openLabel, 2) + 20;
    out.push(iconPlate(c, 846 - w, ICON_CONNECT - 19, w, 16));
    out.push(pixelText(openLabel, { x: 846 - w + 10, y: ICON_CONNECT - 17, cell: 2, gap: 1, fill: c.ink }));
    return out;
  });
  return `${open(W, ICON_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${clean(profile.location, "unlisted")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${repos.length} pinned repositories`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * Observatory hero — an engraved star plate, not a space photo: a double
 * rule, two discs with a degree ring and a graticule, one star per real
 * day (brighter is busier), one constellation per pinned repo, and the
 * best week drawn as a supernova. Dark is the night plate; light is the
 * same plate printed on cream paper.
 * ------------------------------------------------------------------ */
function chartColor(p) {
  const base = p.light
    ? { field: "#f4ecd8", disc: "#efe3c8", ink: "#241d12", gold: "#8a6a2a", dim: "#b9a271", mute: "#6d6250", star: "#3a2f1c", nova: "#a33b1e" }
    : { field: "#0a1024", disc: "#0e1730", ink: "#f2e8d0", gold: "#d9b45e", dim: "#7d6a3c", mute: "#9aa6c2", star: "#f6efd9", nova: "#ffcf7a" };
  // The drawing is a fixed print, so the theme reaches only the printer's
  // furniture: the outer rule, the corner crosses and the plate knot. A theme
  // swap repaints the border without recolouring the chart.
  return {
    ...base,
    rule: p.rule,
    mark: mix(base.gold, p.second, 0.3),
    stamp: mix(base.nova, p.accent, 0.25),
  };
}

const chartHash = (body) => {
  let h = 2166136261;
  for (const ch of String(body)) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/** Six stars joined in a walk seeded by the repo name: same repo, same figure. */
function chartFigure(seed, cx, cy, scale) {
  let s = seed || 1;
  const rand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const pts = [[cx, cy]];
  let a = rand() * Math.PI * 2;
  for (let i = 0; i < 5; i += 1) {
    a += (rand() - 0.5) * 1.9;
    const len = scale * (0.6 + rand() * 0.7);
    const [px, py] = pts[pts.length - 1];
    pts.push([px + Math.cos(a) * len, py + Math.sin(a) * len]);
  }
  return pts;
}

/** Keeps a figure inside its disc with one scale, so the shape survives the fit. */
function chartFit(pts, cx, cy, max) {
  const far = Math.max(...pts.map(([x, y]) => Math.hypot(x - cx, y - cy)));
  const k = far > max ? max / far : 1;
  return pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
}

/** The disc: degree ring, graticule, and nothing invented. */
function chartDisc(cx, cy, r, c) {
  const out = [
    circle(cx, cy, r, c.disc, `stroke="${c.gold}" stroke-width="1"`),
    circle(cx, cy, r - 6, "none", `stroke="${c.dim}" stroke-width="0.6"`),
  ];
  for (let d = 0; d < 360; d += 6) {
    const a = (d * Math.PI) / 180;
    const long = d % 30 === 0;
    const r1 = r - 6;
    const r2 = r - (long ? 14 : 10);
    out.push(line(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, cx + Math.cos(a) * r2, cy + Math.sin(a) * r2,
      long ? c.gold : c.dim, `stroke-width="${long ? 0.8 : 0.5}"`));
  }
  for (const k of [0.34, 0.66, 0.9]) out.push(circle(cx, cy, r * k, "none", `stroke="${c.dim}" stroke-width="0.4" opacity="0.55"`));
  for (let d = 0; d < 360; d += 30) {
    const a = (d * Math.PI) / 180;
    out.push(line(cx, cy, cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9, c.dim, 'stroke-width="0.35" opacity="0.4"'));
  }
  return out;
}

function chartHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = chartColor(p);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const weeks = weekRows(profile);
  const totals = weekTotals(profile);
  const repos = reposOf(profile).slice(0, 4);
  const H = HERO_CHART;
  const R = 140;
  const CY = 268;
  const LX = 262;
  const RX = 618;
  const body = [rect(0, 0, W, H, c.field), rect(0.5, 0.5, W - 1, H - 1, "none", `stroke="${c.rule}"`)];

  // Plate: a double rule and four corner crosses, the way a chart is printed.
  body.push(rect(8.5, 8.5, W - 17, H - 17, "none", `stroke="${c.gold}" stroke-width="1"`));
  body.push(rect(13.5, 13.5, W - 27, H - 27, "none", `stroke="${c.dim}" stroke-width="0.6"`));
  for (const [x, y] of [[8.5, 8.5], [W - 8.5, 8.5], [8.5, H - 8.5], [W - 8.5, H - 8.5]]) {
    body.push(line(x - 5, y, x + 5, y, c.mark, 'stroke-width="0.8"'));
    body.push(line(x, y - 5, x, y + 5, c.mark, 'stroke-width="0.8"'));
  }
  body.push(path(`M${W / 2} ${H - 13.5} l3.5 3.5 -3.5 3.5 -3.5 -3.5 Z`, `fill="${c.stamp}"`));

  // Title block: the plate name, the person, the handle line.
  body.push(text(PAD, 30, "PLATE I · ANNO 2026", { size: 6.4, fill: c.gold, spacing: 2.2 }));
  body.push(text(W - PAD, 30, `github.com/${handle}`, { size: 6.4, fill: c.mute, spacing: 1.2, anchor: "end" }));
  body.push(text(W / 2, 56, "OBSERVATORY", { size: 12, family: SERIF, weight: 700, fill: c.gold, spacing: 8, anchor: "middle" }));
  body.push(text(W / 2, 84, ellipsise(name, 620, 26).text, { size: 26, family: SERIF, weight: 700, fill: c.ink, spacing: 0.6, anchor: "middle" }));
  body.push(text(W / 2, 100, `@${handle} · ${clean(profile.location, "somewhere")}`, { size: 8.2, fill: c.mute, spacing: 1.4, anchor: "middle" }));
  body.push(line(340, 110, 540, 110, c.dim, 'stroke-width="0.6"'));
  body.push(path(`M440 106 l4 4 -4 4 -4 -4 Z`, `fill="${c.stamp}"`));

  // The captions sit above the discs, clear of the degree ring's top arc.
  body.push(text(LX, 118, "THE YEAR · 26 WEEKS", { size: 6.6, fill: c.gold, spacing: 2.2, anchor: "middle" }));
  body.push(text(RX, 118, `THE CONSTELLATIONS · ${repos.length} REPOS`, { size: 6.6, fill: c.gold, spacing: 2.2, anchor: "middle" }));
  body.push(...chartDisc(LX, CY, R, c), ...chartDisc(RX, CY, R, c));

  // One star per active day, placed on a golden-angle spiral: 182 real cells.
  const cells = [];
  weeks.forEach((week, w) => week.forEach((lvl, d) => { if (lvl > 0) cells.push({ i: w * 7 + d, lvl }); }));
  // A golden-angle spiral alone draws visible arms; a per-cell jitter seeded by
  // the cell index scatters it into a sky while staying deterministic.
  const at = (i) => {
    const j = ((Math.imul(i + 1, 2654435761) >>> 0) % 1000) / 1000;
    const a = i * 2.39996 + 0.6 + (j - 0.5) * 0.9;
    const rad = Math.max(5, (R - 18) * Math.sqrt((i + 0.5) / 182) + (j - 0.5) * 6);
    return [LX + Math.cos(a) * rad, CY + Math.sin(a) * rad];
  };
  for (const { i, lvl } of cells) {
    const [x, y] = at(i);
    const size = [0, 0.75, 1.05, 1.4, 1.75][lvl];
    body.push(circle(x, y, size, c.star, `opacity="${(0.5 + lvl * 0.12).toFixed(2)}"`));
    if (lvl >= 4) {
      body.push(line(x - 3.4, y, x + 3.4, y, c.gold, 'stroke-width="0.4" opacity="0.55"'));
      body.push(line(x, y - 3.4, x, y + 3.4, c.gold, 'stroke-width="0.4" opacity="0.55"'));
    }
  }
  if (!cells.length) body.push(text(LX, CY, "NO NIGHTS RECORDED", { size: 7, fill: c.gold, spacing: 2, anchor: "middle" }));

  // The best week: the brightest day of it becomes the supernova.
  const peak = totals.length ? totals.indexOf(Math.max(...totals)) : -1;
  const peakTotal = peak >= 0 ? totals[peak] : 0;
  if (peak >= 0 && peakTotal > 0) {
    const day = weeks[peak].indexOf(Math.max(...weeks[peak]));
    const [x, y] = at(peak * 7 + Math.max(0, day));
    body.push(circle(x, y, 12, "none", `stroke="${c.nova}" stroke-width="0.5" opacity="0.4"`));
    body.push(circle(x, y, 7.5, "none", `stroke="${c.nova}" stroke-width="0.9"`));
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      body.push(line(x + dx * 6, y + dy * 6, x + dx * 14, y + dy * 14, c.nova, 'stroke-width="0.7"'));
    }
    body.push(circle(x, y, 2.4, c.nova));
  }

  // One constellation per pinned repo, sized by its real star count.
  const slots = [[0, -0.5], [0.5, 0], [0, 0.5], [-0.5, 0]];
  repos.forEach((repo, k) => {
    const [fx, fy] = slots[k];
    const cx = RX + fx * R;
    const cy = CY + fy * R;
    // The walk can leave the disc; pull every star back inside the degree ring.
    // Seeded by the repo name alone, so the card below draws the same figure.
    const pts = chartFit(chartFigure(chartHash(clean(repo.name, "untitled")), cx, cy, 13), RX, CY, R - 20);
    const stars = Number(repo.stars) || 0;
    const size = 1 + Math.min(1.5, Math.log10(stars + 1) * 0.4);
    body.push(path(pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" "),
      `fill="none" stroke="${c.gold}" stroke-width="0.7" opacity="0.8"`));
    pts.forEach(([x, y]) => body.push(circle(x, y, size, c.star)));
    const label = clean(repo.name, "untitled").toUpperCase();
    const w = Math.min(120, textWidth(label, 6.2) + 10);
    const ly = Math.min(CY + R - 16, Math.max(...pts.map(([, y]) => y)) + 11);
    body.push(rect(cx - w / 2, ly - 8, w, 16, c.field, 'opacity="0.86"'));
    body.push(text(cx, ly, ellipsise(label, 116, 6.2).text, { size: 6.2, fill: c.ink, spacing: 1.1, anchor: "middle" }));
    body.push(text(cx, ly + 7, `★ ${formatCompact(stars)}`, { size: 5.4, fill: c.gold, anchor: "middle" }));
  });
  if (!repos.length) body.push(text(RX, CY, "NO CONSTELLATIONS CHARTED", { size: 7, fill: c.gold, spacing: 2, anchor: "middle" }));

  // Legend strip: the four counters, and the supernova note.
  body.push(line(PAD, 420, W - PAD, 420, c.dim, 'stroke-width="0.6"'));
  const counters = [
    ["REPOS", grouped(num(profile, "totalRepos"))],
    ["STARS", formatCompact(num(profile, "totalStars"))],
    ["THIS YEAR", grouped(yearTotal(profile))],
    ["FOLLOWERS", formatCompact(num(profile, "followers"))],
  ];
  counters.forEach(([k, v], i) => {
    const x = 40 + i * 170;
    body.push(text(x, 444, v, { size: 15, family: SERIF, weight: 700, fill: c.ink }));
    body.push(text(x, 456, k, { size: 5.8, fill: c.mute, spacing: 1.6 }));
  });
  if (peak >= 0 && peakTotal > 0) {
    body.push(text(W - 40, 436, "SUPERNOVA", { size: 5.8, fill: c.gold, spacing: 2, anchor: "end" }));
    body.push(text(W - 40, 450, `WEEK ${peak + 1} · ${peakTotal}`, { size: 11, family: SERIF, fill: c.nova, anchor: "end" }));
  }

  const aria = `${name}: ${spec.label} — ${repos.length} constellations, ${yearTotal(profile)} contributions this year, `
    + `${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, `
    + `${peakTotal} contributions in the best week, ${num(profile, "followers")} followers`;
  return `${open(W, H, aria)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * Observatory panels — the same printed plate as the hero: one field,
 * a theme rule, a gold double rule, corner crosses, a plate label, a
 * serif title and mono caps only for small labels. Static throughout.
 * ------------------------------------------------------------------ */
const CHART_ABOUT = 226;
const CHART_CARD_H = 150;
const CHART_SKILLS = 268;
const CHART_ACT = 300;
const CHART_CONNECT = 190;

/** Field, rules, corner crosses and the plate label — the hero's frame, reused. */
function chartPanel(p, H, no, cap, handle, draw) {
  const c = chartColor(p);
  const body = [
    rect(0, 0, W, H, c.field),
    rect(0.5, 0.5, W - 1, H - 1, "none", `stroke="${c.rule}"`),
    rect(8.5, 8.5, W - 17, H - 17, "none", `stroke="${c.gold}" stroke-width="1"`),
    rect(13.5, 13.5, W - 27, H - 27, "none", `stroke="${c.dim}" stroke-width="0.6"`),
  ];
  for (const [x, y] of [[8.5, 8.5], [W - 8.5, 8.5], [8.5, H - 8.5], [W - 8.5, H - 8.5]]) {
    body.push(line(x - 5, y, x + 5, y, c.mark, 'stroke-width="0.8"'));
    body.push(line(x, y - 5, x, y + 5, c.mark, 'stroke-width="0.8"'));
  }
  body.push(path(`M${W / 2} ${H - 13.5} l3.5 3.5 -3.5 3.5 -3.5 -3.5 Z`, `fill="${c.stamp}"`));
  body.push(text(PAD, 32, `PLATE ${no} \u00b7 ${cap}`, { size: 6.4, fill: c.gold, spacing: 2.2 }));
  body.push(text(W - PAD, 32, `github.com/${handle}`, { size: 6.4, fill: c.mute, spacing: 1.2, anchor: "end" }));
  body.push(...draw(c));
  return body;
}

/** Label, dotted leader, serif value, hairline — the ephemeris row. */
function chartRow(c, colL, colR, y, key, value) {
  const out = [text(colL, y, key, { size: 6.4, fill: c.mute, spacing: 1.6 })];
  const from = colL + textWidth(key, 6.4) + key.length * 1.6 + 8;
  const to = colR - textWidth(value, 13) - 9;
  if (to > from) out.push(line(from, y - 3, to, y - 3, c.dim, 'stroke-width="0.6" stroke-dasharray="1 4"'));
  out.push(text(colR, y, value, { size: 13, family: SERIF, fill: c.ink, anchor: "end" }));
  out.push(line(colL, y + 8, colR, y + 8, c.dim, 'stroke-width="0.4" opacity="0.6"'));
  return out;
}

/** A named star: disc, halo and four faint spikes. */
function chartStarMark(c, x, y, r = 2.6) {
  return [
    circle(x, y, r, c.star),
    circle(x, y, r + 2.6, "none", `stroke="${c.gold}" stroke-width="0.4" opacity="0.5"`),
    line(x - r - 3.4, y, x + r + 3.4, y, c.gold, 'stroke-width="0.4" opacity="0.6"'),
    line(x, y - r - 3.4, x, y + r + 3.4, c.gold, 'stroke-width="0.4" opacity="0.6"'),
  ].join("");
}

function chartAbout(spec, profile, variant, theme) {
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const langs = langsOf(profile);
  const repos = reposOf(profile);
  const nights = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const bio = clampLines(clean(profile.bio, "No statement on file."), 366, 9, 2);
  const body = chartPanel(paletteOf(spec, variant, theme), CHART_ABOUT, "II", "THE LEGEND", handle, (c) => {
    const out = [
      text(44, 74, ellipsise(name, 360, 21).text, { size: 21, family: SERIF, weight: 700, fill: c.ink, spacing: 0.3 }),
      text(44, 90, `@${handle} \u00b7 ${clean(profile.location, "somewhere")}`, { size: 7.6, fill: c.mute, spacing: 1.2 }),
    ];
    bio.forEach((row, i) => out.push(text(44, 112 + i * 12, row, { size: 9, fill: c.ink })));
    out.push(text(44, 148, `${clean(profile.company, "independent")} \u00b7 ${langs.length} languages \u00b7 ${repos.length} pinned`, { size: 7, fill: c.mute, spacing: 0.4 }));
    out.push(text(44, 168, "Every mark on the plate is real data.", { size: 7.6, family: SERIF, fill: c.gold }));
    out.push(text(44, 182, "No ornament is invented.", { size: 7.6, family: SERIF, fill: c.gold }));

    out.push(rect(452, 56, 388, 122, "none", `stroke="${c.dim}" stroke-width="0.6"`));
    const link = `${chartStarMark(c, 472, 112, 2)}${line(472, 112, 500, 112, c.gold, 'stroke-width="0.6" opacity="0.8"')}${chartStarMark(c, 500, 112, 2)}`;
    const nova = `${circle(476, 140, 9, "none", `stroke="${c.stamp}" stroke-width="0.9"`)}${line(476, 127, 476, 153, c.stamp, 'stroke-width="0.6"')}${line(463, 140, 489, 140, c.stamp, 'stroke-width="0.6"')}${circle(476, 140, 2.2, c.stamp)}`;
    const ring = `${circle(476, 166, 9, "none", `stroke="${c.gold}" stroke-width="0.6"`)}${circle(476, 166, 5, "none", `stroke="${c.dim}" stroke-width="0.4"`)}${line(476, 157, 476, 161, c.gold, 'stroke-width="0.6"')}`;
    const key = [
      [chartStarMark(c, 476, 82), "ACTIVE DAY", "one star for each day you worked"],
      [link, "CONSTELLATION", "one per pinned repository"],
      [nova, "SUPERNOVA", "the week with the most work"],
      [ring, "DEGREE RING", "26 weeks left, repositories right"],
    ];
    key.forEach(([mark, head, note], i) => {
      const y = 84 + i * 26;
      out.push(mark);
      out.push(text(504, y - 1, head, { size: 6.2, fill: c.gold, spacing: 1.8 }));
      out.push(text(504, y + 8, note, { size: 6.6, fill: c.mute }));
    });

    out.push(line(44, 192, 836, 192, c.dim, 'stroke-width="0.6"'));
    out.push(text(44, 205, `${nights} nights charted \u00b7 ${grouped(yearTotal(profile))} contributions \u00b7 ${repos.length} constellations plotted`, { size: 6.4, fill: c.mute, spacing: 0.4 }));
    out.push(text(836, 205, "A MAP OF THE HEAVENS", { size: 5.8, fill: c.gold, spacing: 2, anchor: "end" }));
    return out;
  });
  return `${open(W, CHART_ABOUT, `${name} legend: ${clean(profile.bio, "no bio")}, ${clean(profile.location, "unlisted")}, ${nights} active days, ${yearTotal(profile)} contributions, ${langs.length} languages, ${repos.length} pinned repositories`)}${body.join("")}</svg>`;
}

function chartCard(spec, repo, index, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = chartColor(p);
  const name = clean(repo.name, "untitled");
  const lines = clampLines(clean(repo.description, "No description on this repository."), 250, 8.6, 2);
  const stars = Number(repo.stars) || 0;
  const forks = Number(repo.forks) || 0;
  const cx = 338;
  const cy = 74;
  const R = 52;
  const body = [
    rect(0, 0, CARD_W, CHART_CARD_H, c.field),
    rect(0.5, 0.5, CARD_W - 1, CHART_CARD_H - 1, "none", `stroke="${c.rule}"`),
    rect(6.5, 6.5, CARD_W - 13, CHART_CARD_H - 13, "none", `stroke="${c.gold}" stroke-width="0.8"`),
    text(16, 27, `FIG. 0${index + 1}`, { size: 6.2, fill: c.gold, spacing: 2 }),
    text(16, 50, ellipsise(name, 246, 16).text, { size: 16, family: SERIF, weight: 700, fill: c.ink, spacing: 0.2 }),
  ];
  lines.forEach((row, i) => body.push(text(16, 68 + i * 11, row, { size: 8.6, fill: c.mute })));
  body.push(line(16, 96, 262, 96, c.dim, 'stroke-width="0.6"'));
  body.push(text(16, 114, `\u2605 ${formatCompact(stars)}`, { size: 9.4, family: SERIF, fill: c.ink }));
  body.push(text(96, 114, `${formatCompact(forks)} forks`, { size: 8, fill: c.mute }));
  body.push(text(16, 127, clean(repo.language, "mixed").toUpperCase(), { size: 6.2, fill: c.mute, spacing: 1.2 }));
  body.push(text(262, 127, clean(repo.pushedAt).slice(0, 10) || "undated", { size: 6, fill: c.mute, anchor: "end" }));
  body.push(text(16, 138, `${spec.noun} ${index + 1} of 4`, { size: 5.8, fill: c.gold, spacing: 1.2 }));
  body.push(...chartDisc(cx, cy, R, c));
  // The same seed as the hero's disc, so the card repeats that constellation.
  const pts = chartFit(chartFigure(chartHash(name), cx, cy, 9), cx, cy, R - 10);
  const size = 1 + Math.min(1.5, Math.log10(stars + 1) * 0.4);
  body.push(path(pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" "),
    `fill="none" stroke="${c.gold}" stroke-width="0.7" opacity="0.85"`));
  pts.forEach(([x, y]) => body.push(circle(x, y, size, c.star)));
  return `${open(CARD_W, CHART_CARD_H, `${name}: ${spec.noun} ${index + 1}, ${clean(repo.language, "mixed")}, ${stars} stars, ${forks} forks, last push ${clean(repo.pushedAt).slice(0, 10) || "undated"}`)}${body.join("")}</svg>`;
}

function chartSkills(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const all = langsOf(profile);
  const langs = all.slice(0, 6);
  const body = chartPanel(p, CHART_SKILLS, "III", "THE SPECTRA", handleOf(profile), (c) => {
    const out = [text(44, 72, langs.length ? `${all.length} languages, by share of code` : "No languages on file",
      { size: 14, family: SERIF, weight: 700, fill: c.ink })];
    out.push(line(44, 84, 836, 84, c.dim, 'stroke-width="0.6"'));
    // The ruled scale behind the lines: the plate's measuring grid, not a bar.
    for (let t = 0; t <= 100; t += 10) {
      const x = 240 + (t / 100) * 572;
      out.push(line(x, 94, x, 232, c.dim, `stroke-width="0.4" opacity="${t % 50 === 0 ? 0.5 : 0.26}"`));
      if (t % 25 === 0) out.push(text(x, 91, String(t), { size: 5.6, fill: c.mute, anchor: "middle" }));
    }
    langs.forEach((l, i) => {
      const pct = pctOf(l, all);
      const y = 114 + i * 22;
      out.push(text(44, y + 3.4, ellipsise(clean(l.name).toUpperCase(), 176, 7.4).text, { size: 7.4, fill: c.ink, spacing: 1.4 }));
      out.push(line(240, y, 812, y, c.dim, 'stroke-width="0.6" opacity="0.55"'));
      out.push(line(240, y, 240 + (pct / 100) * 572, y, c.gold, 'stroke-width="1.6"'));
      out.push(circle(240 + (pct / 100) * 572, y, 2.6, c.gold));
      out.push(text(836, y + 4, `${pct}%`, { size: 10, family: SERIF, fill: c.ink, anchor: "end" }));
    });
    if (!langs.length) out.push(text(44, 130, "nothing measured yet", { size: 9, fill: c.mute }));
    out.push(line(44, 236, 836, 236, c.dim, 'stroke-width="0.6"'));
    out.push(text(44, 250, `${all.length} languages \u00b7 ${grouped(yearTotal(profile))} contributions \u00b7 ${num(profile, "totalRepos")} repositories`, { size: 6.4, fill: c.mute, spacing: 0.4 }));
    return out;
  });
  return `${open(W, CHART_SKILLS, `${spec.label} spectra: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

function chartActivity(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const weeks = weekRows(profile);
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const nights = weeks.reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const peaks = totals.length ? totals.indexOf(Math.max(...totals)) : -1;
  const peak = peaks >= 0 ? totals[peaks] : 0;
  const X0 = 64;
  const X1 = 600;
  const Y0 = 100;
  const Y1 = 232;
  const at = (i) => [X0 + (i / Math.max(1, totals.length - 1)) * (X1 - X0), Y1 - (totals[i] / max) * (Y1 - Y0)];
  const body = chartPanel(p, CHART_ACT, "IV", "THE TRANSITS", handleOf(profile), (c) => {
    const out = [text(44, 72, `${grouped(yearTotal(profile))} contributions across 26 weeks`, { size: 14, family: SERIF, weight: 700, fill: c.ink })];
    for (let k = 0; k <= 4; k += 1) {
      const y = Y1 - (k / 4) * (Y1 - Y0);
      out.push(line(X0, y, X1, y, c.dim, `stroke-width="0.4" opacity="${k ? 0.32 : 0.6}"`));
      out.push(text(X0 - 10, y + 2.4, String(Math.round((max * k) / 4)), { size: 5.6, fill: c.mute, anchor: "end" }));
    }
    if (totals.length) {
      const d = totals.map((_, i) => { const [x, y] = at(i); return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" ");
      out.push(path(d, `fill="none" stroke="${c.gold}" stroke-width="0.8" opacity="0.7"`));
      totals.forEach((_, i) => { const [x, y] = at(i); out.push(circle(x, y, 1.9, c.star)); });
      if (peak > 0 && peaks >= 0) {
        const [x, y] = at(peaks);
        out.push(circle(x, y, 11, "none", `stroke="${c.stamp}" stroke-width="0.5" opacity="0.45"`));
        out.push(circle(x, y, 6.5, "none", `stroke="${c.stamp}" stroke-width="0.9"`));
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          out.push(line(x + dx * 5, y + dy * 5, x + dx * 12, y + dy * 12, c.stamp, 'stroke-width="0.7"'));
        }
        const lx = x > X1 - 130 ? x - 16 : x + 16;
        out.push(text(lx, Math.max(Y0 - 4, y - 18), `SUPERNOVA \u00b7 WEEK ${peaks + 1}`, { size: 5.8, fill: c.stamp, spacing: 1.6, anchor: x > X1 - 130 ? "end" : "start" }));
      }
    } else {
      out.push(text(X0, Y1 - 60, "NO NIGHTS RECORDED", { size: 7, fill: c.gold, spacing: 2 }));
    }
    out.push(line(X0, Y1, X1, Y1, c.dim, 'stroke-width="0.6"'));
    out.push(text(X0, 248, "WEEK 01", { size: 5.8, fill: c.mute, spacing: 1.6 }));
    out.push(text(X1, 248, "WEEK 26", { size: 5.8, fill: c.mute, spacing: 1.6, anchor: "end" }));

    out.push(line(648, Y0 - 8, 648, 206, c.dim, 'stroke-width="0.6"'));
    [
      ["NIGHTS CHARTED", String(nights)],
      ["CURRENT STREAK", `${num(profile, "streak")} days`],
      ["BEST STREAK", `${num(profile, "bestStreak")} days`],
      ["THIS YEAR", grouped(yearTotal(profile))],
    ].forEach(([key, value], i) => out.push(...chartRow(c, 672, 836, 112 + i * 30, key, value)));

    out.push(line(44, 268, 836, 268, c.dim, 'stroke-width="0.6"'));
    out.push(text(44, 282, `26 weeks \u00b7 182 cells \u00b7 every cell a real day \u00b7 ${num(profile, "followers")} followers`, { size: 6.4, fill: c.mute, spacing: 0.4 }));
    return out;
  });
  return `${open(W, CHART_ACT, `${spec.label} transits: 26 weeks, ${nights} active days, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${peak} in the best week, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

function chartConnect(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = chartPanel(p, CHART_CONNECT, "V", "THE EPHEMERIS", handle, (c) => {
    const out = [
      text(44, 70, `@${handle.toUpperCase()}`, { size: 7.4, fill: c.gold, spacing: 2 }),
      text(44, 96, `github.com/${handle}`, { size: 16, family: SERIF, weight: 700, fill: c.ink, spacing: 0.2 }),
      text(44, 114, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`, { size: 8, fill: c.mute }),
      text(44, 136, `LAST TRANSIT \u00b7 ${last}`, { size: 5.8, fill: c.mute, spacing: 1.8 }),
      line(430, 58, 430, 150, c.dim, 'stroke-width="0.6"'),
    ];
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["PINNED", String(repos.length)],
      ["STARS", formatCompact(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => out.push(...chartRow(c, 470, 836, 74 + i * 26, key, value)));
    out.push(line(44, 158, 836, 158, c.dim, 'stroke-width="0.6"'));
    out.push(text(44, 172, "SOURCE \u00b7 THE PUBLIC GITHUB PROFILE", { size: 5.8, fill: c.mute, spacing: 1.8 }));
    out.push(text(836, 172, "ANNO 2026", { size: 5.8, fill: c.gold, spacing: 2, anchor: "end" }));
    return out;
  });
  return `${open(W, CHART_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${repos.length} pinned repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * Greenhouse hero — a terrarium cut in section, drawn as a printed
 * horticultural plate: a glass vessel with its four substrate layers
 * labelled, one plant per pinned repository (its height is the repo's
 * real star count), roots in the soil, and the year as tree rings in
 * the margin. The busiest week is the bloom: one flower in the jar and
 * one bloom-coloured ring in the section. Not the `botanical` genre:
 * that one is a bed of cells seen from above.
 * ------------------------------------------------------------------ */
export const HERO_GLASS = 486;

/** The vessel, one path: air, soil, pebbles and roots are clipped to it. */
const GLASS_JAR = "M262 116H456V140Q456 158 540 196V362Q540 388 514 388H204Q178 388 178 362V196Q262 158 262 140Z";
const GLASS_SOIL = 294;

function glassColor(p) {
  const base = p.light
    ? { field: "#eee5cf", glass: "#e4d8bb", ware: "#8d7b58", ink: "#2b2417", mute: "#6b6350", dim: "#b3a68a",
      soil: "#3b2a1b", loam: "#4a3524", moss: "#6d8438", char: "#2b2620", pebble: "#a89c81", pebble2: "#8d8267",
      leaf: "#4f6b2e", stem: "#5d7538", root: "#6b5738", bloom: "#b4432a", pot: "#b06a45", potEdge: "#8a4f33" }
    : { field: "#0e150f", glass: "#151d17", ware: "#4c5a48", ink: "#ece5cf", mute: "#9aa389", dim: "#4a5643",
      soil: "#241a11", loam: "#33241a", moss: "#5b7233", char: "#14140f", pebble: "#56553f", pebble2: "#3f4030",
      leaf: "#8aab5f", stem: "#9db173", root: "#6a5a3c", bloom: "#e0894f", pot: "#7c4a32", potEdge: "#5c3624" };
  // A fixed print again: the theme reaches the printer's furniture only.
  return { ...base, rule: p.rule, mark: mix(base.ware, p.second, 0.3), stamp: mix(base.bloom, p.accent, 0.2) };
}

/** A lens leaf from a stem point, out along (dx, dy). */
function glassLeaf(c, x, y, dx, dy) {
  const nx = -dy * 0.42;
  const ny = dx * 0.42;
  const mx = x + dx / 2;
  const my = y + dy / 2;
  const d = `M${x.toFixed(1)} ${y.toFixed(1)}Q${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)} ${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`
    + `Q${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}Z`;
  return path(d, `fill="${c.leaf}" stroke="${c.stem}" stroke-width="0.4" opacity="0.92"`);
}

/** One plant: curved stem, four leaves, a crown, and roots under the soil line. */
function glassPlant(c, x, baseY, height, variant = 0, roots = true) {
  const top = baseY - height;
  const lean = (variant % 2 ? 4 : -4) + (variant % 3) * 1.5;
  const out = [path(`M${x} ${baseY}Q${x + lean} ${(baseY - height * 0.5).toFixed(1)} ${x + 2} ${top.toFixed(1)}`,
    `fill="none" stroke="${c.stem}" stroke-width="1.1"`) ];
  const flat = 0.5 + (variant % 3) * 0.08;
  [0.3, 0.5, 0.68, 0.84].forEach((f, i) => {
    const len = height * (0.34 - i * 0.05);
    const side = (i + variant) % 2 ? 1 : -1;
    out.push(glassLeaf(c, x + 1, baseY - height * f, side * len, -len * flat));
  });
  out.push(glassLeaf(c, x + 2, top + 3, -height * 0.14, -height * 0.3));
  out.push(glassLeaf(c, x + 2, top + 3, height * 0.14, -height * 0.26));
  if (!roots) return out;
  // Roots reach down through the soil bed, so the layer reads as rooting depth.
  [-1, -0.4, 0.35, 1].forEach((k, i) => {
    const reach = 26 + (i % 2 ? 6 : 0) + (variant % 2) * 3;
    out.push(path(`M${x} ${baseY}Q${(x + k * 6).toFixed(1)} ${baseY + reach * 0.5} ${(x + k * 15).toFixed(1)} ${baseY + reach}`,
      `fill="none" stroke="${c.root}" stroke-width="0.8" opacity="0.8"`));
  });
  return out;
}

/** The bloom: five petals and a centre. One flower, the busiest week. */
function glassBloom(c, x, y, s = 1) {
  const out = [];
  for (let k = 0; k < 5; k += 1) {
    const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
    out.push(circle(+(x + Math.cos(a) * 5.4 * s).toFixed(1), +(y + Math.sin(a) * 5.4 * s).toFixed(1), +(3.6 * s).toFixed(1),
      mix(c.bloom, c.field, 0.35), `stroke="${c.bloom}" stroke-width="0.5"`));
  }
  out.push(circle(x, y, +(2.8 * s).toFixed(1), c.stamp));
  return out;
}

/** Tree rings: one ring per week, its thickness that week's commits. */
function glassRings(c, cx, cy, totals, R = 44) {
  const max = Math.max(1, ...totals);
  const sum = totals.reduce((a, b) => a + b, 0) || 1;
  const peak = totals.length ? totals.indexOf(Math.max(...totals)) : -1;
  const out = [circle(cx, cy, R, "none", `stroke="${c.ware}" stroke-width="0.6"`)];
  let acc = 0;
  totals.forEach((t, i) => {
    acc += t;
    const bloom = i === peak && t > 0;
    out.push(circle(cx, cy, (R * 0.23 + R * 0.75 * (acc / sum)).toFixed(1), "none",
      `stroke="${bloom ? c.stamp : c.leaf}" stroke-width="${(0.3 + (t / max) * 1).toFixed(2)}" opacity="${bloom ? 1 : 0.75}"`));
  });
  out.push(circle(cx, cy, 2.6, c.stem));
  return out;
}

function glassHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = glassColor(p);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const totals = weekTotals(profile);
  const nights = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const peak = totals.length ? totals.indexOf(Math.max(...totals)) : -1;
  const peakTotal = peak >= 0 ? totals[peak] : 0;
  const repos = reposOf(profile).slice(0, 4);
  const H = HERO_GLASS;
  const body = [rect(0, 0, W, H, c.field), rect(0.5, 0.5, W - 1, H - 1, "none", `stroke="${c.rule}"`)];

  // Plate: double rule, four corner crosses, one knot at the foot.
  body.push(rect(8.5, 8.5, W - 17, H - 17, "none", `stroke="${c.ware}" stroke-width="1"`));
  body.push(rect(13.5, 13.5, W - 27, H - 27, "none", `stroke="${c.dim}" stroke-width="0.6"`));
  for (const [x, y] of [[8.5, 8.5], [W - 8.5, 8.5], [8.5, H - 8.5], [W - 8.5, H - 8.5]]) {
    body.push(line(x - 5, y, x + 5, y, c.mark, 'stroke-width="0.8"'));
    body.push(line(x, y - 5, x, y + 5, c.mark, 'stroke-width="0.8"'));
  }
  body.push(path(`M${W / 2} ${H - 13.5}l3.5 3.5-3.5 3.5-3.5-3.5Z`, `fill="${c.stamp}"`));

  // Title block.
  body.push(text(PAD, 30, "PLATE I \u00b7 SECTION THROUGH THE VESSEL", { size: 6.4, fill: c.leaf, spacing: 2.2 }));
  body.push(text(W - PAD, 30, `github.com/${handle}`, { size: 6.4, fill: c.mute, spacing: 1.2, anchor: "end" }));
  body.push(text(W / 2, 54, "GREENHOUSE", { size: 12, family: SERIF, weight: 700, fill: c.leaf, spacing: 8, anchor: "middle" }));
  body.push(text(W / 2, 82, ellipsise(name, 620, 26).text, { size: 26, family: SERIF, weight: 700, fill: c.ink, spacing: 0.6, anchor: "middle" }));
  body.push(text(W / 2, 98, `@${handle} \u00b7 ${clean(profile.location, "somewhere")}`, { size: 8.2, fill: c.mute, spacing: 1.4, anchor: "middle" }));
  body.push(line(360, 108, 520, 108, c.dim, 'stroke-width="0.6"'));

  // The vessel: air first, then the four beds, all clipped to the glass.
  body.push(`<defs><clipPath id="gh-jar"><path d="${GLASS_JAR}"/></clipPath></defs>`);
  body.push(path(GLASS_JAR, `fill="${c.glass}"`));
  const beds = [];
  beds.push(rect(178, GLASS_SOIL, 362, 34, c.soil));
  for (let i = 0; i < 34; i += 1) {
    const x = 186 + ((i * 97) % 350);
    const y = 300 + ((i * 53) % 22);
    beds.push(circle(x, y, 0.9 + ((i * 7) % 3) * 0.5, c.loam, 'opacity="0.85"'));
  }
  beds.push(rect(178, 326, 362, 12, mix(c.moss, c.field, 0.55)));
  for (let i = 0; i < 26; i += 1) {
    const x = 184 + i * 14;
    beds.push(path(`M${x} 337Q${x + 4} 327 ${x + 8} 336`, `fill="none" stroke="${c.moss}" stroke-width="0.8" opacity="0.9"`));
  }
  beds.push(rect(178, 336, 362, 16, c.char));
  for (let i = 0; i < 30; i += 1) {
    beds.push(circle(186 + ((i * 61) % 348), 339 + ((i * 37) % 11), 1.1, c.dim, 'opacity="0.5"'));
  }
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 15; i += 1) {
      const cx = 182 + i * 25 + (row % 2) * 12;
      const cy = 358 + row * 10;
      beds.push(circle(cx, cy, 4.4 + ((i + row * 5) % 4) * 0.9, i % 2 ? c.pebble : c.pebble2, 'stroke="#00000000"'));
    }
  }
  body.push(`<g clip-path="url(#gh-jar)">${beds.join("")}</g>`);

  // Plants: one per pinned repo, height from its real star count (square root,
  // so the four plants spread instead of all saturating the same ceiling).
  const PLANT_X = [206, 282, 358, 434];
  const topStars = Math.max(1, ...repos.map((repo) => Number(repo.stars) || 0));
  const plants = [];
  repos.forEach((repo, i) => {
    const height = 44 + 66 * Math.sqrt((Number(repo.stars) || 0) / topStars);
    plants.push(...glassPlant(c, PLANT_X[i], GLASS_SOIL, height, i));
    plants.push(circle(PLANT_X[i], 289, 6.4, c.field, `stroke="${c.dim}" stroke-width="0.5"`));
    plants.push(text(PLANT_X[i], 291.4, String(i + 1), { size: 6.4, family: SERIF, fill: c.leaf, anchor: "middle" }));
  });
  // The bloom: the year's busiest week, on its own stem. Its ring in the margin
  // carries the same colour, so the two marks are one fact.
  if (peak >= 0 && peakTotal > 0) {
    plants.push(path(`M520 ${GLASS_SOIL}Q523 258 520 226`, `fill="none" stroke="${c.stem}" stroke-width="1"`));
    plants.push(glassLeaf(c, 521, 268, -15, -12));
    plants.push(glassLeaf(c, 521, 252, 14, -11));
    plants.push(...glassBloom(c, 520, 220));
  }
  body.push(`<g clip-path="url(#gh-jar)">${plants.join("")}</g>`);
  if (!repos.length) body.push(text(360, 240, "NO SPECIMENS PLANTED", { size: 7, fill: c.leaf, spacing: 2, anchor: "middle" }));

  // Glass: the wall on top of everything, the neck rim, one highlight.
  body.push(path(GLASS_JAR, `fill="none" stroke="${c.ware}" stroke-width="1.2"`));
  // A cut lip in section: one thick line, not a cap.
  body.push(line(262, 116, 456, 116, c.ware, 'stroke-width="1.6"'));
  body.push(line(196, 240, 196, 350, "#ffffff", 'stroke-width="1.6" opacity="0.06"'));

  // Layer labels: mono caps, right-aligned, one tick into each bed.
  [
    ["POTTING SOIL", 308], ["MOSS BARRIER", 331], ["CHARCOAL", 344], ["DRAINAGE", 372],
  ].forEach(([word, y]) => {
    body.push(text(136, y + 2, word, { size: 5.4, fill: c.mute, spacing: 1.3, anchor: "end" }));
    body.push(line(142, y, 174, y, c.dim, 'stroke-width="0.5"'));
  });

  // Margin: the year as a section, and the four specimens.
  body.push(...glassRings(c, 660, 190, totals));
  body.push(text(660, 132, "THE YEAR \u00b7 26 WEEKS", { size: 6, fill: c.leaf, spacing: 1.8, anchor: "middle" }));
  body.push(text(660, 250, "ONE RING PER WEEK", { size: 5.6, fill: c.mute, spacing: 1.2, anchor: "middle" }));
  body.push(text(660, 259, peakTotal > 0 ? `IN BLOOM \u00b7 WEEK ${peak + 1} \u00b7 ${peakTotal} COMMITS` : "NO RINGS RECORDED", { size: 5.2, fill: peakTotal > 0 ? c.bloom : c.mute, spacing: 1, anchor: "middle" }));
  repos.forEach((repo, i) => {
    const y = 282 + i * 26;
    body.push(line(584, y + 8, 846, y + 8, c.dim, 'stroke-width="0.4" opacity="0.6"'));
    body.push(text(584, y + 2, String(i + 1), { size: 6, family: SERIF, fill: c.leaf }));
    body.push(text(598, y, ellipsise(clean(repo.name, "untitled"), 176, 11.5).text, { size: 11.5, family: SERIF, fill: c.ink }));
    body.push(text(846, y, `\u2605 ${formatCompact(Number(repo.stars) || 0)} \u00b7 ${clean(repo.language, "mixed")}`, { size: 5.6, fill: c.mute, spacing: 0.6, anchor: "end" }));
  });
  body.push(text(584, 384, "1\u20134 \u00b7 ONE PLANT PER PINNED REPOSITORY, HEIGHT IS ITS STARS", { size: 5.2, fill: c.mute, spacing: 0.8 }));

  // Counters and the foot of the plate.
  body.push(line(PAD, 402, W - PAD, 402, c.dim, 'stroke-width="0.6"'));
  [
    ["REPOS", grouped(num(profile, "totalRepos"))],
    ["STARS", formatCompact(num(profile, "totalStars"))],
    ["THIS YEAR", grouped(yearTotal(profile))],
    ["FOLLOWERS", formatCompact(num(profile, "followers"))],
  ].forEach(([k, v], i) => {
    const x = 40 + i * 170;
    body.push(text(x, 428, v, { size: 15, family: SERIF, weight: 700, fill: c.ink }));
    body.push(text(x, 440, k, { size: 5.8, fill: c.mute, spacing: 1.6 }));
  });
  body.push(text(40, 460, `${repos.length} specimens \u00b7 ${nights} active days \u00b7 182 cells, every one a real day`, { size: 5.6, fill: c.mute, spacing: 0.6 }));
  body.push(text(W - 40, 460, "GROWN, THEN MEASURED", { size: 5.4, fill: c.leaf, spacing: 1.8, anchor: "end" }));

  const aria = `${name}: ${spec.label} \u2014 a terrarium section with ${repos.length} plants, `
    + `${yearTotal(profile)} contributions this year, ${nights} active days, `
    + `${peakTotal} contributions in the busiest week, ${num(profile, "totalRepos")} repositories, `
    + `${num(profile, "totalStars")} stars, ${num(profile, "followers")} followers`;
  return `${open(W, H, aria)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * Greenhouse panels — the hero's plate: one field, a theme rule, a ware
 * double rule, corner crosses, a plate label, serif titles and mono caps
 * only for small labels. Static throughout.
 * ------------------------------------------------------------------ */
const GLASS_ABOUT = 226;
const GLASS_CARD_H = 158;
const GLASS_VARIETIES = 268;
const GLASS_RINGS = 300;
const GLASS_COLOPHON = 190;

/** The hero's frame, reused by every panel. */
function glassPanel(p, H, no, cap, handle, draw) {
  const c = glassColor(p);
  const body = [
    rect(0, 0, W, H, c.field),
    rect(0.5, 0.5, W - 1, H - 1, "none", `stroke="${c.rule}"`),
    rect(8.5, 8.5, W - 17, H - 17, "none", `stroke="${c.ware}" stroke-width="1"`),
    rect(13.5, 13.5, W - 27, H - 27, "none", `stroke="${c.dim}" stroke-width="0.6"`),
  ];
  for (const [x, y] of [[8.5, 8.5], [W - 8.5, 8.5], [8.5, H - 8.5], [W - 8.5, H - 8.5]]) {
    body.push(line(x - 5, y, x + 5, y, c.mark, 'stroke-width="0.8"'));
    body.push(line(x, y - 5, x, y + 5, c.mark, 'stroke-width="0.8"'));
  }
  body.push(path(`M${W / 2} ${H - 13.5}l3.5 3.5-3.5 3.5-3.5-3.5Z`, `fill="${c.stamp}"`));
  body.push(text(PAD, 32, `PLATE ${no} \u00b7 ${cap}`, { size: 6.4, fill: c.leaf, spacing: 2.2 }));
  body.push(text(W - PAD, 32, `github.com/${handle}`, { size: 6.4, fill: c.mute, spacing: 1.2, anchor: "end" }));
  body.push(...draw(c));
  return body;
}

/**
 * The profile photo, baked to a colour grid: an SVG loaded through <img> cannot
 * fetch the avatar URL. With no grid it draws a plant in the frame, never a
 * made-up face.
 */
function glassPortrait(c, profile, x, y, size) {
  const grid = Array.isArray(profile?.avatarGrid) ? profile.avatarGrid : null;
  const inner = grid
    ? mosaic(grid, { x, y, cell: size / 28, clipId: "gh-face" })
    : glassPlant(c, x + size / 2, y + size - 8, size * 0.62, 2).join("");
  return [
    rect(x - 5, y - 5, size + 10, size + 10, c.field, `stroke="${c.dim}" stroke-width="0.6"`),
    rect(x, y, size, size, c.glass),
    `<defs><clipPath id="gh-face"><rect x="${x}" y="${y}" width="${size}" height="${size}"/></clipPath></defs>`,
    `<g clip-path="url(#gh-face)">${inner}</g>`,
    rect(x, y, size, size, "none", `stroke="${c.ware}" stroke-width="0.8"`),
  ];
}

/** A pot cut in section: terracotta, soil, and the roots inside it. */
function glassPot(c, cx, top, h, w, plantH, variant) {
  const hw = w / 2;
  const bw = hw * 0.82;
  const bot = top + h;
  const d = `M${cx - hw} ${top}H${cx + hw}L${cx + bw} ${bot - 9}Q${cx + bw} ${bot} ${cx + bw - 9} ${bot}`
    + `H${cx - bw + 9}Q${cx - bw} ${bot} ${cx - bw} ${bot - 9}Z`;
  const soil = top + 5;
  // Only the soil is clipped to the pot: the plant grows above it, and the
  // roots stay inside the taper, so clipping them away hid the plant.
  return [
    path(d, `fill="${c.pot}" stroke="${c.potEdge}" stroke-width="0.8"`),
    `<defs><clipPath id="gh-pot"><path d="${d}"/></clipPath></defs>`,
    `<g clip-path="url(#gh-pot)">${rect(cx - hw, soil, w, bot - soil, c.soil)}</g>`,
    ...glassPlant(c, cx, soil + 1, plantH, variant),
    rect(cx - hw - 3, top - 5, w + 6, 6, c.potEdge),
  ];
}

function glassSpecimen(spec, profile, variant, theme) {
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const langs = langsOf(profile);
  const repos = reposOf(profile);
  const nights = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const bio = clampLines(clean(profile.bio, "No statement on file."), 250, 9, 2);
  const body = glassPanel(paletteOf(spec, variant, theme), GLASS_ABOUT, "II", "THE SPECIMEN", handle, (c) => {
    const out = [...glassPortrait(c, profile, 46, 54, 100)];
    out.push(text(41, 170, "THE GROWER", { size: 5.6, fill: c.leaf, spacing: 1.8 }));
    out.push(text(41, 180, "COLLECTED 2026", { size: 5.2, fill: c.mute, spacing: 1 }));

    out.push(text(184, 74, ellipsise(name, 250, 20).text, { size: 20, family: SERIF, weight: 700, fill: c.ink }));
    out.push(text(184, 90, `@${handle} \u00b7 ${clean(profile.location, "somewhere")}`, { size: 7.6, fill: c.mute, spacing: 1 }));
    bio.forEach((row, i) => out.push(text(184, 108 + i * 12, row, { size: 9, fill: c.ink })));
    out.push(text(184, 136, `${clean(profile.company, "independent")} \u00b7 ${langs.length} languages \u00b7 ${repos.length} pinned`, { size: 7, fill: c.mute }));
    out.push(text(184, 152, "Every mark on this plate is a real number.", { size: 7.6, family: SERIF, fill: c.leaf }));

    out.push(rect(452, 50, 384, 120, "none", `stroke="${c.dim}" stroke-width="0.6"`));
    out.push(text(466, 66, "IDENTIFICATION", { size: 5.8, fill: c.leaf, spacing: 2 }));
    [
      ["HABITAT", clean(profile.location, "unlisted")],
      ["KEPT BY", clean(profile.company, "independent")],
      ["LANGUAGES", String(langs.length)],
      ["IN THE VESSEL", `${repos.length} plants`],
    ].forEach(([key, value], i) => out.push(...chartRow(c, 466, 822, 88 + i * 22, key, value)));

    out.push(line(44, 190, 836, 190, c.dim, 'stroke-width="0.6"'));
    out.push(text(44, 204, `${nights} active days \u00b7 ${grouped(yearTotal(profile))} commits \u00b7 ${repos.length} plants rooted`, { size: 6.4, fill: c.mute, spacing: 0.4 }));
    out.push(text(836, 204, "FIG. 0 \u00b7 THE GROWER", { size: 5.4, fill: c.leaf, spacing: 1.6, anchor: "end" }));
    return out;
  });
  return `${open(W, GLASS_ABOUT, `${name} specimen: ${clean(profile.bio, "no bio")}, ${clean(profile.location, "unlisted")}, ${langs.length} languages, ${repos.length} pinned repositories, ${nights} active days this year`)}${body.join("")}</svg>`;
}

function glassCard(spec, repo, index, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = glassColor(p);
  const name = clean(repo.name, "untitled");
  const lines = clampLines(clean(repo.description, "No description on this repository."), 232, 8.4, 2);
  const stars = Number(repo.stars) || 0;
  const forks = Number(repo.forks) || 0;
  // Height is the repo's real star count, on one fixed scale so the four cards
  // can be read against each other.
  const plantH = 26 + 42 * Math.min(1, Math.sqrt(stars / 60000));
  const body = [
    rect(0, 0, CARD_W, GLASS_CARD_H, c.field),
    rect(0.5, 0.5, CARD_W - 1, GLASS_CARD_H - 1, "none", `stroke="${c.rule}"`),
    rect(6.5, 6.5, CARD_W - 13, GLASS_CARD_H - 13, "none", `stroke="${c.ware}" stroke-width="0.8"`),
    text(16, 26, `PLANT 0${index + 1}`, { size: 6.2, fill: c.leaf, spacing: 2 }),
    text(16, 48, ellipsise(name, 240, 15).text, { size: 15, family: SERIF, weight: 700, fill: c.ink }),
  ];
  lines.forEach((row, i) => body.push(text(16, 66 + i * 11, row, { size: 8.4, fill: c.mute })));
  body.push(line(16, 94, 246, 94, c.dim, 'stroke-width="0.6"'));
  body.push(text(16, 112, `\u2605 ${formatCompact(stars)}`, { size: 9.4, family: SERIF, fill: c.ink }));
  body.push(text(94, 112, `${formatCompact(forks)} forks`, { size: 8, fill: c.mute }));
  body.push(text(16, 126, clean(repo.language, "mixed").toUpperCase(), { size: 6, fill: c.mute, spacing: 1.2 }));
  body.push(text(246, 126, clean(repo.pushedAt).slice(0, 10) || "undated", { size: 6, fill: c.mute, anchor: "end" }));
  body.push(text(16, 140, `${spec.noun} ${index + 1} of 4 \u00b7 height is its stars`, { size: 5.6, fill: c.leaf, spacing: 0.6 }));
  body.push(...glassPot(c, 332, 100, 44, 76, plantH, index));
  return `${open(CARD_W, GLASS_CARD_H, `${name}: ${spec.noun} ${index + 1}, ${clean(repo.language, "mixed")}, ${stars} stars, ${forks} forks, last push ${clean(repo.pushedAt).slice(0, 10) || "undated"}`)}${body.join("")}</svg>`;
}

function glassVarieties(spec, profile, variant, theme) {
  const all = langsOf(profile);
  const langs = all.slice(0, 6);
  const body = glassPanel(paletteOf(spec, variant, theme), GLASS_VARIETIES, "III", "THE VARIETIES", handleOf(profile), (c) => {
    const out = [text(44, 72, langs.length ? `${all.length} languages, by share of code` : "No languages on file",
      { size: 14, family: SERIF, weight: 700, fill: c.ink })];
    out.push(line(44, 84, 836, 84, c.dim, 'stroke-width="0.6"'));
    langs.forEach((l, i) => {
      const pct = pctOf(l, all);
      const y = 106 + i * 25;
      const tip = 240 + (pct / 100) * 572;
      out.push(text(44, y + 2.6, ellipsise(clean(l.name).toUpperCase(), 176, 7.4).text, { size: 7.4, fill: c.ink, spacing: 1.4 }));
      // A sown row: the soil line, then the stem the share grows to, with one leaf.
      out.push(line(240, y, 812, y, c.loam, 'stroke-width="2" opacity="0.9"'));
      out.push(line(240, y, tip, y, c.leaf, 'stroke-width="1.8"'));
      out.push(glassLeaf(c, tip, y, 8, -7), glassLeaf(c, tip, y, 7, 7));
      out.push(text(836, y + 3.6, `${pct}%`, { size: 10, family: SERIF, fill: c.ink, anchor: "end" }));
    });
    if (!langs.length) out.push(text(44, 130, "nothing sown yet", { size: 9, fill: c.mute }));
    out.push(line(44, 238, 836, 238, c.dim, 'stroke-width="0.6"'));
    out.push(text(44, 252, `${all.length} languages \u00b7 ${grouped(yearTotal(profile))} commits \u00b7 ${num(profile, "totalRepos")} repositories`, { size: 6.4, fill: c.mute, spacing: 0.4 }));
    out.push(text(836, 252, "ONE ROW PER VARIETY", { size: 5.4, fill: c.leaf, spacing: 1.6, anchor: "end" }));
    return out;
  });
  return `${open(W, GLASS_VARIETIES, `${spec.label} varieties: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

function glassYear(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const totals = weekTotals(profile);
  const sum = totals.reduce((a, b) => a + b, 0) || 1;
  const nights = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const peak = totals.length ? totals.indexOf(Math.max(...totals)) : -1;
  const peakTotal = peak >= 0 ? totals[peak] : 0;
  const CX = 236;
  const CY = 162;
  const R = 98;
  const body = glassPanel(p, GLASS_RINGS, "IV", "THE RINGS", handleOf(profile), (c) => {
    const out = [text(396, 72, `${grouped(yearTotal(profile))} commits across 26 weeks`, { size: 14, family: SERIF, weight: 700, fill: c.ink })];
    out.push(...glassRings(c, CX, CY, totals, R));
    // One tick per week, and five named ones outside the bark.
    const at = (i, r) => {
      const a = (i / 26) * Math.PI * 2 - Math.PI / 2;
      return [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
    };
    for (let i = 0; i < 26; i += 1) {
      const [x1, y1] = at(i, R);
      const [x2, y2] = at(i, R + (i % 4 ? 4 : 7));
      out.push(line(x1, y1, x2, y2, i % 4 ? c.dim : c.ware, `stroke-width="${i % 4 ? 0.5 : 0.7}"`));
    }
    // The bloom sits on the ring of the busiest week, at that week's angle. Its
    // note lives in the column, so it can never cross the rings.
    if (peakTotal > 0) {
      let acc = 0;
      for (let i = 0; i <= peak; i += 1) acc += totals[i];
      const [bx, by] = at(peak, R * 0.23 + R * 0.75 * (acc / sum));
      out.push(...glassBloom(c, bx, by, 1.7));
      out.push(text(396, 92, `IN BLOOM \u00b7 WEEK ${String(peak + 1).padStart(2, "0")} \u00b7 ${peakTotal} COMMITS`, { size: 5.6, fill: c.stamp, spacing: 1.2 }));
    }
    [
      ["CURRENT STREAK", `${num(profile, "streak")} days`],
      ["BEST STREAK", `${num(profile, "bestStreak")} days`],
      ["ACTIVE DAYS", String(nights)],
      ["THIS YEAR", grouped(yearTotal(profile))],
    ].forEach(([key, value], i) => out.push(...chartRow(c, 470, 836, 118 + i * 28, key, value)));
    out.push(text(470, 238, "one ring per week, thicker is busier", { size: 6.2, family: SERIF, fill: c.leaf }));
    out.push(line(44, 268, 836, 268, c.dim, 'stroke-width="0.6"'));
    out.push(text(44, 282, `26 weeks \u00b7 182 cells \u00b7 every cell a real day \u00b7 ${num(profile, "followers")} followers`, { size: 6.4, fill: c.mute, spacing: 0.4 }));
    out.push(text(836, 282, "ANNO 2026", { size: 5.4, fill: c.leaf, spacing: 1.8, anchor: "end" }));
    return out;
  });
  return `${open(W, GLASS_RINGS, `${spec.label} rings: 26 weeks, ${nights} active days, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${peakTotal} commits in the busiest week, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

function glassColophon(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = glassPanel(paletteOf(spec, variant, theme), GLASS_COLOPHON, "V", "THE COLOPHON", handle, (c) => {
    // A sprig, so the block that says where to find you still grows.
    const sprig = glassPlant(c, 74, 146, 78, 3, false).join("");
    const out = [`<g opacity="0.9">${sprig}</g>`];
    out.push(text(140, 70, `@${handle.toUpperCase()}`, { size: 7.2, fill: c.leaf, spacing: 2 }));
    out.push(text(140, 96, ellipsise(`github.com/${handle}`, 260, 15).text, { size: 15, family: SERIF, weight: 700, fill: c.ink }));
    out.push(text(140, 114, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`, { size: 8, fill: c.mute }));
    out.push(text(140, 134, `LAST PUSH \u00b7 ${last}`, { size: 5.6, fill: c.mute, spacing: 1.6 }));
    out.push(line(430, 58, 430, 140, c.dim, 'stroke-width="0.6"'));
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["PINNED", String(repos.length)],
      ["STARS", formatCompact(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => out.push(...chartRow(c, 470, 836, 70 + i * 24, key, value)));
    out.push(line(44, 156, 836, 156, c.dim, 'stroke-width="0.6"'));
    out.push(text(44, 170, "SOURCE \u00b7 THE PUBLIC GITHUB PROFILE", { size: 5.6, fill: c.mute, spacing: 1.6 }));
    out.push(text(836, 170, "GROWN, THEN MEASURED", { size: 5.4, fill: c.leaf, spacing: 1.8, anchor: "end" }));
    return out;
  });
  return `${open(W, GLASS_COLOPHON, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${repos.length} pinned repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * Gig flyer hero — a xeroxed punk handbill. One cream band torn along the
 * year's real weeks, the name pasted up as ransom bars, one red disc with
 * the tour date (the busiest week), the repositories as a lineup with the
 * most-starred act first, and the year again as 26 torn strips whose ink
 * runs with the density of each week.
 * ------------------------------------------------------------------ */
export const HERO_FLYER = 556;
const GIG_MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function gigColor(p) {
  const base = p.light
    ? { field: "#e9dfc8", ink: "#14100e", paper: "#f4ecd9", bar: "#14100e", barInk: "#efe6d2", red: "#c02a20", mute: "#5c5347", dim: "#b6a88c" }
    : { field: "#0d0a09", ink: "#f2ece0", paper: "#f2ece0", bar: "#f2ece0", barInk: "#0d0a09", red: "#e0392c", mute: "#a89e8e", dim: "#3a3330" };
  // A fixed print: the theme reaches the trim, not the ink.
  return { ...base, rule: p.rule, mark: mix(base.red, p.second, 0.4), stamp: mix(base.red, p.accent, 0.35) };
}

/** A cream band whose lower edge is torn along the year's 26 real weeks. */
function gigBand(w, lip, dip, totals, fill) {
  const n = 26;
  const step = w / n;
  const max = Math.max(1, ...(totals.length ? totals : [1]));
  const pts = [];
  for (let i = 0; i < n; i += 1) {
    const t = totals[i] ?? 0;
    pts.push([i * step + step * 0.55, lip + 2 + (t / max) * dip]);
    pts.push([(i + 1) * step, lip + (i % 2 ? 4 : 0)]);
  }
  const d = `M0 0H${w}V${lip}` + pts.reverse().map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join("") + "Z";
  return path(d, `fill="${fill}"`);
}

/** Bold text is wider than the regular widths textWidth measures. */
const gigBold = (value, size) => textWidth(value, size) * 1.08;

/** A pasted bar: a misregistered red copy under a flat one. */
function gigBar(c, x, y, w, h, fill, ink, body, size, spacing = -0.5, rotate = 0) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  return [
    rect(x + 3, y + 3, w, h, c.red, 'opacity="0.5"'),
    `<g${rotate ? ` transform="rotate(${rotate} ${cx} ${cy})"` : ""}>`,
    rect(x, y, w, h, fill),
    text(x + 14, cy + size * 0.35, body, { size, family: SANS, weight: 700, fill: ink, spacing }),
    "</g>",
  ].join("");
}

function flyerHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = gigColor(p);
  const name = nameOf(profile).toUpperCase();
  const handle = handleOf(profile);
  const totals = weekTotals(profile);
  // Headliner first: the bill is sorted by real star count.
  const repos = reposOf(profile).slice()
    .sort((a, b) => (Number(b.stars) || 0) - (Number(a.stars) || 0)).slice(0, 4);
  const peak = totals.length ? totals.indexOf(Math.max(...totals)) : -1;
  const peakTotal = peak >= 0 ? totals[peak] : 0;
  // The date is the busiest week, counted back from the newest real push date.
  const stamps = repos.map((repo) => Date.parse(clean(repo.pushedAt, ""))).filter((t) => !Number.isNaN(t));
  const peakDate = stamps.length && peak >= 0 ? new Date(Math.max(...stamps) - (25 - peak) * 7 * 86400000) : null;
  const H = HERO_FLYER;
  const body = [rect(0, 0, W, H, c.field), rect(0.5, 0.5, W - 1, H - 1, "none", `stroke="${c.rule}"`)];

  // The band, and the line that says whose night this is.
  // The band and its ink flip with the print, or light paper on light paper
  // leaves the top line unreadable.
  body.push(gigBand(W, 38, 16, totals, c.bar));
  body.push(text(30, 26, `@${handle.toUpperCase()} PRESENTS`, { size: 7.4, fill: c.barInk, spacing: 2.4 }));
  body.push(text(W - 30, 26, "A PUBLIC GITHUB PROFILE", { size: 6.4, fill: c.barInk, spacing: 2, anchor: "end" }));

  // The name, pasted up word by word.
  const words = name.split(/\s+/).filter(Boolean).slice(0, 3);
  const start = 84 + (3 - words.length) * 34;
  words.forEach((word, i) => {
    const body2 = ellipsise(word, 440, 46).text;
    const w = Math.min(520, gigBold(body2, 46) + 34);
    const fill = i === 1 ? c.red : c.bar;
    body.push(gigBar(c, 30, start + i * 68, w, 62, fill, i === 1 ? c.paper : c.barInk, body2, 46, -0.5, i % 2 ? 1.4 : -1.8));
  });
  const tag = `@${handle} \u00b7 ${clean(profile.location, "somewhere")}`.toUpperCase();
  body.push(gigBar(c, 30, start + words.length * 68 + 4, Math.min(520, gigBold(tag, 9.4) + 26), 24, c.red, c.paper, tag, 9.4, 1.2, 0));

  // The date, on one red disc.
  const DX = 716;
  const DY = 146;
  body.push(circle(DX, DY, 92, c.red));
  // The theme reaches the trim only: the disc's outer ring and the stamp.
  body.push(circle(DX, DY, 92, "none", `stroke="${c.stamp}" stroke-width="1.2"`));
  body.push(text(DX, 122, peakDate ? GIG_MONTHS[peakDate.getUTCMonth()] : "TOUR", { size: 20, family: SANS, weight: 700, fill: c.paper, spacing: 3, anchor: "middle" }));
  body.push(text(DX, 194, peakDate ? String(peakDate.getUTCDate()) : "TBA", { size: 72, family: SANS, weight: 700, fill: c.paper, spacing: -2, anchor: "middle" }));
  body.push(text(DX, 262, peakTotal > 0 ? `BUSIEST WEEK \u00b7 ${peakTotal} COMMITS` : "NO WEEK RECORDED", { size: 5.6, fill: c.mute, spacing: 1.6, anchor: "middle" }));

  // Four counters, pasted under the date.
  [
    ["REPOS", grouped(num(profile, "totalRepos"))],
    ["STARS", formatCompact(num(profile, "totalStars"))],
    ["THIS YEAR", grouped(yearTotal(profile))],
    ["FOLLOWERS", formatCompact(num(profile, "followers"))],
  ].forEach(([key, value], i) => {
    const x = 624 + (i % 2) * 122;
    const y = 306 + Math.floor(i / 2) * 38;
    body.push(text(x, y, value, { size: 17, family: SANS, weight: 700, fill: c.ink }));
    body.push(text(x, y + 11, key, { size: 5.4, fill: c.mute, spacing: 1.6 }));
  });

  // The lineup: most stars first, bar length from the star count.
  body.push(text(30, 328, "THE LINEUP", { size: 6.4, fill: c.red, spacing: 2.4 }));
  body.push(text(30 + textWidth("THE LINEUP", 6.4) + 40, 328, "HEADLINER FIRST \u00b7 BAR LENGTH IS STARS", { size: 5.4, fill: c.mute, spacing: 1.4 }));
  const topStars = Math.max(1, ...repos.map((repo) => Number(repo.stars) || 0));
  if (repos.length) {
    repos.forEach((repo, i) => {
      const stars = Number(repo.stars) || 0;
      const label = ellipsise(clean(repo.name, "untitled").toUpperCase(), 330, 13).text;
      const w = 150 + 330 * Math.sqrt(stars / topStars);
      body.push(gigBar(c, 30, 344 + i * 36, w, 28, i ? c.bar : c.red, i ? c.barInk : c.paper, label, 13, 1.4, 0));
      body.push(text(30 + w + 12, 362 + i * 36, `\u2605 ${formatCompact(stars)}`, { size: 8.6, family: SANS, fill: i ? c.ink : c.mute }));
    });
  } else {
    body.push(gigBar(c, 30, 344, 300, 28, c.bar, c.barInk, "NO SETS BOOKED", 13, 1.4, 0));
  }

  // The year, torn into 26 strips: ink runs with each week's density.
  const maxWeek = Math.max(1, ...totals);
  totals.forEach((t, i) => {
    const h = 3 + (t / maxWeek) * 28;
    body.push(rect(30 + i * 31.6, 528 - h, 25, h, c.bar, `opacity="${(0.28 + 0.72 * (t / maxWeek)).toFixed(2)}"`));
  });
  if (!totals.length) body.push(rect(30, 500, 820, 28, c.bar, 'opacity="0.2"'));

  // Foot of the bill.
  body.push(line(30, 534, W - 30, 534, c.dim, 'stroke-width="0.6"'));
  body.push(text(30, 548, `${repos.length} acts \u00b7 ${yearTotal(profile)} commits this year \u00b7 github.com/${handle}`, { size: 6.4, fill: c.mute, spacing: 0.6 }));
  // Letter tracking is not in textWidth, so the stamp carries it in its width.
  const stampW = textWidth("ADMIT ONE", 6.4) + 9 * 2 + 24;
  body.push(rect(W - 30 - stampW, 538, stampW, 14, c.red, 'opacity="0.9"'));
  body.push(text(W - 30 - stampW / 2, 548, "ADMIT ONE", { size: 6.4, fill: c.paper, spacing: 2, anchor: "middle" }));

  const aria = `${nameOf(profile)}: ${spec.label} \u2014 ${repos.length} acts on the bill, `
    + `${yearTotal(profile)} contributions this year, busiest week ${peakTotal} commits`
    + `${peakDate ? `, date ${GIG_MONTHS[peakDate.getUTCMonth()]} ${peakDate.getUTCDate()}` : ""}, `
    + `${num(profile, "totalRepos")} repositories, ${num(profile, "totalStars")} stars, ${num(profile, "followers")} followers`;
  return `${open(W, H, aria)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * Gig flyer panels — the hero's sheet: one black field, a torn band at the
 * top carrying the plate label, pasted bars with a misregistered red copy,
 * one red mass per panel, caps only for small labels. Static throughout.
 * ------------------------------------------------------------------ */
const GIG_ABOUT = 226;
const GIG_CARD_H = 150;
const GIG_GEAR = 268;
const GIG_WALL = 300;
const GIG_DOOR = 190;

function gigPanel(p, H, label, handle, profile, draw) {
  const c = gigColor(p);
  const totals = weekTotals(profile);
  const body = [
    rect(0, 0, W, H, c.field),
    rect(0.5, 0.5, W - 1, H - 1, "none", `stroke="${c.rule}"`),
    gigBand(W, 26, 10, totals, c.bar),
    rect(0, 0, 3, H, c.mark),
    text(PAD, 19, label, { size: 6.2, fill: c.barInk, spacing: 2.2 }),
    text(W - PAD, 19, `github.com/${handle}`, { size: 5.8, fill: c.barInk, spacing: 1.2, anchor: "end" }),
  ];
  body.push(...draw(c));
  return body;
}

function gigHandbill(spec, profile, variant, theme) {
  const name = nameOf(profile).toUpperCase();
  const handle = handleOf(profile);
  const langs = langsOf(profile);
  const repos = reposOf(profile);
  const nights = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const bio = clampLines(clean(profile.bio, "No statement on file."), 300, 9, 2);
  const body = gigPanel(paletteOf(spec, variant, theme), GIG_ABOUT, "PLATE II \u00b7 THE HANDBILL", handle, profile, (c) => {
    const out = [];
    const head = ellipsise(name, 440, 28).text;
    out.push(gigBar(c, PAD, 52, Math.min(520, gigBold(head, 28) + 30), 40, c.bar, c.barInk, head, 28, -0.4, -1));
    out.push(text(PAD, 110, `@${handle} \u00b7 ${clean(profile.location, "somewhere")}`.toUpperCase(), { size: 7.6, fill: c.mute, spacing: 1.4 }));
    bio.forEach((row, i) => out.push(text(PAD, 130 + i * 13, row, { size: 9, fill: c.ink })));
    const top = repos.slice().sort((a, b) => (Number(b.stars) || 0) - (Number(a.stars) || 0))[0];
    out.push(text(PAD, 164, `HEADLINER \u00b7 ${clean(top?.name, "none booked").toUpperCase()}`, { size: 6, fill: c.red, spacing: 1.6 }));
    // Tracking is not in textWidth: the bar carries one point per letter more.
    const strip = `${langs.length} LANGUAGES \u00b7 ${repos.length} ACTS \u00b7 ${clean(profile.company, "independent")}`.toUpperCase();
    out.push(gigBar(c, PAD, 176, Math.min(470, gigBold(strip, 9) + strip.length + 26), 22, c.red, c.paper, strip, 9, 1, 0));

    out.push(line(548, 52, 548, 186, c.dim, 'stroke-width="0.6"'));
    out.push(text(570, 64, "THE SMALL PRINT", { size: 5.8, fill: c.red, spacing: 2 }));
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["THIS YEAR", grouped(yearTotal(profile))],
      ["ACTIVE DAYS", String(nights)],
    ].forEach(([key, value], i) => {
      const x = 570 + (i % 2) * 140;
      const y = 100 + Math.floor(i / 2) * 46;
      out.push(text(x, y, value, { size: 20, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, y + 12, key, { size: 5.4, fill: c.mute, spacing: 1.6 }));
    });
    out.push(text(570, 180, `LAST PUSH \u00b7 ${clean(repos[0]?.pushedAt).slice(0, 10) || "undated"}`, { size: 5.6, fill: c.mute, spacing: 1.4 }));
    out.push(text(846, 180, `${grouped(yearTotal(profile))} COMMITS`, { size: 5.6, fill: c.mute, spacing: 1.4, anchor: "end" }));
    return out;
  });
  return `${open(W, GIG_ABOUT, `${nameOf(profile)} handbill: ${clean(profile.bio, "no bio")}, ${clean(profile.location, "unlisted")}, ${langs.length} languages, ${repos.length} acts, ${nights} active days this year`)}${body.join("")}</svg>`;
}

function gigCard(spec, repo, index, variant, theme) {
  const c = gigColor(paletteOf(spec, variant, theme));
  const name = ellipsise(clean(repo.name, "untitled").toUpperCase(), 230, 16).text;
  const lines = clampLines(clean(repo.description, "No description on this repository."), 236, 8.4, 2);
  const stars = Number(repo.stars) || 0;
  const forks = Number(repo.forks) || 0;
  const body = [
    rect(0, 0, CARD_W, GIG_CARD_H, c.field),
    rect(0.5, 0.5, CARD_W - 1, GIG_CARD_H - 1, "none", `stroke="${c.rule}"`),
    rect(0, 0, 5, GIG_CARD_H, c.mark),
    rect(14, 12, 48, 15, c.red, 'opacity="0.92"'),
    text(38, 22.4, `ACT 0${index + 1}`, { size: 5.8, fill: c.paper, spacing: 1.2, anchor: "middle" }),
    text(70, 22, `${clean(repo.language, "mixed").toUpperCase()} \u00b7 ${clean(repo.pushedAt).slice(0, 10) || "undated"}`, { size: 5.6, fill: c.mute, spacing: 1.2 }),
    gigBar(c, 14, 34, Math.min(392, gigBold(name, 16) + 26), 28, c.bar, c.barInk, name, 16, 0.6, index % 2 ? 1 : -1),
  ];
  lines.forEach((row, i) => body.push(text(14, 80 + i * 11, row, { size: 8.4, fill: c.mute })));
  body.push(line(14, 106, CARD_W - 14, 106, c.dim, 'stroke-width="0.6"'));
  body.push(text(14, 122, `\u2605 ${formatCompact(stars)}`, { size: 10, family: SANS, weight: 700, fill: c.ink }));
  body.push(text(96, 122, `${formatCompact(forks)} FORKS`, { size: 7.2, fill: c.mute, spacing: 0.8 }));
  body.push(text(CARD_W - 14, 122, `${spec.noun} ${index + 1} of 4`, { size: 5.6, fill: c.mute, spacing: 1.2, anchor: "end" }));
  // The act's weight, pasted at the foot: the bar is its real star count.
  // The act's weight, pasted at the foot: the bar is its real star count. Red
  // on every card, so the rail never claims a headliner by position.
  body.push(rect(14, 132, 110 + 262 * Math.min(1, Math.sqrt(stars / 60000)), 9, c.red, 'opacity="0.92"'));
  return `${open(CARD_W, GIG_CARD_H, `${clean(repo.name, "untitled")}: ${spec.noun} ${index + 1}, ${clean(repo.language, "mixed")}, ${stars} stars, ${forks} forks, last push ${clean(repo.pushedAt).slice(0, 10) || "undated"}`)}${body.join("")}</svg>`;
}

function gigGear(spec, profile, variant, theme) {
  const all = langsOf(profile);
  const langs = all.slice(0, 6);
  const handle = handleOf(profile);
  const body = gigPanel(paletteOf(spec, variant, theme), GIG_GEAR, "PLATE III \u00b7 THE GEAR", handle, profile, (c) => {
    const out = [text(30, 72, langs.length ? `${all.length} LANGUAGES IN THE VAN` : "NO GEAR LOADED", { size: 15, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 })];
    out.push(line(30, 84, 846, 84, c.dim, 'stroke-width="0.6"'));
    langs.forEach((l, i) => {
      const pct = pctOf(l, all);
      const y = 100 + i * 25;
      const label = ellipsise(clean(l.name).toUpperCase(), 170, 11).text;
      const w = 140 + (pct / 100) * 480;
      out.push(gigBar(c, 30, y, w, 21, i ? c.bar : c.red, i ? c.barInk : c.paper, label, 11, 0.6, 0));
      out.push(text(846, y + 15, `${pct}%`, { size: 12, family: SANS, weight: 700, fill: i === 0 ? c.red : c.ink, anchor: "end" }));
    });
    out.push(line(30, 246, 846, 246, c.dim, 'stroke-width="0.6"'));
    out.push(text(30, 258, `${all.length} LANGUAGES \u00b7 ${grouped(yearTotal(profile))} COMMITS \u00b7 BAR LENGTH IS SHARE OF CODE`, { size: 5.8, fill: c.mute, spacing: 1.2 }));
    return out;
  });
  return `${open(W, GIG_GEAR, `${spec.label} gear: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

function gigWall(spec, profile, variant, theme) {
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const nights = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const peak = totals.length ? totals.indexOf(Math.max(...totals)) : -1;
  const peakTotal = peak >= 0 ? totals[peak] : 0;
  const body = gigPanel(paletteOf(spec, variant, theme), GIG_WALL, "PLATE IV \u00b7 THE YEAR WALL", handleOf(profile), profile, (c) => {
    const out = [text(30, 72, `${grouped(yearTotal(profile))} COMMITS, 26 WEEKS ON THE WALL`, { size: 15, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 })];
    if (peakTotal > 0) out.push(text(846, 72, `BUSIEST WEEK \u00b7 ${peakTotal} COMMITS`, { size: 5.8, fill: c.red, spacing: 1.6, anchor: "end" }));
    // One torn sheet per week: height and ink both follow that week's commits.
    totals.forEach((t, i) => {
      const h = 8 + (t / max) * 138;
      const x = 30 + i * 31.4;
      out.push(rect(x, 240 - h, 25, h, i === peak ? c.red : c.bar, `opacity="${i === peak ? 1 : (0.35 + 0.65 * (t / max)).toFixed(2)}"`));
    });
    if (!totals.length) out.push(text(30, 180, "NOTHING PASTED ON THE WALL YET", { size: 8, fill: c.mute, spacing: 1.6 }));
    out.push(line(30, 240, 846, 240, c.dim, 'stroke-width="0.6"'));
    [
      ["CURRENT STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["ACTIVE DAYS", String(nights)],
      ["THIS YEAR", grouped(yearTotal(profile))],
    ].forEach(([key, value], i) => {
      const x = 30 + i * 206;
      out.push(text(x, 268, value, { size: 17, family: SANS, weight: 700, fill: i === 3 ? c.red : c.ink }));
      out.push(text(x, 280, key, { size: 5.4, fill: c.mute, spacing: 1.6 }));
    });
    return out;
  });
  return `${open(W, GIG_WALL, `${spec.label} year wall: 26 weeks, ${nights} active days, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${peakTotal} commits in the busiest week, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

function gigDoor(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = gigPanel(paletteOf(spec, variant, theme), GIG_DOOR, "PLATE V \u00b7 THE DOOR", handle, profile, (c) => {
    const out = [text(30, 62, "ON THE DOOR", { size: 5.8, fill: c.red, spacing: 2.2 })];
    const line1 = ellipsise(`github.com/${handle}`, 420, 22).text;
    out.push(gigBar(c, 30, 72, Math.min(460, gigBold(line1, 22) + 28), 34, c.bar, c.barInk, line1, 22, -0.2, -1));
    out.push(text(30, 126, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`.toUpperCase(), { size: 7.6, fill: c.mute, spacing: 1.2 }));
    out.push(text(30, 142, `DOORS \u00b7 ${grouped(yearTotal(profile))} COMMITS \u00b7 LAST PUSH ${last}`, { size: 5.8, fill: c.mute, spacing: 1.4 }));
    out.push(line(520, 58, 520, 150, c.dim, 'stroke-width="0.6"'));
    [
      ["COVER \u00b7 FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["ACTS \u00b7 PINNED", String(repos.length)],
      ["STARS", formatCompact(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const y = 74 + i * 24;
      out.push(text(546, y, key, { size: 5.6, fill: c.mute, spacing: 1.4 }));
      out.push(text(846, y, value, { size: 14, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
      out.push(line(546, y + 7, 846, y + 7, c.dim, 'stroke-width="0.4" opacity="0.7"'));
    });
    out.push(text(30, 172, "SOURCE \u00b7 THE PUBLIC GITHUB PROFILE", { size: 5.6, fill: c.mute, spacing: 1.6 }));
    out.push(rect(700, 160, 146, 16, c.stamp, 'opacity="0.95"'));
    out.push(text(773, 171.5, "ADMIT ONE", { size: 7, fill: c.paper, spacing: 2.6, anchor: "middle" }));
    return out;
  });
  return `${open(W, GIG_DOOR, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${repos.length} pinned repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * Battle jacket hero — a denim vest seen from the back. One sewn patch per
 * pinned repo, the patch's size its real star count; the top project gets the
 * big back patch. One stud on the hem for every week you worked, so an idle
 * year is a plain hem. Denim is a woven ground, not a gradient.
 * ------------------------------------------------------------------ */
export const HERO_VEST = 560;
const VEST_PATH = "M220 104Q220 76 248 76H396L440 118L484 76H632Q660 76 660 104Q672 240 664 330Q656 420 662 446Q662 470 634 470H286Q258 470 258 446Q264 420 256 330Q248 240 260 104Z";

function vestColor(p) {
  const base = p.light
    ? { wall: "#d8d1c2", denim: "#8eaac6", denimLit: "#9db6cf", denimDark: "#6f8aa4", seam: "#63799a", stitch: "#f1e8d4",
      patch: "#15171a", patchInk: "#f0ebdd", mute: "#4c5563", dim: "#9aa4a2", red: "#a8342a", stud: "#c3c8cd", ink: "#15171a", thread: "#546d88" }
    : { wall: "#14161a", denim: "#3d5977", denimLit: "#48698c", denimDark: "#2a3f56", seam: "#22334a", stitch: "#cdbf9e",
      patch: "#0c0e11", patchInk: "#e8e2d4", mute: "#8b95a4", dim: "#3a4655", red: "#b03a2e", stud: "#9aa2ad", ink: "#ece7dc", thread: "#cdbf9e" };
  return { ...base, rule: p.rule, mark: mix(base.denimDark, p.second, 0.35), stamp: mix(base.red, p.accent, 0.3) };
}

/** One sewn patch: the print on a fabric square, stitched round the edge. */
function vestPatch(c, x, y, w, h, rotate, repo) {
  const name = ellipsise(clean(repo.name, "untitled").toUpperCase(), w - 18, 10).text;
  const stars = formatCompact(Number(repo.stars) || 0);
  return `<g transform="rotate(${rotate} ${x + w / 2} ${y + h / 2})">`
    + rect(x + 3, y + 4, w, h, "#000000", 'opacity="0.3"')
    + rect(x, y, w, h, c.patch)
    + rect(x + 4.5, y + 4.5, w - 9, h - 9, "none", `stroke="${c.stitch}" stroke-width="0.9" stroke-dasharray="4 3"`)
    + text(x + 9, y + h / 2, name, { size: 10, family: SANS, weight: 700, fill: c.patchInk, spacing: 0.3 })
    + text(x + 9, y + h / 2 + 14, `\u2605 ${stars}`, { size: 7, family: SANS, fill: c.red })
    + "</g>";
}

/** A metal stud: one disc and one flat highlight. */
function vestStud(c, x, y) {
  return [circle(x, y, 3.4, c.stud), circle(x, y, 1.5, c.denimDark, 'opacity="0.75"'),
    line(x - 2.4, y - 1.4, x + 1.4, y - 1.4, "#ffffff", 'stroke-width="0.6" opacity="0.35"')].join("");
}

function vestHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = vestColor(p);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const totals = weekTotals(profile);
  const repos = reposOf(profile).slice()
    .sort((a, b) => (Number(b.stars) || 0) - (Number(a.stars) || 0));
  const back = repos[0];
  const sides = repos.slice(1, 4);
  const worked = totals.filter((t) => t > 0).length;
  const H = HERO_VEST;
  const body = [rect(0, 0, W, H, c.wall), rect(0.5, 0.5, W - 1, H - 1, "none", `stroke="${c.rule}"`)];
  body.push(text(PAD, 30, "PLATE I \u00b7 THE BACK OF THE JACKET", { size: 6.4, fill: c.mute, spacing: 2.2 }));
  body.push(text(W - PAD, 30, `github.com/${handle}`, { size: 6.4, fill: c.mute, spacing: 1.2, anchor: "end" }));

  // The vest: denim, a woven ground, seams and a hem band.
  body.push(`<defs><clipPath id="vj-vest"><path d="${VEST_PATH}"/></clipPath>
    <pattern id="vj-weave" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="6" stroke="${c.denimDark}" stroke-width="0.8" opacity="0.22"/>
      <line x1="0" y1="3" x2="6" y2="3" stroke="${c.denimLit}" stroke-width="0.6" opacity="0.16"/>
    </pattern></defs>`);
  body.push(path(VEST_PATH, `fill="${c.denim}" stroke="${c.seam}" stroke-width="1.2"`));
  body.push(`<g clip-path="url(#vj-vest)">${rect(220, 60, 460, 420, "url(#vj-weave)")}`
    + `${rect(220, 60, 92, 420, c.denimDark, 'opacity="0.2"')}${rect(588, 60, 92, 420, c.denimDark, 'opacity="0.2"')}`
    + `${rect(220, 76, 460, 28, c.denimDark, 'opacity="0.4"')}`
    + `${rect(220, 434, 460, 36, c.denimDark, 'opacity="0.65"')}</g>`);

  // Seams: the yoke across the shoulders, the two armholes, the hem stitch.
  // They are clipped to the vest, or their ends hang on the wall.
  body.push(`<g clip-path="url(#vj-vest)">`
    + line(230, 172, 670, 172, c.stitch, 'stroke-width="1" stroke-dasharray="5 4" opacity="0.75"')
    + line(230, 176, 670, 176, c.seam, 'stroke-width="0.6" opacity="0.7"')
    + path("M262 112Q246 200 258 300Q264 380 256 442", `fill="none" stroke="${c.stitch}" stroke-width="1" stroke-dasharray="4 4" opacity="0.5"`)
    + path("M658 112Q674 200 662 300Q656 380 664 442", `fill="none" stroke="${c.stitch}" stroke-width="1" stroke-dasharray="4 4" opacity="0.5"`)
    + line(230, 434, 670, 434, c.stitch, 'stroke-width="1" stroke-dasharray="5 4" opacity="0.85"')
    + "</g>");

  // Name patch on the yoke, under the collar notch.
  body.push(rect(360, 121, 168, 46, "#000000", 'opacity="0.32"'));
  body.push(rect(357, 118, 168, 46, c.patch));
  body.push(rect(362, 123, 158, 36, "none", `stroke="${c.stitch}" stroke-width="0.9" stroke-dasharray="4 3"`));
  body.push(text(438, 137, ellipsise(name.toUpperCase(), 152, 16).text, { size: 16, family: SERIF, weight: 700, fill: c.patchInk, anchor: "middle", spacing: 0.6 }));
  body.push(text(438, 152, `@${handle.toUpperCase()} \u00b7 ${clean(profile.location, "SOMEWHERE").toUpperCase()}`, { size: 5.6, fill: c.red, spacing: 1.4, anchor: "middle" }));

  // The back patch: the top project, big, with its real numbers.
  const BX = 336;
  const BY = 184;
  const BW = 208;
  const BH = 212;
  body.push(rect(BX + 4, BY + 5, BW, BH, "#000000", 'opacity="0.34"'));
  body.push(rect(BX, BY, BW, BH, c.patch));
  body.push(rect(BX + 5.5, BY + 5.5, BW - 11, BH - 11, "none", `stroke="${c.stitch}" stroke-width="1" stroke-dasharray="5 3"`));
  body.push(rect(BX + 12, BY + 12, BW - 24, BH - 24, "none", `stroke="${c.red}" stroke-width="0.7" opacity="0.8"`));
  if (back) {
    const stars = Number(back.stars) || 0;
    const lines = clampLines(clean(back.description, "No description on this repository."), BW - 36, 7.4, 2);
    body.push(text(BX + BW / 2, BY + 28, "TOP PROJECT", { size: 5.4, fill: c.red, spacing: 2, anchor: "middle" }));
    const title = clampLines(clean(back.name, "untitled").toUpperCase(), BW - 34, 19, 2);
    title.forEach((row, i) => body.push(text(BX + BW / 2, BY + 54 + i * 22, row, { size: 19, family: SERIF, weight: 700, fill: c.patchInk, anchor: "middle", spacing: 0.4 })));
    lines.forEach((row, i) => body.push(text(BX + BW / 2, BY + 100 + i * 11, row, { size: 7.4, fill: c.mute, anchor: "middle" })));
    body.push(line(BX + 34, BY + 124, BX + BW - 34, BY + 124, c.stitch, 'stroke-width="0.6" opacity="0.7"'));
    body.push(text(BX + BW / 2, BY + 150, `\u2605 ${formatCompact(stars)}`, { size: 18, family: SANS, weight: 700, fill: c.patchInk, anchor: "middle" }));
    body.push(text(BX + BW / 2, BY + 168, `${formatCompact(Number(back.forks) || 0)} FORKS \u00b7 ${clean(back.language, "MIXED").toUpperCase()}`, { size: 6, fill: c.red, spacing: 1.4, anchor: "middle" }));
    body.push(text(BX + BW / 2, BY + 188, `PATCH 1 OF ${repos.length}`, { size: 5.4, fill: c.mute, spacing: 1.6, anchor: "middle" }));
  } else {
    body.push(text(BX + BW / 2, BY + BH / 2, "NO PATCHES SEWN", { size: 7, fill: c.mute, spacing: 2, anchor: "middle" }));
  }

  // The other patches, sized by their stars, and one round badge for the year.
  const slots = [[246, 186, -4], [548, 186, 3.5], [246, 300, 2]];
  const topStars = Math.max(1, ...repos.map((r) => Number(r.stars) || 0));
  sides.forEach((repo, i) => {
    const [x, y, rotate] = slots[i];
    const w = 78 + 20 * Math.sqrt((Number(repo.stars) || 0) / topStars);
    body.push(vestPatch(c, x, y, w, 52, rotate, repo));
  });
  body.push(circle(598, 330, 36, c.patch));
  body.push(circle(598, 330, 31.5, "none", `stroke="${c.stamp}" stroke-width="1.4" stroke-dasharray="4 3"`));
  body.push(text(598, 324, grouped(yearTotal(profile)), { size: 14, family: SANS, weight: 700, fill: c.patchInk, anchor: "middle" }));
  body.push(text(598, 335, "COMMITS", { size: 5.2, fill: c.red, spacing: 1.4, anchor: "middle" }));
  body.push(text(598, 344, "2026", { size: 5.2, fill: c.mute, spacing: 1.4, anchor: "middle" }));

  // One stud per week you worked: an idle year is a plain hem.
  totals.forEach((t, i) => {
    if (t > 0) body.push(vestStud(c, 264 + i * 15.4, 452));
  });

  // Numbers under the jacket, on the wall.
  body.push(line(PAD, 490, W - PAD, 490, c.rule, 'stroke-width="0.6"'));
  [
    ["REPOS", grouped(num(profile, "totalRepos"))],
    ["STARS", formatCompact(num(profile, "totalStars"))],
    ["THIS YEAR", grouped(yearTotal(profile))],
    ["FOLLOWERS", formatCompact(num(profile, "followers"))],
  ].forEach(([key, value], i) => {
    const x = PAD + i * 208;
    body.push(text(x, 516, value, { size: 18, family: SANS, weight: 700, fill: c.ink }));
    body.push(text(x, 528, key, { size: 5.4, fill: c.mute, spacing: 1.6 }));
  });
  body.push(text(PAD, 546, `${worked} studs \u00b7 one for every week you worked \u00b7 ${repos.length} patches sewn`, { size: 5.8, fill: c.mute, spacing: 0.8 }));
  body.push(text(W - PAD, 546, "SEWN, THEN MEASURED", { size: 5.4, fill: c.mute, spacing: 1.8, anchor: "end" }));

  const aria = `${name}: ${spec.label} \u2014 ${repos.length} patches, top project ${clean(back?.name, "none")} with ${Number(back?.stars) || 0} stars, `
    + `${yearTotal(profile)} contributions this year, ${worked} active weeks, ${num(profile, "totalRepos")} repositories, `
    + `${num(profile, "totalStars")} stars, ${num(profile, "followers")} followers`;
  return `${open(W, H, aria)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * Battle jacket panels — the same denim slab as the hero, stitched round the
 * edge, with a woven label tag. Patches are dark cloth with a stitched border.
 * Static throughout.
 * ------------------------------------------------------------------ */
const VEST_ABOUT = 226;
const VEST_CARD_H = 150;
const VEST_THREADS = 268;
const VEST_WEAR = 300;
const VEST_COLLAR = 190;

function vestPanel(p, H, tag, handle, draw) {
  const c = vestColor(p);
  const body = [
    rect(0, 0, W, H, c.wall),
    rect(0.5, 0.5, W - 1, H - 1, "none", `stroke="${c.rule}"`),
    `<defs><pattern id="vp-weave" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="6" stroke="${c.denimDark}" stroke-width="0.8" opacity="0.2"/>
    </pattern></defs>`,
    rect(24, 40, W - 48, H - 64, c.denim, 'rx="6"'),
    rect(24, 40, W - 48, H - 64, "url(#vp-weave)", 'rx="6"'),
    rect(36, 52, W - 72, H - 88, "none", `stroke="${c.thread}" stroke-width="1" stroke-dasharray="5 4" opacity="0.8"`),
    // A woven label, a colour tab and one selvedge stitch carry the theme, the
    // way a real jacket's label thread does not match the cloth.
    rect(48, 52, textWidth(tag, 6) + 24, 18, c.patch),
    rect(48, 52, 3, 18, c.mark),
    text(60, 64, tag, { size: 6, fill: c.patchInk, spacing: 2 }),
    line(48, H - 30, W - 48, H - 30, c.stamp, 'stroke-width="1.4" opacity="0.85"'),
    text(W - 48, 64, `github.com/${handle}`, { size: 5.6, fill: c.ink, spacing: 1.2, anchor: "end" }),
  ];
  body.push(...draw(c));
  return body;
}

/** The wearer's face, sewn in a frame. Without a photo grid it shows initials. */
function vestFace(c, profile, x, y, size) {
  const grid = Array.isArray(profile?.avatarGrid) ? profile.avatarGrid : null;
  const initials = nameOf(profile).split(/\s+/).map((word) => word[0] || "").join("").slice(0, 2).toUpperCase();
  const inner = grid
    ? mosaic(grid, { x, y, cell: size / 28, clipId: "vp-face" })
    : rect(x, y, size, size, c.denimLit) + text(x + size / 2, y + size / 2 + size * 0.12, initials, { size: size * 0.34, family: SERIF, weight: 700, fill: c.patchInk, anchor: "middle" });
  return [
    rect(x - 6, y - 6, size + 12, size + 12, c.patch),
    `<defs><clipPath id="vp-face"><rect x="${x}" y="${y}" width="${size}" height="${size}"/></clipPath></defs>`,
    `<g clip-path="url(#vp-face)">${inner}</g>`,
    rect(x, y, size, size, "none", `stroke="${c.stitch}" stroke-width="1" stroke-dasharray="4 3"`),
  ];
}

function vestLining(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const langs = langsOf(profile);
  const repos = reposOf(profile);
  const nights = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const bio = clampLines(clean(profile.bio, "No statement on file."), 300, 9, 2);
  const body = vestPanel(paletteOf(spec, variant, theme), VEST_ABOUT, "PLATE II \u00b7 THE LINING", handle, (c) => {
    const out = [...vestFace(c, profile, 60, 72, 88)];
    out.push(text(176, 84, ellipsise(nameOf(profile), 300, 20).text, { size: 20, family: SERIF, weight: 700, fill: c.ink }));
    out.push(text(176, 100, `@${handle} \u00b7 ${clean(profile.location, "somewhere")}`, { size: 7.4, fill: c.ink, spacing: 0.8, opacity: 0.85 }));
    bio.forEach((row, i) => out.push(text(176, 120 + i * 12, row, { size: 9, fill: c.ink })));
    out.push(text(176, 150, `${clean(profile.company, "independent")} \u00b7 ${langs.length} languages \u00b7 ${repos.length} patches`, { size: 7, fill: c.ink, opacity: 0.85 }));
    out.push(text(176, 168, "Every patch on the back is a real repository.", { size: 7.4, family: SERIF, fill: c.red }));
    out.push(text(56, 182, "THE WEARER", { size: 5.2, fill: c.ink, spacing: 1.6, opacity: 0.8 }));

    out.push(line(566, 76, 566, 172, c.thread, 'stroke-width="1" stroke-dasharray="5 4" opacity="0.7"'));
    out.push(text(586, 76, "WORN SINCE", { size: 5.4, fill: c.ink, spacing: 1.8, opacity: 0.85 }));
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["THIS YEAR", grouped(yearTotal(profile))],
      ["ACTIVE DAYS", String(nights)],
    ].forEach(([key, value], i) => {
      const x = 586 + (i % 2) * 128;
      const y = 104 + Math.floor(i / 2) * 42;
      out.push(text(x, y, value, { size: 17, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, y + 11, key, { size: 5.2, fill: c.ink, spacing: 1.5, opacity: 0.8 }));
    });
    return out;
  });
  return `${open(W, VEST_ABOUT, `${nameOf(profile)} lining: ${clean(profile.bio, "no bio")}, ${clean(profile.location, "unlisted")}, ${langs.length} languages, ${repos.length} patches, ${nights} active days this year`)}${body.join("")}</svg>`;
}

function vestCard(spec, repo, index, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = vestColor(p);
  const name = ellipsise(clean(repo.name, "untitled").toUpperCase(), 350, 16).text;
  const lines = clampLines(clean(repo.description, "No description on this repository."), 356, 8.4, 2);
  const stars = Number(repo.stars) || 0;
  const forks = Number(repo.forks) || 0;
  const body = [
    rect(0, 0, CARD_W, VEST_CARD_H, c.denim),
    `<defs><pattern id="vc-weave" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="6" stroke="${c.denimDark}" stroke-width="0.8" opacity="0.2"/>
    </pattern></defs>`,
    rect(0, 0, CARD_W, VEST_CARD_H, "url(#vc-weave)"),
    rect(10, 10, CARD_W - 20, VEST_CARD_H - 20, c.patch),
    rect(16.5, 16.5, CARD_W - 33, VEST_CARD_H - 33, "none", `stroke="${c.stitch}" stroke-width="0.9" stroke-dasharray="4 3"`),
    text(26, 34, `PATCH 0${index + 1}`, { size: 5.6, fill: c.red, spacing: 1.8 }),
    text(26, 56, name, { size: 16, family: SANS, weight: 700, fill: c.patchInk, spacing: 0.3 }),
  ];
  lines.forEach((row, i) => body.push(text(26, 74 + i * 11, row, { size: 8.4, fill: c.mute })));
  body.push(line(26, 100, CARD_W - 26, 100, c.stitch, 'stroke-width="0.6" stroke-dasharray="4 3" opacity="0.6"'));
  body.push(text(26, 118, `\u2605 ${formatCompact(stars)}`, { size: 10, family: SANS, weight: 700, fill: c.patchInk }));
  body.push(text(104, 118, `${formatCompact(forks)} FORKS`, { size: 7, fill: c.mute, spacing: 0.8 }));
  body.push(text(26, 126, `${clean(repo.language, "mixed").toUpperCase()} \u00b7 ${clean(repo.pushedAt).slice(0, 10) || "undated"}`, { size: 5.6, fill: c.mute, spacing: 1.2 }));
  body.push(text(CARD_W - 26, 126, `${spec.noun} ${index + 1} of 4`, { size: 5.4, fill: c.mute, spacing: 1.2, anchor: "end" }));
  return `${open(CARD_W, VEST_CARD_H, `${clean(repo.name, "untitled")}: ${spec.noun} ${index + 1}, ${clean(repo.language, "mixed")}, ${stars} stars, ${forks} forks, last push ${clean(repo.pushedAt).slice(0, 10) || "undated"}`)}${body.join("")}</svg>`;
}

function vestThreads(spec, profile, variant, theme) {
  const all = langsOf(profile);
  const langs = all.slice(0, 6);
  const handle = handleOf(profile);
  const body = vestPanel(paletteOf(spec, variant, theme), VEST_THREADS, "PLATE III \u00b7 THE THREADS", handle, (c) => {
    const out = [text(48, 94, langs.length ? `${all.length} LANGUAGES ON THE REEL` : "NO THREADS ON THE REEL", { size: 14, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 })];
    out.push(line(48, 104, W - 48, 104, c.thread, 'stroke-width="0.8" stroke-dasharray="5 4" opacity="0.8"'));
    langs.forEach((l, i) => {
      const pct = pctOf(l, all);
      const y = 122 + i * 19;
      const end = 248 + (pct / 100) * 520;
      const tone = i === 0 ? c.red : i % 2 ? c.thread : c.denimLit;
      out.push(text(48, y + 3, ellipsise(clean(l.name).toUpperCase(), 180, 7.2).text, { size: 7.2, fill: c.ink, spacing: 1.2 }));
      out.push(line(248, y, end, y, tone, 'stroke-width="2.2" stroke-dasharray="7 5"'));
      out.push(path(`M${end.toFixed(1)} ${y - 3}l7 3-7 3Z`, `fill="${tone}"`));
      out.push(text(W - 48, y + 3.4, `${pct}%`, { size: 10, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
    });
    if (!langs.length) out.push(text(48, 140, "nothing on the reel yet", { size: 9, fill: c.ink }));
    out.push(text(48, 226, `${all.length} LANGUAGES \u00b7 ${grouped(yearTotal(profile))} COMMITS \u00b7 THREAD LENGTH IS SHARE OF CODE`, { size: 5.6, fill: c.ink, spacing: 1.2, opacity: 0.85 }));
    return out;
  });
  return `${open(W, VEST_THREADS, `${spec.label} threads: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

function vestWear(spec, profile, variant, theme) {
  const totals = weekTotals(profile);
  const max = Math.max(1, ...totals);
  const nights = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const peak = totals.length ? totals.indexOf(Math.max(...totals)) : -1;
  const peakTotal = peak >= 0 ? totals[peak] : 0;
  const body = vestPanel(paletteOf(spec, variant, theme), VEST_WEAR, "PLATE IV \u00b7 THE WEAR", handleOf(profile), (c) => {
    const out = [text(48, 94, `${grouped(yearTotal(profile))} COMMITS, 26 WEEKS OF WEAR`, { size: 14, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 })];
    if (peakTotal > 0) out.push(text(W - 48, 94, `BUSIEST WEEK \u00b7 ${peakTotal} COMMITS`, { size: 5.6, fill: c.red, spacing: 1.5, anchor: "end" }));
    // One worn thread per week: a stack of stitches whose length is the commits.
    totals.forEach((t, i) => {
      const h = 8 + (t / max) * 104;
      const x = 56 + i * 30;
      const tone = i === peak ? c.red : c.thread;
      out.push(line(x, 224, x, 224 - h, tone, `stroke-width="3" stroke-dasharray="4 4" opacity="${i === peak ? 1 : (0.4 + 0.6 * (t / max)).toFixed(2)}"`));
    });
    if (!totals.length) out.push(text(56, 200, "NO WEAR RECORDED", { size: 7, fill: c.ink, spacing: 2 }));
    out.push(line(48, 230, W - 48, 230, c.thread, 'stroke-width="0.8" stroke-dasharray="5 4" opacity="0.8"'));
    [
      ["CURRENT STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["ACTIVE DAYS", String(nights)],
      ["THIS YEAR", grouped(yearTotal(profile))],
    ].forEach(([key, value], i) => {
      const x = 48 + i * 208;
      out.push(text(x, 250, value, { size: 16, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, 261, key, { size: 5.2, fill: c.ink, spacing: 1.5, opacity: 0.8 }));
    });
    return out;
  });
  return `${open(W, VEST_WEAR, `${spec.label} wear: 26 weeks, ${nights} active days, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${peakTotal} commits in the busiest week, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

function vestCollar(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = vestPanel(paletteOf(spec, variant, theme), VEST_COLLAR, "PLATE V \u00b7 THE COLLAR", handle, (c) => {
    const out = [text(48, 80, "MADE BY", { size: 5.4, fill: c.red, spacing: 2 })];
    out.push(text(48, 104, ellipsise(`github.com/${handle}`, 380, 18).text, { size: 18, family: SERIF, weight: 700, fill: c.ink, spacing: 0.3 }));
    out.push(text(48, 122, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`, { size: 7.6, fill: c.ink, spacing: 0.6, opacity: 0.85 }));
    out.push(text(48, 140, `LAST PUSH \u00b7 ${last}`, { size: 5.4, fill: c.ink, spacing: 1.5, opacity: 0.8 }));
    out.push(line(486, 76, 486, 140, c.thread, 'stroke-width="0.9" stroke-dasharray="5 4" opacity="0.7"'));
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["PATCHES", String(repos.length)],
      ["STARS", formatCompact(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 506 + (i % 2) * 190;
      const y = 90 + Math.floor(i / 2) * 34;
      out.push(text(x, y, value, { size: 13, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, y + 11, key, { size: 5.2, fill: c.ink, spacing: 1.5, opacity: 0.8 }));
    });
    return out;
  });
  return `${open(W, VEST_COLLAR, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${repos.length} patches, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

export function heroPanel(spec, profile, variant, theme) {
  if (spec.heroLayout === "chart") return chartHero(spec, profile, variant, theme);
  if (spec.heroLayout === "terrarium") return glassHero(spec, profile, variant, theme);
  if (spec.heroLayout === "flyer") return flyerHero(spec, profile, variant, theme);
  if (spec.heroLayout === "vest") return vestHero(spec, profile, variant, theme);
  if (spec.heroLayout === "y2k") return y2kHero(spec, profile, variant, theme);
  if (spec.heroLayout === "subject") return subjectHero(spec, profile, variant, theme);
  if (spec.heroLayout === "icons") return iconHero(spec, profile, variant, theme);
  if (spec.heroLayout === "statcard") return statHero(spec, profile, variant, theme);
  if (spec.heroLayout === "pulp") return pulpHero(spec, profile, variant, theme);
  if (spec.heroLayout === "wanted") return wantedHero(spec, profile, variant, theme);
  if (spec.heroLayout === "splash") return splashHero(spec, profile, variant, theme);
  if (spec.heroLayout === "backpage") return backpageHero(spec, profile, variant, theme);
  if (spec.heroLayout === "knit") return knitHero(spec, profile, variant, theme);
  if (spec.heroLayout === "rpg") return rpgHero(spec, profile, variant, theme);
  if (spec.heroLayout === "pcb") return pcbHero(spec, profile, variant, theme);
  if (spec.heroLayout === "ipa") return ipaHero(spec, profile, variant, theme);
  if (spec.heroLayout === "patch") return patchHero(spec, profile, variant, theme);
  if (spec.heroLayout === "pyramid") return pyramidHero(spec, profile, variant, theme);
  if (spec.heroLayout === "cave") return caveHero(spec, profile, variant, theme);
  if (spec.heroLayout === "ski") return skiHero(spec, profile, variant, theme);
  if (spec.heroLayout === "matchbook") return matchHero(spec, profile, variant, theme);
  if (spec.heroLayout === "lookout") return lookoutHero(spec, profile, variant, theme);
  if (spec.heroLayout === "timetable") return railHero(spec, profile, variant, theme);
  if (spec.heroLayout === "hive") return hiveHero(spec, profile, variant, theme);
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
  const c = cyberColor(p);
  const langs = langsOf(profile);
  const repos = reposOf(profile);
  const lead = repos[0] || {};
  const bio = clampLines(clean(profile.bio, "No statement on file."), 430, 9.5, 2);
  const cap = `THE BRIEFING · ${spec.label.toUpperCase()}`;
  const body = [spec.heroLayout === "cyber" ? cyberGround(p, { H: ABOUT, cap, handle: handleOf(profile), plate: { x: 452, y: 44, w: 356, h: 90 } }) : page(p, { H: ABOUT, label: cap, handle: handleOf(profile) })];
  if (spec.heroLayout === "cyber") body.push(cyberMark(p));
  body.push(text(PAD, 76, ellipsise(nameOf(profile), 380, 16).text, { size: 16, family: SANS, weight: 700, fill: p.ink }));
  bio.forEach((row, i) => body.push(text(PAD, 94 + i * 12, row, { size: 9.5, fill: p.muted })));
  body.push(text(PAD, 136, `${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")} · lead ${clean(lead.name, "none pinned")}`, { size: 7.6, fill: p.muted }));
  const figs = [
    ["FOLLOWERS", formatCompact(num(profile, "followers"))],
    ["FOLLOWING", grouped(num(profile, "following"))],
    ["LANGS", `${langs.length}`],
    ["BEST", `${num(profile, "bestStreak")}d`],
  ];
  const cyber = spec.heroLayout === "cyber";
  figs.forEach(([k, v], i) => {
    const x = 470 + i * 104;
    body.push(line(x - 12, 58, x - 12, 134, cyber ? c.cool : p.rule, cyber ? 'opacity="0.45"' : ""));
    body.push(text(x, 76, k, { size: 5.6, fill: cyber ? c.mute : p.muted, spacing: 1.5 }));
    body.push(text(x, 98, v, { size: 13, family: SANS, fill: cyber ? [c.ink, c.cool, c.pop, c.ink][i] : [p.ink, p.accent, p.second, p.ink][i] }));
  });
  body.push(text(470, 126, `${yearTotal(profile)} contributions this year`, { size: 7.2, fill: cyber ? c.frost : p.muted }));
  return `${open(W, ABOUT, `${nameOf(profile)} briefing: ${clean(profile.bio, "no bio")}, ${clean(profile.location, "unlisted")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${langs.length} languages, lead repository ${clean(lead.name, "none")}`)}${body.join("")}</svg>`;
}

export function cardPanel(spec, repo, index, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const name = clean(repo.name, "untitled");
  const lines = clampLines(clean(repo.description, "No description on this repository."), 330, 9.5, 2);
  const stars = Number(repo.stars) || 0;
  const cyber = spec.heroLayout === "cyber";
  const c = cyberColor(p);
  const body = [
    // Cyber cards sit on the world's own screen navy, not the theme's near-black
    // panel, so a card next to a panel reads as one printed set.
    rect(0.5, 0.5, CARD_W - 1, CARD_H - 1, cyber ? c.screen : p.panel, 'rx="3"'),
    rect(0.5, 0.5, CARD_W - 1, CARD_H - 1, "none", `stroke="${cyber ? c.cool : p.rule}" opacity="${cyber ? 0.55 : 1}"`),
    // Cards are their own canvas, so the cyber flats carry their own defs: a
    // cobalt→magenta spine and the same printed screen as the panels.
    cyber ? `<defs><linearGradient id="cy-spine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.cool}"/><stop offset="0.55" stop-color="${c.pop}"/><stop offset="1" stop-color="${c.plate}"/></linearGradient><linearGradient id="cy-rule" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.cool}"/><stop offset="1" stop-color="${c.pop}"/></linearGradient><pattern id="cy-dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.15" fill="${c.dot}" opacity="${c.dotOp}"/></pattern></defs>` : "",
    cyber ? rect(CARD_W - 58, 0, 58, CARD_H, "url(#cy-dots)", 'opacity="0.55"') : "",
    rect(0, 0, 4, CARD_H, cyber ? "url(#cy-spine)" : (index % 2 ? p.second : p.accent), 'opacity="0.95"'),
  ].filter(Boolean);
  body.push(text(16, 28, `0${index + 1}`, { size: 9, family: SANS, weight: 700, fill: cyber ? c.ramp[index % 3] : (index % 2 ? p.second : p.accent) }));
  body.push(text(CARD_W - 14, 28, `${clean(repo.language, "mixed").toUpperCase()}`, { size: 5.8, fill: p.muted, spacing: 1.2, anchor: "end" }));
  body.push(text(16, 60, ellipsise(name, 380, 21).text, { size: 21, family: SANS, weight: 700, fill: p.ink, spacing: -0.4 }));
  lines.forEach((row, i) => body.push(text(16, 80 + i * 12, row, { size: 9.5, fill: p.muted })));
  body.push(line(16, 108, CARD_W - 16, 108, cyber ? c.cool : p.rule, cyber ? 'opacity="0.45"' : ""));
  body.push(text(16, 126, `★ ${formatCompact(stars)}`, { size: 10, family: SANS, fill: cyber ? c.pop : p.ink }));
  body.push(text(104, 126, `${formatCompact(Number(repo.forks) || 0)} forks`, { size: 8.5, fill: p.muted }));
  body.push(text(CARD_W - 16, 126, clean(repo.pushedAt).slice(0, 10) || "undated", { size: 6.4, fill: p.muted, anchor: "end" }));
  body.push(text(16, 140, `${spec.noun} ${index + 1} of 4 · ${clean(repo.language, "mixed")}`, { size: 6, fill: p.muted, spacing: 0.4 }));
  if (cyber) body.push(rect(16, 142.5, CARD_W - 32, 2, "url(#cy-rule)", 'opacity="0.9"'));
  return `${open(CARD_W, CARD_H, `${name}: ${spec.noun} ${index + 1}, ${clean(repo.language, "mixed")}, ${stars} stars, ${Number(repo.forks) || 0} forks, last push ${clean(repo.pushedAt).slice(0, 10) || "undated"}`)}${body.join("")}</svg>`;
}

export function skillsPanel(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = cyberColor(p);
  const all = langsOf(profile);
  const langs = all.slice(0, 6);
  const cyber = spec.heroLayout === "cyber";
  // Real language colours where the profile carries them: the stack is the one
  // panel whose data is itself the colour. Except on cyber, where the brief
  // asks for the collage's palette, so the bars run the sampled ramp instead
  // (TypeScript blue and HTML orange were the loudest off-picture note).
  const hexColor = (value) => (/^#[0-9a-f]{6}$/i.test(String(value || "")) ? value : null);
  const tones = langs.map((l, i) => {
    if (cyber) return c.ramp[i % c.ramp.length];
    const own = hexColor(l.color);
    if (!own) return i % 2 ? c.pop : c.cool;
    // Deep language colours (#083fa1) vanish on a dark ground and pale ones
    // (#f1e05a) on a light one, so each is lifted until the bar reads as a mark.
    return legible(own, [p.paper], p.ink, 2.6);
  });
  const motion = spec.motion.skills ? `<style>${skillsMotion(spec.motion.skills).css}@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>` : "";
  const cap = `THE STACK · ${spec.label.toUpperCase()}`;
  const body = [motion, spec.heroLayout === "cyber" ? cyberGround(p, { H: SKILLS, cap, handle: handleOf(profile) }) : page(p, { H: SKILLS, label: cap, handle: handleOf(profile) })];
  if (spec.heroLayout === "cyber") body.push(cyberMark(p));
  body.push(text(PAD, 72, langs.length ? `${all.length} languages, by share of code` : "No languages on file", { size: 14, family: SANS, weight: 700, fill: p.ink }));
  const fade = (i) => (spec.motion.skills ? ` class="w-fade" style="animation-delay:${(i * 0.3).toFixed(1)}s"` : "");

  if (spec.skillsLayout === "chips") {
    langs.forEach((l, i) => {
      const pct = pctOf(l, all);
      const x = PAD + (i % 3) * 272;
      const y = 100 + Math.floor(i / 3) * 62;
      body.push(rect(x, y, 250, 46, p.panel, `rx="23" stroke="${p.rule}"`));
      body.push(rect(x + 4, y + 4, 238 * (pct / 100), 38, mix(p.empty, tones[i], 0.3), `rx="19" opacity="0.55"${fade(i)}`));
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
      body.push(rect(x, base - h, w, h, mix(p.empty, tones[i], 0.55), `rx="2"${fade(i)}`));
      body.push(text(x + w / 2, base + 14, `${pct}%`, { size: 9, fill: p.ink, anchor: "middle" }));
      body.push(text(x + w / 2, base + 28, ellipsise(clean(l.name), w + 20, 8.5).text, { size: 8.5, fill: p.muted, anchor: "middle" }));
    });
    body.push(line(PAD, base, W - PAD, base, p.rule));
  } else {
    langs.forEach((l, i) => {
      const pct = pctOf(l, all);
      const y = 106 + i * 22;
      body.push(text(PAD, y, ellipsise(clean(l.name), 200, 11).text, { size: 11, family: SANS, weight: 700, fill: p.ink }));
      body.push(rect(240, y - 9, 470, 8, cyber ? mix(c.screen, c.cool, 0.26) : p.empty, 'rx="4"'));
      body.push(circle(25, y - 4, 3.2, tones[i]));
      body.push(rect(240, y - 9, Math.max(4, (470 * pct) / 100), 8, tones[i], `rx="4" opacity="0.85"${fade(i)}`));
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
  const c = cyberColor(p);
  const cyber = spec.heroLayout === "cyber";
  const weeks = weekRows(profile);
  const totals = weekTotals(profile);
  const box = { x: 44, y: 92, w: 700, h: 150 };
  const motion = spec.motion.activity ? actMotion(spec.motion.activity, p, box) : { css: "", el: "" };
  const cap = `THE YEAR · ${spec.label.toUpperCase()}`;
  const body = [`<style>${motion.css}@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>`, spec.heroLayout === "cyber" ? cyberGround(p, { H: ACT, cap, handle: handleOf(profile) }) : page(p, { H: ACT, label: cap, handle: handleOf(profile) })];
  if (spec.heroLayout === "cyber") body.push(cyberMark(p));
  body.push(text(PAD, 72, `${grouped(yearTotal(profile))} contributions across 26 weeks`, { size: 14, family: SANS, weight: 700, fill: p.ink }));

  if (spec.activityLayout === "curve") {
    const max = Math.max(1, ...totals);
    const pts = totals.length
      ? totals.map((t, i) => [box.x + (i / Math.max(1, totals.length - 1)) * box.w, box.y + box.h - (t / max) * box.h])
      : [[box.x, box.y + box.h], [box.x + box.w, box.y + box.h]];
    const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
    body.push(path(`${d} L${box.x + box.w} ${box.y + box.h} L${box.x} ${box.y + box.h} Z`, `fill="${cyber ? c.cool : p.accent}" opacity="0.12"`));
    body.push(path(d, `fill="none" stroke="${cyber ? c.cool : p.accent}" stroke-width="1.8"`));
    pts.forEach(([x, y], i) => { if (i % 4 === 0) body.push(circle(x, y, 2.4, cyber ? c.pop : p.second)); });
    body.push(line(box.x, box.y + box.h, box.x + box.w, box.y + box.h, p.rule));
  } else if (spec.activityLayout === "bars") {
    const max = Math.max(1, ...totals);
    const n = Math.max(1, totals.length);
    const bw = box.w / n;
    totals.forEach((t, i) => {
      const h = Math.max(2, (t / max) * box.h);
      body.push(rect(box.x + i * bw + 2, box.y + box.h - h, bw - 5, h, i === n - 1 ? (cyber ? c.pop : p.accent) : mix(p.empty, cyber ? c.cool : p.second, 0.35), 'rx="1"'));
    });
    body.push(line(box.x, box.y + box.h, box.x + box.w, box.y + box.h, p.rule));
  } else {
    if (!weeks.length) body.push(text(PAD, 140, "no calendar on file", { size: 10, fill: p.muted }));
    weeks.forEach((week, col) => week.forEach((lvl, row) => {
      const cell = cyber
        ? [0, mix(c.screen, c.cool, 0.45), mix(c.screen, c.cool, 0.9), mix(c.plate, c.pop, 0.55)][Math.min(lvl, 3)]
        : lvl >= 3 ? mix(p.empty, p.second, 0.35 + lvl * 0.15) : levelFill(p.empty, p.accent, lvl);
      body.push(rect(box.x + col * 26 + 2, box.y + row * 20 + 2, 16, 14, lvl ? cell : p.empty, lvl ? 'rx="1"' : `rx="1" stroke="${p.rule}"`));
    }));
    body.push(text(box.x, box.y + box.h + 18, "WEEK 1", { size: 6, fill: p.muted, spacing: 1.3 }));
    body.push(text(box.x + box.w, box.y + box.h + 18, "WEEK 26", { size: 6, fill: p.muted, spacing: 1.3, anchor: "end" }));
  }
  if (motion.el) body.push(motion.el);

  const days = (n) => `${n} day${n === 1 ? "" : "s"}`;
  const stats = [
    ["CURRENT STREAK", days(num(profile, "streak"))],
    ["BEST STREAK", days(num(profile, "bestStreak"))],
    ["THIS YEAR", grouped(yearTotal(profile))],
  ];
  stats.forEach(([k, v], i) => {
    body.push(text(768, 108 + i * 46, k, { size: 5.8, fill: p.muted, spacing: 1.3, anchor: "end" }));
    body.push(text(768, 130 + i * 46, v, { size: 15, family: SANS, weight: 700, fill: cyber ? (i === 1 ? c.lime : c.ink) : (i === 2 ? p.accent : p.ink), anchor: "end" }));
  });
  body.push(text(PAD, 266, `26 weeks · 182 cells · every cell a real day · ${num(profile, "followers")} followers`, { size: 6.6, fill: p.muted, spacing: 0.4 }));
  return `${open(W, ACT, `${spec.label} year: 26 weeks, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * Lab notebook hero — a grid-ruled page in a spiral binding: a taped photo,
 * the title written in ink, and a hand-drawn periodic-table block where every
 * cell is a language the profile really uses. The cell's number is its rank and
 * its "mass" is its real share of code. Paper is flat: no gradient, no glow.
 * ------------------------------------------------------------------ */
export const HERO_NOTEBOOK = 660;

function notebookColor(p) {
  const base = p.light
    ? { page: "#f4f0e6", edge: "#e7e0cd", grid: "#cdc7b2", ink: "#22303f", mute: "#5b6773",
      red: "#b8442f", mark: "#cddb85", hole: "#ddd6c3", tints: ["#f2d9ce", "#e6edcb", "#dbe4ea"] }
    : { page: "#171a17", edge: "#111412", grid: "#272d27", ink: "#e9e4d2", mute: "#98a08f",
      red: "#d0674f", mark: "#7c8a3e", hole: "#0e110f", tints: ["#35282a", "#2b3327", "#26313a"] };
  // The theme reaches only the trim: the highlighter bar and the ruled red line.
  return { ...base, mark: mix(base.mark, p.accent, 0.4), rule: mix(base.red, p.second, 0.28) };
}

function notebookGrid(c, x0, W, H) {
  const out = [];
  for (let x = x0; x <= W; x += 22) out.push(line(x, 0, x, H, c.grid, 'stroke-width="0.5" opacity="0.5"'));
  for (let y = 0; y <= H; y += 22) out.push(line(x0, y, W, y, c.grid, 'stroke-width="0.5" opacity="0.5"'));
  return out;
}

/** The photo taped onto the page: the baked portrait grid, or the initials. */
function notebookFace(c, profile, x, y, size) {
  const grid = Array.isArray(profile?.avatarGrid) ? profile.avatarGrid : null;
  const initials = nameOf(profile).split(/\s+/).map((word) => word[0] || "").join("").slice(0, 2).toUpperCase();
  const inner = grid
    ? mosaic(grid, { x, y, cell: size / 28, clipId: "nb-face" })
    : rect(x, y, size, size, c.edge) + text(x + size / 2, y + size / 2 + size * 0.12, initials, { size: size * 0.34, family: SERIF, weight: 700, fill: c.ink, anchor: "middle" });
  return [
    rect(x - 5, y - 5, size + 10, size + 10, c.edge),
    rect(x - 5, y - 5, size + 10, size + 10, "none", `stroke="${c.ink}" stroke-width="1"`),
    `<defs><clipPath id="nb-face"><rect x="${x}" y="${y}" width="${size}" height="${size}"/></clipPath></defs>`,
    `<g clip-path="url(#nb-face)">${inner}</g>`,
    // Two strips of tape: the photo was put in by hand.
    rect(x - 16, y - 12, 46, 15, c.mark, 'opacity="0.55" transform="rotate(-6 ' + (x + 7) + ' ' + (y - 4) + ')"'),
    rect(x + size - 26, y + size - 3, 44, 14, c.mark, 'opacity="0.45" transform="rotate(5 ' + (x + size - 4) + ' ' + (y + size + 4) + ')"'),
  ].join("");
}

/** The block tint of a cell, the way a printed table colours its blocks. */
function notebookTint(c, col, row) {
  if (row === 7) return c.tints[1];
  if (col < 2) return c.tints[0];
  return col > 11 ? c.tints[2] : c.tints[1];
}

/** One element cell: rank, symbol, and the real share of code. */
function notebookTile(c, x, y, w, h, index, langs, lang, tint) {
  const symbol = clean(lang.name, "??").replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "??";
  const share = pctOf(lang, langs);
  return rect(x, y, w, h, tint)
    + rect(x, y, w, h, "none", `stroke="${c.ink}" stroke-width="1"`)
    + text(x + 4, y + 11, String(index + 1), { size: 6, fill: c.ink, opacity: 0.75 })
    + text(x + w / 2, y + 27, symbol, { size: 16.5, family: SERIF, weight: 700, fill: c.ink, anchor: "middle" })
    + text(x + w / 2, y + 37, `${share}%`, { size: 6.4, fill: c.ink, anchor: "middle", opacity: 0.85 });
}

/** The cells the real table has, as [group, period] pairs; row 7 is the f-block. */
function notebookCells() {
  const cells = [];
  for (let row = 0; row < 7; row += 1) {
    for (let col = 0; col < 18; col += 1) {
      const exists = row === 0 ? col === 0 || col === 17
        : row < 3 ? col < 2 || col > 11
          : row < 5 ? true
            : col < 2;
      if (exists) cells.push([col, row]);
    }
  }
  for (let i = 0; i < 15; i += 1) cells.push([2 + i, 7]);
  return cells;
}

function notebookHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = notebookColor(p);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  // A language with no measurable share is not an element yet: the cell stays empty.
  const langs = langsOf(profile).filter((l) => Number(l.percentage) > 0).slice(0, 10);
  const repos = reposOf(profile);
  const bio = clampLines(clean(profile.bio, "No statement on file."), 214, 8.4, 2);
  const top = repos[0];
  const observed = top
    ? `observed: ${clean(top.name, "a repository")} \u2014 ${clean(top.description, "no description given")}`
    : "observed: no pinned repositories yet";
  const body = [rect(0, 0, W, HERO_NOTEBOOK, c.page), ...notebookGrid(c, 46, W, HERO_NOTEBOOK)];

  // The spiral binding down the left edge of the page.
  body.push(rect(0, 0, 46, HERO_NOTEBOOK, c.edge));
  body.push(line(46, 0, 46, HERO_NOTEBOOK, c.ink, 'stroke-width="0.8" opacity="0.4"'));
  for (let y = 42; y < HERO_NOTEBOOK - 10; y += 46) {
    body.push(circle(46, y, 7.5, "none", `stroke="${c.ink}" stroke-width="1.5" opacity="0.5"`));
    body.push(circle(46, y, 4.2, c.hole));
    body.push(line(39, y - 9, 39, y + 9, c.ink, 'stroke-width="0.8" opacity="0.3"'));
  }

  // The owner of the notebook across the top of the page, no title above it.
  body.push(notebookFace(c, profile, 84, 58, 82));
  body.push(text(84, 166, "FIG. 1 \u00b7 THE AUTHOR", { size: 5.2, fill: c.mute, spacing: 1.6 }));
  const shownName = ellipsise(name, 330, 26).text;
  body.push(text(186, 90, shownName, { size: 26, family: SERIF, weight: 700, style: 'font-style="italic"', fill: c.ink }));
  body.push(line(186, 99, 190 + Math.min(330, textWidth(shownName, 26) + 6), 99, c.rule, 'stroke-width="1.3"'));
  body.push(text(186, 116, `@${handle}`, { size: 8, fill: c.rule, spacing: 0.8 }));
  bio.forEach((row, i) => body.push(text(186, 140 + i * 13, row, { size: 9, fill: c.ink })));
  body.push(text(186, 178, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`, { size: 7, fill: c.mute }));
  [
    ["COMMITS THIS YEAR", grouped(yearTotal(profile))],
    ["STARS", formatCompact(num(profile, "totalStars"))],
    ["REPOSITORIES", grouped(num(profile, "totalRepos"))],
    ["FOLLOWERS", grouped(num(profile, "followers"))],
  ].forEach(([key, value], i) => {
    const x = 612 + (i % 2) * 132;
    const y = 86 + Math.floor(i / 2) * 56;
    body.push(text(x, y, value, { size: 16, family: SANS, weight: 700, fill: c.ink }));
    body.push(text(x, y + 12, key, { size: 5, fill: c.mute, spacing: 1.4 }));
  });
  body.push(line(72, 196, 840, 196, c.rule, 'stroke-width="1.1"'));

  // The table itself, in the shape of the real one: 18 groups, 7 periods, the
  // f-block set below. One cell per language; unused cells are simply not drawn.
  const cells = notebookCells();
  const cellW = 40;
  const cellH = 40;
  const gap = 3;
  const left = 72;
  const tableTop = 214;
  const cellX = (col) => left + col * (cellW + gap);
  const cellY = (row) => tableTop + row * (cellH + gap) + (row === 7 ? 10 : 0);
  for (let col = 0; col < 18; col += 1) {
    body.push(text(cellX(col) + cellW / 2, tableTop - 5, String(col + 1), { size: 5, fill: c.mute, anchor: "middle" }));
  }
  for (let row = 0; row < 7; row += 1) {
    body.push(text(left - 7, cellY(row) + cellH / 2 + 1.8, String(row + 1), { size: 5, fill: c.mute, anchor: "end" }));
  }
  body.push(text(left - 7, cellY(7) + cellH / 2 + 1.8, "f", { size: 5.6, fill: c.mute, anchor: "end" }));
  // Every cell is tinted by its block, as on a printed table; a language cell is
  // the same tint at full strength with its symbol inked in.
  const langTint = [];
  cells.forEach(([col, row], i) => {
    const x = cellX(col);
    const y = cellY(row);
    const tint = notebookTint(c, col, row);
    if (langs[i]) {
      langTint.push(tint);
      body.push(notebookTile(c, x, y, cellW, cellH, i, langs, langs[i], tint));
    } else {
      body.push(rect(x, y, cellW, cellH, mix(tint, c.page, 0.55)));
      body.push(rect(x, y, cellW, cellH, "none", `stroke="${c.grid}" stroke-width="0.8" opacity="0.85"`));
    }
  });

  // The key: one line per element, written under the table.
  const keyW = 186;
  langs.slice(0, 8).forEach((lang, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = left + col * (keyW + 8);
    const y = 588 + row * 15;
    body.push(rect(x, y - 8, 9, 9, langTint[i] || c.tints[0]));
    body.push(rect(x, y - 8, 9, 9, "none", `stroke="${c.ink}" stroke-width="0.7"`));
    body.push(text(x + 14, y, clean(lang.name, "??").replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase(), { size: 6.6, weight: 700, family: MONO, fill: c.ink }));
    body.push(text(x + 36, y, ellipsise(clean(lang.name, "unknown"), keyW - 86, 6.4).text, { size: 6.4, fill: c.mute }));
    body.push(text(x + keyW, y, `${pctOf(lang, langs)}%`, { size: 6.4, family: MONO, fill: c.ink, anchor: "end" }));
  });

  body.push(text(72, 632, ellipsise(observed, 700, 9).text, { size: 9, family: SERIF, style: 'font-style="italic"', fill: c.ink, opacity: 0.92 }));
  body.push(text(840, 650, `PAGE 1 \u00b7 github.com/${handle}`, { size: 5.4, fill: c.mute, spacing: 1.4, anchor: "end" }));

  return `${open(W, HERO_NOTEBOOK, `${name}: lab notebook page, ${langs.length} language elements, ${grouped(yearTotal(profile))} contributions this year, ${repos.length} pinned repositories, ${num(profile, "totalStars")} stars, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/* --- The notebook panels: the same page, written on for each slot. --------- */
export const NOTE_ABOUT = 190;
export const NOTE_CARD_H = 182;
export const NOTE_SKILLS = 300;
export const NOTE_LOG = 300;
export const NOTE_CONNECT = 172;

function notebookPanel(p, H, label, handle, body) {
  const c = notebookColor(p);
  const out = [rect(0, 0, W, H, c.page), ...notebookGrid(c, 46, W, H)];
  out.push(rect(0, 0, 46, H, c.edge));
  out.push(line(46, 0, 46, H, c.ink, 'stroke-width="0.8" opacity="0.4"'));
  for (let y = 30; y < H - 12; y += 46) {
    out.push(circle(46, y, 7, "none", `stroke="${c.ink}" stroke-width="1.4" opacity="0.5"`));
    out.push(circle(46, y, 3.8, c.hole));
  }
  const tagW = textWidth(label, 6) + 22;
  out.push(rect(72, 14, tagW, 16, c.page));
  out.push(rect(72, 14, tagW, 16, "none", `stroke="${c.ink}" stroke-width="0.7" opacity="0.5"`));
  out.push(text(83, 25, label, { size: 6, fill: c.ink, spacing: 1.6 }));
  out.push(text(W - 48, 25, `github.com/${handle}`, { size: 5.6, fill: c.mute, spacing: 1.2, anchor: "end" }));
  out.push(...body(c));
  // One highlighter stroke along the foot of every page.
  out.push(line(48, H - 20, W - 48, H - 20, c.mark, 'stroke-width="2.2" opacity="0.5"'));
  return out;
}

/** 002 — the cover page: who keeps the notebook and the tally in the margin. */
function noteAbout(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const bio = clampLines(clean(profile.bio, "No statement on file."), 370, 8.6, 2);
  const body = notebookPanel(paletteOf(spec, variant, theme), NOTE_ABOUT, "PLATE II \u00b7 THE COVER", handle, (c) => {
    const out = [...[notebookFace(c, profile, 84, 44, 64)].flat()];
    const shown = ellipsise(nameOf(profile), 300, 21).text;
    out.push(text(176, 68, shown, { size: 21, family: SERIF, weight: 700, style: 'font-style="italic"', fill: c.ink }));
    out.push(line(176, 76, 180 + Math.min(300, textWidth(shown, 21) + 6), 76, c.rule, 'stroke-width="1.1"'));
    out.push(text(176, 92, `@${handle}`, { size: 7.4, fill: c.rule, spacing: 0.8 }));
    bio.forEach((row, i) => out.push(text(176, 114 + i * 12, row, { size: 8.6, fill: c.ink })));
    out.push(text(176, 146, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`, { size: 6.8, fill: c.mute }));
    out.push(line(570, 40, 570, 158, c.rule, 'stroke-width="0.9" opacity="0.7"'));
    [
      ["REPOSITORIES", grouped(num(profile, "totalRepos"))],
      ["STARS", formatCompact(num(profile, "totalStars"))],
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
    ].forEach(([key, value], i) => {
      const x = 596 + (i % 2) * 132;
      const y = 74 + Math.floor(i / 2) * 48;
      out.push(text(x, y, value, { size: 15, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, y + 11, key, { size: 5, fill: c.mute, spacing: 1.4 }));
    });
    out.push(text(596, 156, "the tally, kept in the margin", { size: 7.4, family: SERIF, style: 'font-style="italic"', fill: c.mute }));
    return out;
  });
  return `${open(W, NOTE_ABOUT, `${nameOf(profile)}: notebook cover, @${handle}, ${clean(profile.company, "independent")}, ${clean(profile.location, "unlisted")}, ${grouped(num(profile, "totalRepos"))} repositories, ${num(profile, "totalStars")} stars, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/** 003 — one element card per repository: number, symbol, mass (stars). */
function noteCard(spec, repo, index, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = notebookColor(p);
  const tint = c.tints[index % c.tints.length];
  const lang = clean(repo.language, "mixed");
  const symbol = clean(repo.name, "??").replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "??";
  const name = ellipsise(clean(repo.name, "untitled"), 250, 13).text;
  const desc = clampLines(clean(repo.description, "no description given"), 250, 7.6, 2);
  const stars = formatCompact(Number(repo.stars) || 0);
  const forks = formatCompact(Number(repo.forks) || 0);
  const out = [rect(0, 0, CARD_W, NOTE_CARD_H, c.page)];
  for (let x = 0; x <= CARD_W; x += 22) out.push(line(x, 0, x, NOTE_CARD_H, c.grid, 'stroke-width="0.5" opacity="0.45"'));
  for (let y = 0; y <= NOTE_CARD_H; y += 22) out.push(line(0, y, CARD_W, y, c.grid, 'stroke-width="0.5" opacity="0.45"'));
  // The element square sits on the card the way a printed card sits on paper.
  out.push(rect(12, 12, CARD_W - 24, NOTE_CARD_H - 24, mix(tint, c.page, 0.26)));
  out.push(rect(12, 12, CARD_W - 24, NOTE_CARD_H - 24, "none", `stroke="${c.ink}" stroke-width="1"`));
  out.push(rect(26, 30, 74, 74, tint));
  out.push(rect(26, 30, 74, 74, "none", `stroke="${c.ink}" stroke-width="1"`));
  out.push(text(30, 42, String(index + 1), { size: 6.4, fill: c.ink, opacity: 0.75 }));
  out.push(text(63, 78, symbol, { size: 26, family: SERIF, weight: 700, fill: c.ink, anchor: "middle" }));
  out.push(text(63, 94, lang.slice(0, 6).toUpperCase(), { size: 4.8, fill: c.ink, spacing: 0.6, anchor: "middle", opacity: 0.8 }));
  out.push(text(116, 42, "ELEMENT", { size: 5.2, fill: c.mute, spacing: 2 }));
  out.push(text(116, 60, name.toUpperCase(), { size: 13, family: SANS, weight: 700, fill: c.ink, spacing: 0.3 }));
  out.push(line(116, 65, 116 + Math.min(280, textWidth(name.toUpperCase(), 13) * 1.06 + 10), 65, c.mark, 'stroke-width="2.4"'));
  desc.forEach((row, i) => out.push(text(116, 80 + i * 11, row, { size: 7.6, fill: c.ink, opacity: 0.92 })));
  out.push(text(26, 124, "\u2605", { size: 8.4, fill: c.rule }));
  out.push(text(38, 124, `${stars} STARS`, { size: 7.6, family: SANS, weight: 700, fill: c.ink }));
  out.push(text(38, 136, `${forks} FORKS \u00b7 ${lang.toUpperCase()}`, { size: 5.4, fill: c.mute, spacing: 1.1 }));
  out.push(line(26, 146, CARD_W - 26, 146, c.ink, 'stroke-width="0.6" opacity="0.35"'));
  out.push(text(CARD_W - 26, 160, `${clean(repo.pushedAt).slice(0, 10) || "undated"}`, { size: 5.4, fill: c.mute, spacing: 1.2, anchor: "end" }));
  out.push(text(26, 160, `No. ${String(index + 1).padStart(2, "0")} \u00b7 MASS ${stars}`, { size: 5.4, fill: c.mute, spacing: 1.2 }));
  return `${open(CARD_W, NOTE_CARD_H, `${clean(repo.name, "a repository")}: element ${index + 1}, ${lang}, ${Number(repo.stars) || 0} stars, ${Number(repo.forks) || 0} forks, last push ${clean(repo.pushedAt).slice(0, 10) || "undated"}`)}${out.join("")}</svg>`;
}

/** 004 — the analysis: one ruled line per reagent, its share drawn as a bar. */
function noteSkills(spec, profile, variant, theme) {
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 8);
  const body = notebookPanel(paletteOf(spec, variant, theme), NOTE_SKILLS, "PLATE IV \u00b7 THE ANALYSIS", handleOf(profile), (c) => {
    const out = [text(72, 58, langs.length ? "REAGENTS ON THE BENCH" : "NO REAGENTS RECORDED", { size: 13, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 })];
    out.push(line(72, 64, 380, 64, c.mark, 'stroke-width="3" opacity="0.55"'));
    const barX = 360;
    const barW = 400;
    langs.forEach((lang, i) => {
      const share = pctOf(lang, all);
      const y = 90 + i * 24;
      const symbol = clean(lang.name, "??").replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "??";
      out.push(rect(72, y - 12, 18, 18, c.tints[i % c.tints.length]));
      out.push(rect(72, y - 12, 18, 18, "none", `stroke="${c.ink}" stroke-width="0.8"`));
      out.push(text(81, y, symbol, { size: 7, family: SERIF, weight: 700, fill: c.ink, anchor: "middle" }));
      out.push(text(100, y, ellipsise(clean(lang.name, "unknown").toUpperCase(), 220, 7.4).text, { size: 7.4, fill: c.ink, spacing: 1.2 }));
      out.push(rect(barX, y - 8, barW, 9, mix(c.tints[i % c.tints.length], c.page, 0.72)));
      out.push(rect(barX, y - 8, Math.max(2, (share / 100) * barW), 9, mix(c.tints[i % c.tints.length], c.ink, 0.24)));
      out.push(rect(barX, y - 8, barW, 9, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.6"`));
      out.push(text(barX + barW + 14, y, `${share}%`, { size: 9, family: SANS, weight: 700, fill: c.ink }));
      out.push(line(72, y + 8, W - 48, y + 8, c.grid, 'stroke-width="0.6" opacity="0.8"'));
    });
    if (!langs.length) out.push(text(72, 100, "nothing measured yet", { size: 8, family: SERIF, style: 'font-style="italic"', fill: c.mute }));
    out.push(text(72, 276, `${all.length} ELEMENTS \u00b7 ${grouped(yearTotal(profile))} COMMITS THIS YEAR \u00b7 THE BAR IS THE REAL SHARE OF CODE`, { size: 5.6, fill: c.mute, spacing: 1.2 }));
    return out;
  });
  return `${open(W, NOTE_SKILLS, `${spec.label} analysis: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

/** 005 — the log: one box per day for 26 weeks, the busiest week circled in red. */
function noteLog(spec, profile, variant, theme) {
  const weeks = weekRows(profile).slice(-26);
  const totals = weekTotals(profile).slice(-26);
  const max = Math.max(1, ...totals);
  const peak = totals.length ? totals.indexOf(Math.max(...totals)) : -1;
  const peakTotal = peak >= 0 ? totals[peak] : 0;
  const active = weeks.reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const body = notebookPanel(paletteOf(spec, variant, theme), NOTE_LOG, "PLATE V \u00b7 THE LOG", handleOf(profile), (c) => {
    const out = [text(72, 58, `${grouped(yearTotal(profile))} COMMITS, 26 WEEKS OF NOTES`, { size: 13, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 })];
    out.push(line(72, 64, 470, 64, c.mark, 'stroke-width="3" opacity="0.55"'));
    if (peakTotal > 0) out.push(text(W - 48, 58, `BUSIEST WEEK \u00b7 ${peakTotal} COMMITS`, { size: 5.6, fill: c.rule, spacing: 1.5, anchor: "end" }));
    const x0 = 72;
    const y0 = 84;
    const cw = 25;
    const ch = 16;
    // One tint for the whole log: the depth of the ink is the day's real level.
    const dayTint = c.light ? c.tints[1] : mix(c.tints[1], c.ink, 0.25);
    weeks.forEach((week, w) => {
      week.forEach((lvl, d) => {
        const x = x0 + w * (cw + 1.5);
        const y = y0 + d * (ch + 1.5);
        const fill = lvl ? mix(dayTint, c.page, c.light ? 0.85 - lvl * 0.16 : 0.8 - lvl * 0.15) : c.page;
        out.push(rect(x, y, cw, ch, fill));
        out.push(rect(x, y, cw, ch, "none", `stroke="${c.grid}" stroke-width="0.7"${lvl ? ` opacity="0.9"` : ""}`));
      });
    });
    if (peak >= 0 && peakTotal > 0) {
      const px = x0 + peak * (cw + 1.5) + cw / 2;
      out.push(`<ellipse cx="${px}" cy="${y0 + ch * 3.5 + 1.5 * 3.5}" rx="${cw / 2 + 7}" ry="${(ch * 7 + 1.5 * 6) / 2 + 5}" fill="none" stroke="${c.rule}" stroke-width="1.4" opacity="0.9"/>`);
    }
    out.push(text(x0, y0 + 7 * (ch + 1.5) + 12, "WEEK 1", { size: 5, fill: c.mute, spacing: 1.4 }));
    out.push(text(x0 + 26 * (cw + 1.5) - 1.5, y0 + 7 * (ch + 1.5) + 12, "WEEK 26", { size: 5, fill: c.mute, spacing: 1.4, anchor: "end" }));
    [
      ["CURRENT STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["ACTIVE DAYS", String(active)],
      ["THIS YEAR", grouped(yearTotal(profile))],
    ].forEach(([key, value], i) => {
      const x = 72 + i * 196;
      out.push(text(x, 264, value, { size: 15, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, 275, key, { size: 5, fill: c.mute, spacing: 1.4 }));
    });
    return out;
  });
  return `${open(W, NOTE_LOG, `${spec.label} log: 26 weeks, ${active} active days, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${peakTotal} commits in the busiest week, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/** 006 — the signature block: the page is signed and dated. */
function noteConnect(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = notebookPanel(paletteOf(spec, variant, theme), NOTE_CONNECT, "PLATE VI \u00b7 THE SIGNATURE", handle, (c) => {
    const out = [text(76, 76, ellipsise(nameOf(profile), 330, 26).text, { size: 26, family: SERIF, weight: 700, style: 'font-style="italic"', fill: c.ink })];
    out.push(line(72, 84, 420, 84, c.ink, 'stroke-width="1" opacity="0.75"'));
    out.push(text(76, 100, "THE AUTHOR", { size: 5, fill: c.mute, spacing: 1.8 }));
    out.push(text(76, 120, `github.com/${handle}`, { size: 9, family: MONO, fill: c.ink }));
    out.push(text(76, 136, `LAST PUSH \u00b7 ${last}`, { size: 5.4, fill: c.mute, spacing: 1.3 }));
    out.push(line(468, 56, 468, 136, c.rule, 'stroke-width="0.9" opacity="0.7"'));
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["ELEMENTS", String(repos.length)],
      ["STARS", formatCompact(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 492 + (i % 2) * 176;
      const y = 74 + Math.floor(i / 2) * 40;
      out.push(text(x, y, value, { size: 14, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, y + 11, key, { size: 5, fill: c.mute, spacing: 1.4 }));
    });
    out.push(`<g transform="rotate(-5 800 116)">`);
    out.push(rect(744, 98, 112, 34, "none", `stroke="${c.rule}" stroke-width="1.6" opacity="0.9"`));
    out.push(text(800, 121, "SIGNED", { size: 13, family: SERIF, weight: 700, fill: c.rule, spacing: 3.2, anchor: "middle" }));
    out.push(`</g>`);
    out.push(text(492, 148, "page kept by hand, numbers from the public profile", { size: 6.8, family: SERIF, style: 'font-style="italic"', fill: c.mute }));
    return out;
  });
  return `${open(W, NOTE_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${repos.length} pinned repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* ------------------------------------------------------------------ *
 * Postage sheet hero — one perforated sheet on a dark mat: a stamp per
 * pinned repo, its denomination the real star count, a monogram engraving,
 * and one postmark dated from the newest real push. Paper, not a plastic card.
 * ------------------------------------------------------------------ */
export const HERO_STAMP = 600;

function stampColor(p) {
  const base = p.light
    ? { mat: "#cabfae", sheet: "#fbf6e9", stock: "#fffdf6", ink: "#27221b", soft: "#6d6252",
      red: "#97302a", indigo: "#33417a", green: "#446f4f", ochre: "#9a6f28",
      tints: ["#f0dcd2", "#dde3ef", "#dfeadb", "#f0e5cd"] }
    : { mat: "#141110", sheet: "#efe6d2", stock: "#f4ecda", ink: "#2a231c", soft: "#7d7364",
      red: "#a83a30", indigo: "#3a4a86", green: "#4a7a56", ochre: "#b07f33",
      tints: ["#e6d3c6", "#d3dbec", "#d4e2cf", "#e8dcc2"] };
  // The theme reaches only the trim: the cancel ink and the sheet rule.
  return { ...base, cancel: mix(base.red, p.accent, 0.35), rule: mix(base.indigo, p.second, 0.3), inky: mix(base.indigo, p.second, 0.45) };
}

/** The perforated edge: punched dots in the mat colour, one line per side. */
function stampPerf(c, x, y, w, h) {
  const m = 'stroke-linecap="round" stroke-dasharray="0.1 5.6" stroke-width="3.4"';
  return [
    line(x, y, x + w, y, c.mat, m),
    line(x, y + h, x + w, y + h, c.mat, m),
    line(x, y, x, y + h, c.mat, m),
    line(x + w, y, x + w, y + h, c.mat, m),
  ].join("");
}

/** One stamp: engraving, denomination in both corners, name in the band. */
function stampItem(c, x, y, w, h, ink, monogram, name, denom, extra = "", sub = "") {
  const dw = w - 34;
  const dh = h - 64;
  return rect(x, y, w, h, c.stock)
    + stampPerf(c, x, y, w, h)
    + rect(x + 8.5, y + 8.5, w - 17, h - 17, "none", `stroke="${c.ink}" stroke-width="0.6" opacity="0.55"`)
    + rect(x + 17, y + 17, dw, dh, c.tints[ink % c.tints.length])
    + rect(x + 17, y + 17, dw, dh, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.7"`)
    + text(x + w / 2, y + 30, "POSTAGE", { size: 4.2, fill: c.ink, spacing: 2.2, anchor: "middle", opacity: 0.8 })
    + extra
    + text(x + 13, y + h - 13, denom, { size: 5.6, family: MONO, fill: c.ink })
    + text(x + w - 13, y + h - 13, denom, { size: 5.6, family: MONO, fill: c.ink, anchor: "end" })
    + text(x + w / 2, y + h - 13, ellipsise(String(name).toUpperCase(), w - 76, 5.6).text, { size: 5.6, family: SERIF, weight: 700, fill: c.ink, spacing: 0.5, anchor: "middle" })
    + (sub ? text(x + w / 2, y + h - 4, sub, { size: 4.2, fill: c.soft, spacing: 1.2, anchor: "middle" }) : "");
}

/** The rubber postmark: a ring, the date, and three wavy lines running left. */
function stampCancel(c, cx, cy, date, where) {
  const out = [
    circle(cx, cy, 42, "none", `stroke="${c.cancel}" stroke-width="1.8" opacity="0.9"`),
    circle(cx, cy, 35, "none", `stroke="${c.cancel}" stroke-width="0.7" opacity="0.75"`),
  ];
  for (let i = 0; i < 3; i += 1) {
    out.push(`<path d="M${cx - 206} ${cy - 14 + i * 13} q 9 -7 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 18 0" fill="none" stroke="${c.cancel}" stroke-width="1.4" opacity="0.8"/>`);
  }
  out.push(text(cx, cy - 12, ellipsise(where.toUpperCase(), 74, 5).text, { size: 5, fill: c.cancel, spacing: 1.5, anchor: "middle" }));
  out.push(text(cx, cy + 1, date, { size: 9.4, family: SERIF, weight: 700, fill: c.cancel, spacing: 0.4, anchor: "middle" }));
  out.push(text(cx, cy + 15, "CANCELLED", { size: 4.6, fill: c.cancel, spacing: 2, anchor: "middle" }));
  return out.join("");
}

/** A tiny engraving for a stamp: six plates, picked from the repo name. */
function stampScene(c, cx, cy, s, kind) {
  const m = `fill="none" stroke="${c.ink}" stroke-width="0.9"`;
  const r = s / 2;
  if (kind === 0) {
    // A domed hall.
    return [
      path(`M${cx - r * 0.85} ${cy + r * 0.55} H${cx + r * 0.85}`, m),
      path(`M${cx - r * 0.6} ${cy + r * 0.1} a${r * 0.6} ${r * 0.62} 0 0 1 ${r * 1.2} 0`, m),
      line(cx - r * 0.55, cy + r * 0.1, cx - r * 0.55, cy + r * 0.55, c.ink, 'stroke-width="0.8"'),
      line(cx, cy + r * 0.1, cx, cy + r * 0.55, c.ink, 'stroke-width="0.8"'),
      line(cx + r * 0.55, cy + r * 0.1, cx + r * 0.55, cy + r * 0.55, c.ink, 'stroke-width="0.8"'),
      line(cx, cy - r * 0.55, cx, cy - r * 0.85, c.ink, 'stroke-width="0.8"'),
      line(cx - r * 0.7, cy + r * 0.72, cx + r * 0.7, cy + r * 0.72, c.ink, 'stroke-width="0.6"'),
    ].join("");
  }
  if (kind === 1) {
    // A radio tower.
    const out = [line(cx - r * 0.45, cy + r * 0.8, cx + r * 0.45, cy + r * 0.8, c.ink, 'stroke-width="0.8"')];
    out.push(path(`M${cx - r * 0.3} ${cy + r * 0.8} L${cx - r * 0.06} ${cy - r * 0.6} H${cx + r * 0.06} L${cx + r * 0.3} ${cy + r * 0.8}`, m));
    out.push(line(cx, cy - r * 0.6, cx, cy - r * 0.95, c.ink, 'stroke-width="0.8"'));
    [-0.35, 0.05, 0.45].forEach((t) => out.push(line(cx - r * (0.26 - t * 0.16), cy + r * t, cx + r * (0.26 - t * 0.16), cy + r * t, c.ink, 'stroke-width="0.5" opacity="0.7"')));
    out.push(circle(cx, cy - r * 0.95, 1.4, c.ink));
    return out.join("");
  }
  if (kind === 2) {
    // A ship on two lines of water.
    return [
      path(`M${cx - r * 0.75} ${cy + r * 0.25} H${cx + r * 0.75} L${cx + r * 0.45} ${cy + r * 0.6} H${cx - r * 0.45} Z`, m),
      line(cx, cy + r * 0.25, cx, cy - r * 0.75, c.ink, 'stroke-width="0.9"'),
      path(`M${cx - r * 0.5} ${cy - r * 0.05} L${cx - r * 0.05} ${cy - r * 0.68} L${cx - r * 0.05} ${cy - r * 0.05} Z`, m),
      path(`M${cx + r * 0.08} ${cy - r * 0.15} L${cx + r * 0.5} ${cy - r * 0.62} L${cx + r * 0.5} ${cy - r * 0.15} Z`, m),
      path(`M${cx - r * 0.85} ${cy + r * 0.72} q${r * 0.22} ${-r * 0.1} ${r * 0.44} 0 t${r * 0.44} 0 t${r * 0.44} 0`, m),
      path(`M${cx - r * 0.85} ${cy + r * 0.9} q${r * 0.22} ${-r * 0.1} ${r * 0.44} 0 t${r * 0.44} 0 t${r * 0.44} 0`, m),
    ].join("");
  }
  if (kind === 3) {
    // A cog.
    const out = [circle(cx, cy, r * 0.5, "none", `stroke="${c.ink}" stroke-width="1"`), circle(cx, cy, r * 0.2, "none", `stroke="${c.ink}" stroke-width="0.9"`)];
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      out.push(line(cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5, cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82, c.ink, 'stroke-width="1.4"'));
    }
    return out.join("");
  }
  if (kind === 4) {
    // A tree.
    return [
      line(cx, cy + r * 0.85, cx, cy + r * 0.1, c.ink, 'stroke-width="1.2"'),
      path(`M${cx} ${cy + r * 0.4} l${-r * 0.25} ${-r * 0.3}`, m),
      path(`M${cx} ${cy + r * 0.25} l${r * 0.25} ${-r * 0.3}`, m),
      path(`M${cx - r * 0.55} ${cy + r * 0.15} a${r * 0.55} ${r * 0.5} 0 0 1 ${r * 1.1} 0 Z`, m),
      path(`M${cx - r * 0.35} ${cy - r * 0.15} q${r * 0.1} ${-r * 0.4} ${r * 0.35} ${-r * 0.45}`, `fill="none" stroke="${c.ink}" stroke-width="0.4" opacity="0.5"`),
      line(cx - r * 0.7, cy + r * 0.85, cx + r * 0.7, cy + r * 0.85, c.ink, 'stroke-width="0.7"'),
    ].join("");
  }
  // A three-arch bridge.
  return [
    line(cx - r * 0.85, cy - r * 0.1, cx + r * 0.85, cy - r * 0.1, c.ink, 'stroke-width="1.1"'),
    path(`M${cx - r * 0.8} ${cy - r * 0.1} v${r * 0.5}`, m),
    path(`M${cx + r * 0.8} ${cy - r * 0.1} v${r * 0.5}`, m),
    path(`M${cx - r * 0.62} ${cy + r * 0.4} a${r * 0.24} ${r * 0.34} 0 0 1 ${r * 0.48} 0`, m),
    path(`M${cx - r * 0.14} ${cy + r * 0.4} a${r * 0.24} ${r * 0.34} 0 0 1 ${r * 0.48} 0`, m),
    path(`M${cx + r * 0.34} ${cy + r * 0.4} a${r * 0.24} ${r * 0.34} 0 0 1 ${r * 0.48} 0`, m),
    path(`M${cx - r * 0.85} ${cy + r * 0.62} q${r * 0.22} ${-r * 0.1} ${r * 0.44} 0 t${r * 0.44} 0 t${r * 0.44} 0 t${r * 0.44} 0`, `fill="none" stroke="${c.ink}" stroke-width="0.5" opacity="0.6"`),
  ].join("");
}

function stampHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = stampColor(p);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const dates = repos.map((repo) => clean(repo.pushedAt).slice(0, 10)).filter((value) => /^\d{4}-\d{2}-\d{2}$/.test(value)).sort();
  const last = dates.length ? dates[dates.length - 1] : "";
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const stampDate = last ? `${last.slice(8, 10)} ${months[Number(last.slice(5, 7)) - 1]} ${last.slice(0, 4)}` : "UNDATED";
  const body = [rect(0, 0, W, HERO_STAMP, c.mat)];

  // The sheet, with a shadow so it sits on the mat.
  body.push(rect(48, 40, 792, 536, "#000000", 'opacity="0.22"'));
  body.push(rect(44, 32, 792, 536, c.sheet));
  body.push(rect(44, 32, 792, 536, "none", `stroke="${c.ink}" stroke-width="0.7" opacity="0.35"`));

  // One big stamp across the top, the whole portrait in its window.
  const bs = 300;
  const bx = 290;
  const by = 84;
  const photo = bs - 64;
  const px = bx + 17 + (bs - 34 - photo) / 2;
  const faceInner = Array.isArray(profile?.avatarGrid)
    ? `<defs><clipPath id="st-face"><rect x="${px}" y="${by + 17}" width="${photo}" height="${photo}"/></clipPath></defs><g clip-path="url(#st-face)">${mosaic(profile.avatarGrid, { x: px, y: by + 17, cell: photo / 28, clipId: "st-face-grid" })}</g><rect x="${px}" y="${by + 17}" width="${photo}" height="${photo}" fill="none" stroke="${c.ink}" stroke-width="1"/>`
    : text(bx + bs / 2, by + bs / 2, nameOf(profile).split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase(), { size: 64, family: SERIF, weight: 700, fill: c.ink, anchor: "middle" });
  body.push(stampItem(c, bx, by, bs, bs, 0, "", "THE AUTHOR", grouped(num(profile, "followers")), faceInner));

  // The wide printed margins of a souvenir sheet: who it is, then the tally.
  const nameLines = clampLines(name.toUpperCase(), 190, 17, 2);
  nameLines.forEach((row, i) => body.push(text(72, 148 + i * 20, row, { size: 17, family: SERIF, weight: 700, fill: c.ink, spacing: 1.8 })));
  body.push(text(72, 200, `@${handle}`, { size: 7.4, fill: c.cancel, spacing: 0.8 }));
  body.push(line(72, 212, 270, 212, c.rule, 'stroke-width="0.8" opacity="0.6"'));
  clampLines(clean(profile.bio, "No statement on file."), 196, 7.4, 3).forEach((row, i) => body.push(text(72, 232 + i * 11, row, { size: 7.4, fill: c.ink, opacity: 0.9 })));
  body.push(text(72, 292, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`.toUpperCase(), { size: 5, fill: c.soft, spacing: 1.3 }));
  body.push(text(72, 314, `ISSUE 2026 \u00b7 ${repos.length} STAMPS`, { size: 5, fill: c.soft, spacing: 1.4 }));

  body.push(text(610, 148, "POSTAGE SHEET", { size: 6, fill: c.ink, spacing: 2.4 }));
  body.push(text(610, 160, "SHEET 1 OF 1 \u00b7 KEEP DRY", { size: 5, fill: c.soft, spacing: 1.4 }));
  body.push(line(610, 172, 808, 172, c.rule, 'stroke-width="0.8" opacity="0.6"'));
  [
    ["COMMITS THIS YEAR", grouped(yearTotal(profile))],
    ["STARS", formatCompact(num(profile, "totalStars"))],
    ["REPOSITORIES", grouped(num(profile, "totalRepos"))],
    ["FOLLOWERS", grouped(num(profile, "followers"))],
  ].forEach(([key, value], i) => {
    const x = 610;
    const y = 200 + i * 46;
    body.push(text(x, y, value, { size: 15, family: SERIF, weight: 700, fill: c.ink }));
    body.push(text(x, y + 10, key, { size: 4.8, fill: c.soft, spacing: 1.4 }));
  });

  // Four small stamps in a row under the big one, one per pinned repo.
  const sw = 172;
  const sh = 140;
  const rowY = 400;
  const used = [];
  for (let i = 0; i < 4; i += 1) {
    const x = 72 + i * (sw + 16);
    const repo = repos[i];
    if (!repo) {
      body.push(rect(x, rowY, sw, sh, "none", `stroke="${c.grid}" stroke-width="0.8" stroke-dasharray="3 4" opacity="0.8"`));
      continue;
    }
    const seed = Array.from(clean(repo.name, "x")).reduce((n, ch) => n + ch.charCodeAt(0) * 7, 0);
    let kind = seed % 6;
    while (used.includes(kind) && used.length < 6) kind = (kind + 1) % 6;
    used.push(kind);
    const scene = stampScene(c, x + sw / 2, rowY + 17 + (sh - 64) / 2, 58, kind);
    body.push(stampItem(c, x, rowY, sw, sh, i, "", clean(repo.name, "untitled"), formatCompact(Number(repo.stars) || 0), scene, clean(repo.language, "mixed").toUpperCase()));
  }

  // One hand cancel across the big stamp, dated from the newest real push.
  body.push(stampCancel(c, 560, 300, stampDate, clean(profile.location, "the post office")));

  body.push(text(72, 556, "TEAR ALONG THE PERFORATIONS", { size: 4.8, fill: c.soft, spacing: 1.6 }));
  body.push(text(808, 556, `github.com/${handle}`, { size: 4.8, fill: c.soft, spacing: 1.4, anchor: "end" }));

  return `${open(W, HERO_STAMP, `${name}: postage sheet, ${repos.length} stamps, top stamp ${clean(repos[0]?.name, "none")} at ${Number(repos[0]?.stars) || 0} stars, ${grouped(yearTotal(profile))} contributions this year, cancelled ${stampDate}, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/* --- The postage panels: the same sheet, torn into strips. -------- */
export const STAMP_ABOUT = 190;
export const STAMP_CARD_H = 190;
export const STAMP_SKILLS = 300;
export const STAMP_LOG = 300;
export const STAMP_CONNECT = 172;

function stampPanel(p, H, label, handle, body) {
  const c = stampColor(p);
  const out = [rect(0, 0, W, H, c.sheet)];
  out.push(stampPerf(c, 8, 8, W - 16, H - 16));
  out.push(text(28, 30, label, { size: 5.6, fill: c.soft, spacing: 1.8 }));
  out.push(text(W - 28, 30, `github.com/${handle}`, { size: 5.4, fill: c.soft, spacing: 1.2, anchor: "end" }));
  out.push(line(28, 38, W - 28, 38, c.rule, 'stroke-width="0.6" opacity="0.5"'));
  out.push(...body(c));
  out.push(line(28, H - 18, W - 28, H - 18, c.rule, 'stroke-width="0.6" opacity="0.4"'));
  return out;
}

/** 002 — the legend: what a stamp, a denomination and a cancel mean. */
function stampAbout(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const name = nameOf(profile).toUpperCase();
  const body = stampPanel(paletteOf(spec, variant, theme), STAMP_ABOUT, "PLATE II \u00b7 THE LEGEND", handle, (c) => {
    const out = [];
    const photo = 84;
    const px = 40;
    const py = 56;
    const inner = Array.isArray(profile?.avatarGrid)
      ? `<defs><clipPath id="sl-face"><rect x="${px}" y="${py}" width="${photo}" height="${photo}"/></clipPath></defs><g clip-path="url(#sl-face)">${mosaic(profile.avatarGrid, { x: px, y: py, cell: photo / 28, clipId: "sl-face-grid" })}</g>`
      : text(px + photo / 2, py + photo / 2 + 8, nameOf(profile).split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase(), { size: 26, family: SERIF, weight: 700, fill: c.ink, anchor: "middle" });
    out.push(rect(px - 6, py - 6, photo + 12, photo + 12, c.stock));
    out.push(stampPerf(c, px - 6, py - 6, photo + 12, photo + 12));
    out.push(inner);
    out.push(rect(px, py, photo, photo, "none", `stroke="${c.ink}" stroke-width="0.8"`));
    out.push(text(150, 84, ellipsise(name, 300, 20).text, { size: 20, family: SERIF, weight: 700, fill: c.ink, spacing: 1.6 }));
    out.push(text(150, 100, `@${handle}`, { size: 7.2, fill: c.cancel, spacing: 0.8 }));
    clampLines(clean(profile.bio, "No statement on file."), 320, 7.6, 2).forEach((row, i) => out.push(text(150, 120 + i * 11, row, { size: 7.6, fill: c.ink, opacity: 0.9 })));
    out.push(text(150, 150, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`.toUpperCase(), { size: 4.8, fill: c.soft, spacing: 1.3 }));
    out.push(line(506, 54, 506, 152, c.rule, 'stroke-width="0.7" opacity="0.55"'));
    [
      ["ONE STAMP \u00b7 ONE REPOSITORY", "the four beside the portrait"],
      ["DENOMINATION \u00b7 REAL STARS", "printed in both bottom corners"],
      ["CANCEL DATE \u00b7 NEWEST PUSH", "not the day the sheet was made"],
    ].forEach(([head, sub], i) => {
      const y = 74 + i * 30;
      out.push(circle(524, y - 4, 3.4, i === 1 ? c.stock : "none", i === 1 ? `stroke="${c.ink}" stroke-width="0.6"` : `stroke="${c.cancel}" stroke-width="1.2"`));
      out.push(text(540, y, head, { size: 6.4, fill: c.ink, spacing: 0.9 }));
      out.push(text(540, y + 9, sub, { size: 5.2, fill: c.soft }));
    });
    return out;
  });
  return `${open(W, STAMP_ABOUT, `${nameOf(profile)}: sheet legend, @${handle}, ${reposOf(profile).length} stamps at ${num(profile, "totalStars")} stars, one stamp per repository, denomination is real stars, cancel dated from the newest push, ${clean(profile.location, "unlisted")}`)}${body.join("")}</svg>`;
}

/** 003 — one enlarged stamp per repository: vignette, caption, corners. */
function stampCard(spec, repo, index, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = stampColor(p);
  const w = CARD_W - 32;
  const h = STAMP_CARD_H - 32;
  const x = 16;
  const y = 16;
  const lang = clean(repo.language, "mixed").toUpperCase();
  const stars = formatCompact(Number(repo.stars) || 0);
  const forks = formatCompact(Number(repo.forks) || 0);
  const seed = Array.from(clean(repo.name, "x")).reduce((n, ch) => n + ch.charCodeAt(0) * 7, 0);
  const out = [rect(0, 0, CARD_W, STAMP_CARD_H, c.sheet), stampPerf(c, 4, 4, CARD_W - 8, STAMP_CARD_H - 8)];
  out.push(rect(x, y, w, h, c.stock));
  out.push(stampPerf(c, x, y, w, h));
  out.push(rect(x + 8.5, y + 8.5, w - 17, h - 17, "none", `stroke="${c.ink}" stroke-width="0.6" opacity="0.5"`));
  const dw = w - 34;
  const dh = h - 64;
  out.push(rect(x + 17, y + 17, dw, dh, c.tints[index % c.tints.length]));
  out.push(rect(x + 17, y + 17, dw, dh, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.7"`));
  out.push(text(x + w / 2, y + 30, "POSTAGE", { size: 4.2, fill: c.ink, spacing: 2.2, anchor: "middle", opacity: 0.8 }));
  out.push(text(x + 24, y + 40, `No. ${String(index + 1).padStart(2, "0")}`, { size: 4.8, fill: c.ink, spacing: 1.2 }));
  out.push(text(x + w - 24, y + 40, `FORKS ${forks}`, { size: 4.8, fill: c.ink, spacing: 1.2, anchor: "end" }));
  out.push(stampScene(c, x + 80, y + 17 + dh / 2 + 6, 72, (seed + index) % 6));
  const caption = clampLines(clean(repo.description, "no description given"), 232, 7.2, 2);
  caption.forEach((row, i) => out.push(text(x + 128, y + 74 + i * 11, row, { size: 7.2, family: SERIF, fill: c.ink, opacity: 0.92 })));
  out.push(text(x + 128, y + 104, lang, { size: 4.8, fill: c.soft, spacing: 1.4 }));
  out.push(text(x + 13, y + h - 13, stars, { size: 6.2, family: MONO, fill: c.ink }));
  out.push(text(x + w - 13, y + h - 13, stars, { size: 6.2, family: MONO, fill: c.ink, anchor: "end" }));
  out.push(text(x + w / 2, y + h - 13, ellipsise(clean(repo.name, "untitled").toUpperCase(), w - 76, 6.4).text, { size: 6.4, family: SERIF, weight: 700, fill: c.ink, spacing: 0.6, anchor: "middle" }));
  return `${open(CARD_W, STAMP_CARD_H, `${clean(repo.name, "a repository")}: postage stamp ${index + 1}, ${lang}, ${Number(repo.stars) || 0} stars, ${Number(repo.forks) || 0} forks, last push ${clean(repo.pushedAt).slice(0, 10) || "undated"}`)}${out.join("")}</svg>`;
}

/** 004 — languages as denominations: one stamp per language, its share printed. */
function stampSkills(spec, profile, variant, theme) {
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = stampPanel(paletteOf(spec, variant, theme), STAMP_SKILLS, "PLATE IV \u00b7 THE DENOMINATIONS", handleOf(profile), (c) => {
    const out = [];
    const sw = 124;
    const sh = 156;
    const y = 62;
    langs.forEach((lang, i) => {
      const x = 28 + i * (sw + 10);
      const share = pctOf(lang, all);
      const symbol = clean(lang.name, "??").replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "??";
      out.push(rect(x, y, sw, sh, c.stock), stampPerf(c, x, y, sw, sh));
      out.push(rect(x + 17, y + 17, sw - 34, sh - 64, c.tints[i % c.tints.length]));
      out.push(rect(x + 17, y + 17, sw - 34, sh - 64, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.7"`));
      // Security print: three dashed rings behind the symbol.
      [34, 27, 20].forEach((rr) => out.push(circle(x + sw / 2, y + 17 + (sh - 64) / 2 - 6, rr, "none", `stroke="${c.ink}" stroke-width="0.4" stroke-dasharray="1.6 3.2" opacity="0.5"`)));
      out.push(text(x + sw / 2, y + 17 + (sh - 64) - 7, "2026", { size: 4.2, fill: c.ink, spacing: 1.6, anchor: "middle", opacity: 0.6 }));
      out.push(text(x + sw / 2, y + 17 + (sh - 64) / 2 + 2, symbol, { size: 17, family: SERIF, weight: 700, fill: c.ink, anchor: "middle" }));
      out.push(text(x + sw / 2, y + 30, "POSTAGE", { size: 4, fill: c.ink, spacing: 2, anchor: "middle", opacity: 0.75 }));
      out.push(text(x + 12, y + sh - 13, `${share}%`, { size: 5.6, family: MONO, fill: c.ink }));
      out.push(text(x + sw - 12, y + sh - 13, `${share}%`, { size: 5.6, family: MONO, fill: c.ink, anchor: "end" }));
      out.push(text(x + sw / 2, y + sh - 13, ellipsise(clean(lang.name, "unknown").toUpperCase(), sw - 54, 5).text, { size: 5, family: SERIF, weight: 700, fill: c.ink, spacing: 0.4, anchor: "middle" }));
      out.push(text(x + sw / 2, y + sh + 14, `${share}% OF CODE`, { size: 4.8, fill: c.soft, spacing: 1.3, anchor: "middle" }));
    });
    if (!langs.length) out.push(text(28, 110, "no stamps issued yet", { size: 9, family: SERIF, style: 'font-style="italic"', fill: c.soft }));
    out.push(text(28, 258, `${all.length} DENOMINATIONS \u00b7 ${grouped(yearTotal(profile))} COMMITS THIS YEAR \u00b7 EACH VALUE IS ITS REAL SHARE OF CODE`, { size: 5.2, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, STAMP_SKILLS, `${spec.label} denominations: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

/** 005 — the year as a strip of cancellations, one per week. */
function stampLog(spec, profile, variant, theme) {
  const totals = weekTotals(profile).slice(-26);
  const max = Math.max(1, ...totals);
  const peak = totals.length ? totals.indexOf(Math.max(...totals)) : -1;
  const peakTotal = peak >= 0 ? totals[peak] : 0;
  const active = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const body = stampPanel(paletteOf(spec, variant, theme), STAMP_LOG, "PLATE V \u00b7 THE CANCELLATIONS", handleOf(profile), (c) => {
    const out = [text(28, 62, "26 WEEKS, ONE CANCEL A WEEK", { size: 6.4, fill: c.ink, spacing: 1.6 })];
    if (peakTotal > 0) out.push(text(W - 28, 62, `HEAVIEST \u00b7 ${peakTotal} COMMITS`, { size: 5.2, fill: c.cancel, spacing: 1.4, anchor: "end" }));
    totals.forEach((t, i) => {
      const cx = 40 + i * 32;
      const cy = 122;
      const share = t / max;
      const r = 5 + share * 7;
      const ink = i === peak ? 1 : 0.3 + 0.65 * share;
      // A ring and two wavy lines to its right: the mark a clerk makes.
      out.push(circle(cx, cy, r, "none", `stroke="${c.cancel}" stroke-width="${i === peak ? 1.6 : 1}" opacity="${ink.toFixed(2)}"`));
      for (let k = 0; k < 2; k += 1) {
        const wy = cy - 3 + k * 6;
        out.push(`<path d="M${cx + r * 0.4} ${wy} q 5 -4 10 0 t 10 0" fill="none" stroke="${c.cancel}" stroke-width="0.9" opacity="${(ink * 0.85).toFixed(2)}"/>`);
      }
      if (i % 5 === 0) out.push(text(cx, 152, String(i + 1), { size: 4.4, fill: c.soft, anchor: "middle" }));
    });
    out.push(text(40, 166, "WEEK 1", { size: 4.8, fill: c.soft, spacing: 1.3 }));
    out.push(text(40 + 25 * 32, 166, "WEEK 26", { size: 4.8, fill: c.soft, spacing: 1.3, anchor: "end" }));
    out.push(line(28, 186, W - 28, 186, c.rule, 'stroke-width="0.7" opacity="0.5"'));
    [
      ["CURRENT STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["ACTIVE DAYS", String(active)],
      ["THIS YEAR", grouped(yearTotal(profile))],
    ].forEach(([key, value], i) => {
      const x = 28 + i * 204;
      out.push(text(x, 218, value, { size: 15, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, 229, key, { size: 4.8, fill: c.soft, spacing: 1.4 }));
    });
    out.push(text(28, 254, "THE CANCEL IS DARKER IN THE WEEKS YOU WORKED", { size: 5, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, STAMP_LOG, `${spec.label} cancellations: 26 weeks, ${active} active days, ${num(profile, "streak")} day current streak, ${num(profile, "bestStreak")} day best, ${peakTotal} commits in the busiest week, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/** 006 — the address block, cancelled one last time. */
function stampConnect(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = stampPanel(paletteOf(spec, variant, theme), STAMP_CONNECT, "PLATE VI \u00b7 THE POSTMARK", handle, (c) => {
    const out = [text(28, 64, "DELIVER TO", { size: 4.8, fill: c.soft, spacing: 2 })];
    out.push(text(28, 92, ellipsise(nameOf(profile).toUpperCase(), 380, 17).text, { size: 17, family: SERIF, weight: 700, fill: c.ink, spacing: 1.4 }));
    out.push(text(28, 110, `@${handle} \u00b7 ${clean(profile.location, "unlisted")}`, { size: 6.6, fill: c.soft }));
    out.push(text(28, 132, `github.com/${handle}`, { size: 9, family: MONO, fill: c.ink }));
    out.push(text(28, 146, `LAST PUSH \u00b7 ${last}`, { size: 4.8, fill: c.soft, spacing: 1.3 }));
    out.push(line(470, 56, 470, 146, c.rule, 'stroke-width="0.7" opacity="0.5"'));
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["STAMPS", String(repos.length)],
      ["STARS", formatCompact(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 492 + (i % 2) * 168;
      const y = 78 + Math.floor(i / 2) * 40;
      out.push(text(x, y, value, { size: 13, family: SERIF, weight: 700, fill: c.ink }));
      out.push(text(x, y + 10, key, { size: 4.8, fill: c.soft, spacing: 1.3 }));
    });
    const dates = repos.map((repo) => clean(repo.pushedAt).slice(0, 10)).filter((v) => /^\d{4}-\d{2}-\d{2}$/.test(v)).sort();
    const month = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const newest = dates.length ? dates[dates.length - 1] : "";
    const label = newest ? `${newest.slice(8, 10)} ${month[Number(newest.slice(5, 7)) - 1]} ${newest.slice(0, 4)}` : "UNDATED";
    out.push(circle(786, 100, 40, "none", `stroke="${c.cancel}" stroke-width="1.8" opacity="0.9"`));
    out.push(circle(786, 100, 33, "none", `stroke="${c.cancel}" stroke-width="0.7" opacity="0.7"`));
    out.push(text(786, 90, "POSTED", { size: 4.6, fill: c.cancel, spacing: 2, anchor: "middle" }));
    out.push(text(786, 104, label, { size: 8.4, family: SERIF, weight: 700, fill: c.cancel, anchor: "middle" }));
    out.push(text(786, 116, "CANCELLED", { size: 4.2, fill: c.cancel, spacing: 1.8, anchor: "middle" }));
    return out;
  });
  return `${open(W, STAMP_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${repos.length} stamps, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The arcade screen: one CRT, one top-repos table. ---------------- */
export const HERO_ARCADE = 520;

function arcadeColor(p, variant) {
  // The light print is the same screen printed on paper: dark ink, no glow.
  if (variant === "light") {
    return {
      mat: "#ddd5c2",
      screen: "#f7f2e5",
      ink: "#14161c",
      dim: "#8b8577",
      cyan: "#0d7d94",
      orange: "#c9411a",
      red: "#7d2410",
      yellow: "#9a6b12",
      // The theme accent still shows on paper, darkened until it reads.
      cursor: legible(p?.accent || "#c9411a", ["#f7f2e5"], "#000000", 3),
      second: legible(p?.second || "#8b8577", ["#f7f2e5"], "#000000", 2),
    };
  }
  return {
    mat: "#04050a",
    screen: "#0a0c14",
    ink: "#e9f1ff",
    dim: "#5a6a8a",
    cyan: "#4fd2e8",
    orange: "#ff7a1a",
    red: "#c8301a",
    yellow: "#ffd23a",
    cursor: p?.accent || "#ffd23a",
    second: p?.second || "#5a6a8a",
  };
}

function arcadeHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const light = variant === "light";
  const c = arcadeColor(p, variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const repos = [...reposOf(profile)].sort((a, b) => (Number(b.stars) || 0) - (Number(a.stars) || 0)).slice(0, 10);
  const streak = num(profile, "streak");
  const body = [rect(0, 0, W, HERO_ARCADE, c.mat)];

  // The tube: a screen, a thin bezel, and corner brackets.
  body.push(rect(20, 16, 840, 488, "#000000", `opacity="${light ? 0.12 : 0.35}"`));
  body.push(rect(24, 20, 832, 480, c.screen));
  body.push(rect(24, 20, 832, 480, "none", `stroke="${c.dim}" stroke-width="0.8" opacity="${light ? 0.9 : 0.5}"`));
  for (const [bx, by, sx, sy] of [[36, 32, 1, 1], [844, 32, -1, 1], [36, 488, 1, -1], [844, 488, -1, -1]]) {
    body.push(line(bx, by, bx + sx * 20, by, c.cyan, 'stroke-width="1.6" opacity="0.85"'));
    body.push(line(bx, by, bx, by + sy * 20, c.cyan, 'stroke-width="1.6" opacity="0.85"'));
  }

  // Top bar: total stars, this year, the credit.
  body.push(text(56, 46, "TOTAL STARS", { size: 7, family: MONO, fill: c.yellow, spacing: 2 }));
  body.push(text(56, 64, formatCompact(num(profile, "totalStars")), { size: 13, family: MONO, weight: 700, fill: c.ink }));
  body.push(text(440, 46, "THIS YEAR", { size: 7, family: MONO, fill: c.cyan, spacing: 3, anchor: "middle" }));
  body.push(text(440, 64, grouped(yearTotal(profile)), { size: 13, family: MONO, weight: 700, fill: c.ink, anchor: "middle" }));
  body.push(text(824, 46, "CREDIT 01", { size: 7, family: MONO, fill: c.yellow, spacing: 2, anchor: "end" }));
  body.push(text(824, 64, "FREE PLAY", { size: 7, family: MONO, fill: c.dim, spacing: 2, anchor: "end" }));

  // A marquee strip of blocks, the lights along a cabinet top.
  for (let x = 56; x <= 818; x += 16) {
    const on = Math.round((x - 56) / 16) % 3 === 0;
    body.push(rect(x, 68, 6, 6, on ? c.orange : c.second, `opacity="${on ? 0.95 : light ? 0.3 : 0.45}"`));
  }

  // The title, drawn three times: a dark shadow, a red plate, an orange face.
  const title = "TOP REPOS";
  if (!light) body.push(text(444, 113, title, { size: 34, family: MONO, weight: 700, fill: c.red, spacing: 5, anchor: "middle", opacity: 0.45 }));
  body.push(text(443, 110, title, { size: 34, family: MONO, weight: 700, fill: c.red, spacing: 5, anchor: "middle" }));
  body.push(text(440, 107, title, { size: 34, family: MONO, weight: 700, fill: c.orange, spacing: 5, anchor: "middle" }));
  body.push(text(440, 128, "RANKED BY STARS", { size: 6, family: MONO, fill: c.cyan, spacing: 3, anchor: "middle" }));

  // Player card: the portrait, the name, and the streak with its block cursor.
  const px = 56;
  const py = 172;
  const cell = 4;
  body.push(text(px, 152, "PLAYER 1", { size: 6, family: MONO, fill: c.cyan, spacing: 2 }));
  body.push(rect(px - 4, py - 4, 112 + 8, 112 + 8, c.screen, `stroke="${c.cyan}" stroke-width="1"`));
  // Drawn after the scanlines so the face stays readable through the glass.
  const face = Array.isArray(profile?.avatarGrid)
    ? `<defs><clipPath id="ar-face"><rect x="${px}" y="${py}" width="112" height="112"/></clipPath></defs><g clip-path="url(#ar-face)">${mosaic(profile.avatarGrid, { x: px, y: py, cell, clipId: "ar-face-grid" })}</g>`
    : text(px + 56, py + 68, name.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase(), { size: 40, family: MONO, weight: 700, fill: c.ink, anchor: "middle" });
  body.push(text(px, 306, ellipsise(name.toUpperCase(), 150, 11).text, { size: 11, family: MONO, weight: 700, fill: c.ink, spacing: 1 }));
  body.push(text(px, 322, `@${handle}`, { size: 7, family: MONO, fill: c.cyan }));
  body.push(line(px, 334, px + 150, 334, c.dim, 'stroke-width="0.8" opacity="0.6"'));
  body.push(text(px, 352, "STREAK", { size: 6, family: MONO, fill: c.dim, spacing: 2 }));
  body.push(text(px, 372, `${streak} DAYS`, { size: 13, family: MONO, weight: 700, fill: c.yellow }));
  body.push(rect(px + 66, 361, 9, 13, c.cursor));
  body.push(text(px, 396, `BEST ${num(profile, "bestStreak")} DAYS`, { size: 6, family: MONO, fill: c.dim, spacing: 1.4 }));

  // The table: rank, repository, real stars.
  const left = 236;
  const right = 824;
  body.push(text(left, 152, "RANK", { size: 6, family: MONO, fill: c.dim, spacing: 2 }));
  body.push(text(left + 52, 152, "REPOSITORY", { size: 6, family: MONO, fill: c.dim, spacing: 2 }));
  body.push(text(right, 152, "STARS", { size: 6, family: MONO, fill: c.dim, spacing: 2, anchor: "end" }));
  body.push(line(left, 160, right, 160, c.dim, 'stroke-width="0.8" opacity="0.7"'));
  // Ten slots, as a cabinet table always has: the empty ones stay as dashes.
  for (let i = 0; i < 10; i += 1) {
    const y = 186 + i * 26;
    const repo = repos[i];
    const top = i === 0 && repo;
    body.push(text(left, y, String(i + 1).padStart(2, "0"), { size: 11, family: MONO, weight: 700, fill: repo ? (top ? c.yellow : c.cyan) : c.dim, opacity: repo ? 1 : 0.7 }));
    if (!repo) {
      body.push(text(left + 52, y, "---", { size: 11, family: MONO, fill: c.dim, spacing: 0.6, opacity: 0.7 }));
      body.push(text(right, y, "---", { size: 11, family: MONO, fill: c.dim, anchor: "end", opacity: 0.7 }));
      continue;
    }
    const label = ellipsise(clean(repo.name, "untitled").toUpperCase(), 400, 11).text;
    body.push(text(left + 52, y, label, { size: 11, family: MONO, weight: top ? 700 : 400, fill: top ? c.yellow : c.ink, spacing: 0.6 }));
    const end = left + 52 + textWidth(label, 11) + 10;
    body.push(line(end, y - 4, right - 74, y - 4, c.dim, 'stroke-width="0.8" stroke-dasharray="1 4" opacity="0.55"'));
    body.push(text(right, y, formatCompact(Number(repo.stars) || 0), { size: 11, family: MONO, weight: 700, fill: top ? c.yellow : c.ink, anchor: "end" }));
  }

  // The bottom line: insert coin, press start, the address.
  body.push(line(56, 448, 824, 448, c.dim, 'stroke-width="0.8" opacity="0.6"'));
  body.push(circle(44, 468, 6, "none", `stroke="${c.yellow}" stroke-width="1.2"`));
  body.push(rect(43, 464, 2, 8, c.yellow));
  body.push(text(56, 472, "INSERT COIN", { size: 7, family: MONO, fill: c.yellow, spacing: 2 }));
  body.push(text(440, 472, "PRESS START", { size: 9, family: MONO, weight: 700, fill: c.orange, spacing: 3, anchor: "middle" }));
  body.push(rect(440 + 52, 464, 8, 11, c.cursor));
  body.push(text(824, 472, `github.com/${handle}`, { size: 7, family: MONO, fill: c.dim, spacing: 1, anchor: "end" }));

  // Scanlines last, so they cross the type the way a tube does.
  for (let y = 22; y < 500; y += 3) body.push(line(24, y, 856, y, "#000000", `stroke-width="1" opacity="${light ? 0.06 : 0.28}"`));
  body.push(face);

  return `${open(W, HERO_ARCADE, `${name}: arcade top-repos screen, ${repos.length} ranked repositories, top score ${clean(repos[0]?.name, "none")} at ${Number(repos[0]?.stars) || 0} stars, ${num(profile, "totalStars")} stars in total, ${streak} day streak, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

/* --- The arcade panels: the same tube, one screen per section. ------ */
export const ARCADE_ABOUT = 190;
export const ARCADE_CARD_H = 190;
export const ARCADE_SKILLS = 300;
export const ARCADE_LOG = 300;
export const ARCADE_CONNECT = 172;

function arcadePanel(p, variant, H, label, handle, body) {
  const light = variant === "light";
  const c = arcadeColor(p, variant);
  const out = [rect(0, 0, W, H, c.mat), rect(8, 8, W - 16, H - 16, c.screen)];
  out.push(rect(8, 8, W - 16, H - 16, "none", `stroke="${c.dim}" stroke-width="0.8" opacity="${light ? 0.9 : 0.5}"`));
  out.push(text(28, 32, label, { size: 6, family: MONO, fill: c.cyan, spacing: 2.4 }));
  out.push(text(W - 28, 32, `github.com/${handle}`, { size: 6, family: MONO, fill: c.dim, spacing: 1.2, anchor: "end" }));
  out.push(line(28, 40, W - 28, 40, c.dim, 'stroke-width="0.8" opacity="0.6"'));
  out.push(...body(c));
  for (let y = 10; y < H - 8; y += 3) out.push(line(8, y, W - 8, y, "#000000", `stroke-width="1" opacity="${light ? 0.06 : 0.28}"`));
  return out;
}

/** 002 — the attract screen: who plays, and what the three columns mean. */
function arcadeAbout(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const name = nameOf(profile).toUpperCase();
  const body = arcadePanel(paletteOf(spec, variant, theme), variant, ARCADE_ABOUT, "ATTRACT MODE \u00b7 HOW TO READ THIS SCREEN", handle, (c) => {
    const out = [];
    const photo = 96;
    const px = 28;
    const py = 56;
    const face = Array.isArray(profile?.avatarGrid)
      ? `<defs><clipPath id="ar-about"><rect x="${px}" y="${py}" width="${photo}" height="${photo}"/></clipPath></defs><g clip-path="url(#ar-about)">${mosaic(profile.avatarGrid, { x: px, y: py, cell: photo / 28, clipId: "ar-about-grid" })}</g>`
      : text(px + photo / 2, py + photo / 2 + 10, name.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2), { size: 34, family: MONO, weight: 700, fill: c.ink, anchor: "middle" });
    out.push(rect(px - 4, py - 4, photo + 8, photo + 8, c.screen, `stroke="${c.cyan}" stroke-width="1"`));
    out.push(face);
    out.push(text(148, 76, ellipsise(name, 300, 18).text, { size: 18, family: MONO, weight: 700, fill: c.ink, spacing: 1.2 }));
    out.push(text(148, 92, `@${handle}`, { size: 7, family: MONO, fill: c.cyan }));
    clampLines(clean(profile.bio, "No bio given."), 300, 7.4, 2).forEach((row, i) => out.push(text(148, 112 + i * 11, row, { size: 7.4, fill: c.ink, opacity: 0.9 })));
    out.push(text(148, 148, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`.toUpperCase(), { size: 5, family: MONO, fill: c.dim, spacing: 1.3 }));
    out.push(line(470, 54, 470, 158, c.dim, 'stroke-width="0.8" opacity="0.55"'));
    [
      ["RANK 01", "the repository with the most stars"],
      ["STARS", "the real count from GitHub"],
      ["STREAK", "days in a row you pushed"],
    ].forEach(([head, sub], i) => {
      const y = 74 + i * 28;
      out.push(rect(486, y - 8, 8, 8, i === 0 ? c.yellow : c.cyan, `opacity="${i === 0 ? 1 : 0.8}"`));
      out.push(text(504, y, head, { size: 7, family: MONO, weight: 700, fill: c.ink, spacing: 1.2 }));
      out.push(text(504, y + 10, sub, { size: 5.4, family: MONO, fill: c.dim }));
    });
    return out;
  });
  return `${open(W, ARCADE_ABOUT, `${nameOf(profile)}: arcade attract screen, @${handle}, ${clean(profile.bio, "no bio")}, rank 01 is the repository with the most stars, stars are the real count from GitHub, the streak counts days in a row with a push`)}${body.join("")}</svg>`;
}

/** 003 — one repository as a stage card: rank, name, numbers. */
function arcadeCard(spec, repo, index, variant, theme) {
  const light = variant === "light";
  const c = arcadeColor(paletteOf(spec, variant, theme), variant);
  const w = CARD_W - 16;
  const h = ARCADE_CARD_H - 16;
  const x = 8;
  const y = 8;
  const out = [rect(0, 0, CARD_W, ARCADE_CARD_H, c.mat), rect(x, y, w, h, c.screen)];
  out.push(rect(x, y, w, h, "none", `stroke="${c.dim}" stroke-width="0.8" opacity="${light ? 0.9 : 0.5}"`));
  out.push(text(x + 16, y + 24, `STARS ${formatCompact(Number(repo.stars) || 0)}`, { size: 6, family: MONO, fill: c.yellow, spacing: 2 }));
  out.push(text(x + w - 16, y + 24, clean(repo.language, "mixed").toUpperCase(), { size: 6, family: MONO, fill: c.dim, spacing: 1.6, anchor: "end" }));
  out.push(line(x + 16, y + 32, x + w - 16, y + 32, c.dim, 'stroke-width="0.8" opacity="0.6"'));
  out.push(text(x + 16, y + 62, ellipsise(clean(repo.name, "untitled").toUpperCase(), w - 32, 16).text, { size: 16, family: MONO, weight: 700, fill: c.ink, spacing: 1 }));
  clampLines(clean(repo.description, "no description given"), w - 32, 7.4, 2).forEach((row, i) => out.push(text(x + 16, y + 82 + i * 11, row, { size: 7.4, fill: c.ink, opacity: 0.9 })));
  out.push(line(x + 16, y + 118, x + w - 16, y + 118, c.dim, 'stroke-width="0.8" opacity="0.5"'));
  [
    ["FORKS", formatCompact(Number(repo.forks) || 0)],
    ["LAST PUSH", clean(repo.pushedAt).slice(0, 10) || "undated"],
  ].forEach(([key, value], i) => {
    const cx = x + 16 + i * 190;
    out.push(text(cx, y + 140, value, { size: 11, family: MONO, weight: 700, fill: c.ink }));
    out.push(text(cx, y + 152, key, { size: 5, family: MONO, fill: c.dim, spacing: 1.4 }));
  });
  for (let yy = y + 2; yy < y + h; yy += 3) out.push(line(x, yy, x + w, yy, "#000000", `stroke-width="1" opacity="${light ? 0.06 : 0.28}"`));
  return `${open(CARD_W, ARCADE_CARD_H, `${clean(repo.name, "a repository")}: arcade stage card ${index + 1}, ${Number(repo.stars) || 0} stars, ${Number(repo.forks) || 0} forks, ${clean(repo.language, "mixed")}, last push ${clean(repo.pushedAt).slice(0, 10) || "undated"}`)}${out.join("")}</svg>`;
}

/** 004 — languages as cartridges, each with its real share of the code. */
function arcadeSkills(spec, profile, variant, theme) {
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = arcadePanel(paletteOf(spec, variant, theme), variant, ARCADE_SKILLS, "CARTRIDGES \u00b7 THE LANGUAGES YOU LOAD", handleOf(profile), (c) => {
    const out = [];
    const cw = 124;
    const ch = 168;
    const y = 58;
    langs.forEach((lang, i) => {
      const x = 28 + i * (cw + 10);
      const share = pctOf(lang, all);
      out.push(rect(x, y, cw, ch, c.screen, `stroke="${c.cyan}" stroke-width="1" opacity="0.9"`));
      out.push(rect(x + 8, y + 8, cw - 16, ch - 40, c.mat, `stroke="${c.dim}" stroke-width="0.8" opacity="0.7"`));
      out.push(rect(x + 14, y + 14, cw - 28, 44, c.screen, `stroke="${c.dim}" stroke-width="0.6" opacity="0.6"`));
      out.push(text(x + cw / 2, y + 44, `${share}%`, { size: 19, family: MONO, weight: 700, fill: c.orange, anchor: "middle" }));
      const bw = cw - 32;
      out.push(rect(x + 16, y + 76, bw, 8, c.screen, `stroke="${c.dim}" stroke-width="0.6" opacity="0.6"`));
      out.push(rect(x + 16, y + 76, Math.max(2, Math.round(bw * (share / 100))), 8, c.cyan, 'opacity="0.9"'));
      out.push(text(x + cw / 2, y + 104, "OF YOUR CODE", { size: 4.4, family: MONO, fill: c.dim, spacing: 1.2, anchor: "middle" }));
      for (let k = 0; k < 7; k += 1) out.push(rect(x + 14 + k * 14, y + ch - 26, 8, 14, c.yellow, 'opacity="0.85"'));
      out.push(text(x + cw / 2, y + ch + 14, ellipsise(clean(lang.name, "unknown").toUpperCase(), cw, 5.6).text, { size: 5.6, family: MONO, fill: c.ink, spacing: 1.2, anchor: "middle" }));
    });
    if (!langs.length) out.push(text(28, 110, "no cartridges loaded", { size: 9, family: MONO, fill: c.dim }));
    out.push(text(28, 262, `${all.length} LANGUAGES \u00b7 EACH SHARE IS ITS REAL PART OF YOUR CODE \u00b7 ${grouped(yearTotal(profile))} CONTRIBUTIONS THIS YEAR`, { size: 5.2, family: MONO, fill: c.dim, spacing: 1.2 }));
    return out;
  });
  return `${open(W, ARCADE_SKILLS, `${spec.label} cartridges: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

/** 005 — the year as a bar a week, then the four numbers that matter. */
function arcadeLog(spec, profile, variant, theme) {
  const totals = weekTotals(profile).slice(-26);
  const max = Math.max(1, ...totals);
  const peak = totals.length ? totals.indexOf(Math.max(...totals)) : -1;
  const peakTotal = peak >= 0 ? totals[peak] : 0;
  const active = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const body = arcadePanel(paletteOf(spec, variant, theme), variant, ARCADE_LOG, "CREDITS \u00b7 THE LAST 26 WEEKS", handleOf(profile), (c) => {
    const out = [text(28, 62, "ONE BAR A WEEK \u00b7 TALLER MEANS MORE COMMITS", { size: 6, family: MONO, fill: c.ink, spacing: 1.6 })];
    if (peakTotal > 0) out.push(text(W - 28, 62, `BEST WEEK \u00b7 ${peakTotal}`, { size: 5.4, family: MONO, fill: c.yellow, spacing: 1.4, anchor: "end" }));
    const base = 186;
    totals.forEach((t, i) => {
      const bx = 28 + i * 32;
      const bh = Math.max(2, Math.round((t / max) * 96));
      out.push(rect(bx, base - bh, 18, bh, i === peak ? c.yellow : c.cyan, `opacity="${i === peak ? 1 : (0.35 + 0.55 * (t / max)).toFixed(2)}"`));
      if (i % 5 === 0) out.push(text(bx + 9, base + 12, String(i + 1), { size: 4.6, family: MONO, fill: c.dim, anchor: "middle" }));
    });
    out.push(line(28, base, W - 28, base, c.dim, 'stroke-width="0.8" opacity="0.7"'));
    out.push(text(28, base + 26, "WEEK 1", { size: 4.8, family: MONO, fill: c.dim, spacing: 1.3 }));
    out.push(text(W - 28, base + 26, "WEEK 26", { size: 4.8, family: MONO, fill: c.dim, spacing: 1.3, anchor: "end" }));
    out.push(line(28, 226, W - 28, 226, c.dim, 'stroke-width="0.8" opacity="0.5"'));
    [
      ["STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST", `${num(profile, "bestStreak")} DAYS`],
      ["ACTIVE DAYS", String(active)],
      ["THIS YEAR", grouped(yearTotal(profile))],
    ].forEach(([key, value], i) => {
      const x = 28 + i * 204;
      out.push(text(x, 254, value, { size: 14, family: MONO, weight: 700, fill: c.ink }));
      out.push(text(x, 266, key, { size: 5, family: MONO, fill: c.dim, spacing: 1.4 }));
    });
    return out;
  });
  return `${open(W, ARCADE_LOG, `${spec.label} credits: 26 weeks, ${active} active days, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${peakTotal} commits in the best week, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/** 006 — the coin slot: the address, the counts, one credit left. */
function arcadeConnect(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = arcadePanel(paletteOf(spec, variant, theme), variant, ARCADE_CONNECT, "COIN SLOT \u00b7 ONE CREDIT LEFT", handle, (c) => {
    const out = [text(28, 62, "PLAYER", { size: 5, family: MONO, fill: c.dim, spacing: 2 })];
    out.push(text(28, 88, ellipsise(nameOf(profile).toUpperCase(), 360, 16).text, { size: 16, family: MONO, weight: 700, fill: c.ink, spacing: 1.2 }));
    out.push(text(28, 104, `@${handle} \u00b7 ${clean(profile.location, "unlisted")}`, { size: 6.4, family: MONO, fill: c.dim }));
    out.push(text(28, 126, `github.com/${handle}`, { size: 9, family: MONO, fill: c.cyan }));
    out.push(text(28, 140, `LAST PUSH \u00b7 ${last}`, { size: 4.8, family: MONO, fill: c.dim, spacing: 1.3 }));
    out.push(line(430, 54, 430, 146, c.dim, 'stroke-width="0.8" opacity="0.5"'));
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["REPOS", String(repos.length)],
      ["STARS", formatCompact(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 452 + (i % 2) * 168;
      const y = 76 + Math.floor(i / 2) * 38;
      out.push(text(x, y, value, { size: 13, family: MONO, weight: 700, fill: c.ink }));
      out.push(text(x, y + 10, key, { size: 4.8, family: MONO, fill: c.dim, spacing: 1.3 }));
    });
    out.push(rect(800, 62, 44, 76, c.mat, `stroke="${c.dim}" stroke-width="0.8" opacity="0.9"`));
    out.push(rect(818, 84, 8, 34, c.yellow, 'opacity="0.9"'));
    out.push(circle(822, 132, 5, "none", `stroke="${c.yellow}" stroke-width="1.2"`));
    out.push(text(822, 156, "COIN", { size: 4.4, family: MONO, fill: c.dim, spacing: 1.2, anchor: "middle" }));
    return out;
  });
  return `${open(W, ARCADE_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${repos.length} repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The cockpit: one panel, one gauge per real number. -------------- */
export const HERO_COCKPIT = 520;

function cockpitColor(p, variant) {
  // The light print is the same panel as a maintenance-manual figure.
  if (variant === "light") {
    return {
      panel: "#e6e1d5",
      plate: "#f8f5ec",
      face: "#f8f5ec",
      ink: "#1b1c20",
      dim: "#6f6c62",
      chrome: "#a9a496",
      amber: "#a86410",
      teal: "#17786f",
      red: "#a8352b",
      sky: "#cfe0ee",
      ground: "#e0cdb4",
      cursor: legible(p?.accent || "#a86410", ["#f8f5ec"], "#000000", 3),
      second: legible(p?.second || "#6f6c62", ["#f8f5ec"], "#000000", 2),
    };
  }
  return {
    panel: "#131418",
    plate: "#1b1d23",
    face: "#0b0c0f",
    ink: "#e6e4dc",
    dim: "#8a8d95",
    chrome: "#b9bcc4",
    amber: "#e8a33d",
    teal: "#4fb3a8",
    red: "#c4453a",
    sky: "#22303f",
    ground: "#3a2c1f",
    cursor: p?.accent || "#e8a33d",
    second: p?.second || "#8a8d95",
  };
}

/** Degrees clockwise from 12 o'clock, turned into a point on a circle. */
const polarP = (cx, cy, r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [cx + Math.sin(a) * r, cy - Math.cos(a) * r];
};

/** The chrome bezel, the dark face, and four screws. */
function cockpitGauge(c, cx, cy, r) {
  return [
    circle(cx, cy, r + 3.4, "none", `stroke="${c.chrome}" stroke-width="2.2" opacity="0.85"`),
    circle(cx, cy, r + 1, "none", `stroke="${c.chrome}" stroke-width="0.7" opacity="0.45"`),
    circle(cx, cy, r, c.face),
    circle(cx, cy, r - 4, "none", `stroke="${c.dim}" stroke-width="0.5" opacity="0.45"`),
    ...[45, 135, 225, 315].map((a) => {
      const [sx, sy] = polarP(cx, cy, r + 2.2, a);
      return circle(sx, sy, 1.4, c.chrome, 'opacity="0.9"');
    }),
  ];
}

function cockpitTicks(c, cx, cy, r, from, to, count, len, width = 0.8, color = c.ink) {
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const deg = from + ((to - from) * i) / (count - 1);
    const [ax, ay] = polarP(cx, cy, r - 3, deg);
    const [bx, by] = polarP(cx, cy, r - 3 - len, deg);
    out.push(line(ax, ay, bx, by, color, `stroke-width="${width}" opacity="0.85"`));
  }
  return out;
}

function cockpitNeedle(c, cx, cy, r, deg) {
  const [tx, ty] = polarP(cx, cy, r * 0.84, deg);
  const [bx, by] = polarP(cx, cy, -r * 0.14, deg);
  return [
    line(cx, cy, tx, ty, c.amber, 'stroke-width="1.8" stroke-linecap="round"'),
    line(cx, cy, bx, by, c.amber, 'stroke-width="1.1" stroke-linecap="round" opacity="0.55"'),
    circle(cx, cy, 2.8, c.ink),
    circle(cx, cy, 1.2, c.face),
  ];
}

function cockpitHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const light = variant === "light";
  const c = cockpitColor(p, variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const stars = num(profile, "totalStars");
  const repos = reposOf(profile);
  const streak = num(profile, "streak");
  const year = yearTotal(profile);
  const langs = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const top = [...langs].sort((a, b) => (Number(b.percentage) || 0) - (Number(a.percentage) || 0)).slice(0, 4);
  const weekly = weekTotals(profile);
  const recent = weekly.slice(-4).reduce((a, b) => a + b, 0);
  const prior = weekly.slice(-8, -4).reduce((a, b) => a + b, 0);
  const drift = prior > 0 ? (recent - prior) / prior : recent > 0 ? 1 : 0;
  const bank = Math.max(-32, Math.min(32, Math.round(drift * 30)));
  const trend = bank > 6 ? "CLIMBING" : bank < -6 ? "DESCENDING" : "LEVEL";
  const body = [rect(0, 0, W, HERO_COCKPIT, c.panel)];

  // The plate: two cut top corners, screws along the edges.
  body.push(path("M 56 16 H 824 L 864 56 V 504 H 16 V 56 Z", `fill="${c.plate}"`));
  for (let x = 70; x <= 810; x += 46) body.push(circle(x, 29, 1.5, c.chrome, 'opacity="0.5"'));
  for (let x = 40; x <= 840; x += 46) body.push(circle(x, 491, 1.5, c.chrome, 'opacity="0.5"'));

  // Stencil block on the left, name plate on the right.
  body.push(text(44, 58, "FLIGHT INSTRUMENT PANEL", { size: 7, family: MONO, fill: c.ink, spacing: 3 }));
  body.push(text(44, 72, "EVERY READING COMES FROM GITHUB \u00b7 NO AUTOPILOT", { size: 4.8, family: MONO, fill: c.dim, spacing: 1.4 }));
  body.push(text(836, 58, ellipsise(name.toUpperCase(), 300, 10).text, { size: 10, family: MONO, weight: 700, fill: c.ink, spacing: 1.2, anchor: "end" }));
  body.push(text(836, 72, `@${handle} \u00b7 ${clean(profile.location, "unlisted").toUpperCase()}`, { size: 4.8, family: MONO, fill: c.dim, spacing: 1.2, anchor: "end" }));

  // The placard strip: the counts that are not a needle.
  body.push(rect(44, 96, 660, 46, "none", `stroke="${c.second}" stroke-width="0.8" opacity="0.6"`));
  [
    ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
    ["FOLLOWERS", grouped(num(profile, "followers"))],
    ["LANGUAGES", String(langs.length)],
  ].forEach(([key, value], i) => {
    const x = 64 + i * 220;
    body.push(text(x, 118, value, { size: 13, family: MONO, weight: 700, fill: c.ink }));
    body.push(text(x, 132, key, { size: 4.8, family: MONO, fill: c.dim, spacing: 1.6 }));
  });

  // Altimeter: one turn per 10,000 stars, and the exact count in the drum.
  const ax = 170;
  const ay = 286;
  const ar = 104;
  body.push(...cockpitGauge(c, ax, ay, ar));
  body.push(...cockpitTicks(c, ax, ay, ar, -130, 130, 51, 6, 0.6, c.dim));
  body.push(...cockpitTicks(c, ax, ay, ar, -130, 130, 11, 12, 1.1, c.ink));
  for (let i = 0; i < 10; i += 1) {
    const [tx, ty] = polarP(ax, ay, ar - 26, -130 + (260 * i) / 10);
    body.push(text(tx, ty + 3, String(i), { size: 7, family: MONO, weight: 700, fill: c.ink, anchor: "middle" }));
  }
  body.push(...cockpitNeedle(c, ax, ay, ar, -130 + 260 * ((stars % 10000) / 10000)));
  body.push(rect(ax - 38, ay + 30, 76, 22, c.face, `stroke="${c.ink}" stroke-width="0.7" opacity="0.9"`));
  body.push(rect(ax - 36, ay + 32, 72, 18, light ? "#efe9dd" : "#000000", 'opacity="0.5"'));
  body.push(text(ax, ay + 46, grouped(stars), { size: 11, family: MONO, weight: 700, fill: c.ink, anchor: "middle" }));
  body.push(text(ax, ay + 65, "STARS", { size: 4.6, family: MONO, fill: c.dim, spacing: 2, anchor: "middle" }));
  body.push(text(ax, ay + ar + 18, "ALTITUDE \u00b7 YOUR TOTAL STARS", { size: 5, family: MONO, fill: c.dim, spacing: 1.6, anchor: "middle" }));

  // Artificial horizon: banked by the change in the last four weeks of commits.
  const hx = 438;
  const hy = 286;
  const hr = 94;
  body.push(...cockpitGauge(c, hx, hy, hr));
  body.push(`<defs><clipPath id="cp-hz"><circle cx="${hx}" cy="${hy}" r="${hr - 4}"/></clipPath></defs>`);
  body.push(`<g clip-path="url(#cp-hz)"><g transform="rotate(${bank} ${hx} ${hy})">`);
  body.push(rect(hx - hr * 1.8, hy - hr * 1.8, hr * 3.6, hr * 1.8, c.sky));
  body.push(rect(hx - hr * 1.8, hy, hr * 3.6, hr * 1.8, c.ground));
  body.push(line(hx - hr * 1.8, hy, hx + hr * 1.8, hy, c.ink, 'stroke-width="1.2" opacity="0.9"'));
  for (const k of [-2, -1, 1, 2]) body.push(line(hx - 18, hy + k * 22, hx + 18, hy + k * 22, c.ink, 'stroke-width="0.8" opacity="0.5"'));
  body.push(`</g></g>`);
  body.push(line(hx - 30, hy, hx - 10, hy, c.amber, 'stroke-width="2.2" stroke-linecap="round"'));
  body.push(line(hx + 10, hy, hx + 30, hy, c.amber, 'stroke-width="2.2" stroke-linecap="round"'));
  body.push(circle(hx, hy, 2.4, c.amber));
  for (const d of [-30, -15, 0, 15, 30]) {
    const [x1, y1] = polarP(hx, hy, hr - 3, d);
    const [x2, y2] = polarP(hx, hy, hr - (d === 0 ? 14 : 9), d);
    body.push(line(x1, y1, x2, y2, c.ink, `stroke-width="${d === 0 ? 1.4 : 0.8}" opacity="0.9"`));
  }
  body.push(text(hx, hy + hr + 18, `COMMITS \u00b7 ${trend} \u00b7 ${recent} IN THE LAST 4 WEEKS`, { size: 5, family: MONO, fill: c.dim, spacing: 1.6, anchor: "middle" }));

  // Compass: the four real top languages on the card, the first under the index.
  const cxc = 644;
  const cyc = 214;
  const cr = 62;
  body.push(...cockpitGauge(c, cxc, cyc, cr));
  body.push(...cockpitTicks(c, cxc, cyc, cr, -180, 180, 13, 7, 0.7, c.dim));
  top.forEach((lang, i) => {
    const [tx, ty] = polarP(cxc, cyc, cr - 22, i * 90);
    body.push(text(tx, ty + 2, ellipsise(clean(lang.name, "?").toUpperCase(), 50, 5.6).text, { size: 5.6, family: MONO, weight: i === 0 ? 700 : 400, fill: i === 0 ? c.amber : c.ink, anchor: "middle", spacing: 0.4 }));
    if (i === 0) body.push(text(tx, ty + 11, `${pctOf(lang, langs)}%`, { size: 4.2, family: MONO, fill: c.dim, anchor: "middle" }));
  });
  body.push(`<path d="M${cxc - 5} ${cyc - cr + 1} L${cxc + 5} ${cyc - cr + 1} L${cxc} ${cyc - cr + 9} Z" fill="${c.cursor}"/>`);
  body.push(circle(cxc, cyc, 3, c.ink));
  body.push(circle(cxc, cyc, 1.2, c.face));
  body.push(text(cxc, cyc + cr + 16, top.length ? "HEADING \u00b7 YOUR TOP LANGUAGE" : "HEADING \u00b7 NO LANGUAGE YET", { size: 5, family: MONO, fill: c.dim, spacing: 1.6, anchor: "middle" }));

  // RPM: this year's commits out of 8,000.
  const tx2 = 778;
  const ty2 = 212;
  const tr = 50;
  body.push(...cockpitGauge(c, tx2, ty2, tr));
  body.push(...cockpitTicks(c, tx2, ty2, tr, -130, 130, 9, 11, 1, c.ink));
  for (let i = 0; i < 9; i += 1) {
    const [nx, ny] = polarP(tx2, ty2, tr - 20, -130 + (260 * i) / 8);
    body.push(text(nx, ny + 2.5, String(i), { size: 5, family: MONO, fill: c.ink, anchor: "middle" }));
  }
  body.push(...cockpitNeedle(c, tx2, ty2, tr, -130 + 260 * Math.min(1, year / 8000)));
  body.push(text(tx2, ty2 + 27, grouped(year), { size: 7, family: MONO, weight: 700, fill: c.ink, anchor: "middle" }));
  body.push(text(tx2, ty2 + 37, "COMMITS", { size: 4, family: MONO, fill: c.dim, spacing: 1.4, anchor: "middle" }));
  body.push(text(tx2, ty2 + tr + 16, "RPM \u00b7 THIS YEAR", { size: 5, family: MONO, fill: c.dim, spacing: 1.6, anchor: "middle" }));

  // Vertical speed: the current streak out of 60 days, climbing off 9 o'clock.
  const vx = 644;
  const vy = 366;
  const vr = 56;
  body.push(...cockpitGauge(c, vx, vy, vr));
  body.push(...cockpitTicks(c, vx, vy, vr, -90, 90, 5, 12, 1.1, c.ink));
  [0, 15, 30, 45, 60].forEach((n, i) => {
    const [nx, ny] = polarP(vx, vy, vr - 22, -90 + i * 45);
    body.push(text(nx, ny + 2.5, String(n), { size: 5, family: MONO, fill: c.ink, anchor: "middle" }));
  });
  body.push(...cockpitNeedle(c, vx, vy, vr, -90 + 90 * Math.min(1, streak / 60)));
  body.push(text(vx, vy + 24, `${streak}`, { size: 9, family: MONO, weight: 700, fill: c.ink, anchor: "middle" }));
  body.push(text(vx, vy + 34, "DAYS", { size: 4.2, family: MONO, fill: c.dim, spacing: 1.4, anchor: "middle" }));
  body.push(text(vx, vy + vr + 16, "CLIMB \u00b7 DAYS IN A ROW", { size: 5, family: MONO, fill: c.dim, spacing: 1.6, anchor: "middle" }));

  // The portrait sits in its own round bezel.
  const px = 778;
  const py = 368;
  const pr = 36;
  body.push(...cockpitGauge(c, px, py, pr));
  const face = Array.isArray(profile?.avatarGrid)
    ? `<defs><clipPath id="cp-face"><circle cx="${px}" cy="${py}" r="${pr - 1}"/></clipPath></defs><g clip-path="url(#cp-face)">${mosaic(profile.avatarGrid, { x: px - pr, y: py - pr, cell: (pr * 2) / 28, clipId: "cp-face-grid" })}</g>`
    : text(px, py + 10, name.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase(), { size: 24, family: MONO, weight: 700, fill: c.ink, anchor: "middle" });
  body.push(face);
  body.push(text(px, py + pr + 14, `@${handle}`, { size: 4.8, family: MONO, fill: c.dim, spacing: 1, anchor: "middle" }));

  // Bottom strip: the counts that did not get a gauge, and the address.
  body.push(line(44, 448, 836, 448, c.dim, 'stroke-width="0.8" opacity="0.6"'));
  body.push(text(44, 470, `BEST ${num(profile, "bestStreak")} DAYS \u00b7 LAST PUSH ${(clean(repos[0]?.pushedAt).slice(0, 10) || "undated")}`, { size: 6, family: MONO, fill: c.ink, spacing: 1.4 }));
  body.push(text(440, 470, `${grouped(year)} COMMITS THIS YEAR`, { size: 6, family: MONO, fill: c.dim, spacing: 1.4, anchor: "middle" }));
  body.push(text(836, 470, `github.com/${handle}`, { size: 6, family: MONO, fill: c.dim, spacing: 1.2, anchor: "end" }));
  if (light) {
    body.push(rect(8, 8, 864, 504, "none", `stroke="${c.ink}" stroke-width="0.8" opacity="0.5"`));
    body.push(text(836, 490, "FIG. 4 \u00b7 INSTRUMENT PANEL", { size: 4.8, family: MONO, fill: c.dim, spacing: 1.4, anchor: "end" }));
  }

  return `${open(W, HERO_COCKPIT, `${name}: flight instrument panel, altimeter at ${grouped(stars)} stars, compass on ${top[0] ? clean(top[0].name, "no language") : "no language"}, horizon ${trend.toLowerCase()} at ${bank} degrees bank from ${recent} commits in the last four weeks, climb at ${streak} days, ${year} commits this year, ${repos.length} repositories`)}${body.join("")}</svg>`;
}

/* --- The cockpit panels: the same plate, one instrument per block. --- */
export const COCKPIT_ABOUT = 190;
export const COCKPIT_CARD_H = 190;
export const COCKPIT_SKILLS = 300;
export const COCKPIT_LOG = 300;
export const COCKPIT_CONNECT = 172;

function cockpitPanel(p, variant, H, label, handle, body) {
  const light = variant === "light";
  const c = cockpitColor(p, variant);
  const out = [rect(0, 0, W, H, c.panel)];
  out.push(path(`M 28 8 H 852 L 872 28 V ${H - 8} H 8 V 28 Z`, `fill="${c.plate}"`));
  for (let x = 40; x <= 840; x += 46) out.push(circle(x, 20, 1.4, c.chrome, 'opacity="0.45"'));
  for (let x = 24; x <= 856; x += 46) out.push(circle(x, H - 18, 1.4, c.chrome, 'opacity="0.45"'));
  out.push(text(28, 42, label, { size: 5.6, family: MONO, fill: c.dim, spacing: 2 }));
  out.push(text(W - 28, 42, `github.com/${handle}`, { size: 5.4, family: MONO, fill: c.dim, spacing: 1.2, anchor: "end" }));
  out.push(...body(c));
  if (light) out.push(rect(4, 4, W - 8, H - 8, "none", `stroke="${c.ink}" stroke-width="0.8" opacity="0.4"`));
  return out;
}

/** 002 — the pre-flight checklist: who is flying, and where each number came from. */
function cockpitAbout(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const name = nameOf(profile).toUpperCase();
  const body = cockpitPanel(paletteOf(spec, variant, theme), variant, COCKPIT_ABOUT, "PRE-FLIGHT CHECKLIST", handle, (c) => {
    const out = [];
    const pr = 38;
    const px = 66;
    const py = 104;
    out.push(...cockpitGauge(c, px, py, pr));
    if (Array.isArray(profile?.avatarGrid)) {
      out.push(`<defs><clipPath id="cp-ab"><circle cx="${px}" cy="${py}" r="${pr - 1}"/></clipPath></defs><g clip-path="url(#cp-ab)">${mosaic(profile.avatarGrid, { x: px - pr, y: py - pr, cell: (pr * 2) / 28, clipId: "cp-ab-grid" })}</g>`);
    } else {
      out.push(text(px, py + 9, name.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2), { size: 24, family: MONO, weight: 700, fill: c.ink, anchor: "middle" }));
    }
    out.push(text(122, 90, ellipsise(name, 280, 15).text, { size: 15, family: MONO, weight: 700, fill: c.ink, spacing: 1.2 }));
    out.push(text(122, 106, `@${handle}`, { size: 6.6, family: MONO, fill: c.amber }));
    clampLines(clean(profile.bio, "No bio given."), 286, 7.2, 2).forEach((row, i) => out.push(text(122, 126 + i * 11, row, { size: 7.2, fill: c.ink, opacity: 0.9 })));
    out.push(text(122, 156, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`.toUpperCase(), { size: 4.8, family: MONO, fill: c.dim, spacing: 1.3 }));
    out.push(line(452, 58, 452, 168, c.dim, 'stroke-width="0.8" opacity="0.5"'));
    // Four checks, each saying where that number came from.
    [
      ["PORTRAIT", "FROM THE AVATAR"],
      ["REPOSITORIES", `${grouped(num(profile, "totalRepos") || reposOf(profile).length)} FROM GITHUB`],
      ["STARS", `${grouped(num(profile, "totalStars"))} SUMMED, NOT GUESSED`],
      ["COMMITS", `${grouped(yearTotal(profile))} THIS YEAR`],
    ].forEach(([key, value], i) => {
      const y = 84 + i * 26;
      out.push(rect(470, y - 9, 11, 11, "none", `stroke="${c.ink}" stroke-width="0.9" opacity="0.9"`));
      out.push(path(`M472.5 ${y - 4} L475 ${y - 1} L479 ${y - 6}`, `fill="none" stroke="${c.amber}" stroke-width="1.4"`));
      out.push(text(492, y, key, { size: 6.4, family: MONO, fill: c.ink, spacing: 1.4 }));
      out.push(text(836, y, value, { size: 6.4, family: MONO, fill: c.dim, spacing: 1.2, anchor: "end" }));
    });
    return out;
  });
  return `${open(W, COCKPIT_ABOUT, `${nameOf(profile)}: pre-flight checklist, @${handle}, portrait from the avatar, ${num(profile, "totalRepos") || reposOf(profile).length} repositories from GitHub, ${grouped(num(profile, "totalStars"))} stars summed, ${grouped(yearTotal(profile))} commits this year, ${clean(profile.bio, "no bio")}`)}${body.join("")}</svg>`;
}

/** 003 — one repository as a small gauge card: name, star needle, counts. */
function cockpitCard(spec, repo, index, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const light = variant === "light";
  const c = cockpitColor(p, variant);
  const out = [rect(0, 0, CARD_W, COCKPIT_CARD_H, c.panel)];
  out.push(path(`M 20 6 H ${CARD_W - 20} L ${CARD_W - 6} 20 V ${COCKPIT_CARD_H - 6} H 6 V 20 Z`, `fill="${c.plate}"`));
  const gx = 88;
  const gy = 96;
  const gr = 46;
  out.push(...cockpitGauge(c, gx, gy, gr));
  out.push(...cockpitTicks(c, gx, gy, gr, -130, 130, 11, 9, 0.9, c.ink));
  out.push(...cockpitNeedle(c, gx, gy, gr, -130 + 260 * Math.min(1, (Number(repo.stars) || 0) / 50000)));
  out.push(text(gx, gy + 24, formatCompact(Number(repo.stars) || 0), { size: 10, family: MONO, weight: 700, fill: c.ink, anchor: "middle" }));
  out.push(text(gx, gy + 34, "STARS", { size: 4, family: MONO, fill: c.dim, spacing: 1.4, anchor: "middle" }));
  out.push(text(gx, gy + gr + 16, "OF 50K", { size: 4.4, family: MONO, fill: c.dim, spacing: 1.2, anchor: "middle" }));
  out.push(text(156, 62, ellipsise(clean(repo.name, "untitled").toUpperCase(), 240, 14).text, { size: 14, family: MONO, weight: 700, fill: c.ink, spacing: 1 }));
  out.push(text(156, 76, clean(repo.language, "mixed").toUpperCase(), { size: 5, family: MONO, fill: c.amber, spacing: 1.6 }));
  clampLines(clean(repo.description, "no description given"), 240, 7.2, 2).forEach((row, i) => out.push(text(156, 96 + i * 11, row, { size: 7.2, fill: c.ink, opacity: 0.9 })));
  out.push(line(156, 122, CARD_W - 16, 122, c.dim, 'stroke-width="0.8" opacity="0.5"'));
  [
    ["FORKS", formatCompact(Number(repo.forks) || 0)],
    ["LAST PUSH", clean(repo.pushedAt).slice(0, 10) || "undated"],
  ].forEach(([key, value], i) => {
    const x = 156 + i * 128;
    out.push(text(x, 144, value, { size: 9, family: MONO, weight: 700, fill: c.ink }));
    out.push(text(x, 156, key, { size: 4.4, family: MONO, fill: c.dim, spacing: 1.4 }));
  });
  if (light) out.push(rect(3, 3, CARD_W - 6, COCKPIT_CARD_H - 6, "none", `stroke="${c.ink}" stroke-width="0.7" opacity="0.4"`));
  return `${open(CARD_W, COCKPIT_CARD_H, `${clean(repo.name, "a repository")}: gauge card ${index + 1}, ${Number(repo.stars) || 0} stars, ${Number(repo.forks) || 0} forks, ${clean(repo.language, "mixed")}, last push ${clean(repo.pushedAt).slice(0, 10) || "undated"}`)}${out.join("")}</svg>`;
}

/** 004 — one round gauge per language, the needle at its real share. */
function cockpitSkills(spec, profile, variant, theme) {
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = cockpitPanel(paletteOf(spec, variant, theme), variant, COCKPIT_SKILLS, "LANGUAGE GAUGES", handleOf(profile), (c) => {
    const out = [];
    const gr = 44;
    const gy = 124;
    langs.forEach((lang, i) => {
      const gx = 94 + i * 138;
      const share = pctOf(lang, all);
      out.push(...cockpitGauge(c, gx, gy, gr));
      out.push(...cockpitTicks(c, gx, gy, gr, -130, 130, 5, 9, 1, c.ink));
      out.push(...cockpitNeedle(c, gx, gy, gr, -130 + 260 * Math.min(1, share / 100)));
      out.push(text(gx, gy + 26, `${share}%`, { size: 10, family: MONO, weight: 700, fill: c.ink, anchor: "middle" }));
      out.push(text(gx, gy + gr + 20, ellipsise(clean(lang.name, "unknown").toUpperCase(), 128, 6).text, { size: 6, family: MONO, weight: i === 0 ? 700 : 400, fill: i === 0 ? c.amber : c.ink, spacing: 1.2, anchor: "middle" }));
      out.push(text(gx, gy + gr + 32, `RANK ${String(i + 1).padStart(2, "0")}`, { size: 4.2, family: MONO, fill: c.dim, spacing: 1.2, anchor: "middle" }));
    });
    if (!langs.length) out.push(text(28, 130, "no gauges fitted yet", { size: 9, family: MONO, fill: c.dim }));
    out.push(line(28, 236, W - 28, 236, c.dim, 'stroke-width="0.8" opacity="0.5"'));
    out.push(text(28, 258, `${all.length} LANGUAGES FITTED \u00b7 EVERY NEEDLE IS THAT LANGUAGE'S REAL SHARE OF YOUR CODE \u00b7 ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 5.2, family: MONO, fill: c.dim, spacing: 1.2 }));
    return out;
  });
  return `${open(W, COCKPIT_SKILLS, `${spec.label} language gauges: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

/** 005 — the 26-week log: one bar a week, then four readout boxes. */
function cockpitLog(spec, profile, variant, theme) {
  const totals = weekTotals(profile).slice(-26);
  const max = Math.max(1, ...totals);
  const peak = totals.length ? totals.indexOf(Math.max(...totals)) : -1;
  const peakTotal = peak >= 0 ? totals[peak] : 0;
  const active = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const body = cockpitPanel(paletteOf(spec, variant, theme), variant, COCKPIT_LOG, "FLIGHT LOG \u00b7 THE LAST 26 WEEKS", handleOf(profile), (c) => {
    const out = [text(28, 68, "ONE BAR A WEEK \u00b7 TALLER MEANS MORE COMMITS", { size: 5.6, family: MONO, fill: c.dim, spacing: 1.4 })];
    if (peakTotal > 0) out.push(text(W - 28, 68, `BEST WEEK \u00b7 ${peakTotal}`, { size: 5.4, family: MONO, fill: c.amber, spacing: 1.4, anchor: "end" }));
    const base = 178;
    totals.forEach((t, i) => {
      const bx = 34 + i * 31;
      const bh = Math.max(2, Math.round((t / max) * 88));
      out.push(rect(bx, base - bh, 16, bh, i === peak ? c.amber : c.ink, `opacity="${i === peak ? 1 : (0.22 + 0.5 * (t / max)).toFixed(2)}"`));
      if (i % 5 === 0) out.push(text(bx + 8, base + 13, String(i + 1), { size: 4.4, family: MONO, fill: c.dim, anchor: "middle" }));
    });
    out.push(line(28, base, W - 28, base, c.chrome, 'stroke-width="1" opacity="0.7"'));
    [
      ["CURRENT STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["ACTIVE DAYS", String(active)],
      ["COMMITS THIS YEAR", grouped(yearTotal(profile))],
    ].forEach(([key, value], i) => {
      const x = 28 + i * 206;
      out.push(rect(x, 208, 186, 50, "none", `stroke="${c.second}" stroke-width="0.8" opacity="0.6"`));
      out.push(text(x + 12, 232, value, { size: 13, family: MONO, weight: 700, fill: c.ink }));
      out.push(text(x + 12, 246, key, { size: 4.6, family: MONO, fill: c.dim, spacing: 1.4 }));
    });
    return out;
  });
  return `${open(W, COCKPIT_LOG, `${spec.label} flight log: 26 weeks, ${active} active days, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${peakTotal} commits in the best week, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/** 006 — the flight plan: where you are, where to, and the counts on file. */
function cockpitConnect(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = cockpitPanel(paletteOf(spec, variant, theme), variant, COCKPIT_CONNECT, "FLIGHT PLAN \u00b7 FILED AND CLEARED", handle, (c) => {
    const out = [text(28, 66, "PILOT", { size: 4.6, family: MONO, fill: c.dim, spacing: 2 })];
    out.push(text(28, 88, ellipsise(nameOf(profile).toUpperCase(), 320, 14).text, { size: 14, family: MONO, weight: 700, fill: c.ink, spacing: 1.2 }));
    out.push(text(28, 104, `@${handle} \u00b7 ${clean(profile.location, "unlisted")}`, { size: 6.2, family: MONO, fill: c.dim }));
    out.push(text(28, 124, `github.com/${handle}`, { size: 9, family: MONO, fill: c.amber }));
    out.push(text(28, 138, `LAST PUSH \u00b7 ${last}`, { size: 4.6, family: MONO, fill: c.dim, spacing: 1.3 }));
    // The route: two markers and the waypoints between them, all dashed.
    out.push(line(360, 96, 804, 96, c.chrome, 'stroke-width="1" stroke-dasharray="5 5" opacity="0.8"'));
    out.push(circle(360, 96, 3.4, c.ink));
    out.push(circle(804, 96, 3.4, c.ink));
    [472, 582, 692].forEach((x) => out.push(circle(x, 96, 2, c.amber, 'opacity="0.85"')));
    out.push(text(360, 84, "FROM GITHUB", { size: 4.2, family: MONO, fill: c.dim, spacing: 1.2, anchor: "middle" }));
    out.push(text(804, 84, "TO YOUR README", { size: 4.2, family: MONO, fill: c.dim, spacing: 1.2, anchor: "middle" }));
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
      ["STARS", formatCompact(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 360 + (i % 2) * 236;
      const y = 128 + Math.floor(i / 2) * 26;
      out.push(text(x, y, value, { size: 11, family: MONO, weight: 700, fill: c.ink }));
      out.push(text(x + 70, y, key, { size: 4.4, family: MONO, fill: c.dim, spacing: 1.3 }));
    });
    return out;
  });
  return `${open(W, COCKPIT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The sonar: one glass scope, one blip per repository. ---------- */
export const HERO_SONAR = 520;

function sonarColor(p, variant) {
  if (variant === "light") {
    return {
      ground: "#eef3ea",
      panel: "#e4ecdf",
      grid: "#b9cbb4",
      ink: "#0c2a17",
      dim: "#4a6b52",
      bright: "#0f7a3a",
      mid: "#2f8f4f",
      accent: legible(p?.accent || "#0f7a3a", ["#eef3ea"], "#000000", 3),
      second: legible(p?.second || "#4a6b52", ["#eef3ea"], "#000000", 2.4),
    };
  }
  return {
    ground: "#040906",
    panel: "#061009",
    grid: "#0e2a18",
    ink: "#8dffab",
    dim: "#2f7a45",
    bright: "#7dff9b",
    mid: "#35c25e",
    accent: p?.accent || "#00e676",
    second: p?.second || "#00bcd4",
  };
}

/** A segmented meter: `frac` of `segs` cells lit. */
function sonarBar(c, x, y, w, frac, segs = 12, h = 5) {
  const out = [];
  const sw = w / segs;
  for (let i = 0; i < segs; i += 1) {
    const on = i / segs < frac;
    out.push(rect(x + i * sw, y, Math.max(1, sw - 2), h, on ? c.bright : c.grid));
  }
  return out;
}

/** A stable angle per name, so a blip never moves between builds. */
const sonarAngle = (name) => {
  let h = 0;
  for (const ch of String(name || "")) h = (h * 31 + ch.charCodeAt(0)) % 3600;
  return (h % 360) + 0.5;
};

function sonarHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const light = variant === "light";
  const c = sonarColor(p, variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const stars = num(profile, "totalStars");
  const year = yearTotal(profile);
  const total = num(profile, "totalRepos") || repos.length;
  const weeks = weekTotals(profile).slice(-26);
  const weekMax = Math.max(1, ...weeks);
  const cx = 290;
  const cy = 280;
  const R = 176;
  const body = [rect(0, 0, W, HERO_SONAR, c.ground)];

  // The glass: a fine grid, then the frame with corner brackets.
  for (let x = 40; x < W; x += 40) body.push(line(x, 0, x, HERO_SONAR, c.grid, 'stroke-width="0.5" opacity="0.5"'));
  for (let y = 40; y < HERO_SONAR; y += 40) body.push(line(0, y, W, y, c.grid, 'stroke-width="0.5" opacity="0.5"'));
  body.push(rect(16, 16, W - 32, HERO_SONAR - 32, "none", `stroke="${c.second}" stroke-width="0.8" opacity="0.5"`));
  [[16, 16, 1, 1], [W - 16, 16, -1, 1], [16, HERO_SONAR - 16, 1, -1], [W - 16, HERO_SONAR - 16, -1, -1]].forEach(([x, y, dx, dy]) => {
    body.push(path(`M ${x + dx * 26} ${y} L ${x} ${y} L ${x} ${y + dy * 26}`, `fill="none" stroke="${c.accent}" stroke-width="1.6"`));
  });

  body.push(text(36, 44, "SONAR", { size: 7, family: MONO, fill: c.ink, spacing: 3.4 }));
  body.push(text(36, 58, "ACTIVE SCAN \u00b7 ONE PING ON THE RIM PER WEEK", { size: 4.6, family: MONO, fill: c.dim, spacing: 1.4 }));
  body.push(text(844, 44, ellipsise(name.toUpperCase(), 320, 10).text, { size: 10, family: MONO, weight: 700, fill: c.ink, spacing: 1.4, anchor: "end" }));
  body.push(text(844, 58, `@${handle} \u00b7 ${clean(profile.location, "unlisted").toUpperCase()}`, { size: 4.6, family: MONO, fill: c.dim, spacing: 1.2, anchor: "end" }));

  // The scope: rings, crosshair, degree ticks, and one static sweep wedge.
  [0.25, 0.5, 0.75, 1].forEach((k) => body.push(circle(cx, cy, R * k, "none", `stroke="${c.mid}" stroke-width="${k === 1 ? 1.8 : 0.9}" opacity="${k === 1 ? 0.9 : 0.55}"`)));
  body.push(line(cx - R, cy, cx + R, cy, c.mid, 'stroke-width="0.7" opacity="0.5"'));
  body.push(line(cx, cy - R, cx, cy + R, c.mid, 'stroke-width="0.7" opacity="0.5"'));
  for (let a = 0; a < 360; a += 10) {
    const long = a % 30 === 0;
    const [x1, y1] = polarP(cx, cy, R + 3, a);
    const [x2, y2] = polarP(cx, cy, R + (long ? 13 : 7), a);
    body.push(line(x1, y1, x2, y2, c.mid, `stroke-width="${long ? 1.2 : 0.7}" opacity="0.8"`));
  }
  const sweep = 40;
  [0, 14, 28].forEach((back, i) => {
    const [ax, ay] = polarP(cx, cy, R, sweep - back - 14);
    const [bx, by] = polarP(cx, cy, R, sweep - back);
    body.push(path(`M ${cx} ${cy} L ${ax} ${ay} A ${R} ${R} 0 0 1 ${bx} ${by} Z`, `fill="${c.accent}" opacity="${(0.1 - i * 0.03).toFixed(2)}"`));
  });
  const [sx, sy] = polarP(cx, cy, R, sweep);
  body.push(line(cx, cy, sx, sy, c.accent, 'stroke-width="1.6" opacity="0.95"'));
  body.push(circle(cx, cy, 5, c.accent), circle(cx, cy, 11, "none", `stroke="${c.accent}" stroke-width="0.8" opacity="0.6"`));

  // One ping per week on the rim: bigger and brighter when the week was busy.
  weeks.forEach((t, i) => {
    const a = (i * 360) / Math.max(1, weeks.length);
    const [px, py] = polarP(cx, cy, R, a);
    const k = t / weekMax;
    body.push(circle(px, py, 1.6 + k * 3.4, t > 0 ? c.bright : c.grid, `opacity="${t > 0 ? (0.45 + 0.55 * k).toFixed(2) : 0.9}"`));
  });

  // Blips: one per repository, distance is the real days since its last push.
  const stamps = repos.map((r) => Date.parse(clean(r.pushedAt, "")) || 0);
  const ref = Math.max(...stamps, 0);
  const days = stamps.map((t) => (ref && t ? Math.max(0, Math.round((ref - t) / 86400000)) : 0));
  const maxDays = Math.max(1, ...days);
  repos.forEach((repo, i) => {
    const a = sonarAngle(repo.name);
    const rr = 46 + (days[i] / maxDays) * (R - 62);
    const [bx, by] = polarP(cx, cy, rr, a);
    body.push(circle(bx, by, 3.2, c.bright));
    body.push(circle(bx, by, 8, "none", `stroke="${c.accent}" stroke-width="0.9" opacity="0.7"`));
    // The label sits further out along the same bearing, so two blips near the
    // centre never share a label.
    const out = rr < R - 46;
    const [lx, ly] = polarP(cx, cy, out ? rr + 20 + (i % 2) * 10 : rr - 20, a);
    const right = lx >= cx;
    body.push(line(bx, by, lx, ly, c.mid, 'stroke-width="0.6" opacity="0.6"'));
    body.push(text(lx + (right ? 3 : -3), ly - 1, ellipsise(clean(repo.name, "untitled").toUpperCase(), 92, 5).text, { size: 5, family: MONO, fill: c.ink, spacing: 0.8, anchor: right ? "start" : "end" }));
    body.push(text(lx + (right ? 3 : -3), ly + 6, `${days[i]}D AGO`, { size: 4, family: MONO, fill: c.dim, spacing: 0.8, anchor: right ? "start" : "end" }));
  });
  body.push(text(36, 72, `ONE RING = ${Math.max(1, Math.round(maxDays / 4))} DAYS \u00b7 NEAREST IS THE NEWEST PUSH`, { size: 4.6, family: MONO, fill: c.dim, spacing: 1.2 }));

  // The gain scale on the far left.
  body.push(text(36, 140, "GAIN", { size: 4.4, family: MONO, fill: c.dim, spacing: 1.8 }));
  for (let i = 0; i < 12; i += 1) body.push(rect(36, 152 + i * 22, 26, 12, i < 9 ? c.mid : c.grid, `opacity="${i < 9 ? 0.85 : 0.9}"`));
  body.push(text(36, 432, "\u00d71", { size: 4.6, family: MONO, fill: c.dim, spacing: 1.4 }));

  // The readout column.
  body.push(text(556, 76, "TOTAL STARS", { size: 4.6, family: MONO, fill: c.dim, spacing: 2 }));
  body.push(text(556, 112, grouped(stars), { size: 30, family: MONO, weight: 700, fill: c.bright, spacing: 0.5 }));
  body.push(line(556, 126, 844, 126, c.mid, 'stroke-width="0.8" opacity="0.6"'));
  [
    ["COMMITS THIS YEAR", grouped(year), Math.min(1, year / 8000), "OF 8,000"],
    ["DAY STREAK", `${num(profile, "streak")}`, Math.min(1, num(profile, "streak") / 60), "OF 60"],
    ["REPOSITORIES", grouped(total), Math.min(1, total / 300), "OF 300"],
  ].forEach(([key, value, frac, max], i) => {
    const y = 152 + i * 40;
    body.push(text(556, y, key, { size: 4.4, family: MONO, fill: c.dim, spacing: 1.6 }));
    body.push(text(844, y, max, { size: 4, family: MONO, fill: c.dim, spacing: 1.2, anchor: "end" }));
    body.push(text(556, y + 16, value, { size: 13, family: MONO, weight: 700, fill: c.ink }));
    body.push(...sonarBar(c, 640, y + 8, 204, frac, 12, 6));
  });
  body.push(line(556, 272, 844, 272, c.mid, 'stroke-width="0.8" opacity="0.6"'));
  body.push(text(556, 290, "BLIPS \u00b7 DISTANCE IS DAYS SINCE LAST PUSH", { size: 4.4, family: MONO, fill: c.dim, spacing: 1.4 }));
  repos.slice(0, 4).forEach((repo, i) => {
    const y = 312 + i * 24;
    body.push(circle(560, y - 3, 2.4, c.bright));
    body.push(text(572, y, ellipsise(clean(repo.name, "untitled").toUpperCase(), 150, 6).text, { size: 6, family: MONO, fill: c.ink, spacing: 0.8 }));
    body.push(text(844, y, `${days[i]} DAYS AGO`, { size: 4.6, family: MONO, fill: c.dim, spacing: 1.2, anchor: "end" }));
  });
  if (!repos.length) body.push(text(556, 312, "no blips on the scope", { size: 6, family: MONO, fill: c.dim }));

  // The foot: the last push, the counts, the address.
  body.push(line(36, 470, 844, 470, c.mid, 'stroke-width="0.8" opacity="0.5"'));
  body.push(text(36, 492, `LAST PUSH \u00b7 ${clean(repos[0]?.pushedAt).slice(0, 10) || "undated"}`, { size: 5.2, family: MONO, fill: c.ink, spacing: 1.3 }));
  body.push(text(440, 492, `${grouped(total)} REPOSITORIES \u00b7 ${grouped(year)} COMMITS THIS YEAR`, { size: 5.2, family: MONO, fill: c.dim, spacing: 1.2, anchor: "middle" }));
  body.push(text(844, 492, `github.com/${handle}`, { size: 5.2, family: MONO, fill: c.dim, spacing: 1.2, anchor: "end" }));
  if (light) body.push(text(844, 508, "FIG. 6 \u00b7 SCOPE PLOT", { size: 4.4, family: MONO, fill: c.dim, spacing: 1.4, anchor: "end" }));

  return `${open(W, HERO_SONAR, `${name}: sonar scope, ${repos.length} blips placed by days since last push, ${stars} stars, ${year} commits this year, ${total} repositories, one ping per week on the rim`)}${body.join("")}</svg>`;
}

/* --- The sonar panels: the same glass, one readout per block. -------- */
export const SONAR_ABOUT = 200;
export const SONAR_CARD_H = 190;
export const SONAR_SKILLS = 300;
export const SONAR_YEAR = 300;
export const SONAR_CONNECT = 172;

function sonarPanel(p, variant, H, cap, handle, body) {
  const c = sonarColor(p, variant);
  const out = [rect(0, 0, W, H, c.ground)];
  for (let x = 40; x < W; x += 40) out.push(line(x, 0, x, H, c.grid, 'stroke-width="0.5" opacity="0.5"'));
  for (let y = 40; y < H; y += 40) out.push(line(0, y, W, y, c.grid, 'stroke-width="0.5" opacity="0.5"'));
  out.push(rect(10, 10, W - 20, H - 20, "none", `stroke="${c.second}" stroke-width="0.8" opacity="0.45"`));
  [[10, 10, 1, 1], [W - 10, 10, -1, 1], [10, H - 10, 1, -1], [W - 10, H - 10, -1, -1]].forEach(([x, y, dx, dy]) => {
    out.push(path(`M ${x + dx * 18} ${y} L ${x} ${y} L ${x} ${y + dy * 18}`, `fill="none" stroke="${c.accent}" stroke-width="1.4"`));
  });
  out.push(text(28, 34, cap, { size: 5.2, family: MONO, fill: c.dim, spacing: 2 }));
  out.push(text(W - 28, 34, `github.com/${handle}`, { size: 4.8, family: MONO, fill: c.dim, spacing: 1.2, anchor: "end" }));
  out.push(...body(c));
  return out;
}

/** 002 — the contact card: who is on the scope, and the four counts around them. */
function sonarAbout(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const body = sonarPanel(paletteOf(spec, variant, theme), variant, SONAR_ABOUT, "CONTACT \u00b7 WHO IS ON THE SCOPE", handle, (c) => {
    const out = [];
    const px = 92;
    const py = 126;
    const pr = 44;
    out.push(circle(px, py, pr + 9, "none", `stroke="${c.mid}" stroke-width="0.6" opacity="0.35"`));
    out.push(circle(px, py, pr, "none", `stroke="${c.mid}" stroke-width="1.2" opacity="0.8"`));
    out.push(circle(px, py, pr - 9, "none", `stroke="${c.mid}" stroke-width="0.7" opacity="0.5"`));
    if (Array.isArray(profile?.avatarGrid)) {
      out.push(`<defs><clipPath id="sn-ab"><circle cx="${px}" cy="${py}" r="${pr - 1}"/></clipPath></defs>`);
      out.push(mosaic(profile.avatarGrid, { x: px - pr, y: py - pr, cell: (pr * 2) / 28, clipId: "sn-ab" }));
    } else {
      out.push(text(px, py + 8, nameOf(profile).split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase(), { size: 20, family: MONO, weight: 700, fill: c.ink, anchor: "middle" }));
    }
    out.push(circle(px, py, pr, "none", `stroke="${c.accent}" stroke-width="0.9" opacity="0.75"`));
    out.push(text(160, 92, ellipsise(nameOf(profile).toUpperCase(), 290, 15).text, { size: 15, family: MONO, weight: 700, fill: c.ink, spacing: 1.2 }));
    out.push(text(160, 108, `@${handle}`, { size: 6.4, family: MONO, fill: c.accent, spacing: 0.6 }));
    clampLines(clean(profile.bio, "No bio given."), 290, 7.2, 2).forEach((row, i) => out.push(text(160, 130 + i * 12, row, { size: 7.2, family: MONO, fill: c.ink, opacity: 0.9 })));
    out.push(text(160, 164, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`.toUpperCase(), { size: 4.6, family: MONO, fill: c.dim, spacing: 1.3 }));
    [
      ["FOLLOWERS", grouped(num(profile, "followers")), Math.min(1, num(profile, "followers") / 50000)],
      ["FOLLOWING", grouped(num(profile, "following")), Math.min(1, num(profile, "following") / 500)],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length), Math.min(1, (num(profile, "totalRepos") || repos.length) / 300)],
      ["STARS", grouped(num(profile, "totalStars")), Math.min(1, num(profile, "totalStars") / 100000)],
    ].forEach(([key, value, frac], i) => {
      const x = 470 + (i % 2) * 194;
      const y = 76 + Math.floor(i / 2) * 62;
      out.push(text(x, y, key, { size: 4.2, family: MONO, fill: c.dim, spacing: 1.6 }));
      out.push(text(x, y + 20, value, { size: 14, family: MONO, weight: 700, fill: c.ink }));
      out.push(...sonarBar(c, x, y + 30, 160, frac, 10, 5));
    });
    return out;
  });
  return `${open(W, SONAR_ABOUT, `${nameOf(profile)}: contact card, @${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars, ${clean(profile.bio, "no bio")}`)}${body.join("")}</svg>`;
}

/** 003 — one repository as a small scope: its bearing, its numbers. */
function sonarCard(spec, repo, index, variant, theme) {
  const c = sonarColor(paletteOf(spec, variant, theme), variant);
  const bearing = Math.round(sonarAngle(repo.name));
  const out = [rect(0, 0, CARD_W, SONAR_CARD_H, c.ground)];
  for (let x = 40; x < CARD_W; x += 40) out.push(line(x, 0, x, SONAR_CARD_H, c.grid, 'stroke-width="0.5" opacity="0.5"'));
  for (let y = 40; y < SONAR_CARD_H; y += 40) out.push(line(0, y, CARD_W, y, c.grid, 'stroke-width="0.5" opacity="0.5"'));
  out.push(rect(8, 8, CARD_W - 16, SONAR_CARD_H - 16, "none", `stroke="${c.second}" stroke-width="0.7" opacity="0.4"`));
  [[8, 8, 1, 1], [CARD_W - 8, 8, -1, 1], [8, SONAR_CARD_H - 8, 1, -1], [CARD_W - 8, SONAR_CARD_H - 8, -1, -1]].forEach(([x, y, dx, dy]) => {
    out.push(path(`M ${x + dx * 14} ${y} L ${x} ${y} L ${x} ${y + dy * 14}`, `fill="none" stroke="${c.accent}" stroke-width="1.2"`));
  });
  const sx = 76;
  const sy = 88;
  const sr = 50;
  out.push(circle(sx, sy, sr, "none", `stroke="${c.mid}" stroke-width="1.2" opacity="0.8"`));
  out.push(circle(sx, sy, sr * 0.62, "none", `stroke="${c.mid}" stroke-width="0.7" opacity="0.5"`));
  out.push(circle(sx, sy, sr * 0.3, "none", `stroke="${c.mid}" stroke-width="0.7" opacity="0.5"`));
  out.push(line(sx - sr, sy, sx + sr, sy, c.mid, 'stroke-width="0.5" opacity="0.4"'));
  out.push(line(sx, sy - sr, sx, sy + sr, c.mid, 'stroke-width="0.5" opacity="0.4"'));
  const [bx, by] = polarP(sx, sy, sr * 0.78, bearing);
  out.push(line(sx, sy, bx, by, c.accent, 'stroke-width="0.8" opacity="0.5"'));
  out.push(circle(bx, by, 3, c.bright));
  out.push(circle(bx, by, 7, "none", `stroke="${c.accent}" stroke-width="0.8" opacity="0.7"`));
  out.push(circle(sx, sy, 2.4, c.accent));
  out.push(text(sx, sy + sr + 16, `BEARING ${String(bearing).padStart(3, "0")}\u00b0`, { size: 4.2, family: MONO, fill: c.dim, spacing: 1.2, anchor: "middle" }));
  out.push(text(140, 44, ellipsise(clean(repo.name, "untitled").toUpperCase(), 232, 12).text, { size: 12, family: MONO, weight: 700, fill: c.ink, spacing: 1 }));
  out.push(text(140, 57, clean(repo.language, "mixed").toUpperCase(), { size: 4.4, family: MONO, fill: c.accent, spacing: 1.4 }));
  clampLines(clean(repo.description, "no description given"), 232, 7, 2).forEach((row, i) => out.push(text(140, 76 + i * 11, row, { size: 7, family: MONO, fill: c.ink, opacity: 0.9 })));
  out.push(line(140, 104, CARD_W - 20, 104, c.mid, 'stroke-width="0.7" opacity="0.5"'));
  [
    ["STARS", grouped(Number(repo.stars) || 0)],
    ["FORKS", grouped(Number(repo.forks) || 0)],
    ["LAST PUSH", clean(repo.pushedAt).slice(0, 10) || "undated"],
  ].forEach(([key, value], i) => {
    const x = 140 + i * 84;
    out.push(text(x, 124, ellipsise(value, 80, 9).text, { size: 9, family: MONO, weight: 700, fill: c.ink }));
    out.push(text(x, 136, key, { size: 4, family: MONO, fill: c.dim, spacing: 1.2 }));
  });
  out.push(text(140, 158, `BLIP ${String(index + 1).padStart(2, "0")} \u00b7 ONE PER REPOSITORY`, { size: 4, family: MONO, fill: c.dim, spacing: 1.2 }));
  return `${open(CARD_W, SONAR_CARD_H, `${clean(repo.name, "a repository")}: blip card ${index + 1}, bearing ${bearing} degrees, ${Number(repo.stars) || 0} stars, ${Number(repo.forks) || 0} forks, ${clean(repo.language, "mixed")}, last push ${clean(repo.pushedAt).slice(0, 10) || "undated"}`)}${out.join("")}</svg>`;
}

/** 004 — the bands: one segmented band per language, the bar is its real share. */
function sonarSkills(spec, profile, variant, theme) {
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = sonarPanel(paletteOf(spec, variant, theme), variant, SONAR_SKILLS, "BANDS \u00b7 ONE BAND PER LANGUAGE", handleOf(profile), (c) => {
    const out = [text(28, 62, "THE BAR IS THAT LANGUAGE'S REAL SHARE OF YOUR CODE \u00b7 ONE CELL IS ABOUT 3.5 PERCENT", { size: 4.8, family: MONO, fill: c.dim, spacing: 1.3 })];
    langs.forEach((lang, i) => {
      const y = 88 + i * 32;
      const share = pctOf(lang, all);
      out.push(text(28, y, `BAND ${String(i + 1).padStart(2, "0")}`, { size: 4, family: MONO, fill: c.dim, spacing: 1.2 }));
      out.push(text(28, y + 13, ellipsise(clean(lang.name, "unknown").toUpperCase(), 140, 7).text, { size: 7, family: MONO, weight: i === 0 ? 700 : 400, fill: i === 0 ? c.accent : c.ink, spacing: 1 }));
      out.push(...sonarBar(c, 190, y + 3, 560, share / 100, 28, 10));
      out.push(text(844, y + 12, `${share}%`, { size: 9, family: MONO, weight: 700, fill: c.ink, anchor: "end" }));
    });
    if (!langs.length) out.push(text(28, 120, "no bands on the scope yet", { size: 7, family: MONO, fill: c.dim }));
    out.push(line(28, 274, W - 28, 274, c.mid, 'stroke-width="0.8" opacity="0.5"'));
    out.push(text(28, 288, `${all.length} LANGUAGES ON THE SCOPE \u00b7 ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4.8, family: MONO, fill: c.dim, spacing: 1.3 }));
    return out;
  });
  return `${open(W, SONAR_SKILLS, `${spec.label} bands: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

/** 005 — the year as sweeps: one return per week, taller when the week was busy. */
function sonarYear(spec, profile, variant, theme) {
  const totals = weekTotals(profile).slice(-26);
  const max = Math.max(1, ...totals);
  const peak = totals.length ? totals.indexOf(Math.max(...totals)) : -1;
  const active = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const body = sonarPanel(paletteOf(spec, variant, theme), variant, SONAR_YEAR, "THE YEAR AS SWEEPS \u00b7 ONE RETURN A WEEK", handleOf(profile), (c) => {
    const out = [text(28, 62, "ONE CELL IS A RETURN \u00b7 TALLER MEANS MORE COMMITS THAT WEEK", { size: 4.8, family: MONO, fill: c.dim, spacing: 1.3 })];
    const base = 220;
    totals.forEach((t, i) => {
      const x = 34 + i * 31;
      const cells = t > 0 ? Math.max(1, Math.round((t / max) * 18)) : 0;
      for (let k = 0; k < cells; k += 1) {
        out.push(rect(x, base - (k + 1) * 8, 16, 6, i === peak ? c.accent : c.bright, `opacity="${(0.35 + 0.65 * (k / Math.max(1, cells))).toFixed(2)}"`));
      }
      if (t > 0) out.push(circle(x + 8, base - cells * 8 - 6, i === peak ? 3.4 : 2.4, i === peak ? c.accent : c.bright));
      if (i % 5 === 0) out.push(text(x + 8, base + 14, String(i + 1), { size: 4, family: MONO, fill: c.dim, anchor: "middle" }));
    });
    out.push(line(28, base, W - 28, base, c.mid, 'stroke-width="0.9" opacity="0.7"'));
    [
      ["CURRENT STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["ACTIVE DAYS", String(active)],
      ["BEST WEEK", `${peak >= 0 ? totals[peak] : 0} COMMITS`],
    ].forEach(([key, value], i) => {
      const x = 28 + i * 206;
      out.push(text(x, 252, value, { size: 11, family: MONO, weight: 700, fill: c.ink }));
      out.push(text(x, 264, key, { size: 4.2, family: MONO, fill: c.dim, spacing: 1.4 }));
    });
    out.push(line(28, 278, W - 28, 278, c.mid, 'stroke-width="0.8" opacity="0.5"'));
    out.push(text(28, 290, `${grouped(yearTotal(profile))} COMMITS THIS YEAR \u00b7 26 WEEKS ON THE SCOPE`, { size: 4.6, family: MONO, fill: c.dim, spacing: 1.3 }));
    return out;
  });
  return `${open(W, SONAR_YEAR, `${spec.label} year as sweeps: 26 weeks, ${active} active days, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, best week ${peak >= 0 ? totals[peak] : 0} commits, ${yearTotal(profile)} contributions`)}${body.join("")}</svg>`;
}

/** 006 — the station: where the signal comes from, and the counts on file. */
function sonarConnect(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = sonarPanel(paletteOf(spec, variant, theme), variant, SONAR_CONNECT, "STATION \u00b7 WHERE THE SIGNAL COMES FROM", handle, (c) => {
    const out = [text(28, 60, "STATION", { size: 4.2, family: MONO, fill: c.dim, spacing: 2 })];
    out.push(text(28, 82, ellipsise(nameOf(profile).toUpperCase(), 330, 14).text, { size: 14, family: MONO, weight: 700, fill: c.ink, spacing: 1.2 }));
    out.push(text(28, 98, `@${handle} \u00b7 ${clean(profile.location, "unlisted")}`, { size: 5.8, family: MONO, fill: c.dim, spacing: 0.8 }));
    out.push(text(28, 120, `github.com/${handle}`, { size: 9, family: MONO, fill: c.accent, spacing: 0.6 }));
    out.push(text(28, 136, `LAST PUSH \u00b7 ${last}`, { size: 4.4, family: MONO, fill: c.dim, spacing: 1.3 }));
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
      ["STARS", grouped(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 400 + (i % 2) * 150;
      const y = 76 + Math.floor(i / 2) * 44;
      out.push(text(x, y, value, { size: 12, family: MONO, weight: 700, fill: c.ink }));
      out.push(text(x, y + 12, key, { size: 4, family: MONO, fill: c.dim, spacing: 1.3 }));
    });
    const sx = 762;
    const sy = 96;
    const sr = 40;
    out.push(circle(sx, sy, sr, "none", `stroke="${c.mid}" stroke-width="1.2" opacity="0.8"`));
    out.push(circle(sx, sy, sr * 0.6, "none", `stroke="${c.mid}" stroke-width="0.7" opacity="0.5"`));
    out.push(line(sx - sr, sy, sx + sr, sy, c.mid, 'stroke-width="0.5" opacity="0.4"'));
    out.push(line(sx, sy - sr, sx, sy + sr, c.mid, 'stroke-width="0.5" opacity="0.4"'));
    out.push(circle(sx, sy, 4, c.accent), circle(sx, sy, 10, "none", `stroke="${c.accent}" stroke-width="0.8" opacity="0.6"`));
    out.push(text(sx, sy + sr + 14, "YOU ARE HERE", { size: 4, family: MONO, fill: c.dim, spacing: 1.3, anchor: "middle" }));
    return out;
  });
  return `${open(W, SONAR_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The stat card: a printed trading card, every bar a real number. ---- */
export const HERO_STAT = 520;

function statColor(p, variant) {
  const light = variant === "light";
  const paper = light ? "#fffdf4" : "#f4ecd6";
  return {
    table: light ? "#e9e3d4" : "#141210",
    grain: light ? "#bdb49f" : "#2e2a23",
    fine: light ? "#6d6250" : "#9b917e",
    paper,
    ink: "#14110d",
    dim: "#6d6250",
    sky: light ? "#8ad6f2" : "#3ab5e6",
    sun: light ? "#ffe45c" : "#ffdf45",
    accent: legible(p?.accent || "#e0482f", [paper], "#000000", 3),
    second: legible(p?.second || "#2076a8", [paper], "#000000", 3),
  };
}

/** Each stat is a real GitHub count against a stated full bar, rated out of ten. */
const STAT_SCALE = [
  ["STRENGTH", "STARS", 100000],
  ["SPEED", "COMMITS THIS YEAR", 5000],
  ["AGILITY", "LANGUAGES", 8],
  ["STAMINA", "DAY STREAK", 100],
  ["INTELLIGENCE", "FOLLOWERS", 50000],
];

function statScores(profile) {
  const langs = langsOf(profile).filter((l) => Number(l.percentage) > 0).length;
  const values = [
    num(profile, "totalStars"),
    yearTotal(profile),
    langs,
    num(profile, "streak"),
    num(profile, "followers"),
  ];
  return STAT_SCALE.map(([label, unit, full], i) => {
    const value = Math.max(0, Math.round(Number(values[i]) || 0));
    const rating = value <= 0 ? 0 : Math.min(10, Math.max(1, Math.round((value / full) * 10)));
    const real = unit === "LANGUAGES"
      ? `${value} ${value === 1 ? "LANGUAGE" : "LANGUAGES"}`
      : `${grouped(value)} ${unit}`;
    return { label, unit, full, value, rating, real };
  });
}

function statHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const light = variant === "light";
  const c = statColor(p, variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const stars = num(profile, "totalStars");
  const scores = statScores(profile);
  const topLang = [...langsOf(profile)].sort((a, b) => Number(b.percentage) - Number(a.percentage))[0];
  const best = [...repos].sort((a, b) => (Number(b.stars) || 0) - (Number(a.stars) || 0))[0];
  const body = [rect(0, 0, W, HERO_STAT, c.table)];

  // The table: a halftone field of dots, so the card reads as print stock.
  for (let y = 10; y < HERO_STAT; y += 14) {
    for (let x = 10 + ((y / 14) % 2) * 7; x < W; x += 14) body.push(circle(x, y, 1.1, c.grain, 'opacity="0.55"'));
  }

  const CX = 150;
  const CY = 24;
  const CW = 580;
  const CH = 470;
  const BX = CX + 16;
  const BW = CW - 32;
  const px = BX + 100;
  const py = 176;
  const pr = 74;

  body.push(rect(CX + 7, CY + 8, CW, CH, "#000000", 'opacity="0.42"'));
  body.push(rect(CX, CY, CW, CH, c.paper));
  body.push(rect(CX, CY, CW, CH, "none", `stroke="${c.ink}" stroke-width="3"`));
  body.push(rect(CX + 7, CY + 7, CW - 14, CH - 14, "none", `stroke="${c.ink}" stroke-width="0.7" opacity="0.55"`));

  // The set banner: a cut yellow strip, the card's own header.
  body.push(path(`M ${BX} 36 L ${BX + BW - 18} 36 L ${BX + BW} 64 L ${BX} 64 Z`, `fill="${c.sun}" stroke="${c.ink}" stroke-width="2"`));
  body.push(text(BX + 16, 57, "OPENREADME TRADING CARD", { size: 9, family: SANS, weight: 700, fill: c.ink, spacing: 2.2 }));
  body.push(text(BX + BW - 28, 57, "SERIES 1 \u00b7 1 OF 1", { size: 6.4, family: MONO, fill: c.ink, spacing: 1.6, anchor: "end" }));

  // The art panel: cyan print, a yellow burst, halftone, and the portrait.
  body.push(`<defs><clipPath id="stc-art"><rect x="${BX}" y="72" width="${BW}" height="206"/></clipPath></defs>`);
  body.push(rect(BX, 72, BW, 206, c.sky));
  const rays = [];
  for (let i = 0; i < 36; i += 1) {
    const [x1, y1] = polarP(px, py, pr + 6, i * 10 - 1.6);
    const [x2, y2] = polarP(px, py, 520, i * 10 - 1.6);
    const [x3, y3] = polarP(px, py, 520, i * 10 + 1.6);
    const [x4, y4] = polarP(px, py, pr + 6, i * 10 + 1.6);
    rays.push(path(`M ${x1} ${y1} L ${x2} ${y2} L ${x3} ${y3} L ${x4} ${y4} Z`, `fill="${c.sun}" opacity="${i % 2 ? 0.9 : 1}"`));
  }
  // A halftone corner: dots get smaller toward the edge of the print.
  for (let r = 0; r < 9; r += 1) {
    for (let k = 0; k < 14; k += 1) {
      rays.push(circle(BX + 12 + k * 9, 250 + r * 9, Math.max(0.6, 2.6 - (r + k) * 0.11), c.ink, 'opacity="0.16"'));
    }
  }
  body.push(`<g clip-path="url(#stc-art)">${rays.join("")}</g>`);
  body.push(circle(px, py, pr + 15, c.sun), circle(px, py, pr + 15, "none", `stroke="${c.ink}" stroke-width="2"`));
  body.push(circle(px, py, pr + 24, "none", `stroke="${c.ink}" stroke-width="0.8" opacity="0.45"`));
  if (Array.isArray(profile?.avatarGrid)) {
    body.push(`<defs><clipPath id="stc-face"><circle cx="${px}" cy="${py}" r="${pr}"/></clipPath></defs>`);
    body.push(mosaic(profile.avatarGrid, { x: px - pr, y: py - pr, cell: (pr * 2) / 28, clipId: "stc-face" }));
  } else {
    body.push(text(px, py + 14, name.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase(), { size: 44, family: SANS, weight: 700, fill: c.ink, anchor: "middle" }));
  }
  body.push(circle(px, py, pr, "none", `stroke="${c.ink}" stroke-width="4"`));
  body.push(rect(BX, 72, BW, 206, "none", `stroke="${c.ink}" stroke-width="2.5"`));

  // The card's real facts, printed on a tag beside the portrait.
  body.push(rect(BX + 214, 100, BW - 230, 156, c.paper));
  body.push(rect(BX + 214, 100, BW - 230, 156, "none", `stroke="${c.ink}" stroke-width="1.6"`));
  [
    ["CLASS", clean(topLang?.name, "mixed").toUpperCase(), 15],
    ["SIGNATURE MOVE", clean(best?.name, "no repository pinned").toUpperCase(), 13],
    ["ORIGIN", clean(profile.location, "unlisted").toUpperCase(), 12],
  ].forEach(([key, value, size], i) => {
    const y = 122 + i * 48;
    body.push(text(BX + 228, y, key, { size: 5, family: MONO, fill: c.dim, spacing: 2.4 }));
    body.push(line(BX + 228, y + 7, BX + BW - 24, y + 7, c.ink, 'stroke-width="0.8" opacity="0.35"'));
    body.push(text(BX + 228, y + 26, ellipsise(value, BW - 254, size).text, { size, family: SANS, weight: 700, fill: c.ink, spacing: -0.2 }));
  });

  // The name plate.
  body.push(path(`M ${BX} 284 L ${BX + BW - 16} 284 L ${BX + BW} 320 L ${BX} 320 Z`, `fill="${c.sun}" stroke="${c.ink}" stroke-width="2"`));
  body.push(text(BX + 16, 309, ellipsise(name.toUpperCase(), BW - 190, 25).text, { size: 25, family: SANS, weight: 700, fill: c.ink, spacing: -0.6 }));
  body.push(text(BX + BW - 26, 303, `@${handle}`, { size: 7.4, family: MONO, fill: c.ink, spacing: 1.1, anchor: "end" }));
  body.push(text(BX + BW - 26, 312, `1ST EDITION \u00b7 ${String(repos.length).padStart(2, "0")} REPOS PINNED`, { size: 4.4, family: MONO, fill: c.dim, spacing: 1, anchor: "end" }));

  // The stat block: a cut yellow chip, a ten-cell bar, a rating out of ten.
  scores.forEach((score, i) => {
    const y = 330 + i * 24;
    body.push(path(`M ${BX} ${y} L ${BX + 266} ${y} L ${BX + 276} ${y + 20} L ${BX} ${y + 20} Z`, `fill="${c.sun}" stroke="${c.ink}" stroke-width="1.4"`));
    body.push(text(BX + 12, y + 9, score.label, { size: 7.4, family: SANS, weight: 700, fill: c.ink, spacing: 1.3 }));
    body.push(text(BX + 12, y + 17, score.real, { size: 4.8, family: MONO, fill: c.ink, spacing: 0.7, opacity: 0.8 }));
    for (let k = 0; k < 10; k += 1) {
      const lit = k < score.rating;
      body.push(rect(BX + 300 + k * 16.5, y + 5, 15, 10, lit ? c.accent : c.paper, `stroke="${c.ink}" stroke-width="0.9"`));
    }
    body.push(text(BX + BW - 26, y + 16, "/10", { size: 5, family: MONO, fill: c.dim, spacing: 0.8, anchor: "end" }));
    body.push(text(BX + BW - 40, y + 16, String(score.rating), { size: 13, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
  });

  body.push(text(BX, 462, "FULL BAR \u00b7 100,000 STARS / 5,000 COMMITS / 8 LANGUAGES / 100 DAYS / 50,000 FOLLOWERS", { size: 4.2, family: MONO, fill: c.dim, spacing: 0.5 }));

  // The rarity strip: the one foil mark on the card.
  body.push(rect(BX, 468, BW, 22, c.ink));
  body.push(path(`M ${BX + 14} 474 L ${BX + 20} 479 L ${BX + 14} 484 L ${BX + 8} 479 Z`, `fill="${c.second}"`));
  body.push(text(BX + 28, 483, "RARE \u00b7 HOLO FOIL", { size: 5.6, family: MONO, fill: c.paper, spacing: 2 }));
  body.push(text(BX + BW - 12, 483, `1 OF 1 \u00b7 ${grouped(stars)} STARS ON RECORD`, { size: 5, family: MONO, fill: c.paper, spacing: 1.4, anchor: "end" }));

  body.push(text(36, 512, "EVERY BAR IS A REAL GITHUB NUMBER", { size: 5, family: MONO, fill: c.fine, spacing: 1.6 }));
  body.push(text(W - 36, 512, `github.com/${handle}`, { size: 5, family: MONO, fill: c.fine, spacing: 1.2, anchor: "end" }));
  if (light) body.push(text(440, 512, "FIG. 7 \u00b7 CARD FRONT", { size: 4.6, family: MONO, fill: c.fine, spacing: 1.4, anchor: "middle" }));

  return `${open(W, HERO_STAT, `${name}: stat trading card, ${scores.map((s) => `${s.label.toLowerCase()} ${s.rating} of 10 from ${s.value} ${s.unit.toLowerCase()}`).join(", ")}, ${grouped(stars)} stars, ${clean(topLang?.name, "mixed")} top language, ${clean(best?.name, "no repo")} signature repository`)}${body.join("")}</svg>`;
}

/* --- The stat card panels: the same table and the same cream stock. -- */
export const STAT_ABOUT = 200;
export const STAT_CARD_H = 190;
export const STAT_SKILLS = 300;
export const STAT_YEAR = 300;
export const STAT_TRADE = 172;

/** A cream sheet on the table: shadow, black rule, inner hairline. */
function statSheet(c, x, y, w, h) {
  return [
    rect(x + 6, y + 7, w, h, "#000000", 'opacity="0.4"'),
    rect(x, y, w, h, c.paper),
    rect(x, y, w, h, "none", `stroke="${c.ink}" stroke-width="2"`),
    rect(x + 5, y + 5, w - 10, h - 10, "none", `stroke="${c.ink}" stroke-width="0.6" opacity="0.45"`),
  ];
}

/** The cut yellow band the card wears, with a label and an optional note. */
function statBand(c, x, y, w, h, label, note = "") {
  const out = [
    path(`M ${x} ${y} L ${x + w - 14} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`, `fill="${c.sun}" stroke="${c.ink}" stroke-width="1.6"`),
    text(x + 12, y + h - 6, label, { size: 6.4, family: SANS, weight: 700, fill: c.ink, spacing: 1.6 }),
  ];
  if (note) out.push(text(x + w - 22, y + h - 6, note, { size: 4.6, family: MONO, fill: c.ink, spacing: 1.1, anchor: "end" }));
  return out;
}

/** Ten cells: the one bar this world uses, lit from the left. */
function statCells(c, x, y, on, cell, gap, h) {
  const out = [];
  for (let k = 0; k < 10; k += 1) out.push(rect(x + k * (cell + gap), y, cell, h, k < on ? c.accent : c.paper, `stroke="${c.ink}" stroke-width="0.8"`));
  return out;
}

/** The table: a halftone field, a caption row and the address. */
function statPanel(p, variant, H, cap, handle, body) {
  const c = statColor(p, variant);
  const out = [
    rect(0, 0, W, H, c.table),
    `<defs><pattern id="stc-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.1" fill="${c.grain}"/><circle cx="12" cy="12" r="1.1" fill="${c.grain}"/></pattern></defs>`,
    rect(0, 0, W, H, "url(#stc-dots)", 'opacity="0.6"'),
    text(28, 30, cap, { size: 5.2, family: MONO, fill: c.fine, spacing: 2 }),
    text(W - 28, 30, `github.com/${handle}`, { size: 4.8, family: MONO, fill: c.fine, spacing: 1.2, anchor: "end" }),
    line(28, 40, W - 28, 40, c.sun, 'stroke-width="0.8" opacity="0.55"'),
  ];
  out.push(...body(c));
  return out;
}

/** 002 — the card back: who the card is about, and how to read its bars. */
function statAbout(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const scores = statScores(profile);
  const body = statPanel(paletteOf(spec, variant, theme), variant, STAT_ABOUT, "CARD BACK \u00b7 WHO THE CARD IS ABOUT", handle, (c) => {
    const out = statSheet(c, 28, 50, 824, 136);
    out.push(...statBand(c, 28, 50, 824, 22, "THE BACK OF THE CARD", "REAL COUNT / FULL BAR"));
    const px = 48;
    const py = 86;
    if (Array.isArray(profile?.avatarGrid)) {
      out.push(`<defs><clipPath id="st-ab"><rect x="${px}" y="${py}" width="56" height="56"/></clipPath></defs>`);
      out.push(mosaic(profile.avatarGrid, { x: px, y: py, cell: 2, clipId: "st-ab" }));
    } else {
      out.push(rect(px, py, 56, 56, c.ink, 'opacity="0.08"'));
      out.push(text(px + 28, py + 36, nameOf(profile).split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase(), { size: 20, family: SANS, weight: 700, fill: c.ink, anchor: "middle" }));
    }
    out.push(rect(px, py, 56, 56, "none", `stroke="${c.ink}" stroke-width="2"`));
    out.push(text(118, 104, ellipsise(nameOf(profile).toUpperCase(), 220, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink, spacing: -0.2 }));
    out.push(text(118, 118, `@${handle}`, { size: 6, family: MONO, fill: c.dim, spacing: 0.8 }));
    clampLines(clean(profile.bio, "No bio given."), 214, 6.6, 2).forEach((row, i) => out.push(text(118, 136 + i * 11, row, { size: 6.6, family: SANS, fill: c.ink, opacity: 0.9 })));
    out.push(text(118, 172, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`.toUpperCase(), { size: 4.4, family: MONO, fill: c.dim, spacing: 1.2 }));
    out.push(line(348, 82, 348, 176, c.ink, 'stroke-width="0.6" opacity="0.35"'));
    scores.forEach((score, i) => {
      const y = 90 + i * 19;
      out.push(text(366, y, score.label, { size: 5.2, family: SANS, weight: 700, fill: c.ink, spacing: 1.4 }));
      out.push(text(544, y, ellipsise(score.real, 84, 6).text, { size: 6, family: MONO, fill: c.dim, spacing: 0.4 }));
      out.push(...statCells(c, 644, y - 7, score.rating, 11, 3, 9));
      out.push(text(838, y, `${score.rating}/10`, { size: 7, family: MONO, weight: 700, fill: c.ink, spacing: 0.4, anchor: "end" }));
    });
    return out;
  });
  return `${open(W, STAT_ABOUT, `${nameOf(profile)}: card back, @${handle}, ${clean(profile.bio, "no bio")}, ${grouped(num(profile, "totalStars"))} stars, ${yearTotal(profile)} commits this year, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/** 003 — one repository as a small card: a stars bar on a stated scale. */
function statCard(spec, repo, index, variant, theme) {
  const c = statColor(paletteOf(spec, variant, theme), variant);
  const name = clean(repo.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const stars = Number(repo.stars) || 0;
  const rating = stars <= 0 ? 0 : Math.min(10, Math.max(1, Math.round(stars / 1000)));
  const out = [
    rect(0, 0, CARD_W, STAT_CARD_H, c.table),
    `<defs><pattern id="stc-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.1" fill="${c.grain}"/><circle cx="12" cy="12" r="1.1" fill="${c.grain}"/></pattern></defs>`,
    rect(0, 0, CARD_W, STAT_CARD_H, "url(#stc-dots)", 'opacity="0.6"'),
  ];
  out.push(...statSheet(c, 8, 8, CARD_W - 16, STAT_CARD_H - 16));
  out.push(path(`M 8 8 L ${CARD_W - 22} 8 L ${CARD_W - 8} 34 L 8 34 Z`, `fill="${c.sun}" stroke="${c.ink}" stroke-width="1.6"`));
  out.push(text(20, 27, ellipsise(name, 280, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink, spacing: -0.2 }));
  out.push(text(CARD_W - 20, 22, `CARD 0${index + 1}`, { size: 4.4, family: MONO, fill: c.ink, spacing: 1, anchor: "end" }));
  out.push(text(CARD_W - 20, 47, "1 OF 1", { size: 4.4, family: MONO, fill: c.dim, spacing: 1, anchor: "end" }));
  out.push(text(20, 52, clean(repo.language, "mixed").toUpperCase(), { size: 5.2, family: MONO, fill: c.dim, spacing: 1.4 }));
  clampLines(clean(repo.description, "no description given"), 372, 7.2, 2).forEach((row, i) => out.push(text(20, 70 + i * 11, row, { size: 7.2, family: SANS, fill: c.ink, opacity: 0.9 })));
  out.push(line(20, 98, CARD_W - 20, 98, c.ink, 'stroke-width="0.6" opacity="0.35"'));
  [
    ["STARS", grouped(stars)],
    ["FORKS", grouped(Number(repo.forks) || 0)],
    ["LAST PUSH", clean(repo.pushedAt).slice(0, 10) || "undated"],
  ].forEach(([key, value], i) => {
    const x = [20, 150, 276][i];
    out.push(text(x, 118, ellipsise(value, 116, 10).text, { size: 10, family: SANS, weight: 700, fill: c.ink }));
    out.push(text(x, 130, key, { size: 4, family: MONO, fill: c.dim, spacing: 1.3 }));
  });
  out.push(...statCells(c, 20, 142, rating, 13, 3.4, 9));
  out.push(text(196, 150, "1 CELL = 1,000 STARS \u00b7 FULL BAR 10,000", { size: 4, family: MONO, fill: c.dim, spacing: 0.8 }));
  out.push(text(CARD_W - 20, 151, `${rating}/10`, { size: 8, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
  out.push(text(CARD_W - 20, 170, `github.com/${clean(repo.name, "repo")}`, { size: 3.8, family: MONO, fill: c.dim, spacing: 0.6, anchor: "end" }));
  return `${open(CARD_W, STAT_CARD_H, `${clean(repo.name, "a repository")}: stat card ${index + 1}, ${stars} stars as ${rating} of 10 on a 10,000 star bar, ${Number(repo.forks) || 0} forks, ${clean(repo.language, "mixed")}, last push ${clean(repo.pushedAt).slice(0, 10) || "undated"}`)}${out.join("")}</svg>`;
}

/** 004 — the powers: one bar per language, ten cells to a full share. */
function statSkills(spec, profile, variant, theme) {
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = statPanel(paletteOf(spec, variant, theme), variant, STAT_SKILLS, "POWERS \u00b7 ONE BAR PER LANGUAGE, TEN CELLS TO A FULL SHARE", handleOf(profile), (c) => {
    const out = statSheet(c, 28, 50, 824, 218);
    out.push(...statBand(c, 28, 50, 824, 24, "POWERS", `${all.length} LANGUAGES ON THE CARD`));
    out.push(text(48, 90, "LANGUAGE", { size: 4.4, family: MONO, fill: c.dim, spacing: 1.6 }));
    out.push(text(300, 90, "SHARE OF YOUR CODE\u2009\u00b7\u2009ONE CELL IS TEN PERCENT", { size: 4.4, family: MONO, fill: c.dim, spacing: 1.1 }));
    out.push(text(836, 90, "SHARE", { size: 4.4, family: MONO, fill: c.dim, spacing: 1.6, anchor: "end" }));
    langs.forEach((lang, i) => {
      const y = 106 + i * 26;
      const share = pctOf(lang, all);
      out.push(text(48, y + 10, ellipsise(clean(lang.name, "unknown").toUpperCase(), 220, 8).text, { size: 8, family: SANS, weight: 700, fill: c.ink, spacing: 1.2 }));
      out.push(...statCells(c, 300, y, Math.max(1, Math.round(share / 10)), 34, 6, 12));
      out.push(text(836, y + 12, `${share}%`, { size: 15, family: SANS, weight: 700, fill: c.second, anchor: "end" }));
      out.push(line(48, y + 20, 832, y + 20, c.ink, 'stroke-width="0.5" opacity="0.22"'));
    });
    if (!langs.length) out.push(text(48, 140, "no languages on the card yet", { size: 8, family: SANS, fill: c.dim }));
    const rest = all.length - langs.length;
    out.push(text(48, 284, rest > 0
      ? `${rest} MORE LANGUAGE${rest === 1 ? "" : "S"} BELOW THE CUT \u00b7 ${grouped(yearTotal(profile))} COMMITS THIS YEAR`
      : `${grouped(yearTotal(profile))} COMMITS THIS YEAR \u00b7 EVERY SHARE IS MEASURED, NOT ESTIMATED`, { size: 4.8, family: MONO, fill: c.fine, spacing: 1.2 }));
    return out;
  });
  return `${open(W, STAT_SKILLS, `${spec.label} powers: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${grouped(yearTotal(profile))} commits this year`)}${body.join("")}</svg>`;
}

/** 005 — the season: one column a week, its height the real commit count. */
function statYear(spec, profile, variant, theme) {
  const totals = weekTotals(profile).slice(-26);
  const days = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const peak = totals.length ? Math.max(...totals) : 0;
  const body = statPanel(paletteOf(spec, variant, theme), variant, STAT_YEAR, "SEASON RECORD \u00b7 ONE COLUMN A WEEK", handleOf(profile), (c) => {
    const out = statSheet(c, 28, 50, 824, 218);
    out.push(...statBand(c, 28, 50, 824, 24, "THE SEASON", "COLUMN HEIGHT IS COMMITS"));
    const base = 240;
    const pitch = 30;
    for (let g = 1; g <= 3; g += 1) out.push(line(48, base - g * 40, 832, base - g * 40, c.ink, 'stroke-width="0.4" opacity="0.18" stroke-dasharray="3 5"'));
    totals.forEach((t, i) => {
      const x = 52 + i * pitch;
      const h = peak ? (t / peak) * 120 : 0;
      if (t > 0) out.push(rect(x, base - h, 20, h, c.accent, `stroke="${c.ink}" stroke-width="0.8"`));
      else out.push(rect(x, base - 2, 20, 2, c.ink, 'opacity="0.6"'));
      if (i % 5 === 4) out.push(text(x + 10, base + 13, `W${i + 1}`, { size: 4, family: MONO, fill: c.dim, spacing: 0.8, anchor: "middle" }));
    });
    out.push(line(48, base, 832, base, c.ink, 'stroke-width="1"'));
    if (peak > 0) out.push(text(62 + totals.indexOf(peak) * pitch, base - 124, `${peak} COMMITS`, { size: 4.6, family: MONO, fill: c.ink, spacing: 0.8, anchor: "middle" }));
    out.push(text(48, 284, `${days} DAYS WORKED \u00b7 BEST WEEK ${peak} COMMITS \u00b7 BEST STREAK ${num(profile, "bestStreak")} DAYS`, { size: 4.8, family: MONO, fill: c.fine, spacing: 1.2 }));
    out.push(text(836, 284, "NO WEEK IS DRAWN TALLER THAN ITS COUNT", { size: 4.4, family: MONO, fill: c.fine, spacing: 1.2, anchor: "end" }));
    return out;
  });
  return `${open(W, STAT_YEAR, `${spec.label} season: 26 weeks, ${days} days worked, best week ${peak} commits, best streak ${num(profile, "bestStreak")} days`)}${body.join("")}</svg>`;
}

/** 006 — the trade: the card you take home, with the four counts. */
function statTrade(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = statPanel(paletteOf(spec, variant, theme), variant, STAT_TRADE, "THE TRADE \u00b7 THE CARD YOU TAKE HOME", handle, (c) => {
    const out = statSheet(c, 28, 50, 824, 104);
    out.push(...statBand(c, 28, 50, 824, 22, "TRADE", "1 OF 1 \u00b7 NOT FOR SALE"));
    out.push(text(48, 100, ellipsise(nameOf(profile).toUpperCase(), 380, 17).text, { size: 17, family: SANS, weight: 700, fill: c.ink, spacing: -0.2 }));
    out.push(text(48, 116, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`, { size: 5.4, family: MONO, fill: c.dim, spacing: 1.2 }));
    out.push(text(48, 140, `github.com/${handle}`, { size: 11, family: SANS, weight: 700, fill: c.second, spacing: 0 }));
    [
      ["FOLLOWERS", grouped(num(profile, "followers")), 462],
      ["STARS", grouped(num(profile, "totalStars")), 606],
      ["LAST PUSH", last, 742],
    ].forEach(([key, value, x]) => {
      out.push(text(x, 104, ellipsise(value, 118, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, 116, key, { size: 4, family: MONO, fill: c.dim, spacing: 1.3 }));
    });
    return out;
  });
  return `${open(W, STAT_TRADE, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The pulp cover: newsprint, two screens, one cover story. -------- */
export const HERO_PULP = 520;

function pulpColor(p, variant) {
  const light = variant === "light";
  return {
    page: light ? "#f7eeda" : "#f0e3c4",
    art: light ? "#fbf6e8" : "#f8efd9",
    ink: "#17130d",
    soft: light ? "#635944" : "#6d6148",
    // The cream masthead sits on this red, so it has to carry body-size type.
    red: legible(p?.accent || "#e0446b", ["#f0e3c4", "#fbf6e8", "#fdf6e3"], "#000000", 4.5),
    cyan: legible(p?.second || "#1f7fa8", ["#f0e3c4", "#fbf6e8"], "#000000", 3),
    yellow: "#ffd84a",
    cream: "#fdf6e3",
  };
}

function pulpHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const light = variant === "light";
  const c = pulpColor(p, variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const top = [...all].sort((a, b) => (Number(b.percentage) || 0) - (Number(a.percentage) || 0))[0];
  const cover = [...repos].sort((a, b) => (Number(b.stars) || 0) - (Number(a.stars) || 0))[0];
  const coverStars = Number(cover?.stars) || 0;
  const initials = name.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase();
  const body = [rect(0, 0, W, HERO_PULP, c.page)];

  // The sheet: a fine grain, two fold creases, and the two dot screens.
  body.push(`<defs><pattern id="pl-grain" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="0.5" fill="${c.ink}"/></pattern><pattern id="pl-red" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><circle cx="2" cy="2" r="1.9" fill="${c.red}"/></pattern><pattern id="pl-cyan" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-15)"><circle cx="2" cy="2" r="1.7" fill="${c.cyan}"/></pattern><clipPath id="pl-art"><rect x="24" y="136" width="580" height="304"/></clipPath></defs>`);
  body.push(rect(0, 0, W, HERO_PULP, "url(#pl-grain)", 'opacity="0.13"'));
  body.push(line(470, 0, 470, HERO_PULP, c.ink, 'stroke-width="0.5" opacity="0.07"'));
  body.push(line(0, 250, W, 250, c.ink, 'stroke-width="0.5" opacity="0.05"'));

  // The masthead: a slanted band that runs off both edges, its title cut twice.
  body.push(`<g transform="rotate(-6 440 66)">`);
  body.push(rect(-40, 16, 980, 74, c.red, `stroke="${c.ink}" stroke-width="4"`));
  body.push(rect(-40, 93, 980, 6, c.ink));
  body.push(text(44, 78, "OPENREADME", { size: 63, family: SANS, weight: 700, fill: c.ink, spacing: -1.4 }));
  body.push(text(40, 74, "OPENREADME", { size: 63, family: SANS, weight: 700, fill: c.cream, spacing: -1.4 }));
  body.push(rect(686, 30, 96, 40, c.cream, `stroke="${c.ink}" stroke-width="3"`));
  body.push(text(734, 49, "No. 1", { size: 14, family: SANS, weight: 700, fill: c.ink, anchor: "middle" }));
  body.push(text(734, 62, "ONE SHOT", { size: 4.6, family: MONO, fill: c.soft, spacing: 1, anchor: "middle" }));
  body.push(`</g>`);

  // The shelf line: what the issue claims, in the smallest type on the page.

  // The art field: flat discs, each printed as a dot screen, overlapping.
  body.push(rect(24, 136, 580, 304, c.art));
  body.push(`<g clip-path="url(#pl-art)">`);
  [
    [112, 214, 98, "pl-red", 0.9],
    [224, 344, 122, "pl-cyan", 0.85],
    [96, 396, 74, "pl-cyan", 0.8],
    [322, 214, 74, "pl-red", 0.85],
    [190, 176, 44, "pl-cyan", 0.7],
  ].forEach(([x, y, r, id, o]) => body.push(circle(x, y, r, `url(#${id})`, `opacity="${o}"`)));

  // The portrait: a yellow disc, a red ring, then the face in a heavy ink ring.
  const px = 452;
  const py = 288;
  const pr = 100;
  body.push(circle(px, py, pr + 22, "none", `stroke="${c.red}" stroke-width="7" opacity="0.9"`));
  body.push(circle(px, py, pr + 14, c.yellow));
  body.push(circle(px, py, pr + 14, "none", `stroke="${c.ink}" stroke-width="3"`));
  if (Array.isArray(profile?.avatarGrid)) {
    body.push(`<defs><clipPath id="pl-face"><circle cx="${px}" cy="${py}" r="${pr}"/></clipPath></defs>`);
    body.push(mosaic(profile.avatarGrid, { x: px - pr, y: py - pr, cell: (pr * 2) / 28, clipId: "pl-face" }));
  } else {
    body.push(circle(px, py, pr, c.cream));
    body.push(text(px, py + 24, initials || "?".slice(0, 1), { size: 62, family: SANS, weight: 700, fill: c.ink, anchor: "middle" }));
  }
  body.push(circle(px, py, pr, "none", `stroke="${c.ink}" stroke-width="5"`));
  body.push(`</g>`);

  // The banner across the foot of the art: who the issue is about.
  body.push(rect(24, 396, 580, 44, c.ink));
  body.push(text(44, 426, ellipsise(name.toUpperCase(), 370, 23).text, { size: 23, family: SANS, weight: 700, fill: c.cream, spacing: -0.2 }));
  body.push(text(584, 414, `@${handle}`, { size: 6.4, family: MONO, fill: c.cream, spacing: 1, anchor: "end" }));
  body.push(text(584, 426, clean(profile.location, "location unlisted").toUpperCase(), { size: 4.6, family: MONO, fill: c.yellow, spacing: 1.2, anchor: "end" }));

  // The cover story: the most-starred repository, in the price box.
  body.push(`<g transform="rotate(-2.4 733 212)">`);
  body.push(rect(618, 150, 238, 132, "#000000", 'opacity="0.25"'));
  body.push(rect(614, 146, 238, 132, c.yellow));
  body.push(rect(614, 146, 238, 132, "none", `stroke="${c.ink}" stroke-width="3"`));
  body.push(text(630, 168, "FEATURING", { size: 5.4, family: MONO, fill: c.ink, spacing: 2.4 }));
  const story = clampLines(clean(cover?.name, "nothing pinned").replace(/[-_]/g, " ").toUpperCase(), 206, 25, 2);
  story.forEach((row, i) => body.push(text(630, 198 + i * 26, row, { size: 25, family: SANS, weight: 700, fill: c.ink, spacing: -0.4 })));
  body.push(line(630, 242, 836, 242, c.ink, 'stroke-width="1.4"'));
  body.push(text(630, 262, `${grouped(coverStars)} STARS`, { size: 8.6, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
  body.push(text(836, 262, "THE COVER STORY", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }));
  body.push(`</g>`);

  // Three cover lines, each with a real count and a plate chip.
  [
    ["SPEAKS", top ? `${clean(top.name, "mixed")} \u00b7 ${pctOf(top, all)}%` : "NO LANGUAGE YET", c.cyan],
    ["CLOCKED", `${grouped(yearTotal(profile))} COMMITS THIS YEAR`, c.red],
    ["WITNESSES", `${grouped(num(profile, "followers"))} FOLLOWERS`, c.cyan],
  ].forEach(([key, value, tint], i) => {
    const y = 306 + i * 46;
    body.push(line(614, y, 856, y, c.ink, 'stroke-width="1.4"'));
    body.push(text(614, y + 13, key, { size: 4.8, family: MONO, fill: c.soft, spacing: 2 }));
    body.push(rect(814, y + 4, 28, 28, tint, `stroke="${c.ink}" stroke-width="1.6"`));
    body.push(text(614, y + 34, ellipsise(value, 190, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink }));
  });

  // The footer: the address, the promise, and a bar code.
  body.push(rect(24, 458, 832, 48, c.ink));
  body.push(text(44, 481, `PULP \u00b7 github.com/${handle}`, { size: 7, family: SANS, weight: 700, fill: c.cream, spacing: 0.6 }));
  body.push(text(44, 496, "EVERY NUMBER ON THIS COVER IS FROM THE PROFILE", { size: 4.4, family: MONO, fill: c.yellow, spacing: 1.3 }));
  body.push(rect(698, 466, 138, 32, c.cream));
  const seed = [...clean(handle, "x")].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  let bx = 706;
  for (let i = 0; i < 28; i += 1) {
    const w = 1 + ((seed + i * 7) % 3);
    body.push(rect(bx, 471, w, 22, c.ink));
    bx += w + 1.9;
  }
  body.push(text(582, 488, "ONE SHOT \u00b7 NOT FOR RESALE", { size: 4.4, family: MONO, fill: c.cream, spacing: 1.2, anchor: "end" }));
  if (light) body.push(text(856, 512, "FIG. 8 \u00b7 THE COVER", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.4, anchor: "end" }));

  return `${open(W, HERO_PULP, `${name}: pulp comic cover, cover story ${clean(cover?.name, "no repo")} at ${coverStars} stars, ${top ? clean(top.name, "no language") + " top language at " + pctOf(top, all) + " percent" : "no language yet"}, ${grouped(yearTotal(profile))} commits this year, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/* --- The wanted poster: aged paper, a mugshot, a reward in stars. ----- */
export const HERO_WANTED = 520;

function wantedColor(p, variant) {
  const light = variant === "light";
  return {
    paper: light ? "#f2e3c5" : "#e6d3ae",
    edge: light ? "#dcc4a0" : "#c9ab83",
    ink: "#241a12",
    soft: light ? "#7a6647" : "#6f5a3c",
    rust: legible(p?.accent || "#8a2f1b", ["#e6d3ae"], "#000000", 4.5),
    gold: legible(p?.second || "#b8862a", ["#e6d3ae"], "#000000", 4.5),
    cream: "#f8ecd2",
  };
}

function wantedHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = wantedColor(p, variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const stars = num(profile, "totalStars");
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const newest = [...repos].sort((a, b) => String(clean(b.pushedAt)).localeCompare(String(clean(a.pushedAt))))[0];
  const last = clean(newest?.pushedAt).slice(0, 10) || "undated";
  const initials = name.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase();
  const body = [rect(0, 0, W, HERO_WANTED, c.paper)];

  // The sheet: speckle, five foxing stains, and darker edges where it was handled.
  body.push(`<defs><pattern id="wt-speck" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="0.5" fill="${c.ink}"/><circle cx="8" cy="7" r="0.4" fill="${c.soft}"/><circle cx="5" cy="10" r="0.3" fill="${c.ink}"/></pattern></defs>`);
  body.push(rect(0, 0, W, HERO_WANTED, "url(#wt-speck)", 'opacity="0.35"'));
  [[110, 64, 74], [800, 120, 62], [716, 470, 88], [140, 468, 82], [36, 300, 54]].forEach(([x, y, r]) => {
    body.push(circle(x, y, r, c.edge, 'opacity="0.28"'));
    body.push(circle(x, y, r * 0.62, c.soft, 'opacity="0.07"'));
  });
  [[0, 0, W, 12], [0, HERO_WANTED - 12, W, 12], [0, 0, 12, HERO_WANTED], [W - 12, 0, 12, HERO_WANTED]].forEach(([x, y, w, h]) => body.push(rect(x, y, w, h, c.edge, 'opacity="0.45"')));

  // The masthead the whole poster hangs on.
  body.push(text(440, 104, "WANTED", { size: 100, family: SERIF, weight: 700, fill: c.rust, spacing: 8, anchor: "middle" }));
  body.push(text(440, 138, "\u2605  DEAD OR ALIVE  \u2605", { size: 12.5, family: SERIF, weight: 700, fill: c.rust, spacing: 4, anchor: "middle" }));

  // The frame, and the ruled lines with one real count in each left margin.
  body.push(rect(40, 158, 800, 278, "none", `stroke="${c.ink}" stroke-width="3"`));
  body.push(rect(46, 164, 788, 266, "none", `stroke="${c.ink}" stroke-width="0.8" opacity="0.7"`));
  [
    ["STARS", grouped(stars)],
    ["COMMITS THIS YEAR", grouped(yearTotal(profile))],
    ["FOLLOWERS", grouped(num(profile, "followers"))],
    ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
    ["LANGUAGES", String(all.length)],
  ].forEach(([label, value], i) => {
    const y = 196 + i * 48;
    body.push(line(300, y, 816, y, c.ink, 'stroke-width="2"'));
    body.push(text(62, y + 7, ellipsise(value, 112, 17).text, { size: 17, family: SERIF, weight: 700, fill: c.rust, spacing: 0.4 }));
    body.push(text(134, y + 6, label, { size: 5, family: MONO, fill: c.soft, spacing: 1.5 }));
  });

  // The mugshot: the portrait in an ink ring, a rust ring outside it.
  const px = 470;
  const py = 288;
  const pr = 92;
  body.push(circle(px, py, pr + 12, "none", `stroke="${c.rust}" stroke-width="6" opacity="0.85"`));
  if (Array.isArray(profile?.avatarGrid)) {
    body.push(`<defs><clipPath id="wt-face"><circle cx="${px}" cy="${py}" r="${pr}"/></clipPath></defs>`);
    body.push(mosaic(profile.avatarGrid, { x: px - pr, y: py - pr, cell: (pr * 2) / 28, clipId: "wt-face" }));
  } else {
    body.push(circle(px, py, pr, c.cream));
    body.push(text(px, py + 24, initials || "?", { size: 58, family: SERIF, weight: 700, fill: c.ink, anchor: "middle" }));
  }
  body.push(circle(px, py, pr, "none", `stroke="${c.ink}" stroke-width="5"`));

  // The placard the mugshot holds: the name and the alias.
  body.push(rect(352, 392, 236, 40, c.cream, `stroke="${c.ink}" stroke-width="2"`));
  [[362, 400], [578, 400], [362, 424], [578, 424]].forEach(([x, y]) => body.push(circle(x, y, 2.2, c.ink)));
  body.push(text(470, 412, ellipsise(name.toUpperCase(), 198, 15).text, { size: 15, family: SERIF, weight: 700, fill: c.ink, spacing: 0.6, anchor: "middle" }));
  body.push(text(470, 426, `ALIAS @${handle}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "middle" }));

  // The sheriff's seal in the gold plate, and the bounty the poster pays.
  body.push(circle(798, 408, 24, c.gold, `stroke="${c.ink}" stroke-width="2"`));
  body.push(circle(798, 408, 18, "none", `stroke="${c.ink}" stroke-width="0.8" opacity="0.7"`));
  body.push(text(798, 412, initials || "?", { size: 11, family: SERIF, weight: 700, fill: c.ink, anchor: "middle" }));
  body.push(text(440, 452, `LAST SEEN ${last} IN ${clean(newest?.name, "no repository").toUpperCase()}`, { size: 7.5, family: MONO, fill: c.ink, spacing: 2.2, anchor: "middle" }));
  body.push(text(440, 488, `$${grouped(stars)} REWARD`, { size: 34, family: SERIF, weight: 700, fill: c.rust, spacing: 2, anchor: "middle" }));
  body.push(text(440, 506, `ONE DOLLAR A STAR \u00b7 OPENREADME COUNTY SHERIFF \u00b7 github.com/${handle}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.3, anchor: "middle" }));

  return `${open(W, HERO_WANTED, `${name}: wanted poster, reward ${stars} dollars at one dollar a star, last seen ${last} in ${clean(newest?.name, "no repository")}, ${grouped(yearTotal(profile))} commits this year, ${num(profile, "followers")} followers, ${num(profile, "totalRepos") || repos.length} repositories, ${all.length} languages`)}${body.join("")}</svg>`;
}

/* --- The splash page: an ink page, cream panels, three repo fights. --- */
export const HERO_SPLASH = 520;

function splashColor(p, variant) {
  const light = variant === "light";
  return {
    ground: light ? "#2a2520" : "#141110",
    page: light ? "#fdf6e4" : "#f6edd8",
    ink: "#141110",
    soft: light ? "#6d6252" : "#6d6252",
    accent: legible(p?.accent || "#c2331f", ["#f6edd8", "#fdf6e4"], "#000000", 4.5),
    second: legible(p?.second || "#2076a8", ["#f6edd8", "#fdf6e4"], "#000000", 4.5),
    // Line art only, so it can stay brighter than the plates that carry type.
    ray: legible(p?.accent || "#c2331f", ["#f6edd8", "#fdf6e4"], "#000000", 2.6),
    ray2: legible(p?.second || "#2076a8", ["#f6edd8", "#fdf6e4"], "#000000", 2.6),
    cream: "#fff8e6",
  };
}

/** Radial speed lines, drawn past the panel and clipped by the caller. */
function splashRays(fx, fy, [ray, ray2, ink]) {
  const out = [];
  for (let i = 0; i < 44; i += 1) {
    const a1 = ((i * 360) / 44) * (Math.PI / 180);
    const a2 = (((i + 0.55) * 360) / 44) * (Math.PI / 180);
    const p1 = [fx + Math.cos(a1) * 1400, fy + Math.sin(a1) * 1400];
    const p2 = [fx + Math.cos(a2) * 1400, fy + Math.sin(a2) * 1400];
    const heavy = i % 7 === 0;
    out.push(path(`M ${fx} ${fy} L ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} L ${p2[0].toFixed(1)} ${p2[1].toFixed(1)} Z`, `fill="${heavy ? ink : i % 2 ? ray2 : ray}" opacity="${heavy ? 0.55 : i % 2 ? 0.5 : 0.78}"`));
  }
  return out;
}

/** One action panel: a repo as a fight, with its real counts on the floor. */
function splashPanel(c, x, y, w, h, repo, index) {
  const out = [rect(x, y, w, h, c.page)];
  out.push(rect(x + 5, y + 5, w - 10, h - 10, "none", `stroke="${c.ink}" stroke-width="1.4" opacity="0.55"`));
  out.push(`<defs><clipPath id="sp-${index}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs>`);
  out.push(`<g clip-path="url(#sp-${index})">${splashRays(x - 60, y + h + 70, [c.ray, c.ray2, c.ink]).join("")}</g>`);
  const stars = Number(repo?.stars) || 0;
  out.push(rect(x + w - 66, y + 12, 52, 16, c.ink));
  out.push(text(x + w - 40, y + 23, `PANEL 0${index + 1}`, { size: 4.4, family: MONO, fill: c.cream, spacing: 1, anchor: "middle" }));
  // The name sits on a cream plate, so no speed line can run through the letters.
  out.push(rect(x, y + 48, w, 40, c.page, 'opacity="0.94"'));
  const shout = ellipsise(clean(repo?.name, "no repository").replace(/[-_]/g, " ").toUpperCase(), w - 32, 21).text;
  out.push(text(x + 16, y + 75, shout, { size: 21, family: SANS, weight: 700, fill: c.ink, spacing: -0.6, opacity: 0.18 }));
  out.push(text(x + 14, y + 74, shout, { size: 21, family: SANS, weight: 700, fill: c.ink, spacing: -0.6 }));
  out.push(rect(x + 12, y + 88, w - 24, 3, c.accent));
  // The counts sit on a black caption band: the strongest ink on the page.
  out.push(rect(x, y + 106, w, 58, c.ink));
  out.push(text(x + 14, y + 142, grouped(stars), { size: 28, family: SANS, weight: 700, fill: c.page }));
  out.push(text(x + 14, y + 154, stars === 1 ? "STAR" : "STARS", { size: 5.2, family: MONO, fill: c.page, spacing: 1.6, opacity: 0.75 }));
  out.push(text(x + w - 14, y + 138, grouped(Number(repo?.forks) || 0), { size: 12, family: SANS, weight: 700, fill: c.page, anchor: "end" }));
  out.push(text(x + w - 14, y + 150, "FORKS", { size: 5, family: MONO, fill: c.page, spacing: 1.5, anchor: "end", opacity: 0.75 }));
  out.push(rect(x, y + 164, w, h - 164, c.page));
  out.push(line(x, y + 164, x + w, y + 164, c.ink, 'stroke-width="1" opacity="0.3"'));
  out.push(text(x + 14, y + h - 9, clean(repo?.language, "mixed").toUpperCase(), { size: 4.6, family: MONO, fill: c.ink, spacing: 1.4, opacity: 0.8 }));
  out.push(text(x + w - 14, y + h - 9, `LAST PUSH ${clean(repo?.pushedAt).slice(0, 10) || "undated"}`, { size: 4.6, family: MONO, fill: c.ink, spacing: 1.2, opacity: 0.7, anchor: "end" }));
  return out;
}

function splashHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = splashColor(p, variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const stars = num(profile, "totalStars");
  const top = [...repos].sort((a, b) => (Number(b.stars) || 0) - (Number(a.stars) || 0)).slice(0, 3);
  const initials = name.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase();
  const body = [rect(0, 0, W, HERO_SPLASH, c.ground)];

  // The splash panel: the whole page, one shot, the portrait at the centre of the blast.
  body.push(rect(20, 20, 840, 268, c.page));
  body.push(`<defs><clipPath id="sp-main"><rect x="20" y="20" width="840" height="268"/></clipPath></defs>`);
  body.push(`<g clip-path="url(#sp-main)">${splashRays(210, 154, [c.ray, c.ray2, c.ink]).join("")}</g>`);
  body.push(rect(26, 26, 828, 256, "none", `stroke="${c.ink}" stroke-width="1.6" opacity="0.6"`));
  // A caption box: rays stop at its edge, so the name and the bio stay readable.
  body.push(rect(318, 64, 514, 164, c.page, 'opacity="0.95"'));
  body.push(rect(318, 64, 514, 164, "none", `stroke="${c.ink}" stroke-width="1.4" opacity="0.45"`));
  body.push(circle(210, 154, 82, c.page));
  if (Array.isArray(profile?.avatarGrid)) {
    body.push(`<defs><clipPath id="sp-face"><circle cx="210" cy="154" r="80"/></clipPath></defs>`);
    body.push(mosaic(profile.avatarGrid, { x: 130, y: 74, cell: 160 / 28, clipId: "sp-face" }));
  } else {
    body.push(text(210, 178, initials || "?", { size: 56, family: SANS, weight: 700, fill: c.ink, anchor: "middle" }));
  }
  body.push(circle(210, 154, 82, "none", `stroke="${c.ink}" stroke-width="5"`));

  body.push(text(330, 96, "SPLASH PAGE \u00b7 OPEN SOURCE ACTION", { size: 5.4, family: MONO, fill: c.ink, spacing: 2.2 }));
  body.push(text(330, 146, ellipsise(name.toUpperCase(), 500, 40).text, { size: 40, family: SANS, weight: 700, fill: c.ink, spacing: -1.2 }));
  body.push(text(330, 166, `@${handle} \u00b7 ${clean(profile.location, "unlisted").toUpperCase()}`, { size: 6.4, family: MONO, fill: c.ink, spacing: 1.2, opacity: 0.8 }));
  clampLines(clean(profile.bio, "No statement on file."), 470, 8, 2).forEach((row, i) => body.push(text(330, 190 + i * 12, row, { size: 8, family: SANS, fill: c.ink, opacity: 0.85 })));

  // The word balloon, with a tail that points at the fight.
  body.push(`<g transform="rotate(-5 690 76)">`);
  body.push(path("M 600 76 L 622 118 L 650 104 Z", `fill="${c.page}" stroke="${c.ink}" stroke-width="3"`));
  body.push(`<ellipse cx="690" cy="76" rx="94" ry="34" fill="${c.page}" stroke="${c.ink}" stroke-width="3"/>`);
  body.push(text(690, 84, "SPLASH!", { size: 24, family: SERIF, weight: 700, fill: c.ink, spacing: 0.5, anchor: "middle" }));
  body.push(`</g>`);

  // The caption strip along the bottom of the splash.
  body.push(rect(20, 264, 840, 24, c.accent));
  body.push(text(36, 280, `${grouped(num(profile, "totalRepos") || repos.length)} REPOSITORIES \u00b7 ${grouped(stars)} STARS \u00b7 ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 6.4, family: MONO, fill: c.cream, spacing: 1.4 }));
  body.push(text(844, 280, "ONE SHOT \u00b7 NO ADS", { size: 5, family: MONO, fill: c.cream, spacing: 1.4, anchor: "end" }));

  // The tier: three action panels, one per most-starred repository.
  const py = 300;
  const ph = 200;
  for (let i = 0; i < 3; i += 1) body.push(...splashPanel(c, 20 + i * 284, py, 272, ph, top[i], i));

  return `${open(W, HERO_SPLASH, `${name}: splash page, ${top.length} action panels from the most-starred repositories${top.map((r, i) => `, panel ${i + 1} ${clean(r?.name, "none")} at ${Number(r?.stars) || 0} stars`).join("")}, ${stars} stars in total, ${yearTotal(profile)} commits this year, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

/* --- The back page: a newsprint ad sheet, a coupon, and a price in stars. */
export const HERO_BACKPAGE = 520;

function backpageColor(p, variant) {
  const light = variant === "light";
  return {
    page: light ? "#f4e7c8" : "#ecdcb6",
    cream: light ? "#fdf7e6" : "#f8efda",
    ink: "#2a1e14",
    soft: light ? "#6b5740" : "#6b5740",
    rust: legible(p?.accent || "#a6321f", ["#ecdcb6", "#f4e7c8"], "#000000", 4.5),
    spot: legible(p?.second || "#1f6f7a", ["#ecdcb6", "#f4e7c8"], "#000000", 4.5),
  };
}

/** One small classified: a title, a price in the right corner, a foot line. */
function adBox(c, x, y, w, h, title, price, foot, note) {
  return [
    rect(x + 2, y + 2, w, h, c.ink, 'opacity="0.14"'),
    rect(x, y, w, h, c.cream, `stroke="${c.ink}" stroke-width="1.4"`),
    text(x + 10, y + 22, title, { size: 13, family: SANS, weight: 700, fill: c.ink, spacing: -0.2 }),
    text(x + w - 10, y + 22, price, { size: 8.6, family: SANS, weight: 700, fill: c.rust, spacing: 0.2, anchor: "end" }),
    line(x + 10, y + 30, x + w - 10, y + 30, c.ink, 'stroke-width="0.7" opacity="0.3"'),
    text(x + 10, y + 44, foot, { size: 4.8, family: MONO, fill: c.soft, spacing: 1.2 }),
    text(x + w - 10, y + 44, note, { size: 4.8, family: MONO, fill: c.soft, spacing: 1.1, anchor: "end" }),
  ];
}

/** A form row: a label, a dotted rule, and the real value on the rule. */
function adField(c, x, y, w, label, value) {
  return [
    text(x, y - 10, label, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.4 }),
    line(x, y + 5, x + w, y + 5, c.ink, 'stroke-width="0.9" stroke-dasharray="1 3" opacity="0.65"'),
    text(x + w, y, ellipsise(value, w - 6, 12).text, { size: 12, family: SANS, weight: 700, fill: c.ink, anchor: "end" }),
  ];
}

function backpageHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = backpageColor(p, variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const stars = num(profile, "totalStars");
  const top = [...repos].sort((a, b) => (Number(b.stars) || 0) - (Number(a.stars) || 0)).slice(0, 3);
  const initials = name.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase();
  const body = [rect(0, 0, W, HERO_BACKPAGE, c.page)];

  // Newsprint: a speckle screen and worn edges, as on the sheet it was printed on.
  body.push(`<defs><pattern id="bp-speck" width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="0.5" fill="${c.ink}"/><circle cx="7" cy="8" r="0.4" fill="${c.soft}"/></pattern></defs>`);
  body.push(rect(0, 0, W, HERO_BACKPAGE, "url(#bp-speck)", 'opacity="0.3"'));
  [[70, 40, 60], [820, 86, 54], [770, 470, 70], [110, 486, 64]].forEach(([x, y, r]) => body.push(circle(x, y, r, c.rust, 'opacity="0.08"')));

  // The banner across the top, set straight, not slanted like a cover.
  body.push(rect(16, 16, 848, 46, c.rust, `stroke="${c.ink}" stroke-width="2"`));
  body.push(rect(21, 21, 838, 36, "none", `stroke="${c.cream}" stroke-width="0.8" opacity="0.55"`));
  body.push(text(34, 47, "TREASURE CHEST OF CODE", { size: 27, family: SERIF, weight: 700, fill: c.cream, spacing: 2.4 }));
  body.push(text(850, 47, "BACK PAGE \u00b7 ONE SHOT", { size: 5.2, family: MONO, fill: c.cream, spacing: 1.6, anchor: "end" }));

  // The house ad: the profile, sold the way a pair of X-ray specs was sold.
  body.push(rect(16, 74, 484, 228, c.cream));
  body.push(rect(16, 74, 484, 228, "none", `stroke="${c.ink}" stroke-width="2"`));
  body.push(rect(21, 79, 474, 218, "none", `stroke="${c.ink}" stroke-width="0.7" opacity="0.4"`));
  body.push(circle(108, 168, 62, c.page));
  if (Array.isArray(profile?.avatarGrid)) {
    body.push(`<defs><clipPath id="bp-face"><circle cx="108" cy="168" r="60"/></clipPath></defs>`);
    body.push(mosaic(profile.avatarGrid, { x: 48, y: 108, cell: 120 / 28, clipId: "bp-face" }));
  } else {
    body.push(text(108, 188, initials || "?", { size: 44, family: SANS, weight: 700, fill: c.ink, anchor: "middle" }));
  }
  body.push(circle(108, 168, 62, "none", `stroke="${c.ink}" stroke-width="3"`));
  body.push(text(190, 122, "MEET", { size: 6, family: MONO, fill: c.rust, spacing: 2.6 }));
  body.push(text(190, 152, ellipsise(name.toUpperCase(), 292, 26).text, { size: 26, family: SANS, weight: 700, fill: c.ink, spacing: -0.6 }));
  body.push(text(190, 168, `@${handle} \u00b7 ${clean(profile.location, "unlisted").toUpperCase()}`, { size: 5.4, family: MONO, fill: c.soft, spacing: 1.2 }));
  clampLines(clean(profile.bio, "No statement on file."), 284, 7, 2).forEach((row, i) => body.push(text(190, 186 + i * 11, row, { size: 7, family: SANS, fill: c.ink, opacity: 0.85 })));
  body.push(line(190, 208, 474, 208, c.ink, 'stroke-width="0.8" opacity="0.35"'));
  body.push(text(190, 232, `$${grouped(stars)}`, { size: 26, family: SERIF, weight: 700, fill: c.rust }));
  body.push(text(190, 246, "YOURS FOR THE PRICE OF EVERY STAR ON THE ACCOUNT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }));
  body.push(text(30, 286, "POSTAGE PAID BY GITHUB \u00b7 NO INVENTED POWERS \u00b7 SEND NO MONEY", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.3 }));

  // Three small ads down the right: the most-starred repositories, priced in stars.
  for (let i = 0; i < 3; i += 1) {
    const repo = top[i];
    body.push(...adBox(c, 508, 74 + i * 78, 356, 72,
      ellipsise(clean(repo?.name, "no repository").replace(/[-_]/g, " ").toUpperCase(), 210, 13).text,
      `${grouped(Number(repo?.stars) || 0)} STARS`,
      clean(repo?.language, "mixed").toUpperCase(),
      `NO. 00${i + 1}`));
    body.push(text(518, 74 + i * 78 + 58, ellipsise(clean(repo?.description, "no description given"), 336, 5.6).text, { size: 5.6, family: SANS, fill: c.ink, opacity: 0.8 }));
  }

  // The order coupon: every field is a real count, written on the line.
  body.push(rect(16, 314, 848, 186, c.cream));
  body.push(rect(16, 314, 848, 186, "none", `stroke="${c.ink}" stroke-width="1.4" stroke-dasharray="7 5"`));
  body.push(text(30, 336, "ORDER FORM \u00b7 CUT HERE", { size: 6, family: MONO, fill: c.rust, spacing: 2.2 }));
  body.push(text(560, 336, "HONORARY DEPT. OPENREADME", { size: 5, family: MONO, fill: c.soft, spacing: 1.8, anchor: "end" }));
  body.push(line(30, 344, 850, 344, c.ink, 'stroke-width="0.8" opacity="0.4"'));
  [
    ["FOLLOWERS", grouped(num(profile, "followers"))],
    ["FOLLOWING", grouped(num(profile, "following"))],
    ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
    ["COMMITS THIS YEAR", grouped(yearTotal(profile))],
    ["DAY STREAK", `${num(profile, "streak")} DAYS`],
    ["LANGUAGES", String(all.length)],
  ].forEach(([label, value], i) => {
    const x = 30 + Math.floor(i / 3) * 268;
    const y = 370 + (i % 3) * 32;
    body.push(...adField(c, x, y, 250, label, value));
  });
  body.push(line(580, 352, 580, 486, c.ink, 'stroke-width="0.7" opacity="0.35"'));
  body.push(text(598, 366, "SEND NO MONEY", { size: 6, family: MONO, fill: c.spot, spacing: 2 }));
  body.push(text(598, 388, `github.com/${handle}`, { size: 12, family: SANS, weight: 700, fill: c.ink }));
  body.push(text(598, 404, `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`, { size: 5, family: MONO, fill: c.soft, spacing: 1.1 }));
  body.push(text(598, 424, "EVERY FIELD ABOVE IS MEASURED FROM THE PROFILE", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
  body.push(text(30, 472, "PLEASE ALLOW ONE GIT CLONE FOR DELIVERY", { size: 4.8, family: MONO, fill: c.soft, spacing: 1.3 }));
  body.push(rect(740, 434, 108, 48, c.page, `stroke="${c.ink}" stroke-width="1.2"`));
  body.push(rect(745, 439, 98, 38, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.5"`));
  body.push(text(794, 462, initials || "?", { size: 16, family: SERIF, weight: 700, fill: c.rust, anchor: "middle" }));

  return `${open(W, HERO_BACKPAGE, `${name}: back page ad, yours for ${stars} stars, ${grouped(num(profile, "totalRepos") || repos.length)} repositories, ${grouped(yearTotal(profile))} commits this year, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "streak")} day streak, ${all.length} languages, top ad ${clean(top[0]?.name, "none")}`)}${body.join("")}</svg>`;
}

/* --- The knitting chart: a stitch grid, a yarn key, real days. -------- */
export const HERO_KNIT = 520;

function knitColor(p, variant) {
  const light = variant === "light";
  return {
    sheet: light ? "#fdfcf7" : "#f8f4e9",
    ink: "#2a241d",
    soft: light ? "#7a7062" : "#6f6557",
    yarn: legible(p?.accent || "#2f6f8f", ["#f8f4e9", "#fdfcf7"], "#000000", 3),
    yarn2: legible(p?.second || "#6f5f9b", ["#f8f4e9", "#fdfcf7"], "#000000", 3),
  };
}

function knitHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = knitColor(p, variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const langs = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const key = langs.slice(0, 4);
  const repos = reposOf(profile);
  const cover = [...repos].sort((a, b) => (Number(b.stars) || 0) - (Number(a.stars) || 0))[0];
  const weeks = weekRows(profile).slice(-26);
  const rows = 26;
  const cols = 7;
  const cell = 16;
  const x0 = 60;
  const y0 = 74;
  const body = [rect(0, 0, W, HERO_KNIT, c.sheet)];
  body.push(rect(10, 10, W - 20, HERO_KNIT - 20, "none", `stroke="${c.ink}" stroke-width="0.7" opacity="0.35"`));


  // The chart itself: one cell a day, read from the bottom up, as a chart is.
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  days.forEach((d, i) => body.push(text(x0 + i * cell + cell / 2, y0 - 8, d, { size: 5, family: SERIF, fill: c.soft, anchor: "middle" })));
  for (let r = 0; r < rows; r += 1) {
    const week = weeks[rows - 1 - r] || [];
    for (let k = 0; k < cols; k += 1) {
      const x = x0 + k * cell;
      const y = y0 + r * cell;
      const on = Number(week[k]) > 0;
      body.push(rect(x, y, cell, cell, on ? c.yarn : c.sheet, `stroke="${c.ink}" stroke-width="0.55" opacity="0.55"`));
      if (on) body.push(circle(x + cell / 2, y + cell / 2, 1.5, c.ink, 'opacity="0.55"'));
    }
    body.push(text(x0 + cols * cell + 10, y0 + r * cell + cell / 2 + 2.6, String(rows - r), { size: 7, family: SERIF, fill: c.ink, opacity: 0.75 }));
  }
  body.push(rect(x0, y0, cols * cell, rows * cell, "none", `stroke="${c.ink}" stroke-width="1.2"`));

  // The pattern sheet beside the chart: who, what yarns, what it measures.
  body.push(text(240, 44, "COLOURWORK CHART \u00b7 ONE SQUARE IS ONE DAY", { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }));
  body.push(text(240, 82, ellipsise(name.toUpperCase(), 580, 28).text, { size: 28, family: SERIF, weight: 700, fill: c.ink, spacing: 1 }));
  body.push(text(240, 100, `@${handle} \u00b7 ${clean(profile.location, "unlisted").toUpperCase()}`, { size: 5.6, family: MONO, fill: c.soft, spacing: 1.3 }));
  clampLines(clean(profile.bio, "No statement on file."), 560, 8, 2).forEach((row, i) => body.push(text(240, 122 + i * 12, row, { size: 8, family: SERIF, fill: c.ink, opacity: 0.9 })));
  body.push(line(240, 148, 840, 148, c.ink, 'stroke-width="0.8" opacity="0.4"'));

  body.push(text(240, 172, "YARN KEY", { size: 5, family: MONO, fill: c.soft, spacing: 2.2 }));
  body.push(text(840, 172, "SHARE OF YOUR CODE", { size: 4.6, family: MONO, fill: c.soft, spacing: 1.4, anchor: "end" }));
  key.forEach((lang, i) => {
    const x = 240 + (i % 2) * 300;
    const y = 190 + Math.floor(i / 2) * 26;
    body.push(rect(x, y, 18, 18, i % 2 ? c.yarn2 : c.yarn, `stroke="${c.ink}" stroke-width="0.7"`));
    body.push(text(x + 26, y + 13, ellipsise(clean(lang.name, "unknown").toUpperCase(), 150, 7).text, { size: 7, family: SANS, weight: 700, fill: c.ink, spacing: 1 }));
    body.push(text(x + 270, y + 13, `${pctOf(lang, langs)}%`, { size: 7, family: SERIF, fill: c.ink, anchor: "end" }));
    body.push(line(x, y + 22, x + 270, y + 22, c.ink, 'stroke-width="0.5" opacity="0.25"'));
  });
  if (!key.length) body.push(text(240, 196, "no yarns on the chart yet", { size: 7, family: SERIF, fill: c.soft }));

  body.push(line(240, 262, 840, 262, c.ink, 'stroke-width="0.8" opacity="0.4"'));
  [
    ["STARS", grouped(num(profile, "totalStars"))],
    ["COMMITS THIS YEAR", grouped(yearTotal(profile))],
    ["FOLLOWERS", grouped(num(profile, "followers"))],
    ["DAY STREAK", String(num(profile, "streak"))],
  ].forEach(([label, value], i) => {
    const x = 240 + i * 152;
    body.push(text(x, 300, ellipsise(value, 132, 22).text, { size: 22, family: SERIF, weight: 700, fill: c.ink }));
    body.push(text(x, 312, label, { size: 4.8, family: MONO, fill: c.soft, spacing: 1.4 }));
  });

  body.push(text(240, 344, "CENTRE MOTIF", { size: 5, family: MONO, fill: c.soft, spacing: 2.2 }));
  body.push(text(240, 364, ellipsise(clean(cover?.name, "nothing pinned").replace(/[-_]/g, " ").toUpperCase(), 520, 15).text, { size: 15, family: SERIF, weight: 700, fill: c.ink, spacing: 0.8 }));
  body.push(text(840, 364, `${grouped(Number(cover?.stars) || 0)} STARS`, { size: 8, family: SERIF, fill: c.ink, anchor: "end" }));
  body.push(text(240, 382, `${grouped(num(profile, "totalRepos") || repos.length)} REPOSITORIES ON THE SHEET \u00b7 ${langs.length} YARNS IN THE KEY`, { size: 4.8, family: MONO, fill: c.soft, spacing: 1.3 }));

  // The legend, as on any chart: two yarns, and how to read the rows.
  body.push(rect(240, 420, 14, 14, c.sheet, `stroke="${c.ink}" stroke-width="0.9"`));
  body.push(text(262, 431, "KNIT WITH THE PROFILE", { size: 5.4, family: MONO, fill: c.ink, spacing: 1.3 }));
  body.push(rect(460, 420, 14, 14, c.yarn, `stroke="${c.ink}" stroke-width="0.9"`));
  body.push(circle(467, 427, 1.5, c.ink, 'opacity="0.55"'));
  body.push(text(482, 431, "KNIT WITH A COMMIT", { size: 5.4, family: MONO, fill: c.ink, spacing: 1.3 }));
  body.push(text(840, 431, "READ EVERY ROW FROM THE BOTTOM UP", { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }));
  body.push(line(240, 452, 840, 452, c.ink, 'stroke-width="0.5" opacity="0.3"'));
  body.push(text(240, 470, `ROW 1 IS THE NEWEST WEEK \u00b7 ${weeks.filter((week) => week.some((lvl) => Number(lvl) > 0)).length} OF 26 ROWS HAVE A STITCH`, { size: 4.8, family: MONO, fill: c.soft, spacing: 1.2 }));
  body.push(text(840, 470, `github.com/${handle}`, { size: 4.8, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }));

  return `${open(W, HERO_KNIT, `${name}: knitting chart, 26 rows of 7 stitches, one square per day of the last 26 weeks, ${grouped(yearTotal(profile))} commits this year, ${grouped(num(profile, "totalStars"))} stars, ${num(profile, "followers")} followers, ${langs.length} yarns in the key, centre motif ${clean(cover?.name, "none")}`)}${body.join("")}</svg>`;
}

/* --- The character sheet: six scores, a proficiency list, an inventory. - */
export const HERO_RPG = 520;

function rpgColor(p, variant) {
  const light = variant === "light";
  return {
    page: light ? "#f7eed9" : "#f1e5c9",
    ink: "#2b2018",
    soft: light ? "#6d5c45" : "#6d5c45",
    accent: legible(p?.accent || "#8a2f1b", ["#f1e5c9", "#f7eed9"], "#000000", 4.5),
    second: legible(p?.second || "#2f6f5f", ["#f1e5c9", "#f7eed9"], "#000000", 4.5),
    cream: light ? "#fdf7e8" : "#f9f0da",
  };
}

/** A boxed sheet field: a label above a value, on cream stock. */
function rpgField(c, x, y, w, h, label, value, size = 8) {
  return [
    rect(x, y, w, h, c.cream, `stroke="${c.ink}" stroke-width="1"`),
    text(x + 6, y + 9, label, { size: 3.8, family: MONO, fill: c.soft, spacing: 1.2 }),
    text(x + 6, y + h - 6, ellipsise(value, w - 12, size).text, { size, family: SERIF, weight: 700, fill: c.ink }),
  ];
}

/** Rarity from a repository's real star count, on the stated ladder. */
function rpgRarity(stars) {
  if (stars >= 20000) return "LEGENDARY";
  if (stars >= 10000) return "EPIC";
  if (stars >= 5000) return "RARE";
  if (stars >= 1000) return "UNCOMMON";
  return "COMMON";
}

function rpgHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = rpgColor(p, variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const top = [...all].sort((a, b) => (Number(b.percentage) || 0) - (Number(a.percentage) || 0));
  const items = [...repos].sort((a, b) => (Number(b.stars) || 0) - (Number(a.stars) || 0)).slice(0, 3);
  const scores = [
    ["STR", "STARS", num(profile, "totalStars"), 100000],
    ["DEX", "COMMITS THIS YEAR", yearTotal(profile), 5000],
    ["CON", "DAY STREAK", num(profile, "streak"), 100],
    ["INT", "LANGUAGES", all.length, 8],
    ["WIS", "FOLLOWERS", num(profile, "followers"), 50000],
    ["CHA", "REPOSITORIES", num(profile, "totalRepos") || repos.length, 300],
  ].map(([key, unit, value, full]) => {
    const count = Math.max(0, Math.round(Number(value) || 0));
    const score = 3 + Math.min(15, Math.round((count / full) * 15));
    const mod = Math.floor((score - 10) / 2);
    return { key, unit, count, score, mod: mod >= 0 ? `+${mod}` : String(mod) };
  });
  const initials = name.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase();
  const body = [rect(0, 0, W, HERO_RPG, c.page)];

  // The sheet: worn paper, two foxing marks, a double rule round the edge.
  [[86, 44, 70], [800, 470, 76]].forEach(([x, y, r]) => body.push(circle(x, y, r, c.soft, 'opacity="0.06"')));
  body.push(rect(10, 10, W - 20, HERO_RPG - 20, "none", `stroke="${c.ink}" stroke-width="1.4"`));
  body.push(rect(15, 15, W - 30, HERO_RPG - 30, "none", `stroke="${c.ink}" stroke-width="0.6" opacity="0.5"`));

  // The header fields: who the character is, who plays them, and their level.
  body.push(...rpgField(c, 20, 24, 392, 34, "CHARACTER NAME", name.toUpperCase(), 13));
  body.push(...rpgField(c, 420, 24, 214, 34, "PLAYER", `@${handle}`, 8));
  body.push(...rpgField(c, 642, 24, 140, 34, "CAMPAIGN", clean(profile.location, "unlisted"), 7));
  body.push(...rpgField(c, 790, 24, 70, 34, "LEVEL", String(num(profile, "totalRepos") || repos.length), 11));

  // The six scores, each a real count against a full bar of 18.
  scores.forEach((score, i) => {
    const x = 20 + (i % 3) * 98;
    const y = 74 + Math.floor(i / 3) * 94;
    body.push(rect(x, y, 90, 86, c.cream, `stroke="${c.ink}" stroke-width="1.2"`));
    body.push(text(x + 45, y + 15, score.key, { size: 7, family: SERIF, weight: 700, fill: c.ink, spacing: 1.6, anchor: "middle" }));
    body.push(line(x + 14, y + 21, x + 76, y + 21, c.ink, 'stroke-width="0.6" opacity="0.4"'));
    body.push(text(x + 45, y + 52, String(score.score), { size: 27, family: SERIF, weight: 700, fill: c.ink, anchor: "middle" }));
    body.push(rect(x + 25, y + 58, 40, 12, c.page, `stroke="${c.ink}" stroke-width="0.7"`));
    body.push(text(x + 45, y + 67, `MOD ${score.mod}`, { size: 4.6, family: MONO, fill: c.ink, spacing: 0.6, anchor: "middle" }));
    body.push(text(x + 45, y + 79, ellipsise(`${grouped(score.count)} ${score.unit}`, 82, 4.2).text, { size: 4.2, family: MONO, fill: c.soft, spacing: 0.4, anchor: "middle" }));
  });

  // Proficiencies: the languages, each with a real share.
  body.push(text(318, 88, "PROFICIENCIES", { size: 6, family: SERIF, weight: 700, fill: c.ink, spacing: 2 }));
  body.push(line(318, 94, 600, 94, c.ink, 'stroke-width="0.8"'));
  top.slice(0, 6).forEach((lang, i) => {
    const y = 112 + i * 22;
    const share = pctOf(lang, all);
    body.push(rect(318, y - 7, 7, 7, share >= 10 ? c.second : c.cream, `stroke="${c.ink}" stroke-width="0.8"`));
    body.push(text(332, y, ellipsise(clean(lang.name, "unknown").toUpperCase(), 190, 7).text, { size: 7, family: SANS, weight: 700, fill: c.ink, spacing: 0.8 }));
    body.push(line(318, y + 6, 600, y + 6, c.ink, 'stroke-width="0.4" opacity="0.25"'));
    body.push(text(600, y, `${share}%`, { size: 7.4, family: SERIF, fill: c.ink, anchor: "end" }));
  });
  if (!top.length) body.push(text(318, 116, "no proficiencies yet", { size: 7, family: SERIF, fill: c.soft }));
  body.push(text(318, 278, "A FILLED SQUARE IS TEN PERCENT OR MORE OF YOUR CODE", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.1 }));

  // The character art: the portrait in a double frame, class under it.
  body.push(rect(618, 74, 242, 190, c.cream, `stroke="${c.ink}" stroke-width="1.4"`));
  body.push(rect(623, 79, 232, 180, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.45"`));
  if (Array.isArray(profile?.avatarGrid)) {
    body.push(`<defs><clipPath id="rpg-face"><rect x="649" y="90" width="180" height="152"/></clipPath></defs>`);
    body.push(mosaic(profile.avatarGrid, { x: 649, y: 90, cell: 180 / 28, clipId: "rpg-face" }));
  } else {
    body.push(rect(649, 90, 180, 152, c.page));
    body.push(text(739, 186, initials || "?", { size: 56, family: SERIF, weight: 700, fill: c.ink, anchor: "middle" }));
  }
  body.push(rect(649, 90, 180, 152, "none", `stroke="${c.ink}" stroke-width="1"`));
  body.push(text(739, 256, `CLASS \u00b7 ${clean(top[0]?.name, "mixed").toUpperCase()}`, { size: 5.2, family: MONO, fill: c.ink, spacing: 1.6, anchor: "middle" }));

  // The inventory: three repositories, each with a rarity from its real stars.
  body.push(text(20, 300, "INVENTORY", { size: 6, family: SERIF, weight: 700, fill: c.ink, spacing: 2 }));
  body.push(line(20, 306, 860, 306, c.ink, 'stroke-width="0.8"'));
  ["ITEM", "TYPE", "RARITY", "STARS"].forEach((label, i) => {
    const x = [26, 430, 590, 856][i];
    body.push(text(x, 320, label, { size: 3.8, family: MONO, fill: c.soft, spacing: 1.3, anchor: i === 3 ? "end" : "start" }));
  });
  items.forEach((repo, i) => {
    const y = 344 + i * 30;
    const stars = Number(repo.stars) || 0;
    const rarity = rpgRarity(stars);
    body.push(text(26, y, ellipsise(clean(repo.name, "untitled").replace(/[-_]/g, " ").toUpperCase(), 340, 9).text, { size: 9, family: SANS, weight: 700, fill: c.ink, spacing: 0.6 }));
    body.push(text(430, y, clean(repo.language, "mixed").toUpperCase(), { size: 5.4, family: MONO, fill: c.soft, spacing: 1.3 }));
    body.push(text(590, y, rarity, { size: 5.6, family: MONO, fill: rarity === "COMMON" ? c.soft : c.accent, spacing: 1.4 }));
    body.push(text(856, y, grouped(stars), { size: 8, family: SERIF, weight: 700, fill: c.ink, anchor: "end" }));
    body.push(line(20, y + 9, 860, y + 9, c.ink, 'stroke-width="0.4" opacity="0.3"'));
  });
  if (!items.length) body.push(text(26, 344, "the pack is empty", { size: 8, family: SERIF, fill: c.soft }));
  body.push(text(20, 438, "RARITY \u00b7 COMMON UNDER 1,000 STARS \u00b7 UNCOMMON UNDER 5,000 \u00b7 RARE UNDER 10,000 \u00b7 EPIC UNDER 20,000 \u00b7 LEGENDARY FROM 20,000", { size: 4.2, family: MONO, fill: c.soft, spacing: 1 }));

  // The foot: the scale the scores use, and the address.
  body.push(line(20, 452, 860, 452, c.ink, 'stroke-width="0.6" opacity="0.4"'));
  body.push(text(20, 468, "SCORES RUN 3 TO 18 \u00b7 FULL BAR: 100,000 STARS / 5,000 COMMITS / 100 DAYS / 8 LANGUAGES / 50,000 FOLLOWERS / 300 REPOSITORIES", { size: 3.9, family: MONO, fill: c.soft, spacing: 0.6 }));
  body.push(text(20, 484, "EVERY SCORE AND EVERY ITEM IS MEASURED FROM THE PROFILE \u00b7 NO ROLLS", { size: 3.9, family: MONO, fill: c.soft, spacing: 0.8 }));
  body.push(text(860, 484, `github.com/${handle}`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.1, anchor: "end" }));

  return `${open(W, HERO_RPG, `${name}: character sheet, ${scores.map((s) => `${s.key} ${s.score} from ${s.count} ${s.unit.toLowerCase()}`).join(", ")}, ${items.length} inventory items with rarity from real stars, ${all.length} proficiencies`)}${body.join("")}</svg>`;
}

/* --- Six printed worlds share one trim size for the five lower panels. -- */
export const PRINT_ABOUT = 200;
export const PRINT_CARD_H = 190;
export const PRINT_SKILLS = 300;
export const PRINT_ACT = 300;
export const PRINT_CONNECT = 172;

/** A round portrait from the baked avatar grid, or initials when it is missing. */
function printFace(profile, px, py, r, id, ink, paper, family = SANS) {
  const initials = nameOf(profile).split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase();
  const out = [];
  if (Array.isArray(profile?.avatarGrid)) {
    out.push(`<defs><clipPath id="${id}"><circle cx="${px}" cy="${py}" r="${r}"/></clipPath></defs>`);
    out.push(mosaic(profile.avatarGrid, { x: px - r, y: py - r, cell: (r * 2) / 28, clipId: id }));
  } else {
    out.push(circle(px, py, r, paper));
    out.push(text(px, py + r * 0.3, initials || "?", { size: Math.round(r * 0.66), family, weight: 700, fill: ink, anchor: "middle" }));
  }
  return out;
}

/** 26 weekly columns, each as tall as its real commit count. */
function printWeeks(profile, x, base, pitch, w, maxH, tint, ink) {
  const totals = weekTotals(profile).slice(-26);
  const peak = totals.length ? Math.max(...totals) : 0;
  const out = [];
  totals.forEach((t, i) => {
    const h = peak ? (t / peak) * maxH : 0;
    if (t > 0) out.push(rect(x + i * pitch, base - h, w, h, tint, ink ? `stroke="${ink}" stroke-width="0.7"` : ""));
    else out.push(rect(x + i * pitch, base - 1.6, w, 1.6, ink || tint, 'opacity="0.45"'));
  });
  return { out, peak, totals };
}

/* --- The pulp panels: one newsprint sheet, two screens, heavy ink. --- */
function pulpPage(c, H, cap, handle, body) {
  const out = [
    rect(0, 0, W, H, c.page),
    `<defs><pattern id="plp-grain" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="0.5" fill="${c.ink}"/></pattern></defs>`,
    rect(0, 0, W, H, "url(#plp-grain)", 'opacity="0.12"'),
    rect(0, 0, W, 26, c.ink),
    text(20, 18, cap, { size: 5.6, family: MONO, fill: c.yellow, spacing: 2.2 }),
    text(W - 20, 18, `github.com/${handle}`, { size: 4.8, family: MONO, fill: c.cream, spacing: 1.2, anchor: "end" }),
  ];
  out.push(...body(c));
  out.push(rect(0, H - 12, W, 12, c.red));
  return out;
}

/** Three ruled cover lines with a real count under each. */
function pulpLines(c, x, width, rows) {
  return rows.flatMap(([key, value], i) => {
    const y = 46 + i * 46;
    return [
      line(x, y, x + width, y, c.ink, 'stroke-width="1.4"'),
      text(x, y + 13, key, { size: 4.8, family: MONO, fill: c.soft, spacing: 2 }),
      text(x, y + 34, ellipsise(value, width, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink }),
    ];
  });
}

function pulpAbout(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const top = [...all].sort((a, b) => (Number(b.percentage) || 0) - (Number(a.percentage) || 0))[0];
  const body = pulpPage(pulpColor(paletteOf(spec, variant, theme), variant), PRINT_ABOUT, "INSIDE COVER \u00b7 WHO WEARS THE MASK", handle, (c) => {
    const out = [
      `<defs><pattern id="plp-red" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><circle cx="2" cy="2" r="1.9" fill="${c.red}"/></pattern><clipPath id="plp-art"><rect x="16" y="36" width="398" height="140"/></clipPath></defs>`,
      rect(16, 36, 398, 140, c.art),
      `<g clip-path="url(#plp-art)">${circle(64, 66, 54, "url(#plp-red)", 'opacity="0.8"')}${circle(352, 164, 76, "url(#plp-red)", 'opacity="0.55"')}${circle(300, 46, 34, c.yellow, 'opacity="0.85"')}</g>`,
      ...printFace(profile, 100, 106, 46, "plp-face", c.ink, c.cream),
      circle(100, 106, 46, "none", `stroke="${c.ink}" stroke-width="4"`),
      circle(100, 106, 54, "none", `stroke="${c.yellow}" stroke-width="5"`),
      text(162, 64, "MEET", { size: 5, family: MONO, fill: c.red, spacing: 2.4 }),
      text(162, 94, ellipsise(nameOf(profile).toUpperCase(), 236, 21).text, { size: 21, family: SANS, weight: 700, fill: c.ink, spacing: -0.4 }),
      text(162, 108, `@${handle} \u00b7 ${clean(profile.location, "unlisted").toUpperCase()}`, { size: 4.8, family: MONO, fill: c.soft, spacing: 1.1 }),
    ];
    clampLines(clean(profile.bio, "No confession on file."), 230, 7, 3).forEach((row, i) => out.push(text(162, 126 + i * 10, row, { size: 7, family: SANS, fill: c.ink, opacity: 0.9 })));
    out.push(rect(162, 152, 240, 16, c.ink));
    out.push(text(170, 164, `CONTINUED ON PAGE 2 \u00b7 ${grouped(repos.length)} STORIES`, { size: 4.4, family: MONO, fill: c.yellow, spacing: 1.2 }));
    out.push(...pulpLines(c, 434, 430, [
      ["STARS ON RECORD", grouped(num(profile, "totalStars"))],
      ["COMMITS THIS YEAR", grouped(yearTotal(profile))],
      ["SPEAKS", top ? `${clean(top.name, "mixed")} \u00b7 ${pctOf(top, all)}%` : "NO LANGUAGE YET"],
    ]));
    return out;
  });
  return `${open(W, PRINT_ABOUT, `${nameOf(profile)}: inside cover, @${handle}, ${clean(profile.bio, "no bio")}, ${grouped(num(profile, "totalStars"))} stars, ${yearTotal(profile)} commits this year, ${repos.length} repositories`)}${body.join("")}</svg>`;
}

function pulpCard(spec, repo, index, variant, theme) {
  const c = pulpColor(paletteOf(spec, variant, theme), variant);
  const stars = Number(repo?.stars) || 0;
  const name = clean(repo?.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const out = [
    rect(0, 0, CARD_W, PRINT_CARD_H, c.page),
    `<defs><pattern id="plp-card" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-15)"><circle cx="2" cy="2" r="1.7" fill="${c.cyan}"/></pattern></defs>`,
    rect(8, 8, CARD_W - 16, PRINT_CARD_H - 16, "none", `stroke="${c.ink}" stroke-width="2.4"`),
    `${circle(330, 150, 70, "url(#plp-card)", 'opacity="0.45"')}${circle(56, 128, 34, "url(#plp-card)", 'opacity="0.5"')}`,
    text(20, 28, "FEATURING", { size: 4.6, family: MONO, fill: c.red, spacing: 2.2 }),
    text(CARD_W - 20, 28, `STORY 0${index + 1}`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
  ];
  clampLines(name, 372, 20, 2).forEach((row, i) => out.push(text(20, 56 + i * 22, row, { size: 20, family: SANS, weight: 700, fill: c.ink, spacing: -0.4 })));
  out.push(rect(20, 96, 200, 34, c.yellow, `stroke="${c.ink}" stroke-width="2"`));
  out.push(text(30, 119, ellipsise(grouped(stars), 180, 17).text, { size: 17, family: SANS, weight: 700, fill: c.ink }));
  out.push(text(230, 108, "STARS", { size: 5.4, family: MONO, fill: c.ink, spacing: 1.8 }));
  out.push(text(230, 122, `+${grouped(Number(repo?.forks) || 0)} FORKS`, { size: 6, family: SANS, weight: 700, fill: c.ink }));
  clampLines(clean(repo?.description, "no description given"), 372, 6.6, 2).forEach((row, i) => out.push(text(20, 146 + i * 10, row, { size: 6.6, family: SANS, fill: c.ink, opacity: 0.85 })));
  out.push(rect(8, 162, CARD_W - 16, 20, c.ink));
  out.push(text(20, 175, clean(repo?.language, "mixed").toUpperCase(), { size: 4.8, family: MONO, fill: c.cream, spacing: 1.6 }));
  out.push(text(CARD_W - 20, 175, `LAST SEEN ${clean(repo?.pushedAt).slice(0, 10) || "undated"}`, { size: 4.6, family: MONO, fill: c.yellow, spacing: 1.1, anchor: "end" }));
  return `${open(CARD_W, PRINT_CARD_H, `${clean(repo?.name, "a repository")}: pulp story ${index + 1}, ${stars} stars, ${Number(repo?.forks) || 0} forks, ${clean(repo?.language, "mixed")}, last push ${clean(repo?.pushedAt).slice(0, 10) || "undated"}`)}${out.join("")}</svg>`;
}

function pulpSkills(spec, profile, variant, theme) {
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = pulpPage(pulpColor(paletteOf(spec, variant, theme), variant), PRINT_SKILLS, "ROGUES GALLERY \u00b7 ONE BAND PER LANGUAGE", handleOf(profile), (c) => {
    const out = [
      `<defs><pattern id="plp-dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.6" cy="1.6" r="1.4" fill="${c.cyan}"/></pattern></defs>`,
      text(20, 48, "THE CAST OF THE ISSUE", { size: 6, family: MONO, fill: c.red, spacing: 2.4 }),
      text(W - 20, 48, `${all.length} LANGUAGES ON THE PAGE`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.4, anchor: "end" }),
      line(20, 54, W - 20, 54, c.ink, 'stroke-width="1.6"'),
    ];
    langs.forEach((lang, i) => {
      const y = 70 + i * 36;
      const share = pctOf(lang, all);
      out.push(circle(40, y + 10, 12, i % 2 ? "url(#plp-dots)" : c.red, i % 2 ? 'opacity="0.9"' : 'opacity="0.85"'));
      out.push(circle(40, y + 10, 12, "none", `stroke="${c.ink}" stroke-width="1.4"`));
      out.push(text(64, y + 5, ellipsise(clean(lang.name, "unknown").toUpperCase(), 200, 10).text, { size: 10, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 }));
      for (let k = 0; k < 10; k += 1) out.push(rect(320 + k * 30, y - 2, 26, 14, k < Math.max(1, Math.round(share / 10)) ? c.red : c.page, `stroke="${c.ink}" stroke-width="1"`));
      out.push(text(W - 20, y + 9, `${share}%`, { size: 15, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
      out.push(line(20, y + 25, W - 20, y + 25, c.ink, 'stroke-width="0.5" opacity="0.3"'));
    });
    if (!langs.length) out.push(text(20, 84, "NO ROGUES ON THE PAGE YET", { size: 10, family: SANS, weight: 700, fill: c.soft }));
    out.push(text(20, 284, `EVERY SHARE IS A REAL PIECE OF YOUR CODE \u00b7 ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_SKILLS, `${spec.label} rogues gallery: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ") : "no languages"}, ${grouped(yearTotal(profile))} commits this year`)}${body.join("")}</svg>`;
}

function pulpActivity(spec, profile, variant, theme) {
  const body = pulpPage(pulpColor(paletteOf(spec, variant, theme), variant), PRINT_ACT, "THE BACK PAGE \u00b7 ONE COLUMN IS ONE WEEK", handleOf(profile), (c) => {
    const base = 214;
    const out = [
      text(20, 48, "THE YEAR IN HEAVY INK", { size: 6, family: MONO, fill: c.red, spacing: 2.4 }),
      line(20, 54, W - 20, 54, c.ink, 'stroke-width="1.6"'),
    ];
    for (let g = 1; g <= 3; g += 1) out.push(line(24, base - g * 44, W - 20, base - g * 44, c.ink, 'stroke-width="0.4" opacity="0.16" stroke-dasharray="4 6"'));
    const wk = printWeeks(profile, 24, base, 31, 20, 132, c.red, c.ink);
    out.push(...wk.out);
    out.push(line(24, base, W - 24, base, c.ink, 'stroke-width="1.8"'));
    if (wk.peak > 0) out.push(text(34 + wk.totals.indexOf(wk.peak) * 31, base - 138, `${wk.peak} COMMITS`, { size: 4.8, family: MONO, fill: c.ink, spacing: 0.8 }));
    ["W1", "W13", "W26"].forEach((tag, i) => out.push(text(30 + i * 370, base + 14, tag, { size: 4.2, family: MONO, fill: c.soft, spacing: 1 })));
    [
      ["DAYS WORKED", String(weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0))],
      ["BEST WEEK", `${wk.peak} COMMITS`],
      ["STREAK", `${num(profile, "streak")} DAYS`],
      ["THIS YEAR", `${grouped(yearTotal(profile))} COMMITS`],
    ].forEach(([key, value], i) => {
      const x = 24 + i * 210;
      out.push(text(x, 258, ellipsise(value, 190, 14).text, { size: 14, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, 270, key, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.4 }));
    });
    out.push(text(24, 280, "NO WEEK IS DRAWN TALLER THAN ITS COUNT \u00b7 START AT WEEK 1 ON THE LEFT", { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_ACT, `${spec.label} back page: 26 weeks of commits, ${yearTotal(profile)} commits this year, ${num(profile, "streak")} day streak, ${grouped(num(profile, "totalStars"))} stars`)}${body.join("")}</svg>`;
}

function pulpConnect(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = pulpPage(pulpColor(paletteOf(spec, variant, theme), variant), PRINT_CONNECT, "MAIL ORDER \u00b7 SEND NO MONEY", handle, (c) => {
    const out = [rect(16, 34, W - 32, 124, c.cream, `stroke="${c.ink}" stroke-width="1.6" stroke-dasharray="8 5"`)];
    out.push(text(30, 52, "MAIL ORDER FORM", { size: 7, family: SANS, weight: 700, fill: c.ink, spacing: 1.8 }));
    out.push(text(W - 30, 52, "ONE SHOT \u00b7 NOT FOR RESALE", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }));
    out.push(line(30, 58, W - 30, 58, c.ink, 'stroke-width="1"'));
    [
      ["SHIP TO", ellipsise(nameOf(profile).toUpperCase(), 380, 10).text, 12],
      ["ALIAS", `@${handle} \u00b7 github.com/${handle}`, 10],
      ["STARS ON ACCOUNT", grouped(num(profile, "totalStars")), 12],
      ["FOLLOWERS", grouped(num(profile, "followers")), 12],
      ["LAST DISPATCH", last, 10],
      ["CAMPAIGN", `${clean(profile.company, "independent")} \u00b7 ${clean(profile.location, "unlisted")}`, 10],
    ].forEach(([key, value, size], i) => {
      const x = 30 + Math.floor(i / 3) * 410;
      const y = 78 + (i % 3) * 26;
      out.push(text(x, y - 8, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.3 }));
      out.push(text(x, y + 4, value, { size, family: SANS, weight: 700, fill: c.ink }));
      out.push(line(x, y + 9, x + 380, y + 9, c.ink, 'stroke-width="0.7" stroke-dasharray="1 3" opacity="0.6"'));
    });
    out.push(text(30, 148, `POSTAGE PAID IN ${grouped(repos.length)} REPOSITORIES \u00b7 ALLOW ONE GIT CLONE FOR DELIVERY`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "totalStars")} stars, ${num(profile, "followers")} followers, last push ${last}, ${clean(profile.company, "independent")} in ${clean(profile.location, "unlisted")}`)}${body.join("")}</svg>`;
}

/* --- The wanted panels: aged paper, serif type, a ledger of particulars. - */
function wantedPage(c, H, cap, handle, body) {
  const out = [
    rect(0, 0, W, H, c.paper),
    `<defs><pattern id="wtp-speck" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="0.5" fill="${c.ink}"/><circle cx="8" cy="7" r="0.4" fill="${c.soft}"/></pattern></defs>`,
    rect(0, 0, W, H, "url(#wtp-speck)", 'opacity="0.35"'),
    rect(8, 8, W - 16, H - 16, "none", `stroke="${c.ink}" stroke-width="1.4" opacity="0.75"`),
    text(22, 28, cap, { size: 5.6, family: SERIF, weight: 700, fill: c.rust, spacing: 1.8 }),
    text(W - 22, 28, `github.com/${handle}`, { size: 4.8, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    line(22, 35, W - 22, 35, c.ink, 'stroke-width="0.8" opacity="0.5"'),
  ];
  out.push(...body(c));
  return out;
}

/** One line of the particulars ledger: a label, a rule, a real value. */
function wantedRows(c, x, width, rows, size = 8.6) {
  return rows.flatMap(([key, value], i) => {
    const y = 60 + i * 22;
    return [
      text(x, y, key, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.4 }),
      text(x + width, y, ellipsise(value, width - 120, size).text, { size, family: SERIF, weight: 700, fill: c.ink, anchor: "end" }),
      line(x, y + 6, x + width, y + 6, c.ink, 'stroke-width="0.6" opacity="0.35"'),
    ];
  });
}

function wantedAbout(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const body = wantedPage(wantedColor(paletteOf(spec, variant, theme), variant), PRINT_ABOUT, "PARTICULARS \u00b7 THE PERSON NAMED BELOW", handle, (c) => {
    const out = [
      rect(20, 42, 840, 146, "none", `stroke="${c.ink}" stroke-width="2"`),
      rect(25, 47, 830, 136, "none", `stroke="${c.ink}" stroke-width="0.7" opacity="0.65"`),
      ...printFace(profile, 84, 114, 34, "wtp-face", c.ink, c.cream, SERIF),
      circle(84, 114, 34, "none", `stroke="${c.ink}" stroke-width="3.4"`),
      circle(84, 114, 40, "none", `stroke="${c.rust}" stroke-width="1.6" opacity="0.8"`),
      text(132, 74, ellipsise(nameOf(profile).toUpperCase(), 286, 19).text, { size: 19, family: SERIF, weight: 700, fill: c.ink, spacing: 0.4 }),
      text(132, 88, `ALIAS @${handle} \u00b7 ${clean(profile.location, "unlisted").toUpperCase()}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.1 }),
    ];
    clampLines(clean(profile.bio, "No statement on file."), 280, 7, 3).forEach((row, i) => out.push(text(132, 108 + i * 11, row, { size: 7, family: SERIF, fill: c.ink, opacity: 0.9 })));
    out.push(text(132, 156, `LAST SEEN IN ${grouped(repos.length)} REPOSITORIES \u00b7 ${all.length} LANGUAGES`, { size: 4.4, family: MONO, fill: c.rust, spacing: 1.3 }));
    out.push(...wantedRows(c, 440, 400, [
      ["STARS ON RECORD", grouped(num(profile, "totalStars"))],
      ["COMMITS THIS YEAR", grouped(yearTotal(profile))],
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
      ["TRADE", clean(profile.company, "independent").toUpperCase()],
      ["DISTRICT", clean(profile.location, "unlisted").toUpperCase()],
    ]));
    return out;
  });
  return `${open(W, PRINT_ABOUT, `${nameOf(profile)}: particulars, @${handle}, ${clean(profile.bio, "no bio")}, ${num(profile, "totalStars")} stars, ${yearTotal(profile)} commits this year, ${num(profile, "followers")} followers, ${repos.length} repositories`)}${body.join("")}</svg>`;
}

function wantedCard(spec, repo, index, variant, theme) {
  const c = wantedColor(paletteOf(spec, variant, theme), variant);
  const stars = Number(repo?.stars) || 0;
  const name = clean(repo?.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const out = [
    rect(0, 0, CARD_W, PRINT_CARD_H, c.paper),
    `<defs><pattern id="wtp-card" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="0.5" fill="${c.ink}"/><circle cx="8" cy="7" r="0.4" fill="${c.soft}"/></pattern></defs>`,
    rect(0, 0, CARD_W, PRINT_CARD_H, "url(#wtp-card)", 'opacity="0.35"'),
    rect(7, 7, CARD_W - 14, PRINT_CARD_H - 14, "none", `stroke="${c.ink}" stroke-width="2"`),
    rect(12, 12, CARD_W - 24, PRINT_CARD_H - 24, "none", `stroke="${c.ink}" stroke-width="0.6" opacity="0.6"`),
    text(CARD_W / 2, 34, "WANTED", { size: 20, family: SERIF, weight: 700, fill: c.rust, spacing: 3.4, anchor: "middle" }),
    text(CARD_W / 2, 45, "\u2605  DEAD OR ALIVE  \u2605", { size: 5, family: SERIF, weight: 700, fill: c.rust, spacing: 1.6, anchor: "middle" }),
    text(16, 60, `NOTICE 0${index + 1}`, { size: 4, family: MONO, fill: c.soft, spacing: 1.2 }),
    text(CARD_W - 16, 60, clean(repo?.language, "mixed").toUpperCase(), { size: 4, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
  ];
  clampLines(name, 372, 20, 2).forEach((row, i) => out.push(text(CARD_W / 2, 86 + i * 21, row, { size: 20, family: SERIF, weight: 700, fill: c.ink, spacing: 0.8, anchor: "middle" })));
  clampLines(clean(repo?.description, "no description given"), 360, 6.2, 2).forEach((row, i) => out.push(text(CARD_W / 2, 124 + i * 9, row, { size: 6.2, family: SERIF, fill: c.ink, opacity: 0.85, anchor: "middle" })));
  out.push(line(16, 142, CARD_W - 16, 142, c.ink, 'stroke-width="1.4"'));
  out.push(text(16, 160, `${grouped(stars)} STARS`, { size: 13, family: SERIF, weight: 700, fill: c.rust }));
  out.push(text(16, 170, "ONE DOLLAR A STAR", { size: 4, family: MONO, fill: c.soft, spacing: 1 }));
  out.push(text(CARD_W - 16, 158, `${grouped(Number(repo?.forks) || 0)} FORKS`, { size: 8, family: SERIF, weight: 700, fill: c.ink, anchor: "end" }));
  out.push(text(CARD_W - 16, 170, `LAST SEEN ${clean(repo?.pushedAt).slice(0, 10) || "undated"}`, { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));
  return `${open(CARD_W, PRINT_CARD_H, `${clean(repo?.name, "a repository")}: wanted notice ${index + 1}, reward ${stars} dollars at one dollar a star, ${Number(repo?.forks) || 0} forks, ${clean(repo?.language, "mixed")}, last push ${clean(repo?.pushedAt).slice(0, 10) || "undated"}`)}${out.join("")}</svg>`;
}

function wantedSkills(spec, profile, variant, theme) {
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = wantedPage(wantedColor(paletteOf(spec, variant, theme), variant), PRINT_SKILLS, "CRIMES CHARGED \u00b7 ONE COUNT PER LANGUAGE", handleOf(profile), (c) => {
    const out = [
      text(22, 52, "CHARGE", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.6 }),
      text(70, 52, "SPOKEN IN", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.6 }),
      text(440, 52, "EVIDENCE \u00b7 ONE MARK PER TEN PERCENT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 22, 52, "SHARE", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.6, anchor: "end" }),
      line(22, 58, W - 22, 58, c.ink, 'stroke-width="1.2"'),
    ];
    langs.forEach((lang, i) => {
      const y = 84 + i * 34;
      const share = pctOf(lang, all);
      out.push(text(22, y, `NO. ${String(i + 1).padStart(2, "0")}`, { size: 4.6, family: MONO, fill: c.rust, spacing: 1.2 }));
      out.push(text(70, y + 2, ellipsise(clean(lang.name, "unknown").toUpperCase(), 300, 10).text, { size: 10, family: SERIF, weight: 700, fill: c.ink, spacing: 1 }));
      for (let k = 0; k < 10; k += 1) out.push(rect(440 + k * 30, y - 7, 22, 11, k < Math.max(1, Math.round(share / 10)) ? c.rust : c.paper, `stroke="${c.ink}" stroke-width="0.8"`));
      out.push(text(W - 22, y + 2, `${share}%`, { size: 10, family: SERIF, weight: 700, fill: c.ink, anchor: "end" }));
      out.push(line(22, y + 10, W - 22, y + 10, c.ink, 'stroke-width="0.5" opacity="0.3"'));
    });
    if (!langs.length) out.push(text(22, 88, "NO CHARGES ON FILE", { size: 9, family: SERIF, fill: c.soft }));
    out.push(text(22, 286, `${all.length} LANGUAGES ON THE CHARGE SHEET \u00b7 ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_SKILLS, `${spec.label} crimes charged: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

function wantedActivity(spec, profile, variant, theme) {
  const body = wantedPage(wantedColor(paletteOf(spec, variant, theme), variant), PRINT_ACT, "SIGHTINGS \u00b7 ONE COLUMN IS ONE WEEK", handleOf(profile), (c) => {
    const base = 214;
    const out = [
      text(22, 52, "REPORTED SIGHTINGS BY WEEK", { size: 5, family: MONO, fill: c.soft, spacing: 1.6 }),
      text(W - 22, 52, "COLUMN HEIGHT IS COMMITS", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
      line(22, 58, W - 22, 58, c.ink, 'stroke-width="1.2"'),
    ];
    for (let g = 1; g <= 3; g += 1) out.push(line(24, base - g * 44, W - 24, base - g * 44, c.ink, 'stroke-width="0.4" opacity="0.16" stroke-dasharray="3 7"'));
    const wk = printWeeks(profile, 26, base, 31, 20, 132, c.rust, c.ink);
    out.push(...wk.out);
    out.push(line(24, base, W - 24, base, c.ink, 'stroke-width="1.6"'));
    ["WEEK 1", "WEEK 13", "WEEK 26"].forEach((tag, i) => out.push(text(26 + i * 370, base + 14, tag, { size: 4, family: MONO, fill: c.soft, spacing: 1.2 })));
    if (wk.peak > 0) out.push(text(34 + wk.totals.indexOf(wk.peak) * 31, base - 138, `${wk.peak} COMMITS`, { size: 5, family: MONO, fill: c.ink, spacing: 0.8 }));
    [
      ["LAST SEEN", clean(reposOf(profile)[0]?.pushedAt).slice(0, 10) || "undated"],
      ["BEST WEEK", `${wk.peak} COMMITS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["THIS YEAR", `${grouped(yearTotal(profile))} COMMITS`],
    ].forEach(([key, value], i) => {
      const x = 24 + i * 210;
      out.push(text(x, 256, ellipsise(value, 190, 14).text, { size: 14, family: SERIF, weight: 700, fill: c.ink }));
      out.push(text(x, 268, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4 }));
      out.push(line(x, 274, x + 190, 274, c.ink, 'stroke-width="0.5" opacity="0.3"'));
    });
    out.push(text(24, 288, "EVERY SIGHTING IS A MEASURED DAY \u00b7 NOTHING IS ESTIMATED", { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_ACT, `${spec.label} sightings: 26 weeks of commits, ${yearTotal(profile)} commits this year, ${num(profile, "bestStreak")} day best streak, last push ${clean(reposOf(profile)[0]?.pushedAt).slice(0, 10) || "undated"}`)}${body.join("")}</svg>`;
}

function wantedConnect(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = wantedPage(wantedColor(paletteOf(spec, variant, theme), variant), PRINT_CONNECT, "SHERIFF'S OFFICE \u00b7 REWARD NOTICE", handle, (c) => {
    const out = [
      rect(20, 40, 840, 112, c.cream, `stroke="${c.ink}" stroke-width="1.6"`),
      rect(25, 45, 830, 102, "none", `stroke="${c.ink}" stroke-width="0.6" opacity="0.6"`),
      text(34, 62, "SHERIFF'S OFFICE", { size: 4.6, family: MONO, fill: c.soft, spacing: 2 }),
      text(W - 34, 62, `REWARD ${grouped(num(profile, "totalStars"))} DOLLARS`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.6, anchor: "end" }),
      line(34, 68, W - 34, 68, c.ink, 'stroke-width="0.8"' ),
    ];
    [
      ["NAME", ellipsise(nameOf(profile).toUpperCase(), 400, 11).text, 12],
      ["ALIAS", `@${handle}`, 12],
      ["ADDRESS", `github.com/${handle}`, 11],
      ["DISTRICT", clean(profile.location, "unlisted").toUpperCase(), 10],
      ["TRADE", clean(profile.company, "independent").toUpperCase(), 10],
      ["LAST SEEN", last, 10],
    ].forEach(([key, value, size], i) => {
      const x = 34 + Math.floor(i / 3) * 410;
      const y = 92 + (i % 3) * 22;
      out.push(text(x, y - 7, key, { size: 4, family: MONO, fill: c.soft, spacing: 1.3 }));
      out.push(text(x, y + 4, value, { size, family: SERIF, weight: 700, fill: c.ink }));
      out.push(line(x, y + 8, x + 380, y + 8, c.ink, 'stroke-width="0.6" stroke-dasharray="2 3" opacity="0.6"'));
    });
    out.push(text(W / 2, 158, "\u2605  PAYABLE IN STARS AT OPENREADME COUNTY  \u2605", { size: 4.6, family: SERIF, weight: 700, fill: c.rust, spacing: 2, anchor: "middle" }));
    return out;
  });
  return `${open(W, PRINT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, reward ${num(profile, "totalStars")} dollars at one dollar a star, ${clean(profile.location, "unlisted")}, ${clean(profile.company, "independent")}, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The splash panels: a black page, a cream panel, ink captions. ----- */
function splashPage(c, H, cap, handle, body) {
  const out = [
    rect(0, 0, W, H, c.ground),
    rect(12, 12, W - 24, H - 24, c.page),
    rect(17, 17, W - 34, H - 34, "none", `stroke="${c.ink}" stroke-width="1" opacity="0.45"`),
    rect(12, 12, W - 24, 26, c.ink),
    text(26, 29, cap, { size: 5.4, family: MONO, fill: c.cream, spacing: 2 }),
    text(W - 26, 29, `github.com/${handle}`, { size: 4.6, family: MONO, fill: c.cream, spacing: 1.2, anchor: "end", opacity: 0.8 }),
  ];
  out.push(...body(c));
  return out;
}

/** A black band with counts in cream type: the caption every panel ends on. */
function splashBand(c, x, y, w, h, rows) {
  const out = [rect(x, y, w, h, c.ink)];
  rows.forEach(([key, value], i) => {
    const bx = x + 16 + i * (w - 32) / rows.length;
    out.push(text(bx, y + 22, ellipsise(value, 150, 15).text, { size: 15, family: SANS, weight: 700, fill: c.page }));
    out.push(text(bx, y + 34, key, { size: 4.4, family: MONO, fill: c.page, spacing: 1.4, opacity: 0.8 }));
  });
  return out;
}

function splashAbout(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const body = splashPage(splashColor(paletteOf(spec, variant, theme), variant), PRINT_ABOUT, "CAPTION \u00b7 THE PANEL BEFORE THE FIGHT", handle, (c) => {
    const out = [
      `<defs><clipPath id="spp-art"><rect x="20" y="46" width="840" height="104"/></clipPath></defs>`,
      `<g clip-path="url(#spp-art)">${splashRays(120, 150, [c.ray, c.ray2, c.ray]).join("")}</g>`,
      rect(28, 46, 390, 104, c.page, 'opacity="0.94"'),
      rect(28, 46, 390, 104, "none", `stroke="${c.ink}" stroke-width="1.2" opacity="0.4"`),
      ...printFace(profile, 96, 98, 36, "spp-face", c.ink, c.page),
      circle(96, 98, 36, "none", `stroke="${c.ink}" stroke-width="4"`),
      text(146, 68, "MEANWHILE, IN THE README\u2026", { size: 4.8, family: MONO, fill: c.ink, spacing: 1.8 }),
      text(146, 96, ellipsise(nameOf(profile).toUpperCase(), 258, 21).text, { size: 21, family: SANS, weight: 700, fill: c.ink, spacing: -0.6 }),
      text(146, 110, `@${handle} \u00b7 ${clean(profile.location, "unlisted").toUpperCase()}`, { size: 5, family: MONO, fill: c.ink, spacing: 1.1, opacity: 0.8 }),
      rect(430, 46, 424, 104, c.page, 'opacity="0.96"'),
      rect(430, 46, 424, 104, "none", `stroke="${c.ink}" stroke-width="1.2" opacity="0.4"`),
    ];
    clampLines(clean(profile.bio, "No statement on file."), 400, 8, 4).forEach((row, i) => out.push(text(444, 68 + i * 13, row, { size: 8, family: SANS, fill: c.ink, opacity: 0.9 })));
    out.push(text(444, 138, `${all.length} LANGUAGES \u00b7 ${grouped(repos.length)} REPOSITORIES ON FILE`, { size: 4.4, family: MONO, fill: c.ink, spacing: 1.3, opacity: 0.7 }));
    out.push(...splashBand(c, 20, 152, 840, 42, [
      ["STARS", grouped(num(profile, "totalStars"))],
      ["COMMITS THIS YEAR", grouped(yearTotal(profile))],
      ["FOLLOWERS", grouped(num(profile, "followers"))],
    ]));
    return out;
  });
  return `${open(W, PRINT_ABOUT, `${nameOf(profile)}: splash caption, @${handle}, ${clean(profile.bio, "no bio")}, ${num(profile, "totalStars")} stars, ${yearTotal(profile)} commits this year, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

function splashCard(spec, repo, index, variant, theme) {
  const c = splashColor(paletteOf(spec, variant, theme), variant);
  const out = [
    rect(0, 0, CARD_W, PRINT_CARD_H, c.ground),
    ...splashPanel(c, 6, 6, CARD_W - 12, PRINT_CARD_H - 12, repo, index),
  ];
  return `${open(CARD_W, PRINT_CARD_H, `${clean(repo?.name, "a repository")}: action panel ${index + 1}, ${Number(repo?.stars) || 0} stars, ${Number(repo?.forks) || 0} forks, ${clean(repo?.language, "mixed")}, last push ${clean(repo?.pushedAt).slice(0, 10) || "undated"}`)}${out.join("")}</svg>`;
}

function splashSkills(spec, profile, variant, theme) {
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = splashPage(splashColor(paletteOf(spec, variant, theme), variant), PRINT_SKILLS, "CAST \u00b7 EVERY LANGUAGE IN THE ISSUE", handleOf(profile), (c) => {
    const out = [text(20, 52, "THE LINE-UP", { size: 5.4, family: MONO, fill: c.ink, spacing: 2.2 }), line(20, 58, W - 20, 58, c.ink, 'stroke-width="1.4" opacity="0.6"')];
    langs.forEach((lang, i) => {
      const x = 22 + (i % 3) * 278;
      const y = 70 + Math.floor(i / 3) * 100;
      const share = pctOf(lang, all);
      out.push(`<defs><clipPath id="spp-c${i}"><rect x="${x}" y="${y}" width="262" height="88"/></clipPath></defs>`);
      out.push(rect(x, y, 262, 88, c.page, `stroke="${c.ink}" stroke-width="2"`));
      out.push(`<g clip-path="url(#spp-c${i})">${splashRays(x, y + 88, [c.ray, c.ray2, c.ray]).join("")}</g>`);
      out.push(rect(x + 4, y + 4, 254, 44, c.page, 'opacity="0.95"'));
      out.push(text(x + 12, y + 22, ellipsise(clean(lang.name, "unknown").toUpperCase(), 236, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink, spacing: -0.2 }));
      out.push(text(x + 12, y + 40, `${share}% OF YOUR CODE`, { size: 4.4, family: MONO, fill: c.ink, spacing: 1.3, opacity: 0.75 }));
      out.push(rect(x + 4, y + 54, 254, 30, c.ink));
      out.push(text(x + 14, y + 76, `${share}`, { size: 20, family: SANS, weight: 700, fill: c.page }));
      out.push(text(x + 36, y + 76, "PERCENT", { size: 4, family: MONO, fill: c.page, spacing: 1.4, opacity: 0.75 }));
    });
    if (!langs.length) out.push(text(22, 80, "NO CAST ON THE PAGE YET", { size: 11, family: SANS, weight: 700, fill: c.ink }));
    out.push(text(20, 284, `${all.length} LANGUAGES IN THE CAST \u00b7 ${grouped(yearTotal(profile))} COMMITS THIS YEAR \u00b7 EVERY SHARE IS MEASURED`, { size: 4.6, family: MONO, fill: c.ink, spacing: 1.2, opacity: 0.7 }));
    return out;
  });
  return `${open(W, PRINT_SKILLS, `${spec.label} cast: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

function splashActivity(spec, profile, variant, theme) {
  const body = splashPage(splashColor(paletteOf(spec, variant, theme), variant), PRINT_ACT, "ISSUE LOG \u00b7 ONE COLUMN IS ONE WEEK", handleOf(profile), (c) => {
    const base = 214;
    const out = [
      text(20, 52, "THE YEAR, PANEL BY PANEL", { size: 5.4, family: MONO, fill: c.ink, spacing: 2.2 }),
      line(20, 58, W - 20, 58, c.ink, 'stroke-width="1.4" opacity="0.6"'),
    ];
    for (let g = 1; g <= 3; g += 1) out.push(line(24, base - g * 44, W - 24, base - g * 44, c.ink, 'stroke-width="0.4" opacity="0.16" stroke-dasharray="5 6"'));
    const wk = printWeeks(profile, 26, base, 31, 20, 132, c.ink, c.ink);
    out.push(...wk.out);
    out.push(line(24, base, W - 24, base, c.ink, 'stroke-width="2"'));
    ["WEEK 1", "WEEK 13", "WEEK 26"].forEach((tag, i) => out.push(text(26 + i * 370, base + 14, tag, { size: 4, family: MONO, fill: c.ink, spacing: 1.2, opacity: 0.7 })));
    if (wk.peak > 0) out.push(text(34 + wk.totals.indexOf(wk.peak) * 31, base - 138, `${wk.peak} COMMITS`, { size: 4.8, family: MONO, fill: c.ink, spacing: 0.8 }));
    out.push(...splashBand(c, 20, 244, 840, 44, [
      ["DAYS WORKED", String(weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0))],
      ["BEST WEEK", `${wk.peak} COMMITS`],
      ["STREAK", `${num(profile, "streak")} DAYS`],
    ]));
    return out;
  });
  return `${open(W, PRINT_ACT, `${spec.label} issue log: 26 weeks, ${yearTotal(profile)} commits this year, ${num(profile, "streak")} day streak, best week ${weekTotals(profile).length ? Math.max(...weekTotals(profile).slice(-26)) : 0} commits`)}${body.join("")}</svg>`;
}

function splashConnect(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = splashPage(splashColor(paletteOf(spec, variant, theme), variant), PRINT_CONNECT, "LETTERS \u00b7 WRITE TO THE PAGE", handle, (c) => {
    const out = [
      text(22, 56, "LETTERS TO THE SPLASH PAGE", { size: 13, family: SANS, weight: 700, fill: c.ink, spacing: -0.4 }),
      line(22, 64, W - 22, 64, c.ink, 'stroke-width="1.6"' ),
    ];
    [
      ["NAME", ellipsise(nameOf(profile).toUpperCase(), 380, 11).text, 12],
      ["HANDLE", `@${handle}`, 12],
      ["ADDRESS", `github.com/${handle}`, 11],
      ["CITY", clean(profile.location, "unlisted").toUpperCase(), 10],
      ["POST", clean(profile.company, "independent").toUpperCase(), 10],
      ["LAST ISSUE", last, 10],
    ].forEach(([key, value, size], i) => {
      const x = 22 + Math.floor(i / 3) * 418;
      const y = 84 + (i % 3) * 24;
      out.push(text(x, y - 7, key, { size: 4, family: MONO, fill: c.ink, spacing: 1.3, opacity: 0.7 }));
      out.push(text(x, y + 4, value, { size, family: SANS, weight: 700, fill: c.ink }));
      out.push(line(x, y + 8, x + 392, y + 8, c.ink, 'stroke-width="0.7" stroke-dasharray="2 3" opacity="0.55"'));
    });
    out.push(rect(22, 146, 836, 10, c.accent));
    out.push(text(22, 168, `${grouped(num(profile, "totalRepos") || repos.length)} REPOSITORIES \u00b7 ${grouped(num(profile, "totalStars"))} STARS \u00b7 ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4.8, family: MONO, fill: c.ink, spacing: 1.3 }));
    return out;
  });
  return `${open(W, PRINT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars, ${yearTotal(profile)} commits this year, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The back page panels: newsprint ads, a banner, blank order lines. -- */
function backpagePage(c, H, cap, handle, body) {
  const out = [
    rect(0, 0, W, H, c.page),
    `<defs><pattern id="bpp-speck" width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="0.5" fill="${c.ink}"/><circle cx="7" cy="8" r="0.4" fill="${c.soft}"/></pattern></defs>`,
    rect(0, 0, W, H, "url(#bpp-speck)", 'opacity="0.3"'),
    rect(12, 12, W - 24, 30, c.rust, `stroke="${c.ink}" stroke-width="1.6"`),
    text(24, 32, cap, { size: 6.4, family: SERIF, weight: 700, fill: c.cream, spacing: 1.8 }),
    text(W - 24, 32, `github.com/${handle}`, { size: 4.6, family: MONO, fill: c.cream, spacing: 1.2, anchor: "end" }),
  ];
  out.push(...body(c));
  return out;
}

function backpageAbout(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const body = backpagePage(backpageColor(paletteOf(spec, variant, theme), variant), PRINT_ABOUT, "HOUSE AD \u00b7 THE PROFILE, AS SEEN ON TV", handle, (c) => {
    const out = [
      rect(14, 48, 852, 118, c.cream, `stroke="${c.ink}" stroke-width="2"`),
      rect(19, 53, 842, 108, "none", `stroke="${c.ink}" stroke-width="0.6" opacity="0.4"`),
      ...printFace(profile, 90, 108, 34, "bpp-face", c.ink, c.page),
      circle(90, 108, 34, "none", `stroke="${c.ink}" stroke-width="2.6"`),
      text(146, 68, "MEET", { size: 5.4, family: MONO, fill: c.rust, spacing: 2.4 }),
      text(146, 92, ellipsise(nameOf(profile).toUpperCase(), 380, 21).text, { size: 21, family: SANS, weight: 700, fill: c.ink, spacing: -0.6 }),
      text(146, 106, `@${handle} \u00b7 ${clean(profile.location, "unlisted").toUpperCase()}`, { size: 5, family: MONO, fill: c.soft, spacing: 1.2 }),
    ];
    clampLines(clean(profile.bio, "No statement on file."), 320, 7, 2).forEach((row, i) => out.push(text(146, 124 + i * 11, row, { size: 7, family: SANS, fill: c.ink, opacity: 0.85 })));
    out.push(line(146, 142, 480, 142, c.ink, 'stroke-width="0.7" opacity="0.35"'));
    out.push(text(146, 158, `$${grouped(num(profile, "totalStars"))}`, { size: 20, family: SERIF, weight: 700, fill: c.rust }));
    [
      ["COMMITS THIS YEAR", grouped(yearTotal(profile))],
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
      ["LANGUAGES", String(all.length)],
    ].forEach(([key, value], i) => {
      const x = 540 + (i % 2) * 160;
      const y = 84 + Math.floor(i / 2) * 44;
      out.push(text(x, y, ellipsise(value, 140, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, y + 12, key, { size: 4, family: MONO, fill: c.soft, spacing: 1.3 }));
    });
    out.push(text(28, 182, "POSTAGE PAID BY GITHUB \u00b7 NO INVENTED POWERS \u00b7 SEND NO MONEY", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.3 }));
    return out;
  });
  return `${open(W, PRINT_ABOUT, `${nameOf(profile)}: back page house ad, @${handle}, ${clean(profile.bio, "no bio")}, yours for ${num(profile, "totalStars")} stars, ${yearTotal(profile)} commits this year, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

function backpageCard(spec, repo, index, variant, theme) {
  const c = backpageColor(paletteOf(spec, variant, theme), variant);
  const stars = Number(repo?.stars) || 0;
  const name = clean(repo?.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const out = [
    rect(0, 0, CARD_W, PRINT_CARD_H, c.page),
    `<defs><pattern id="bpp-card" width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="0.5" fill="${c.ink}"/><circle cx="7" cy="8" r="0.4" fill="${c.soft}"/></pattern></defs>`,
    rect(0, 0, CARD_W, PRINT_CARD_H, "url(#bpp-card)", 'opacity="0.3"'),
    rect(8, 8, CARD_W - 16, PRINT_CARD_H - 16, c.cream, `stroke="${c.ink}" stroke-width="1.6"`),
    rect(13, 13, CARD_W - 26, PRINT_CARD_H - 26, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.4"`),
    text(20, 27, "CLASSIFIED", { size: 4.6, family: MONO, fill: c.rust, spacing: 2 }),
    text(CARD_W - 20, 27, `NO. 00${index + 1}`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1, anchor: "end" }),
  ];
  clampLines(name, 372, 18, 2).forEach((row, i) => out.push(text(20, 52 + i * 20, row, { size: 18, family: SANS, weight: 700, fill: c.ink, spacing: -0.4 })));
  out.push(text(CARD_W - 20, 52, `${grouped(stars)}`, { size: 16, family: SERIF, weight: 700, fill: c.rust, anchor: "end" }));
  out.push(text(CARD_W - 20, 63, "STARS", { size: 4, family: MONO, fill: c.soft, spacing: 1.3, anchor: "end" }));
  out.push(line(20, 86, CARD_W - 20, 86, c.ink, 'stroke-width="0.8" opacity="0.4"'));
  clampLines(clean(repo?.description, "no description given"), 372, 6.8, 2).forEach((row, i) => out.push(text(20, 102 + i * 11, row, { size: 6.8, family: SANS, fill: c.ink, opacity: 0.85 })));
  [
    ["TYPE", clean(repo?.language, "mixed").toUpperCase()],
    ["FORKS", grouped(Number(repo?.forks) || 0)],
    ["LAST PUSH", clean(repo?.pushedAt).slice(0, 10) || "undated"],
  ].forEach(([key, value], i) => {
    const x = 20 + i * 128;
    out.push(text(x, 138, ellipsise(value, 118, 9).text, { size: 9, family: SANS, weight: 700, fill: c.ink }));
    out.push(text(x, 148, key, { size: 3.8, family: MONO, fill: c.soft, spacing: 1.2 }));
  });
  out.push(rect(8, 158, CARD_W - 16, 24, c.rust));
  out.push(text(20, 174, "ORDER BY GIT CLONE \u00b7 SEND NO MONEY", { size: 4.6, family: MONO, fill: c.cream, spacing: 1.4 }));
  return `${open(CARD_W, PRINT_CARD_H, `${clean(repo?.name, "a repository")}: classified ${index + 1}, ${stars} stars, ${Number(repo?.forks) || 0} forks, ${clean(repo?.language, "mixed")}, last push ${clean(repo?.pushedAt).slice(0, 10) || "undated"}`)}${out.join("")}</svg>`;
}

function backpageSkills(spec, profile, variant, theme) {
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = backpagePage(backpageColor(paletteOf(spec, variant, theme), variant), PRINT_SKILLS, "TODAY'S SPECIALS \u00b7 PRICED BY SHARE OF CODE", handleOf(profile), (c) => {
    const out = [
      rect(14, 48, 852, 226, c.cream, `stroke="${c.ink}" stroke-width="1.4"`),
      text(26, 66, "SPECIALS", { size: 4.6, family: MONO, fill: c.rust, spacing: 2.2 }),
      text(W - 26, 66, `${all.length} ITEMS IN STOCK`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.3, anchor: "end" }),
      line(26, 72, W - 26, 72, c.ink, 'stroke-width="0.8"'),
    ];
    langs.forEach((lang, i) => {
      const x = 26 + Math.floor(i / 3) * 410;
      const y = 92 + (i % 3) * 56;
      const share = pctOf(lang, all);
      out.push(text(x, y, ellipsise(clean(lang.name, "unknown").toUpperCase(), 260, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink, spacing: -0.2 }));
      out.push(text(x + 380, y, `${share}%`, { size: 11, family: SERIF, weight: 700, fill: c.rust, anchor: "end" }));
      out.push(line(x, y + 6, x + 380, y + 6, c.ink, 'stroke-width="0.5" opacity="0.35"'));
      for (let k = 0; k < 10; k += 1) out.push(rect(x + k * 37, y + 14, 32, 9, k < Math.max(1, Math.round(share / 10)) ? c.spot : c.page, `stroke="${c.ink}" stroke-width="0.7"`));
      out.push(text(x, y + 34, "ONE BOX IS TEN PERCENT", { size: 3.6, family: MONO, fill: c.soft, spacing: 1.1 }));
    });
    if (!langs.length) out.push(text(26, 100, "NO SPECIALS ON THE PAGE TODAY", { size: 10, family: SANS, weight: 700, fill: c.soft }));
    out.push(text(26, 266, `SUPPLIES LIMITED TO ${grouped(yearTotal(profile))} COMMITS THIS YEAR \u00b7 ALL PRICES MEASURED`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_SKILLS, `${spec.label} specials: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

function backpageActivity(spec, profile, variant, theme) {
  const body = backpagePage(backpageColor(paletteOf(spec, variant, theme), variant), PRINT_ACT, "ORDER LOG \u00b7 ONE COLUMN IS ONE WEEK", handleOf(profile), (c) => {
    const base = 214;
    const out = [
      text(16, 56, "ORDERS FILLED, WEEK BY WEEK", { size: 5, family: MONO, fill: c.rust, spacing: 2 }),
      text(W - 16, 56, "COLUMN HEIGHT IS COMMITS", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    const wk = printWeeks(profile, 26, base, 31, 20, 132, c.spot, c.ink);
    out.push(...wk.out);
    out.push(line(24, base, W - 24, base, c.ink, 'stroke-width="1.4"'));
    ["WEEK 1", "WEEK 13", "WEEK 26"].forEach((tag, i) => out.push(text(26 + i * 370, base + 13, tag, { size: 4, family: MONO, fill: c.soft, spacing: 1.1 })));
    out.push(...adBox(c, 14, 244, 262, 44, "ORDERS", `${grouped(yearTotal(profile))}`, "COMMITS THIS YEAR", "OPEN"));
    out.push(...adBox(c, 290, 244, 262, 44, "BUSIEST WEEK", `${wk.peak}`, "COMMITS IN ONE WEEK", "LOGGED"));
    out.push(...adBox(c, 566, 244, 300, 44, "STREAK", `${num(profile, "streak")} DAYS`, `BEST ${num(profile, "bestStreak")} DAYS`, "CURRENT"));
    return out;
  });
  return `${open(W, PRINT_ACT, `${spec.label} order log: 26 weeks, ${yearTotal(profile)} commits this year, best week ${weekTotals(profile).length ? Math.max(...weekTotals(profile).slice(-26)) : 0} commits, ${num(profile, "streak")} day streak`)}${body.join("")}</svg>`;
}

function backpageConnect(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = backpagePage(backpageColor(paletteOf(spec, variant, theme), variant), PRINT_CONNECT, "COUPON \u00b7 CUT HERE AND KEEP", handle, (c) => {
    const out = [
      rect(14, 40, 852, 116, c.cream, `stroke="${c.ink}" stroke-width="1.4" stroke-dasharray="7 5"`),
      text(26, 58, "ORDER FORM", { size: 5.4, family: MONO, fill: c.rust, spacing: 2.2 }),
      text(W - 26, 58, "HONORARY DEPT. OPENREADME", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.6, anchor: "end" }),
      line(26, 64, W - 26, 64, c.ink, 'stroke-width="0.8" opacity="0.45"'),
    ];
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["LANGUAGES", String(all.length)],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
      ["LAST PUSH", last],
      ["STARS", grouped(num(profile, "totalStars"))],
      ["NAME", clean(profile.company, "independent")],
    ].forEach(([key, value], i) => {
      const x = 26 + Math.floor(i / 3) * 290;
      const y = 86 + (i % 3) * 22;
      out.push(...adField(c, x, y, 270, key, value));
    });
    out.push(text(26, 150, `github.com/${handle} \u00b7 ${clean(profile.location, "unlisted").toUpperCase()}`, { size: 5, family: MONO, fill: c.soft, spacing: 1.3 }));
    out.push(text(W / 2, 164, "SEND NO MONEY \u00b7 EVERY FIELD IS MEASURED FROM THE PROFILE", { size: 4.4, family: MONO, fill: c.rust, spacing: 1.4, anchor: "middle" }));
    return out;
  });
  return `${open(W, PRINT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "totalStars")} stars, ${num(profile, "totalRepos") || repos.length} repositories, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The knitting panels: one cream sheet, stitch grids, a yarn key. -- */
function knitPage(c, H, cap, handle, body) {
  const out = [
    rect(0, 0, W, H, c.sheet),
    rect(10, 10, W - 20, H - 20, "none", `stroke="${c.ink}" stroke-width="0.7" opacity="0.35"`),
    rect(20, 21, 9, 9, c.yarn, `stroke="${c.ink}" stroke-width="0.6"`),
    text(36, 29, cap, { size: 5.2, family: SERIF, weight: 700, fill: c.ink, spacing: 1.8 }),
    text(W - 22, 29, `github.com/${handle}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    line(20, 37, W - 20, 37, c.ink, 'stroke-width="0.8" opacity="0.45"'),
  ];
  out.push(...body(c));
  return out;
}

/** A yarn ball: a disc with two curved strands inside it. */
function knitBall(c, cx, cy, r, tint) {
  return [
    circle(cx, cy, r, tint, `stroke="${c.ink}" stroke-width="0.8"`),
    path(`M ${cx - r * 0.7} ${cy - r * 0.2} Q ${cx} ${cy - r * 0.9} ${cx + r * 0.7} ${cy - r * 0.1}`, `fill="none" stroke="${c.ink}" stroke-width="0.7" opacity="0.5"`),
    path(`M ${cx - r * 0.75} ${cy + r * 0.3} Q ${cx} ${cy - r * 0.3} ${cx + r * 0.75} ${cy + r * 0.25}`, `fill="none" stroke="${c.ink}" stroke-width="0.7" opacity="0.35"`),
  ];
}

function knitAbout(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const body = knitPage(knitColor(paletteOf(spec, variant, theme), variant), PRINT_ABOUT, "YARN KEY \u00b7 THE WORKER, NOT THE WOOL", handle, (c) => {
    const out = [...printFace(profile, 74, 110, 36, "knp-face", c.ink, c.sheet, SERIF)];
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * Math.PI * 2;
      out.push(rect(74 + Math.cos(a) * 44 - 3, 110 + Math.sin(a) * 44 - 3, 6, 6, i % 2 ? c.yarn : c.yarn2, `stroke="${c.ink}" stroke-width="0.5"`));
    }
    out.push(circle(74, 110, 36, "none", `stroke="${c.ink}" stroke-width="1.4"`));
    out.push(text(146, 74, ellipsise(nameOf(profile).toUpperCase(), 380, 20).text, { size: 20, family: SERIF, weight: 700, fill: c.ink, spacing: 1 }));
    out.push(text(146, 88, `@${handle} \u00b7 ${clean(profile.location, "unlisted").toUpperCase()}`, { size: 5, family: MONO, fill: c.soft, spacing: 1.2 }));
    clampLines(clean(profile.bio, "No statement on file."), 320, 7.4, 2).forEach((row, i) => out.push(text(146, 106 + i * 11, row, { size: 7.4, family: SERIF, fill: c.ink, opacity: 0.9 })));
    out.push(line(146, 132, 466, 132, c.ink, 'stroke-width="0.6" opacity="0.4"'));
    out.push(text(146, 148, `KNITS IN ${all.length} YARNS \u00b7 ${grouped(repos.length)} PATTERNS ON FILE`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.3 }));
    [
      ["STARS", grouped(num(profile, "totalStars"))],
      ["COMMITS THIS YEAR", grouped(yearTotal(profile))],
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["DAY STREAK", String(num(profile, "streak"))],
    ].forEach(([key, value], i) => {
      const x = 490 + (i % 2) * 186;
      const y = 76 + Math.floor(i / 2) * 46;
      out.push(text(x, y, ellipsise(value, 168, 20).text, { size: 20, family: SERIF, weight: 700, fill: c.ink }));
      out.push(text(x, y + 12, key, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.4 }));
      out.push(line(x, y + 20, x + 168, y + 20, c.ink, 'stroke-width="0.5" opacity="0.3"'));
    });
    return out;
  });
  return `${open(W, PRINT_ABOUT, `${nameOf(profile)}: yarn key, @${handle}, ${clean(profile.bio, "no bio")}, ${num(profile, "totalStars")} stars, ${yearTotal(profile)} commits this year, ${num(profile, "followers")} followers, ${repos.length} repositories`)}${body.join("")}</svg>`;
}

function knitCard(spec, repo, index, variant, theme) {
  const c = knitColor(paletteOf(spec, variant, theme), variant);
  const stars = Number(repo?.stars) || 0;
  const stitches = Math.min(28, Math.floor(stars / 250));
  const name = clean(repo?.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const out = [
    rect(0, 0, CARD_W, PRINT_CARD_H, c.sheet),
    rect(7, 7, CARD_W - 14, PRINT_CARD_H - 14, "none", `stroke="${c.ink}" stroke-width="0.9" opacity="0.55"`),
    text(19, 27, "PATTERN", { size: 4.4, family: MONO, fill: c.soft, spacing: 2 }),
    text(CARD_W - 19, 27, `NO. 0${index + 1}`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1, anchor: "end" }),
  ];
  clampLines(name, 372, 17, 2).forEach((row, i) => out.push(text(19, 50 + i * 19, row, { size: 17, family: SERIF, weight: 700, fill: c.ink, spacing: 0.8 })));
  out.push(line(19, 82, CARD_W - 19, 82, c.ink, 'stroke-width="0.6" opacity="0.4"'));
  for (let k = 0; k < 28; k += 1) {
    const x = 19 + (k % 14) * 27;
    const y = 90 + Math.floor(k / 14) * 22;
    out.push(rect(x, y, 22, 18, k < stitches ? c.yarn : c.sheet, `stroke="${c.ink}" stroke-width="0.55" opacity="0.7"`));
    if (k < stitches) out.push(circle(x + 11, y + 9, 1.4, c.ink, 'opacity="0.55"'));
  }
  out.push(text(19, 146, stitches ? `ONE STITCH IS 250 STARS \u00b7 ${stitches}${stars >= 7000 ? "+" : ""} STITCHES` : "NO STITCHES YET \u00b7 UNDER 250 STARS", { size: 4, family: MONO, fill: c.soft, spacing: 1 }));
  [
    ["STARS", grouped(stars)],
    ["FORKS", grouped(Number(repo?.forks) || 0)],
    ["YARN", clean(repo?.language, "mixed").toUpperCase()],
    ["LAST ROW", clean(repo?.pushedAt).slice(0, 10) || "undated"],
  ].forEach(([key, value], i) => {
    const x = 19 + i * 96;
    out.push(text(x, 168, ellipsise(value, 88, 8).text, { size: 8, family: SERIF, weight: 700, fill: c.ink }));
    out.push(text(x, 177, key, { size: 3.6, family: MONO, fill: c.soft, spacing: 1.1 }));
  });
  return `${open(CARD_W, PRINT_CARD_H, `${clean(repo?.name, "a repository")}: knitting pattern ${index + 1}, ${stars} stars as ${stitches} stitches at one stitch per 250 stars, ${Number(repo?.forks) || 0} forks, ${clean(repo?.language, "mixed")}, last push ${clean(repo?.pushedAt).slice(0, 10) || "undated"}`)}${out.join("")}</svg>`;
}

function knitSkills(spec, profile, variant, theme) {
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = knitPage(knitColor(paletteOf(spec, variant, theme), variant), PRINT_SKILLS, "STASH \u00b7 EVERY YARN IN THE BASKET", handleOf(profile), (c) => {
    const out = [text(20, 52, "THE STASH", { size: 5.2, family: MONO, fill: c.soft, spacing: 2.2 }), text(W - 20, 52, "SHARE OF YOUR CODE", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.3, anchor: "end" }), line(20, 58, W - 20, 58, c.ink, 'stroke-width="0.7" opacity="0.45"')];
    langs.forEach((lang, i) => {
      const x = 74 + (i % 3) * 280;
      const y = 106 + Math.floor(i / 3) * 96;
      const share = pctOf(lang, all);
      out.push(...knitBall(c, x, y, 26, i % 2 ? c.yarn2 : c.yarn));
      out.push(text(x + 40, y - 4, ellipsise(clean(lang.name, "unknown").toUpperCase(), 176, 10).text, { size: 10, family: SANS, weight: 700, fill: c.ink, spacing: 0.8 }));
      out.push(text(x + 40, y + 12, `${share}%`, { size: 14, family: SERIF, weight: 700, fill: c.ink }));
      for (let k = 0; k < 10; k += 1) out.push(rect(x + 40 + k * 17, y + 18, 14, 8, k < Math.max(1, Math.round(share / 10)) ? (i % 2 ? c.yarn2 : c.yarn) : c.sheet, `stroke="${c.ink}" stroke-width="0.5" opacity="0.7"`));
    });
    if (!langs.length) out.push(text(20, 84, "THE BASKET IS EMPTY \u00b7 NO LANGUAGES YET", { size: 9, family: SERIF, fill: c.soft }));
    out.push(text(20, 284, `${all.length} YARNS IN THE STASH \u00b7 ${grouped(yearTotal(profile))} COMMITS THIS YEAR \u00b7 ONE BALL PER LANGUAGE`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_SKILLS, `${spec.label} stash: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

function knitActivity(spec, profile, variant, theme) {
  const body = knitPage(knitColor(paletteOf(spec, variant, theme), variant), PRINT_ACT, "ROWS \u00b7 ONE COLUMN IS ONE WEEK", handleOf(profile), (c) => {
    const base = 214;
    const out = [text(20, 52, "ROW COUNT BY WEEK", { size: 5.2, family: MONO, fill: c.soft, spacing: 2.2 }), text(W - 20, 52, "COLUMN HEIGHT IS COMMITS", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.3, anchor: "end" }), line(20, 58, W - 20, 58, c.ink, 'stroke-width="0.7" opacity="0.45"')];
    for (let g = 1; g <= 3; g += 1) out.push(line(24, base - g * 44, W - 24, base - g * 44, c.ink, 'stroke-width="0.4" opacity="0.14" stroke-dasharray="3 7"'));
    const wk = printWeeks(profile, 26, base, 31, 20, 132, c.yarn, c.ink);
    out.push(...wk.out);
    wk.totals.forEach((t, i) => { if (t > 0) out.push(circle(36 + i * 31, base - 6, 1.4, c.sheet, 'opacity="0.7"')); });
    out.push(line(24, base, W - 24, base, c.ink, 'stroke-width="1.2"'));
    ["WEEK 1", "WEEK 13", "WEEK 26"].forEach((tag, i) => out.push(text(26 + i * 370, base + 13, tag, { size: 4, family: MONO, fill: c.soft, spacing: 1.1 })));
    if (wk.peak > 0) out.push(text(34 + wk.totals.indexOf(wk.peak) * 31, base - 138, `${wk.peak} COMMITS`, { size: 4.6, family: MONO, fill: c.ink, spacing: 0.8 }));
    [
      ["ROWS WORKED", String(weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0))],
      ["BEST WEEK", `${wk.peak} COMMITS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["THIS YEAR", `${grouped(yearTotal(profile))}`],
    ].forEach(([key, value], i) => {
      const x = 22 + i * 208;
      out.push(text(x, 258, ellipsise(value, 188, 16).text, { size: 16, family: SERIF, weight: 700, fill: c.ink }));
      out.push(text(x, 270, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4 }));
      out.push(line(x, 276, x + 188, 276, c.ink, 'stroke-width="0.5" opacity="0.3"'));
    });
    out.push(text(22, 288, "BAR HEIGHT IS THE REAL COUNT \u00b7 THE DOTS ARE STITCH TEXTURE", { size: 4.6, family: MONO, fill: c.soft, spacing: 1.1 }));
    return out;
  });
  return `${open(W, PRINT_ACT, `${spec.label} rows: 26 weeks, ${yearTotal(profile)} commits this year, best week ${weekTotals(profile).length ? Math.max(...weekTotals(profile).slice(-26)) : 0} commits, ${num(profile, "bestStreak")} day best streak`)}${body.join("")}</svg>`;
}

function knitConnect(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const top = [...all].sort((a, b) => (Number(b.percentage) || 0) - (Number(a.percentage) || 0))[0];
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = knitPage(knitColor(paletteOf(spec, variant, theme), variant), PRINT_CONNECT, "CARE CARD \u00b7 HOW TO KEEP THIS ONE", handle, (c) => {
    const out = [
      rect(16, 40, 848, 106, c.sheet, `stroke="${c.ink}" stroke-width="1.2"`),
      rect(21, 45, 838, 96, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.45" stroke-dasharray="4 4"`),
      text(32, 62, "CARE CARD", { size: 5, family: MONO, fill: c.soft, spacing: 2.2 }),
      text(W - 32, 62, `github.com/${handle}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
      line(32, 68, W - 32, 68, c.ink, 'stroke-width="0.6" opacity="0.45"'),
    ];
    [
      ["FIBRE", top ? `${clean(top.name, "mixed")} \u00b7 ${pctOf(top, all)}%` : "no fibre yet"],
      ["MADE IN", clean(profile.location, "unlisted").toUpperCase()],
      ["LABEL", clean(profile.company, "independent").toUpperCase()],
      ["PIECES", `${grouped(num(profile, "totalRepos") || repos.length)} REPOSITORIES`],
      ["LAST ROW", last],
      ["STARS", grouped(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 32 + Math.floor(i / 3) * 410;
      const y = 88 + (i % 3) * 22;
      out.push(text(x, y - 7, key, { size: 4, family: MONO, fill: c.soft, spacing: 1.3 }));
      out.push(text(x, y + 4, ellipsise(value, 380, 10).text, { size: 10, family: SERIF, weight: 700, fill: c.ink }));
      out.push(line(x, y + 8, x + 380, y + 8, c.ink, 'stroke-width="0.5" stroke-dasharray="2 3" opacity="0.5"'));
    });
    out.push(text(24, 158, "HAND KNIT FROM MEASURED ROWS \u00b7 NO PATTERN IS INVENTED", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "totalStars")} stars, ${num(profile, "totalRepos") || repos.length} repositories, ${all.length} languages, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The RPG panels: the same parchment sheet, boxed fields, a rarity. -- */
function rpgPage(c, H, cap, handle, body) {
  const out = [
    rect(0, 0, W, H, c.page),
    rect(8, 8, W - 16, H - 16, "none", `stroke="${c.ink}" stroke-width="1.2"`),
    rect(13, 13, W - 26, H - 26, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.5"`),
    text(22, 31, cap, { size: 5.4, family: SERIF, weight: 700, fill: c.ink, spacing: 1.8 }),
    text(W - 22, 31, `github.com/${handle}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    line(22, 38, W - 22, 38, c.ink, 'stroke-width="0.6" opacity="0.45"'),
  ];
  out.push(...body(c));
  return out;
}

function rpgAbout(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const top = [...all].sort((a, b) => (Number(b.percentage) || 0) - (Number(a.percentage) || 0))[0];
  const body = rpgPage(rpgColor(paletteOf(spec, variant, theme), variant), PRINT_ABOUT, "BACKGROUND \u00b7 WHO THE CHARACTER WAS", handle, (c) => {
    const out = [
      rect(22, 46, 150, 140, c.cream, `stroke="${c.ink}" stroke-width="1.2"`),
      rect(27, 51, 140, 130, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.45"`),
      ...printFace(profile, 97, 112, 44, "rgp-face", c.ink, c.page, SERIF),
      rect(53, 68, 88, 88, "none", `stroke="${c.ink}" stroke-width="0.7"`),
    ];
    out.push(text(186, 62, ellipsise(nameOf(profile).toUpperCase(), 380, 17).text, { size: 17, family: SERIF, weight: 700, fill: c.ink, spacing: 0.6 }));
    out.push(text(186, 76, `PLAYER @${handle} \u00b7 CAMPAIGN ${clean(profile.location, "unlisted").toUpperCase()}`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }));
    clampLines(clean(profile.bio, "No statement on file."), 320, 7, 2).forEach((row, i) => out.push(text(186, 96 + i * 11, row, { size: 7, family: SERIF, fill: c.ink, opacity: 0.9 })));
    out.push(...rpgField(c, 186, 112, 150, 26, "CLASS", clean(top?.name, "mixed").toUpperCase(), 9));
    out.push(...rpgField(c, 344, 112, 104, 26, "LEVEL", String(num(profile, "totalRepos") || repos.length), 10));
    out.push(...rpgField(c, 456, 112, 178, 26, "GOLD", `${grouped(num(profile, "totalStars"))} STARS`, 8));
    [
      ["COMMITS THIS YEAR", grouped(yearTotal(profile))],
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["LANGUAGES", String(all.length)],
      ["DAY STREAK", `${num(profile, "streak")} DAYS`],
    ].forEach(([key, value], i) => {
      const x = 186 + (i % 2) * 224;
      const y = 154 + Math.floor(i / 2) * 20;
      out.push(text(x, y, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.3 }));
      out.push(text(x + 200, y, value, { size: 8.6, family: SERIF, weight: 700, fill: c.ink, anchor: "end" }));
      out.push(line(x, y + 6, x + 200, y + 6, c.ink, 'stroke-width="0.4" opacity="0.32"'));
    });
    out.push(line(648, 112, 648, 178, c.ink, 'stroke-width="0.4" opacity="0.3"'));
    out.push(text(664, 126, "FOUND ON GITHUB", { size: 4.6, family: SERIF, weight: 700, fill: c.ink, spacing: 1.6 }));
    ["NO GUILD DUES", "SELF-TAUGHT", `${all.length} LANGUAGES READ`].forEach((line1, i) => {
      out.push(text(664, 146 + i * 14, `\u2022 ${line1}`, { size: 5.2, family: MONO, fill: c.soft, spacing: 1 }));
    });
    return out;
  });
  return `${open(W, PRINT_ABOUT, `${nameOf(profile)}: character background, @${handle}, ${clean(profile.bio, "no bio")}, ${num(profile, "totalStars")} stars, ${yearTotal(profile)} commits this year, ${num(profile, "followers")} followers`)}${body.join("")}</svg>`;
}

function rpgCard(spec, repo, index, variant, theme) {
  const c = rpgColor(paletteOf(spec, variant, theme), variant);
  const stars = Number(repo?.stars) || 0;
  const rarity = rpgRarity(stars);
  const name = clean(repo?.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const out = [
    rect(0, 0, CARD_W, PRINT_CARD_H, c.page),
    rect(7, 7, CARD_W - 14, PRINT_CARD_H - 14, "none", `stroke="${c.ink}" stroke-width="1.2"`),
    rect(12, 12, CARD_W - 24, PRINT_CARD_H - 24, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.5"`),
    text(19, 27, "INVENTORY ITEM", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.8 }),
    text(CARD_W - 19, 27, `ITEM 0${index + 1}`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.1, anchor: "end" }),
  ];
  clampLines(name, 372, 16, 2).forEach((row, i) => out.push(text(19, 50 + i * 18, row, { size: 16, family: SERIF, weight: 700, fill: c.ink, spacing: 0.6 })));
  out.push(rect(300, 34, 100, 16, rarity === "COMMON" ? c.page : c.accent, `stroke="${c.ink}" stroke-width="0.8"`));
  out.push(text(350, 45, rarity, { size: 4.6, family: MONO, fill: rarity === "COMMON" ? c.soft : c.cream, spacing: 1.2, anchor: "middle" }));
  out.push(line(19, 78, CARD_W - 19, 78, c.ink, 'stroke-width="0.6" opacity="0.45"'));
  clampLines(clean(repo?.description, "no description given"), 372, 6.2, 2).forEach((row, i) => out.push(text(19, 92 + i * 9, row, { size: 6.2, family: SERIF, fill: c.ink, opacity: 0.85 })));
  [
    ["TYPE", clean(repo?.language, "mixed").toUpperCase()],
    ["ATTUNEMENT", "NONE REQUIRED"],
    ["WEIGHT", `${grouped(Number(repo?.forks) || 0)} FORKS`],
    ["VALUE", `${grouped(stars)} STARS`],
    ["LAST USED", clean(repo?.pushedAt).slice(0, 10) || "undated"],
  ].forEach(([key, value], i) => {
    const x = 19 + Math.floor(i / 3) * 200;
    const y = 122 + (i % 3) * 17;
    out.push(text(x, y, key, { size: 3.8, family: MONO, fill: c.soft, spacing: 1.2 }));
    out.push(text(x + 186, y, ellipsise(value, 168, 6.4).text, { size: 6.4, family: SERIF, weight: 700, fill: c.ink, anchor: "end" }));
    out.push(line(x, y + 4, x + 186, y + 4, c.ink, 'stroke-width="0.35" opacity="0.3"'));
  });
  out.push(line(19, 170, CARD_W - 19, 170, c.ink, 'stroke-width="0.5" opacity="0.4"'));
  out.push(text(19, 174, "RARITY FROM REAL STARS \u00b7 COMMON <1,000 \u00b7 UNCOMMON <5,000 \u00b7 RARE <10,000 \u00b7 EPIC <20,000", { size: 3.4, family: MONO, fill: c.soft, spacing: 0.6 }));
  return `${open(CARD_W, PRINT_CARD_H, `${clean(repo?.name, "a repository")}: inventory item ${index + 1}, ${rarity} from ${stars} stars, ${Number(repo?.forks) || 0} forks, ${clean(repo?.language, "mixed")}, last push ${clean(repo?.pushedAt).slice(0, 10) || "undated"}`)}${out.join("")}</svg>`;
}

function rpgSkills(spec, profile, variant, theme) {
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 7);
  const body = rpgPage(rpgColor(paletteOf(spec, variant, theme), variant), PRINT_SKILLS, "PROFICIENCIES \u00b7 ONE LINE PER LANGUAGE", handleOf(profile), (c) => {
    const out = [
      text(24, 56, "PROFICIENT", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4 }),
      text(96, 56, "LANGUAGE", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4 }),
      text(560, 56, "SHARE OF YOUR CODE", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4 }),
      text(W - 24, 56, "BONUS", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4, anchor: "end" }),
      line(24, 62, W - 24, 62, c.ink, 'stroke-width="0.8"'),
    ];
    langs.forEach((lang, i) => {
      const y = 86 + i * 30;
      const share = pctOf(lang, all);
      const bonus = share >= 10 ? "+2" : "+1";
      out.push(rect(24, y - 7, 9, 9, share >= 10 ? c.second : c.cream, `stroke="${c.ink}" stroke-width="0.7"`));
      out.push(text(96, y, ellipsise(clean(lang.name, "unknown").toUpperCase(), 300, 10).text, { size: 10, family: SERIF, weight: 700, fill: c.ink, spacing: 1 }));
      for (let k = 0; k < 10; k += 1) out.push(rect(420 + k * 30, y - 7, 24, 10, k < Math.max(1, Math.round(share / 10)) ? c.accent : c.cream, `stroke="${c.ink}" stroke-width="0.7"`));
      out.push(text(760, y, `${share}%`, { size: 9, family: SERIF, weight: 700, fill: c.ink, anchor: "end" }));
      out.push(text(W - 24, y, bonus, { size: 9.4, family: SERIF, weight: 700, fill: c.ink, anchor: "end" }));
      out.push(line(24, y + 9, W - 24, y + 9, c.ink, 'stroke-width="0.4" opacity="0.3"'));
    });
    if (!langs.length) out.push(text(24, 90, "no proficiencies yet", { size: 9, family: SERIF, fill: c.soft }));
    out.push(text(24, 286, `A FILLED SQUARE IS TEN PERCENT \u00b7 BONUS IS +2 AT TEN PERCENT OR MORE, +1 BELOW \u00b7 ${all.length} LANGUAGES ON THE SHEET`, { size: 4, family: MONO, fill: c.soft, spacing: 1.1 }));
    return out;
  });
  return `${open(W, PRINT_SKILLS, `${spec.label} proficiencies: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ") : "no languages"}, ${all.length} languages on the sheet`)}${body.join("")}</svg>`;
}

function rpgActivity(spec, profile, variant, theme) {
  const body = rpgPage(rpgColor(paletteOf(spec, variant, theme), variant), PRINT_ACT, "SESSIONS \u00b7 ONE COLUMN IS ONE WEEK", handleOf(profile), (c) => {
    const base = 214;
    const out = [
      text(24, 56, "EXPERIENCE BY SESSION", { size: 5, family: SERIF, weight: 700, fill: c.ink, spacing: 1.8 }),
      text(W - 24, 56, "COLUMN HEIGHT IS COMMITS", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
      line(24, 62, W - 24, 62, c.ink, 'stroke-width="0.7"'),
    ];
    for (let g = 1; g <= 3; g += 1) out.push(line(26, base - g * 44, W - 26, base - g * 44, c.ink, 'stroke-width="0.4" opacity="0.15" stroke-dasharray="3 6"'));
    const wk = printWeeks(profile, 26, base, 31, 20, 132, c.accent, c.ink);
    out.push(...wk.out);
    out.push(line(26, base, W - 26, base, c.ink, 'stroke-width="1.2"'));
    ["SESSION 1", "SESSION 13", "SESSION 26"].forEach((tag, i) => out.push(text(26 + i * 366, base + 13, tag, { size: 3.8, family: MONO, fill: c.soft, spacing: 1 })));
    if (wk.peak > 0) out.push(text(34 + wk.totals.indexOf(wk.peak) * 31, base - 138, `${wk.peak} COMMITS`, { size: 4.4, family: MONO, fill: c.ink, spacing: 0.8 }));
    [
      ["SESSIONS PLAYED", String(weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0))],
      ["BEST SESSION", `${wk.peak} COMMITS`],
      ["LONGEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["THIS YEAR", `${grouped(yearTotal(profile))} COMMITS`],
    ].forEach(([key, value], i) => {
      const x = 24 + i * 206;
      out.push(text(x, 256, ellipsise(value, 186, 13).text, { size: 13, family: SERIF, weight: 700, fill: c.ink }));
      out.push(text(x, 268, key, { size: 4, family: MONO, fill: c.soft, spacing: 1.3 }));
      out.push(line(x, 274, x + 186, 274, c.ink, 'stroke-width="0.4" opacity="0.3"'));
    });
    out.push(text(24, 288, "NO SESSION IS DRAWN TALLER THAN ITS COUNT \u00b7 NO ROLLS", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.1 }));
    return out;
  });
  return `${open(W, PRINT_ACT, `${spec.label} sessions: 26 weeks, ${yearTotal(profile)} commits this year, best session ${weekTotals(profile).length ? Math.max(...weekTotals(profile).slice(-26)) : 0} commits, longest streak ${num(profile, "bestStreak")} days`)}${body.join("")}</svg>`;
}

function rpgConnect(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = rpgPage(rpgColor(paletteOf(spec, variant, theme), variant), PRINT_CONNECT, "PARTY \u00b7 WHO YOU ADVENTURE WITH", handle, (c) => {
    const out = [
      text(24, 54, "PARTY ROSTER", { size: 5, family: SERIF, weight: 700, fill: c.ink, spacing: 1.8 }),
      line(24, 59, W - 24, 59, c.ink, 'stroke-width="0.7"'),
      ...printFace(profile, 50, 92, 22, "rgp-party", c.ink, c.page, SERIF),
      circle(50, 92, 22, "none", `stroke="${c.ink}" stroke-width="1.2"`),
      text(84, 86, ellipsise(nameOf(profile).toUpperCase(), 220, 11).text, { size: 11, family: SERIF, weight: 700, fill: c.ink, spacing: 0.6 }),
      text(84, 100, `@${handle} \u00b7 PLAYER ONE`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
    ];
    [
      ["TABLE", `github.com/${handle}`],
      ["CAMPAIGN", clean(profile.location, "unlisted").toUpperCase()],
      ["GUILD", clean(profile.company, "independent").toUpperCase()],
      ["LANGUAGES", String(all.length)],
      ["GOLD", `${grouped(num(profile, "totalStars"))} STARS`],
      ["LAST SESSION", last],
    ].forEach(([key, value], i) => {
      const x = 330 + Math.floor(i / 3) * 270;
      const y = 80 + (i % 3) * 24;
      out.push(text(x, y, key, { size: 4, family: MONO, fill: c.soft, spacing: 1.2 }));
      out.push(text(x, y + 11, ellipsise(value, 250, 8.4).text, { size: 8.4, family: SERIF, weight: 700, fill: c.ink }));
      out.push(line(x, y + 15, x + 250, y + 15, c.ink, 'stroke-width="0.4" opacity="0.35"'));
    });
    out.push(line(24, 128, W - 24, 128, c.ink, 'stroke-width="0.5" opacity="0.4"'));
    out.push(text(24, 146, `${grouped(num(profile, "totalRepos") || repos.length)} REPOSITORIES IN THE BAG \u00b7 ${num(profile, "followers")} FOLLOWERS AT THE TABLE`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    out.push(text(W - 24, 146, "EVERY FIELD IS MEASURED FROM THE PROFILE", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.1, anchor: "end" }));
    return out;
  });
  return `${open(W, PRINT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "totalStars")} stars, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "followers")} followers, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The PCB: a circuit-board layout, repos as components on copper. ---- */
export const HERO_PCB = 520;

function pcbColor(p, variant) {
  const light = variant === "light";
  const ground = light ? "#e7eaeb" : "#07130f";
  const board = light ? "#f3f5f5" : "#0b1c15";
  return {
    light,
    ground,
    board,
    ink: light ? "#15191c" : "#cfe9da",
    soft: light ? "#4f5d64" : "#7ea894",
    grid: light ? "#c4ced1" : "#123428",
    hole: ground,
    accent: p?.accent || "#2f9e6a",
    second: p?.second || "#c08a2a",
  };
}

/** A faint CAD dot grid behind the board, with its own id per panel. */
const pcbDots = (c, id) =>
  `<defs><pattern id="pcb-${id}" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="0.75" fill="${c.grid}"/></pattern></defs>`;

const pcbPinYs = (y, h, n) => {
  const top = y + h * 0.14;
  const span = h * 0.72;
  return Array.from({ length: n }, (_, i) => top + (n === 1 ? span / 2 : (span * i) / (n - 1)));
};

/** Pins down both sides of a chip body. */
function pcbPins(c, x, y, w, h, n, len = 12, thick = 5, color = c.ink) {
  const out = [];
  pcbPinYs(y, h, n).forEach((cy) => {
    out.push(rect(x - len, cy - thick / 2, len, thick, color, 'rx="1"'));
    out.push(rect(x + w, cy - thick / 2, len, thick, color, 'rx="1"'));
  });
  return out;
}

/** A plated through-hole pad: a ring of copper around a hole. */
function pcbPad(c, x, y, r, color = c.ink) {
  return [circle(x, y, r, color), circle(x, y, Math.max(1.1, r * 0.42), c.hole)];
}

/** A 45-degree copper trace: stub, diagonal, stub. */
function pcbTrace(x1, y1, x2, y2, w, color) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const sx = dx >= 0 ? 1 : -1;
  const sy = dy >= 0 ? 1 : -1;
  const adx = Math.abs(dx);
  const ady = Math.abs(dy);
  let d;
  if (adx >= ady) {
    const stub = (adx - ady) / 2;
    d = `M ${x1} ${y1} h ${sx * stub} l ${sx * ady} ${sy * ady} h ${sx * stub}`;
  } else {
    const stub = (ady - adx) / 2;
    d = `M ${x1} ${y1} v ${sy * stub} l ${sx * adx} ${sy * adx} v ${sy * stub}`;
  }
  return path(d, `fill="none" stroke="${color}" stroke-width="${w.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"`);
}

/** A copper route through corners, each join rounded. */
function pcbRoute(points, w, color) {
  const d = points.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return path(d, `fill="none" stroke="${color}" stroke-width="${w.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"`);
}

/** A solder-pad meter: `frac` of `segs` pads tinned. */
function pcbMeter(c, x, y, w, frac, segs = 12, h = 5) {
  const out = [];
  const sw = w / segs;
  const lit = frac <= 0 ? 0 : Math.max(1, Math.min(segs, Math.round(frac * segs)));
  for (let i = 0; i < segs; i += 1) out.push(rect(x + i * sw, y, Math.max(1, sw - 2), h, i < lit ? c.accent : c.grid));
  return out;
}

/** The board sheet every lower panel sits on: dots, frame, header strip. */
function pcbPage(c, id, H, cap, handle, body) {
  const out = [
    rect(0, 0, W, H, c.ground),
    pcbDots(c, id),
    rect(0, 0, W, H, `url(#pcb-${id})`),
    rect(10, 10, W - 20, H - 20, "none", `stroke="${c.ink}" stroke-width="1" opacity="0.8"`),
    text(32, 32, cap, { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 32, `github.com/${handle}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    line(32, 40, W - 32, 40, c.ink, 'stroke-width="0.7" opacity="0.35"'),
  ];
  out.push(...body(c));
  return out;
}

function pcbHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = pcbColor(p, variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const all = reposOf(profile);
  const repos = all.slice(0, 4);
  const stars = num(profile, "totalStars");
  const year = yearTotal(profile);
  const followers = num(profile, "followers");
  const total = num(profile, "totalRepos") || all.length;
  const last = clean(all[0]?.pushedAt).slice(0, 10) || "undated";
  const repoStars = repos.map((r) => Number(r?.stars) || 0);
  const peakStars = repoStars.length ? Math.max(...repoStars) : 0;
  const minStars = repoStars.length ? Math.min(...repoStars) : 0;
  const maxStars = Math.max(1, peakStars);
  const topIndex = repoStars.indexOf(peakStars);
  const body = [rect(0, 0, W, HERO_PCB, c.ground), pcbDots(c, "hero"), rect(0, 0, W, HERO_PCB, "url(#pcb-hero)")];
  body.push(rect(12, 12, W - 24, HERO_PCB - 24, "none", `stroke="${c.ink}" stroke-width="1" opacity="0.8"`));
  [[28, 28], [W - 28, 28], [28, HERO_PCB - 28], [W - 28, HERO_PCB - 28]].forEach(([x, y]) => {
    body.push(circle(x, y, 5, c.ground, `stroke="${c.second}" stroke-width="1.4"`), circle(x, y, 2, c.ink, 'opacity="0.45"'));
  });
  body.push(text(46, 44, "PCB LAYOUT · COPPER TRACES, 26-WEEK REVISION", { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }));
  body.push(text(W - 46, 44, "SHEET 1 OF 6", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.4, anchor: "end" }));
  body.push(text(46, 88, ellipsise(name.toUpperCase(), 500, 30).text, { size: 30, family: SANS, weight: 700, fill: c.ink, spacing: -0.4 }));
  body.push(text(46, 106, ellipsise(`@${handle} · ${clean(profile.location, "unlisted").toUpperCase()}`, 500, 6).text, { size: 6, family: MONO, fill: c.accent, spacing: 1.2 }));
  clampLines(clean(profile.bio, "No statement on file."), 470, 7.6, 2).forEach((row, i) => body.push(text(46, 122 + i * 11, row, { size: 7.6, family: SANS, fill: c.ink, opacity: 0.9 })));

  // The trace key: the thinnest and widest trace on this board, with real counts.
  body.push(rect(598, 54, 236, 78, c.board, `stroke="${c.ink}" stroke-width="0.9"`));
  body.push(text(610, 70, "TRACE KEY · WIDER = MORE STARS", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2 }));
  if (repos.length) {
    body.push(line(610, 88, 656, 88, c.ink, 'stroke-width="1.2" stroke-linecap="round"'));
    body.push(text(666, 90, `${grouped(minStars)} STARS`, { size: 4.8, family: MONO, fill: c.ink, spacing: 0.8 }));
    body.push(line(610, 112, 656, 112, c.accent, 'stroke-width="4.6" stroke-linecap="round"'));
    body.push(text(666, 114, `${grouped(peakStars)} STARS`, { size: 4.8, family: MONO, fill: c.accent, spacing: 0.8 }));
  } else {
    body.push(text(610, 94, "NO COMPONENTS PINNED YET", { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2 }));
    body.push(line(610, 112, 656, 112, c.accent, 'stroke-width="4.6" stroke-linecap="round" opacity="0.4"'));
  }

  // The profile chip: portrait die in a square package, pins on both sides.
  const chipX = 64;
  const chipY = 196;
  const chipW = 180;
  const chipH = 188;
  body.push(text(chipX, chipY - 12, "U0 · PROFILE CHIP", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.5 }));
  body.push(...pcbPins(c, chipX, chipY, chipW, chipH, 8, 12, 5, c.second));
  body.push(rect(chipX, chipY, chipW, chipH, c.board, `stroke="${c.ink}" stroke-width="1.6"`));
  body.push(rect(chipX + 6, chipY + 6, chipW - 12, chipH - 12, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.4"`));
  body.push(circle(chipX + 18, chipY + 18, 4.6, "none", `stroke="${c.ink}" stroke-width="1"`));
  const dieX = chipX + 42;
  const dieY = chipY + 22;
  const dieS = 96;
  body.push(`<defs><clipPath id="pcb-die"><rect x="${dieX}" y="${dieY}" width="${dieS}" height="${dieS}"/></clipPath></defs>`);
  body.push(rect(dieX - 4, dieY - 4, dieS + 8, dieS + 8, c.ground, `stroke="${c.second}" stroke-width="1.2"`));
  if (Array.isArray(profile?.avatarGrid)) {
    body.push(mosaic(profile.avatarGrid, { x: dieX, y: dieY, cell: dieS / 28, clipId: "pcb-die" }));
  } else {
    const initials = name.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase();
    body.push(rect(dieX, dieY, dieS, dieS, c.ground));
    body.push(text(dieX + dieS / 2, dieY + dieS / 2 + 13, initials || "?", { size: 38, family: SANS, weight: 700, fill: c.ink, anchor: "middle" }));
  }
  body.push(rect(dieX, dieY, dieS, dieS, "none", `stroke="${c.ink}" stroke-width="1.2"`));
  body.push(text(chipX + chipW / 2, dieY + dieS + 26, ellipsise(`@${handle}`, chipW - 24, 9).text, { size: 9, family: MONO, weight: 700, fill: c.ink, anchor: "middle" }));
  body.push(text(chipX + chipW / 2, dieY + dieS + 42, "PROFILE · U0", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4, anchor: "middle" }));

  // Four component packages on the right, each wired to the chip by a real trace.
  const compW = 168;
  const compH = 106;
  const cols = [450, 674];
  const rowY = [152, 288];
  const chipPinYs = pcbPinYs(chipY, chipH, 8);
  const laneTop = 144;
  const laneBottom = 404;
  const channelX = 646;
  for (let i = 0; i < 4; i += 1) {
    const bx = cols[i % 2];
    const by = rowY[Math.floor(i / 2)];
    const repo = repos[i];
    if (!repo) {
      body.push(rect(bx, by, compW, compH, "none", `stroke="${c.soft}" stroke-width="1" stroke-dasharray="5 4"`));
      body.push(text(bx + compW / 2, by + compH / 2 - 2, `U0${i + 1} · DNP`, { size: 6, family: MONO, fill: c.soft, spacing: 1.4, anchor: "middle" }));
      body.push(text(bx + compW / 2, by + compH / 2 + 12, "NO COMPONENT PINNED", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.1, anchor: "middle" }));
      continue;
    }
    const rStars = Number(repo.stars) || 0;
    const rForks = Number(repo.forks) || 0;
    const rLang = clean(repo.language, "mixed").toUpperCase();
    const rName = clean(repo.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
    const rDate = clean(repo.pushedAt).slice(0, 10) || "undated";
    const w = 1.2 + (rStars / maxStars) * 3.8;
    const traceColor = i === topIndex && rStars > 0 ? c.accent : c.ink;
    // Each slot leaves its own profile pin and enters a different pin on the component.
    const ty = pcbPinYs(by, compH, 4)[1 + (i % 2)];
    const x1 = chipX + chipW + 12;
    const x2 = bx - 12;
    const vias = [];
    if (i === 0) {
      const startY = chipPinYs[1];
      body.push(pcbTrace(x1, startY, x2, ty, w, traceColor));
      vias.push([x1 + Math.max(0, (x2 - x1 - Math.abs(ty - startY)) / 2), startY]);
    } else if (i === 1) {
      // Top-right: over the top lane, down the channel between the two columns.
      const startY = chipPinYs[0];
      const xd = x1 + (startY - laneTop);
      body.push(pcbRoute([[x1, startY], [xd, laneTop], [channelX, laneTop], [channelX, ty], [x2, ty]], w, traceColor));
      vias.push([xd, laneTop], [channelX, laneTop]);
    } else if (i === 2) {
      const startY = chipPinYs[4];
      body.push(pcbTrace(x1, startY, x2, ty, w, traceColor));
      vias.push([x1 + Math.max(0, (x2 - x1 - Math.abs(ty - startY)) / 2), startY]);
    } else {
      // Bottom-right: under the bottom lane, up the channel between the columns.
      const startY = chipPinYs[6];
      const xd = x1 + (laneBottom - startY);
      body.push(pcbRoute([[x1, startY], [xd, laneBottom], [channelX, laneBottom], [channelX, ty], [x2, ty]], w, traceColor));
      vias.push([xd, laneBottom], [channelX, laneBottom]);
    }
    vias.forEach(([vx, vy]) => body.push(circle(vx, vy, 3.4, c.second), circle(vx, vy, 1.3, c.hole)));
    body.push(...pcbPad(c, x2, ty, w / 2 + 3, traceColor));
    // The component itself.
    body.push(...pcbPins(c, bx, by, compW, compH, 4, 12, 5, c.second));
    body.push(rect(bx, by, compW, compH, c.board, `stroke="${c.ink}" stroke-width="1.5"`));
    body.push(rect(bx + 5, by + 5, compW - 10, compH - 10, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.35"`));
    body.push(text(bx + 12, by + 17, `U0${i + 1}`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    body.push(text(bx + compW - 12, by + 17, ellipsise(rLang, 80, 4.4).text, { size: 4.4, family: MONO, fill: c.accent, spacing: 1.1, anchor: "end" }));
    body.push(text(bx + 12, by + 40, ellipsise(rName, compW - 24, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
    body.push(text(bx + 12, by + 66, ellipsise(grouped(rStars), 84, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink }));
    body.push(text(bx + 12, by + 78, "STARS", { size: 4, family: MONO, fill: c.soft, spacing: 1.4 }));
    body.push(text(bx + 104, by + 66, ellipsise(grouped(rForks), 52, 9).text, { size: 9, family: SANS, weight: 700, fill: c.ink }));
    body.push(text(bx + 104, by + 78, "FORKS", { size: 4, family: MONO, fill: c.soft, spacing: 1.4 }));
    body.push(line(bx + 12, by + 85, bx + compW - 12, by + 85, c.ink, 'stroke-width="0.5" opacity="0.3"'));
    body.push(text(bx + 12, by + 98, `LAST PUSH · ${rDate}`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1 }));
  }

  // A fab note, then the drawing title block with the real counts.
  body.push(text(32, 424, `FAB NOTE · ONE TRACE PER PINNED REPOSITORY · ${all.length} REPOSITORIES ON THE BOARD · EVERY NUMBER IS FROM THE PROFILE`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1 }));
  const tbY = 436;
  const tbH = 58;
  body.push(rect(32, tbY, 816, tbH, c.board, `stroke="${c.ink}" stroke-width="1.2"`));
  [
    [32, 160, "STARS", grouped(stars)],
    [192, 160, "COMMITS THIS YEAR", grouped(year)],
    [352, 160, "FOLLOWERS", grouped(followers)],
    [512, 136, "REPOSITORIES", grouped(total)],
    [648, 200, "LAST PUSH", last],
  ].forEach(([x, w, key, value]) => {
    if (x > 32) body.push(line(x, tbY, x, tbY + tbH, c.ink, 'stroke-width="0.6" opacity="0.5"'));
    body.push(text(x + 10, tbY + 16, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4 }));
    body.push(text(x + 10, tbY + 44, ellipsise(value, w - 20, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink }));
  });

  return `${open(W, HERO_PCB, `${name}: printed circuit board, ${repos.length} pinned components, ${peakStars} stars on the widest trace, ${stars} stars, ${year} commits this year, ${followers} followers, ${total} repositories, last push ${last}`)}${body.join("")}</svg>`;
}

function pcbAbout(spec, profile, variant, theme) {
  const c = pcbColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const name = nameOf(profile);
  const body = pcbPage(c, "about", PRINT_ABOUT, "SILKSCREEN · WHO IS ON THE BOARD", handle, () => {
    const out = [];
    // The profile chip in a socket, portrait in its die window.
    const sx = 32;
    const sy = 64;
    const sw = 104;
    const sh = 112;
    out.push(...pcbPins(c, sx, sy, sw, sh, 5, 10, 4, c.second));
    out.push(rect(sx, sy, sw, sh, c.board, `stroke="${c.ink}" stroke-width="1.3"`));
    out.push(rect(sx + 5, sy + 5, sw - 10, sh - 10, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.35"`));
    out.push(text(sx + 10, sy + 16, "U0", { size: 4.6, family: MONO, fill: c.soft, spacing: 1.4 }));
    out.push(...printFace(profile, sx + sw / 2, sy + 58, 34, "pcb-face", c.ink, c.board));
    out.push(circle(sx + sw / 2, sy + 58, 34, "none", `stroke="${c.second}" stroke-width="1.4"`));
    out.push(text(sx + sw / 2, sy + sh - 8, "PROFILE", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4, anchor: "middle" }));
    // The silkscreen block: who, where, what they say.
    out.push(text(160, 88, ellipsise(name.toUpperCase(), 310, 17).text, { size: 17, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
    out.push(text(160, 104, ellipsise(`@${handle}`, 300, 6.2).text, { size: 6.2, family: MONO, fill: c.accent, spacing: 0.8 }));
    out.push(text(160, 118, ellipsise(`${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")}`.toUpperCase(), 310, 4.4).text, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    clampLines(clean(profile.bio, "No statement on file."), 300, 7.4, 3).forEach((row, i) => out.push(text(160, 138 + i * 11, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));
    out.push(text(160, 176, `${grouped(repos.length)} PINNED · ${langsOf(profile).length} LANGUAGES`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.1 }));
    // The four counters as solder-pad meters, each against a stated full bar.
    [
      ["FOLLOWERS", grouped(num(profile, "followers")), Math.min(1, num(profile, "followers") / 50000)],
      ["FOLLOWING", grouped(num(profile, "following")), Math.min(1, num(profile, "following") / 500)],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length), Math.min(1, (num(profile, "totalRepos") || repos.length) / 300)],
      ["STARS", grouped(num(profile, "totalStars")), Math.min(1, num(profile, "totalStars") / 100000)],
    ].forEach(([key, value, frac], i) => {
      const x = 490 + (i % 2) * 186;
      const y = 78 + Math.floor(i / 2) * 54;
      out.push(text(x, y, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.5 }));
      out.push(text(x, y + 22, ellipsise(value, 168, 14).text, { size: 14, family: MONO, weight: 700, fill: c.ink }));
      out.push(...pcbMeter(c, x, y + 30, 164, frac, 12, 6));
    });
    return out;
  });
  return `${open(W, PRINT_ABOUT, `${name}: silkscreen, @${handle}, ${clean(profile.bio, "no bio")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars`)}${body.join("")}</svg>`;
}

function pcbCard(spec, repo, index, variant, theme) {
  const c = pcbColor(paletteOf(spec, variant, theme), variant);
  const stars = Number(repo?.stars) || 0;
  const forks = Number(repo?.forks) || 0;
  const lang = clean(repo?.language, "mixed").toUpperCase();
  const name = clean(repo?.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const date = clean(repo?.pushedAt).slice(0, 10) || "undated";
  const refdes = `U0${index + 1}`;
  const out = [
    rect(0, 0, CARD_W, PRINT_CARD_H, c.ground),
    pcbDots(c, `card-${index}`),
    rect(0, 0, CARD_W, PRINT_CARD_H, `url(#pcb-card-${index})`),
    rect(8, 8, CARD_W - 16, PRINT_CARD_H - 16, "none", `stroke="${c.ink}" stroke-width="1" opacity="0.85"`),
    text(20, 27, `${refdes} · COMPONENT`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.6 }),
    text(CARD_W - 20, 27, ellipsise(lang, 90, 4.4).text, { size: 4.4, family: MONO, fill: c.accent, spacing: 1.4, anchor: "end" }),
    line(20, 33, CARD_W - 20, 33, c.ink, 'stroke-width="0.5" opacity="0.35"'),
  ];
  // The chip: a 5-pin package on the left.
  const bx = 22;
  const by = 46;
  const bw = 78;
  const bh = 80;
  out.push(...pcbPins(c, bx, by, bw, bh, 5, 10, 4, c.second));
  out.push(rect(bx, by, bw, bh, c.board, `stroke="${c.ink}" stroke-width="1.4"`));
  out.push(rect(bx + 4, by + 4, bw - 8, bh - 8, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.35"`));
  out.push(circle(bx + bw / 2, by + 13, 3.2, "none", `stroke="${c.second}" stroke-width="1.1"`));
  out.push(text(bx + bw / 2, by + 48, refdes, { size: 15, family: SANS, weight: 700, fill: c.ink, anchor: "middle" }));
  out.push(text(bx + bw / 2, by + 62, "REPO", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.6, anchor: "middle" }));
  // One trace stub from the middle pin to a plated pad beside the label block.
  const pinY = pcbPinYs(by, bh, 5)[2];
  out.push(line(bx + bw + 10, pinY, 120, pinY, c.ink, 'stroke-width="2.2" stroke-linecap="round"'));
  out.push(...pcbPad(c, 120, pinY, 4.6, c.second));
  // The label block: name, description, three real counts, the pad gauge.
  const tx = 128;
  const tw = CARD_W - 20 - tx;
  out.push(text(tx, 58, ellipsise(name, tw, 14).text, { size: 14, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
  clampLines(clean(repo?.description, "no description given"), tw, 6.4, 2).forEach((row, i) => out.push(text(tx, 80 + i * 10, row, { size: 6.4, family: SANS, fill: c.ink, opacity: 0.85 })));
  out.push(line(tx, 103, CARD_W - 20, 103, c.ink, 'stroke-width="0.5" opacity="0.35"'));
  [
    ["STARS", grouped(stars), 16, 0, 110],
    ["FORKS", grouped(forks), 11, 120, 66],
    ["LAST PUSH", date, 8, 196, 76],
  ].forEach(([key, value, size, dx, maxW]) => {
    out.push(text(tx + dx, 126, ellipsise(value, maxW, size).text, { size, family: key === "LAST PUSH" ? MONO : SANS, weight: 700, fill: c.ink }));
    out.push(text(tx + dx, 137, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
  });
  const pads = stars <= 0 ? 0 : Math.max(1, Math.min(12, Math.round(stars / 500)));
  out.push(text(tx, 151, "SOLDER PADS · FULL ROW = 6,000 STARS", { size: 3.8, family: MONO, fill: c.soft, spacing: 0.9 }));
  for (let i = 0; i < 12; i += 1) {
    out.push(rect(tx + i * 22.5, 157, 15, 10, i < pads ? c.accent : c.grid, `rx="1.5" stroke="${c.ink}" stroke-width="0.5"`));
  }
  return `${open(CARD_W, PRINT_CARD_H, `${clean(repo?.name, "a repository")}: board component ${index + 1}, ${stars} stars, ${forks} forks, ${lang}, last push ${date}`)}${out.join("")}</svg>`;
}

function pcbSkills(spec, profile, variant, theme) {
  const c = pcbColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = pcbPage(c, "bom", PRINT_SKILLS, "BILL OF MATERIALS · ONE PART PER LANGUAGE", handle, () => {
    const out = [
      text(32, 56, "THE BAR IS THAT LANGUAGE'S REAL SHARE OF YOUR CODE · ONE PAD = 5 PERCENT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, `${all.length} PARTS`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    langs.forEach((lang, i) => {
      const y = 82 + i * 30;
      const share = pctOf(lang, all);
      out.push(...pcbPins(c, 32, y - 14, 46, 24, 3, 7, 4, c.second));
      out.push(rect(32, y - 14, 46, 24, c.board, `stroke="${c.ink}" stroke-width="1.1"`));
      out.push(text(55, y + 2.6, `U${i + 1}`, { size: 7, family: MONO, weight: 700, fill: i === 0 ? c.accent : c.ink, anchor: "middle" }));
      out.push(text(96, y + 2, ellipsise(clean(lang.name, "unknown").toUpperCase(), 150, 9).text, { size: 9, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 }));
      const cells = share <= 0 ? 0 : Math.max(1, Math.min(20, Math.round(share / 5)));
      for (let k = 0; k < 20; k += 1) out.push(rect(262 + k * 27, y - 6, 20, 12, k < cells ? c.accent : c.grid, 'rx="1"'));
      out.push(text(W - 32, y + 3, `${share}%`, { size: 11, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
      out.push(line(32, y + 17, W - 32, y + 17, c.ink, 'stroke-width="0.5" opacity="0.22"'));
    });
    if (!langs.length) out.push(text(32, 96, "NO PARTS ON THE BOARD YET", { size: 7, family: SANS, weight: 700, fill: c.soft }));
    out.push(line(32, 264, W - 32, 264, c.ink, 'stroke-width="0.6" opacity="0.35"'));
    out.push(text(32, 280, `${all.length} LANGUAGES ON THE BOARD · ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_SKILLS, `${spec.label} bill of materials: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

function pcbActivity(spec, profile, variant, theme) {
  const c = pcbColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const totals = weekTotals(profile).slice(-26);
  const peakCount = totals.length ? Math.max(0, ...totals) : 0;
  const max = Math.max(1, peakCount);
  const peak = totals.length ? totals.indexOf(peakCount) : -1;
  const active = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const body = pcbPage(c, "pulse", PRINT_ACT, "SIGNAL TRACE · ONE PULSE PER WEEK", handle, () => {
    const x0 = 40;
    const x1 = 840;
    const base = 196;
    const rise = 110;
    const pitch = (x1 - x0) / 26;
    const out = [
      text(32, 56, "THE TRACE IS EACH WEEK'S COMMIT COUNT · 26 WEEKS FROM LEFT TO RIGHT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, totals.length ? `PEAK WEEK ${peakCount > 0 ? `W${peak + 1} · ` : ""}${peakCount} COMMITS` : "NO WEEKS ON THE TRACE", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    // One square-wave trace: one pulse per week, as tall as that week's count.
    const segs = [];
    let d = `M ${x0} ${base}`;
    totals.forEach((t, i) => {
      const a = x0 + i * pitch;
      const b = a + pitch * 0.62;
      const h = t > 0 && totals.length ? (t / max) * rise : 0;
      d += ` H ${a} V ${base - h} H ${b} V ${base}`;
      segs.push({ a, b, h, t, i });
    });
    d += ` H ${x1}`;
    out.push(path(d, `fill="none" stroke="${c.ink}" stroke-width="1.6" stroke-linejoin="round"`));
    const hot = segs.find((s) => s.i === peak);
    if (hot && hot.t > 0) {
      out.push(path(`M ${hot.a} ${base} V ${base - hot.h} H ${hot.b} V ${base}`, `fill="none" stroke="${c.accent}" stroke-width="2.8" stroke-linejoin="round"`));
      out.push(...pcbPad(c, (hot.a + hot.b) / 2, base - hot.h, 4.6, c.accent));
    }
    segs.forEach((s, i) => {
      if (i % 5 === 0) out.push(circle(s.a, base, 2.6, c.second), circle(s.a, base, 1, c.hole));
    });
    out.push(line(32, base, W - 32, base, c.ink, 'stroke-width="0.8" opacity="0.45"'));
    out.push(line(32, base - rise, W - 32, base - rise, c.ink, 'stroke-width="0.4" opacity="0.22" stroke-dasharray="4 5"'));
    out.push(text(W - 32, base - rise - 5, `${peakCount} COMMITS`, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.1, anchor: "end" }));
    out.push(text(40, base + 14, "W1", { size: 4, family: MONO, fill: c.soft, spacing: 1 }));
    out.push(text(440, base + 14, "W13", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "middle" }));
    out.push(text(840, base + 14, "W26", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));
    [
      ["CURRENT STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["DAYS WORKED", String(active)],
      ["THIS YEAR", `${grouped(yearTotal(profile))} COMMITS`],
    ].forEach(([key, value], i) => {
      const x = 32 + i * 206;
      out.push(text(x, 246, ellipsise(value, 190, 12).text, { size: 12, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, 258, key, { size: 4, family: MONO, fill: c.soft, spacing: 1.4 }));
    });
    out.push(line(32, 268, W - 32, 268, c.ink, 'stroke-width="0.6" opacity="0.35"'));
    out.push(text(32, 282, `${grouped(yearTotal(profile))} COMMITS THIS YEAR · 26 WEEKS ON THE TRACE`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_ACT, `${spec.label} signal trace: 26 weeks of commits, ${peakCount} commits in the busiest week, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${active} active days, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

function pcbConnect(spec, profile, variant, theme) {
  const c = pcbColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = pcbPage(c, "edge", PRINT_CONNECT, "EDGE CONNECTOR · CONTACT PADS", handle, () => {
    const out = [
      text(32, 66, "MAIN BOARD", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.8 }),
      text(32, 88, ellipsise(nameOf(profile).toUpperCase(), 430, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink, spacing: 0.3 }),
      text(32, 104, ellipsise(`@${handle} · ${clean(profile.location, "unlisted")}`, 430, 5.6).text, { size: 5.6, family: MONO, fill: c.soft, spacing: 0.8 }),
      text(32, 126, ellipsise(`github.com/${handle}`, 430, 10).text, { size: 10, family: MONO, weight: 700, fill: c.accent, spacing: 0.4 }),
      text(32, 142, `LAST PUSH · ${last}`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.3 }),
    ];
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
      ["STARS", grouped(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 486 + (i % 2) * 124;
      const y = 72 + Math.floor(i / 2) * 42;
      out.push(text(x, y, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
      out.push(text(x, y + 18, ellipsise(value, 112, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink }));
    });
    // Card-edge fingers: the board's contact pads.
    for (let i = 0; i < 8; i += 1) {
      out.push(rect(752, 58 + i * 11, 92, 7, i % 2 ? c.second : c.ink, 'rx="2"'));
      out.push(circle(756, 61.5 + i * 11, 1.4, c.hole));
    }
    out.push(text(844, 154, "J1 · EDGE", { size: 3.8, family: MONO, fill: c.soft, spacing: 1.3, anchor: "end" }));
    return out;
  });
  return `${open(W, PRINT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The IPA chart: each language a phoneme, each mouth its place. ---- */
export const HERO_IPA = 520;

const IPA_GLYPHS = ["ə", "ʃ", "ŋ", "ʒ", "θ", "ð", "ɹ", "ɡ", "ʔ", "ɸ", "β", "χ"];
const IPA_PLACES = ["LIPS", "TEETH", "RIDGE", "PALATE", "VELUM", "GLOTTIS"];
const IPA_MARKS = [0.06, 0.2, 0.38, 0.56, 0.76, 0.95];

const ipaHash = (text) => {
  let h = 0;
  for (const ch of String(text || "")) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return h;
};

/** One stable glyph per language name; the six chart cells probe for a free one. */
function ipaGlyphFor(name, taken = null) {
  const start = ipaHash(name) % IPA_GLYPHS.length;
  if (!taken) return IPA_GLYPHS[start];
  for (let k = 0; k < IPA_GLYPHS.length; k += 1) {
    const g = IPA_GLYPHS[(start + k) % IPA_GLYPHS.length];
    if (!taken.has(g)) {
      taken.add(g);
      return g;
    }
  }
  return IPA_GLYPHS[start];
}

function ipaColor(p, variant) {
  const light = variant === "light";
  const ground = light ? "#f4e3a3" : "#15130c";
  const panel = light ? "#fbf1cc" : "#1c1911";
  const ink = light ? "#17140c" : "#f3eddb";
  const soft = light ? "#5b5134" : "#b6aa86";
  const accent = p?.accent || "#f5a623";
  const second = p?.second || "#2fa7a0";
  return {
    light,
    ground,
    panel,
    ink,
    soft,
    accent,
    second,
    accentTint: mix(accent, panel, light ? 0.62 : 0.74),
    secondTint: mix(second, panel, light ? 0.62 : 0.74),
    softTint: mix(accent, panel, 0.86),
    grid: mix(panel, ink, 0.14),
    empty: mix(panel, ink, 0.1),
  };
}

/** The chart sheet every lower panel sits on: frame, double rule, header strip. */
function ipaPage(c, id, H, cap, handle, body) {
  const out = [
    rect(0, 0, W, H, c.ground),
    rect(10, 10, W - 20, H - 20, "none", `stroke="${c.ink}" stroke-width="1.4"`),
    rect(15, 15, W - 30, H - 30, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.4"`),
    text(32, 32, cap, { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 32, `github.com/${handle}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    line(32, 40, W - 32, 40, c.ink, 'stroke-width="0.7" opacity="0.4"'),
  ];
  out.push(...body(c));
  return out;
}

/** A small side-view articulation strip: lips at the left, glottis at the right. */
function ipaTract(c, x, y, w, place) {
  const mx = x + IPA_MARKS[place % IPA_MARKS.length] * w;
  return [
    line(x, y, x + w, y, c.ink, 'stroke-width="1.3" stroke-linecap="round"'),
    line(x, y - 6, x, y + 6, c.ink, 'stroke-width="1"'),
    line(x + w, y - 6, x + w, y + 6, c.ink, 'stroke-width="1"'),
    circle(mx, y, 4.4, c.accent, `stroke="${c.ink}" stroke-width="1"`),
  ];
}

function ipaHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const c = ipaColor(p, variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const all = reposOf(profile);
  const allLangs = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = allLangs.slice(0, 6);
  const stars = num(profile, "totalStars");
  const year = yearTotal(profile);
  const followers = num(profile, "followers");
  const total = num(profile, "totalRepos") || all.length;
  const last = clean(all[0]?.pushedAt).slice(0, 10) || "undated";
  const taken = new Set();
  const glyphs = langs.map((l) => ipaGlyphFor(clean(l.name, "unknown"), taken));
  const body = [
    rect(0, 0, W, HERO_IPA, c.ground),
    rect(10, 10, W - 20, HERO_IPA - 20, "none", `stroke="${c.ink}" stroke-width="2"`),
    rect(16, 16, W - 32, HERO_IPA - 32, "none", `stroke="${c.ink}" stroke-width="0.6" opacity="0.45"`),
  ];
  body.push(text(32, 42, "PHONETIC CHART · ONE LANGUAGE, ONE PHONEME", { size: 4.8, family: MONO, fill: c.soft, spacing: 1.8 }));
  body.push(text(W - 32, 42, "SHEET 1 OF 6", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.4, anchor: "end" }));
  body.push(text(32, 80, ellipsise(name.toUpperCase(), 580, 30).text, { size: 30, family: SANS, weight: 700, fill: c.ink, spacing: -0.2 }));
  body.push(text(32, 96, ellipsise(`@${handle} · ${clean(profile.location, "unlisted").toUpperCase()}`, 520, 5.8).text, { size: 5.8, family: MONO, fill: c.ink, spacing: 1.1 }));
  clampLines(clean(profile.bio, "No statement on file."), 540, 7.4, 2).forEach((row, i) => body.push(text(32, 114 + i * 11, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));
  // The speaker: portrait in a ring, top right.
  const px = 790;
  const py = 88;
  const pr = 30;
  body.push(...printFace(profile, px, py, pr, "ipa-face", c.ink, c.panel));
  body.push(circle(px, py, pr, "none", `stroke="${c.ink}" stroke-width="2.2"`));
  body.push(circle(px, py, pr + 6, "none", `stroke="${c.second}" stroke-width="1.6"`));
  body.push(text(px, py + pr + 18, "SPEAKER", { size: 4, family: MONO, fill: c.soft, spacing: 1.5, anchor: "middle" }));
  body.push(text(32, 146, "CELL = ONE LANGUAGE · NUMBER = ARTICULATION POINT · BAR = REAL SHARE OF CODE, 12 CELLS = 100% · SAMPLE = A PINNED REPOSITORY IN THAT LANGUAGE", { size: 4.1, family: MONO, fill: c.soft, spacing: 0.9 }));

  // The six language cells: a phoneme symbol, its real share, and its pinned sample.
  const cols = [32, 220, 408];
  const rowY = [158, 260];
  const cellW = 182;
  const cellH = 96;
  for (let i = 0; i < 6; i += 1) {
    const x = cols[i % 3];
    const y = rowY[Math.floor(i / 3)];
    const lang = langs[i];
    body.push(rect(x, y, cellW, cellH, i < 3 ? c.accentTint : c.secondTint, `stroke="${c.ink}" stroke-width="1.3"`));
    body.push(text(x + cellW - 8, y + 13, `0${i + 1}`, { size: 4.2, family: MONO, fill: c.soft, spacing: 0.8, anchor: "end" }));
    if (!lang) {
      body.push(text(x + cellW / 2, y + cellH / 2 - 2, "EMPTY CELL", { size: 6, family: MONO, fill: c.soft, spacing: 1.4, anchor: "middle" }));
      body.push(text(x + cellW / 2, y + cellH / 2 + 12, "NO LANGUAGE YET", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "middle" }));
      continue;
    }
    const share = pctOf(lang, allLangs);
    const lname = clean(lang.name, "unknown");
    const sample = all.find((r) => clean(r?.language, "").toLowerCase() === lname.toLowerCase());
    const cells = share <= 0 ? 0 : Math.max(1, Math.min(12, Math.round(share / (100 / 12))));
    body.push(text(x + 34, y + 64, glyphs[i], { size: 40, family: SANS, fill: c.ink, anchor: "middle" }));
    body.push(text(x + 66, y + 26, ellipsise(lname.toUpperCase(), 108, 9.5).text, { size: 9.5, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 }));
    body.push(text(x + 66, y + 39, `${share}% OF YOUR CODE`, { size: 3.8, family: MONO, fill: c.soft, spacing: 0.9 }));
    for (let k = 0; k < 12; k += 1) body.push(rect(x + 66 + k * 9.2, y + 46, 7.4, 7, k < cells ? c.accent : c.empty, `stroke="${c.ink}" stroke-width="0.4"`));
    body.push(text(x + 66, y + 67, sample ? `AS IN ${ellipsise(clean(sample.name, "repo").toUpperCase(), 92, 4.2).text}` : "NO PINNED SAMPLE", { size: 4.2, family: MONO, fill: c.soft, spacing: 0.7 }));
    body.push(text(x + 66, y + 80, `POINT 0${i + 1} · ${IPA_PLACES[i]}`, { size: 3.9, family: MONO, fill: c.soft, spacing: 0.7 }));
  }

  // The articulation diagram: a side view with the six points numbered.
  const dx = 604;
  const dy = 158;
  const dw = 244;
  const dh = 198;
  body.push(rect(dx, dy, dw, dh, c.panel, `stroke="${c.ink}" stroke-width="1.3"`));
  body.push(text(dx + 10, dy + 17, "ARTICULATION · SIDE VIEW", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.4 }));
  body.push(path("M 770 190 C 730 186 702 198 690 214 C 682 222 672 226 662 232 C 670 238 674 240 672 246 C 668 252 674 256 686 257 C 690 272 702 284 716 292 L 718 312 L 778 312 C 782 288 798 266 804 236 C 810 206 794 188 770 190 Z", `fill="${c.softTint}" stroke="${c.ink}" stroke-width="1.5" stroke-linejoin="round"`));
  body.push(path("M 678 228 C 704 216 734 212 760 220 C 768 222 772 228 774 236", `fill="none" stroke="${c.ink}" stroke-width="1.2"`));
  body.push(path("M 682 252 C 704 242 730 242 748 252 C 758 260 762 272 756 286", `fill="none" stroke="${c.ink}" stroke-width="1.2"`));
  body.push(path("M 716 292 C 726 298 742 298 752 288", `fill="none" stroke="${c.ink}" stroke-width="1.1"`));
  [
    [668, 247, "middle", 0, 668, 261],
    [690, 246, "start", 0, 699, 265],
    [712, 221, "middle", 0, 712, 211],
    [738, 215, "middle", 0, 738, 205],
    [768, 227, "start", 0, 777, 222],
    [734, 294, "start", 0, 744, 299],
  ].forEach(([mx, my, anchor, _a, lx, ly], i) => {
    body.push(circle(mx, my, 4.8, i % 2 ? c.second : c.accent, `stroke="${c.ink}" stroke-width="1"`));
    body.push(text(lx, ly, `0${i + 1}`, { size: 4.4, family: MONO, fill: c.ink, spacing: 0.4, anchor }));
  });
  body.push(line(dx + 10, dy + dh - 21, dx + dw - 10, dy + dh - 21, c.ink, 'stroke-width="0.5" opacity="0.35"'));
  body.push(text(dx + 10, dy + dh - 8, "01–06 MATCH THE CELL NUMBERS", { size: 3.8, family: MONO, fill: c.soft, spacing: 1 }));

  // The drawing title block with the real counts.
  const tbY = 370;
  const tbH = 64;
  body.push(rect(32, tbY, 816, tbH, c.panel, `stroke="${c.ink}" stroke-width="1.4"`));
  [
    [32, 160, "STARS", grouped(stars)],
    [192, 160, "COMMITS THIS YEAR", grouped(year)],
    [352, 160, "FOLLOWERS", grouped(followers)],
    [512, 136, "REPOSITORIES", grouped(total)],
    [648, 200, "LAST PUSH", last],
  ].forEach(([x, w, key, value]) => {
    if (x > 32) body.push(line(x, tbY, x, tbY + tbH, c.ink, 'stroke-width="0.6" opacity="0.5"'));
    body.push(text(x + 10, tbY + 18, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4 }));
    body.push(text(x + 10, tbY + 48, ellipsise(value, w - 20, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink }));
  });
  body.push(text(32, 458, "ONE CELL IS ONE LANGUAGE · EVERY SHARE AND COUNT IS FROM THE PROFILE · THE CHART IS A READING KEY, NOT A CLAIM ABOUT THE LANGUAGE", { size: 4, family: MONO, fill: c.soft, spacing: 0.8 }));
  body.push(text(W - 32, 458, `github.com/${handle}`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.1, anchor: "end" }));

  return `${open(W, HERO_IPA, `${name}: phonetic chart, ${langs.length} languages as phonemes, ${langs.map((l, i) => `${clean(l.name, "unknown")} ${pctOf(l, allLangs)} percent ${glyphs[i]}`).join(", ")}; ${stars} stars, ${year} commits this year, ${followers} followers, ${total} repositories, last push ${last}`)}${body.join("")}</svg>`;
}

function ipaAbout(spec, profile, variant, theme) {
  const c = ipaColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const name = nameOf(profile);
  const phonemes = langsOf(profile).filter((l) => Number(l.percentage) > 0).length;
  const body = ipaPage(c, "about", PRINT_ABOUT, "SPEAKER · WHO IS ON THE CHART", handle, () => {
    const out = [];
    // The speaker cell, styled like a chart cell.
    out.push(rect(32, 58, 104, 118, c.panel, `stroke="${c.ink}" stroke-width="1.3"`));
    out.push(text(128, 71, "01", { size: 4.2, family: MONO, fill: c.soft, spacing: 0.8, anchor: "end" }));
    out.push(...printFace(profile, 84, 116, 34, "ipa-face2", c.ink, c.panel));
    out.push(circle(84, 116, 34, "none", `stroke="${c.ink}" stroke-width="2"`));
    out.push(circle(84, 116, 40, "none", `stroke="${c.second}" stroke-width="1.4"`));
    out.push(text(84, 168, "SPEAKER", { size: 3.9, family: MONO, fill: c.soft, spacing: 1.4, anchor: "middle" }));
    // Identity block.
    out.push(text(160, 88, ellipsise(name.toUpperCase(), 310, 17).text, { size: 17, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
    out.push(text(160, 104, ellipsise(`@${handle}`, 300, 6.2).text, { size: 6.2, family: MONO, fill: c.soft, spacing: 0.8 }));
    out.push(text(160, 118, ellipsise(`${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")}`.toUpperCase(), 310, 4.4).text, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    clampLines(clean(profile.bio, "No statement on file."), 300, 7.4, 3).forEach((row, i) => out.push(text(160, 138 + i * 11, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));
    out.push(text(160, 176, `${grouped(repos.length)} PINNED · ${phonemes} PHONEMES ON THE CHART`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.1 }));
    // The four counters as chart meters, each against a stated full bar.
    [
      ["FOLLOWERS", grouped(num(profile, "followers")), Math.min(1, num(profile, "followers") / 50000)],
      ["FOLLOWING", grouped(num(profile, "following")), Math.min(1, num(profile, "following") / 500)],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length), Math.min(1, (num(profile, "totalRepos") || repos.length) / 300)],
      ["STARS", grouped(num(profile, "totalStars")), Math.min(1, num(profile, "totalStars") / 100000)],
    ].forEach(([key, value, frac], i) => {
      const x = 490 + (i % 2) * 186;
      const y = 78 + Math.floor(i / 2) * 54;
      out.push(text(x, y, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.5 }));
      out.push(text(x, y + 22, ellipsise(value, 168, 14).text, { size: 14, family: MONO, weight: 700, fill: c.ink }));
      out.push(...pcbMeter(c, x, y + 30, 164, frac, 12, 6));
    });
    return out;
  });
  return `${open(W, PRINT_ABOUT, `${name}: speaker, @${handle}, ${clean(profile.bio, "no bio")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars`)}${body.join("")}</svg>`;
}

function ipaCard(spec, repo, index, variant, theme) {
  const c = ipaColor(paletteOf(spec, variant, theme), variant);
  const stars = Number(repo?.stars) || 0;
  const forks = Number(repo?.forks) || 0;
  const lang = clean(repo?.language, "mixed");
  const langUp = lang.toUpperCase();
  const name = clean(repo?.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const date = clean(repo?.pushedAt).slice(0, 10) || "undated";
  const glyph = ipaGlyphFor(lang);
  const out = [
    rect(0, 0, CARD_W, PRINT_CARD_H, c.ground),
    rect(8, 8, CARD_W - 16, PRINT_CARD_H - 16, c.panel, `stroke="${c.ink}" stroke-width="1.3"`),
    text(20, 27, `ENTRY 0${index + 1}`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.6 }),
    text(CARD_W - 20, 27, ellipsise(langUp, 110, 4.4).text, { size: 4.4, family: MONO, fill: c.ink, spacing: 1.4, anchor: "end" }),
    line(20, 33, CARD_W - 20, 33, c.ink, 'stroke-width="0.5" opacity="0.4"'),
  ];
  // The symbol cell: the language's own glyph.
  const sx = 20;
  const sy = 46;
  const sw = 96;
  const sh = 98;
  out.push(rect(sx, sy, sw, sh, c.accentTint, `stroke="${c.ink}" stroke-width="1.2"`));
  out.push(text(sx + sw - 8, sy + 12, `0${index + 1}`, { size: 4, family: MONO, fill: c.soft, spacing: 0.8, anchor: "end" }));
  out.push(text(sx + sw / 2, sy + 58, glyph, { size: 42, family: SANS, fill: c.ink, anchor: "middle" }));
  out.push(text(sx + sw / 2, sy + 86, ellipsise(langUp, sw - 16, 4.6).text, { size: 4.6, family: MONO, fill: c.ink, spacing: 1.1, anchor: "middle" }));
  // The label block: name, description, three real counts, the word on the chart.
  const tx = 132;
  const tw = CARD_W - 20 - tx;
  out.push(text(tx, 58, ellipsise(name, tw, 14).text, { size: 14, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
  clampLines(clean(repo?.description, "no description given"), tw, 6.4, 2).forEach((row, i) => out.push(text(tx, 80 + i * 10, row, { size: 6.4, family: SANS, fill: c.ink, opacity: 0.85 })));
  out.push(line(tx, 103, CARD_W - 20, 103, c.ink, 'stroke-width="0.5" opacity="0.35"'));
  [
    ["STARS", grouped(stars), 16, 0, 110],
    ["FORKS", grouped(forks), 11, 118, 66],
    ["LAST PUSH", date, 8, 190, 78],
  ].forEach(([key, value, size, dx, maxW]) => {
    out.push(text(tx + dx, 126, ellipsise(value, maxW, size).text, { size, family: key === "LAST PUSH" ? MONO : SANS, weight: 700, fill: c.ink }));
    out.push(text(tx + dx, 137, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
  });
  out.push(text(tx, 158, `WORD /${ellipsise(clean(repo?.name, "repo").toLowerCase(), 214, 4.2).text}/ ON THE CHART`, { size: 4.2, family: MONO, fill: c.soft, spacing: 0.5 }));
  out.push(rect(20, 165, CARD_W - 40, 4, c.second));
  return `${open(CARD_W, PRINT_CARD_H, `${clean(repo?.name, "a repository")}: chart entry ${index + 1}, phoneme for ${langUp}, ${stars} stars, ${forks} forks, last push ${date}`)}${out.join("")}</svg>`;
}

function ipaPhonemes(spec, profile, variant, theme) {
  const c = ipaColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const taken = new Set();
  const glyphs = langs.map((l) => ipaGlyphFor(clean(l.name, "unknown"), taken));
  const body = ipaPage(c, "phonemes", PRINT_SKILLS, "PHONEMES · ONE LANGUAGE PER ROW", handle, () => {
    const out = [
      text(32, 52, "ONE CELL IS ONE LANGUAGE · ITS SYMBOL, ITS PLACE IN THE MOUTH, ITS REAL SHARE OF YOUR CODE", { size: 4.2, family: MONO, fill: c.soft, spacing: 1 }),
      text(W - 32, 52, `${all.length} PHONEMES`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    const cols = [32, 306, 580];
    const rows = [62, 160];
    const cw = 262;
    const ch = 92;
    for (let i = 0; i < 6; i += 1) {
      const cx = cols[i % 3];
      const cy = rows[Math.floor(i / 3)];
      const lang = langs[i];
      out.push(rect(cx, cy, cw, ch, i < 3 ? c.accentTint : c.secondTint, `stroke="${c.ink}" stroke-width="1.2"`));
      out.push(text(cx + cw - 8, cy + 12, `0${i + 1}`, { size: 4, family: MONO, fill: c.soft, spacing: 0.8, anchor: "end" }));
      if (!lang) {
        out.push(text(cx + cw / 2, cy + ch / 2, "EMPTY CELL", { size: 5.8, family: MONO, fill: c.soft, spacing: 1.3, anchor: "middle" }));
        continue;
      }
      const share = pctOf(lang, all);
      const lname = clean(lang.name, "unknown");
      const cells = share <= 0 ? 0 : Math.max(1, Math.min(12, Math.round(share / (100 / 12))));
      out.push(text(cx + 34, cy + 48, glyphs[i], { size: 32, family: SANS, fill: c.ink, anchor: "middle" }));
      out.push(text(cx + 68, cy + 23, ellipsise(lname.toUpperCase(), 152, 9.5).text, { size: 9.5, family: SANS, weight: 700, fill: c.ink, spacing: 0.3 }));
      out.push(text(cx + cw - 10, cy + 23, `${share}%`, { size: 11, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
      out.push(text(cx + 68, cy + 36, "REAL SHARE OF YOUR CODE", { size: 3.7, family: MONO, fill: c.soft, spacing: 0.8 }));
      for (let k = 0; k < 12; k += 1) out.push(rect(cx + 68 + k * 14.2, cy + 41, 11, 7, k < cells ? c.accent : c.empty, `stroke="${c.ink}" stroke-width="0.4"`));
      out.push(line(cx + 8, cy + 56, cx + cw - 8, cy + 56, c.ink, 'stroke-width="0.5" opacity="0.3"'));
      const place = i % IPA_PLACES.length;
      out.push(text(cx + 10, cy + 79, `POINT 0${place + 1} · ${IPA_PLACES[place]}`, { size: 3.8, family: MONO, fill: c.soft, spacing: 0.8 }));
      out.push(...ipaTract(c, cx + 96, cy + 73, 154, place));
    }
    out.push(line(32, 264, W - 32, 264, c.ink, 'stroke-width="0.6" opacity="0.4"'));
    out.push(text(32, 278, `${all.length} LANGUAGES ON THE CHART · ${grouped(yearTotal(profile))} COMMITS THIS YEAR · 12 BAR CELLS = 100 PERCENT`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1 }));
    return out;
  });
  return `${open(W, PRINT_SKILLS, `${spec.label} phonemes: ${langs.length ? langs.map((l, i) => `${clean(l.name, "unknown")} ${pctOf(l, all)} percent at point ${IPA_PLACES[i % IPA_PLACES.length]}`).join("; ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

function ipaUtterance(spec, profile, variant, theme) {
  const c = ipaColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const totals = weekTotals(profile).slice(-26);
  const peakCount = totals.length ? Math.max(0, ...totals) : 0;
  const max = Math.max(1, peakCount);
  const peak = totals.length ? totals.indexOf(peakCount) : -1;
  const active = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const year = yearTotal(profile);
  const body = ipaPage(c, "utterance", PRINT_ACT, "UTTERANCE · THE YEAR AS A WAVEFORM", handle, () => {
    const mid = 142;
    const amp = 56;
    const x0 = 46;
    const x1 = 836;
    const pitch = totals.length > 1 ? (x1 - x0) / (totals.length - 1) : 0;
    const out = [
      text(32, 56, "ONE LINE IS ONE WEEK · HEIGHT IS THAT WEEK'S COMMITS · THE PEAK WEEK IS FILLED IN THE ACCENT COLOUR", { size: 4.2, family: MONO, fill: c.soft, spacing: 1 }),
      text(W - 32, 56, totals.length ? `PEAK WEEK ${peakCount > 0 ? `W${peak + 1} · ` : ""}${peakCount} COMMITS` : "NO WEEKS ON THE TRACE", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
      line(32, mid, W - 32, mid, c.ink, 'stroke-width="0.8" opacity="0.45"'),
      line(32, mid - amp, W - 32, mid - amp, c.ink, 'stroke-width="0.4" opacity="0.22" stroke-dasharray="4 5"'),
      line(32, mid + amp, W - 32, mid + amp, c.ink, 'stroke-width="0.4" opacity="0.22" stroke-dasharray="4 5"'),
    ];
    if (!totals.length) out.push(text(W / 2, mid + 2, "NO WEEKS ON THE WAVEFORM YET", { size: 6, family: MONO, fill: c.soft, spacing: 1.4, anchor: "middle" }));
    totals.forEach((t, i) => {
      const x = totals.length > 1 ? x0 + i * pitch : (x0 + x1) / 2;
      const h = t > 0 ? Math.max(2, (t / max) * amp) : 2;
      const isPeak = t > 0 && i === peak;
      out.push(rect(x - 4.5, mid - h, 9, h * 2, isPeak ? c.accent : t > 0 ? c.ink : c.soft, `rx="4.5" opacity="${t > 0 ? 1 : 0.35}"`));
    });
    if (totals.length) {
      [0, 12, 25].forEach((i) => {
        if (i >= totals.length) return;
        const x = totals.length > 1 ? x0 + i * pitch : (x0 + x1) / 2;
        out.push(circle(x, mid + amp + 12, 2.6, c.second), circle(x, mid + amp + 12, 1, c.panel));
        out.push(text(x, mid + amp + 24, `W${i + 1}`, { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: i === 0 ? "start" : i === 25 ? "end" : "middle" }));
      });
    }
    [
      ["CURRENT STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["DAYS WORKED", String(active)],
      ["THIS YEAR", `${grouped(year)} COMMITS`],
    ].forEach(([key, value], i) => {
      const x = 32 + i * 206;
      out.push(text(x, 246, ellipsise(value, 190, 12).text, { size: 12, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, 258, key, { size: 4, family: MONO, fill: c.soft, spacing: 1.4 }));
    });
    out.push(line(32, 267, W - 32, 267, c.ink, 'stroke-width="0.6" opacity="0.4"'));
    out.push(text(32, 280, `${grouped(year)} COMMITS THIS YEAR · 26 WEEKS ON THE WAVEFORM`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1 }));
    return out;
  });
  return `${open(W, PRINT_ACT, `${spec.label} waveform: 26 weeks of commits, ${peakCount} commits in the busiest week, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${active} active days, ${year} contributions this year`)}${body.join("")}</svg>`;
}

function ipaGloss(spec, profile, variant, theme) {
  const c = ipaColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = ipaPage(c, "gloss", PRINT_CONNECT, "GLOSS · THE ENTRY IN THE CHART", handle, () => {
    const out = [
      text(32, 66, "PRONOUNCED", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.8 }),
      text(32, 88, ellipsise(`/${nameOf(profile).toLowerCase().replace(/\s+/g, "-")}/`, 420, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink, spacing: 0.3 }),
      text(32, 104, ellipsise(`@${handle} · ${clean(profile.location, "unlisted")}`, 430, 5.6).text, { size: 5.6, family: MONO, fill: c.soft, spacing: 0.8 }),
      text(32, 126, ellipsise(`github.com/${handle}`, 430, 10).text, { size: 10, family: MONO, weight: 700, fill: c.ink, spacing: 0.4 }),
      text(32, 142, `LAST PUSH · ${last}`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.3 }),
    ];
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
      ["STARS", grouped(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 470 + (i % 2) * 124;
      const y = 72 + Math.floor(i / 2) * 42;
      out.push(text(x, y, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
      out.push(text(x, y + 18, ellipsise(value, 110, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink }));
    });
    out.push(rect(736, 56, 106, 92, c.accentTint, `stroke="${c.ink}" stroke-width="1.2"`));
    out.push(text(789, 104, "ə", { size: 36, family: SANS, fill: c.ink, anchor: "middle" }));
    out.push(rect(736, 128, 106, 20, c.secondTint, `stroke="${c.ink}" stroke-width="1.2"`));
    out.push(text(789, 141, "SPEAKER · 01", { size: 3.6, family: MONO, fill: c.ink, spacing: 1.1, anchor: "middle" }));
    return out;
  });
  return `${open(W, PRINT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The mission patch: embroidered insignia, one patch per repo. ------- */
export const HERO_PATCH = 520;
const PATCH_EMBLEMS = ["ROCKET", "CAPSULE", "RINGED PLANET", "SATELLITE", "STAR CLUSTER", "LANDER"];

const patchHash = (text) => {
  let h = 0;
  for (const ch of String(text || "")) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return h;
};
/** One stable emblem per repository name: the same repo keeps the same patch. */
const patchKind = (name) => patchHash(name) % PATCH_EMBLEMS.length;

function patchColor(p, variant) {
  const light = variant === "light";
  return {
    light,
    ground: light ? "#e9e0ca" : "#0b1322",
    panel: light ? "#f5eede" : "#111e34",
    ink: light ? "#152036" : "#f1ead8",
    soft: light ? "#5c594e" : "#9db2cc",
    rule: light ? "#c4b99f" : "#2a3f5f",
    hatch: light ? "#dfd6bf" : "#162847",
    stitch: light ? "#c4b99f" : "#2a3f5f",
    cloth: "#12233f",
    thread: "#f2ead6",
    accent: p?.accent || "#fb923c",
    second: p?.second || "#facc15",
  };
}

/** Diagonal twill weave over a sheet, one pattern id per panel. */
const patchDefs = (c, id) =>
  `<defs><pattern id="ptch-${id}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><line x1="0" y1="0" x2="0" y2="5" stroke="${c.hatch}" stroke-width="1"/></pattern></defs>`;

/** A five-point embroidered star. */
function patchStar(cx, cy, r, fill) {
  const pts = [];
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.42 : r;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="${fill}"/>`;
}

/** One of six emblems, drawn around (cx, cy) inside a box of radius s. */
function patchEmblem(kind, cx, cy, s, c, a, b) {
  const F = (v) => Number(v.toFixed(1));
  const X = (v) => F(cx + v * s);
  const Y = (v) => F(cy + v * s);
  const P = (x, y) => `${X(x)} ${Y(y)}`;
  const R = (x, y, w, h, fill) => rect(X(x), Y(y), F(w * s), F(h * s), fill);
  const C = (x, y, r, fill, extra = "") => circle(X(x), Y(y), F(r * s), fill, extra);
  const L = (x1, y1, x2, y2, stroke) => line(X(x1), Y(y1), X(x2), Y(y2), stroke, `stroke-width="${F(0.08 * s)}"`);
  switch (kind) {
    case 1: // command capsule
      return [
        path(`M ${P(-0.44, 0.26)} L ${P(0, -0.62)} L ${P(0.44, 0.26)} Z`, `fill="${c.thread}"`),
        path(`M ${P(-0.46, 0.26)} L ${P(0.46, 0.26)} L ${P(0.36, 0.42)} L ${P(-0.36, 0.42)} Z`, `fill="${a}"`),
        path(`M ${P(-0.14, 0.42)} L ${P(0.14, 0.42)} L ${P(0.2, 0.68)} L ${P(-0.2, 0.68)} Z`, `fill="${b}"`),
        C(0, 0.02, 0.13, b),
      ];
    case 2: // ringed planet
      return [
        C(0, 0, 0.46, a),
        C(-0.14, -0.12, 0.1, b),
        C(0.16, 0.14, 0.07, b),
        `<ellipse cx="${X(0)}" cy="${Y(0)}" rx="${F(0.86 * s)}" ry="${F(0.24 * s)}" fill="none" stroke="${b}" stroke-width="${F(0.09 * s)}" transform="rotate(-18 ${X(0)} ${Y(0)})"/>`,
        patchStar(X(0.72), Y(-0.58), 0.15 * s, b),
      ];
    case 3: // satellite with solar panels
      return [
        R(-0.86, -0.26, 0.54, 0.52, a),
        R(0.32, -0.26, 0.54, 0.52, a),
        L(-0.68, -0.26, -0.68, 0.26, c.cloth),
        L(-0.5, -0.26, -0.5, 0.26, c.cloth),
        L(0.5, -0.26, 0.5, 0.26, c.cloth),
        L(0.68, -0.26, 0.68, 0.26, c.cloth),
        R(-0.22, -0.22, 0.44, 0.44, c.thread),
        L(0, -0.22, 0, -0.62, c.thread),
        C(0, -0.66, 0.11, b),
      ];
    case 4: // star cluster
      return [
        patchStar(X(0), Y(0.04), 0.58 * s, c.thread),
        patchStar(X(-0.56), Y(-0.42), 0.24 * s, b),
        patchStar(X(0.54), Y(-0.5), 0.2 * s, a),
        patchStar(X(0.5), Y(0.44), 0.17 * s, b),
      ];
    case 5: // lunar lander
      return [
        L(-0.26, 0.16, -0.68, 0.58, c.thread),
        L(0.26, 0.16, 0.68, 0.58, c.thread),
        C(-0.68, 0.58, 0.07, a),
        C(0.68, 0.58, 0.07, a),
        R(-0.32, -0.28, 0.64, 0.46, c.thread),
        C(-0.1, -0.06, 0.11, a),
        L(0.18, -0.28, 0.34, -0.66, c.thread),
        C(0.34, -0.68, 0.08, b),
        R(-0.16, 0.18, 0.32, 0.12, b),
      ];
    default: // rocket
      return [
        path(`M ${P(-0.2, 0.06)} L ${P(-0.5, 0.46)} L ${P(-0.2, 0.36)} Z`, `fill="${a}"`),
        path(`M ${P(0.2, 0.06)} L ${P(0.5, 0.46)} L ${P(0.2, 0.36)} Z`, `fill="${a}"`),
        path(`M ${P(0, -0.78)} C ${P(0.3, -0.42)} ${P(0.32, 0.05)} ${P(0.2, 0.36)} L ${P(-0.2, 0.36)} C ${P(-0.32, 0.05)} ${P(-0.3, -0.42)} ${P(0, -0.78)} Z`, `fill="${c.thread}"`),
        C(0, -0.18, 0.13, a),
        path(`M ${P(-0.13, 0.4)} L ${P(0, 0.86)} L ${P(0.13, 0.4)} Z`, `fill="${b}"`),
      ];
  }
}

/** One round embroidered patch: cloth, weave, emblem, merrowed border. */
function patchDisc(c, id, cx, cy, r, kind, border, sw = 8) {
  return [
    circle(cx, cy, r, c.cloth),
    circle(cx, cy, r, `url(#ptch-${id})`),
    circle(cx, cy, r - sw - 2, "none", `stroke="${c.thread}" stroke-width="0.6" opacity="0.3"`),
    ...patchEmblem(kind, cx, cy, r * 0.52, c, border, border === c.accent ? c.second : c.accent),
    circle(cx, cy, r, "none", `stroke="${border}" stroke-width="${sw}"`),
    circle(cx, cy, r, "none", `stroke="${mix(border, "#000000", 0.3)}" stroke-width="${sw}" stroke-dasharray="1.4 2.2"`),
    circle(cx, cy, r + sw / 2 - 0.5, "none", `stroke="${mix(border, "#000000", 0.4)}" stroke-width="0.9"`),
    circle(cx, cy, r - sw / 2 + 0.5, "none", `stroke="${mix(border, "#000000", 0.4)}" stroke-width="0.9"`),
  ];
}

/** Patch lettering: one glyph per step around an arc, upright at top or bottom. */
function patchArc(cx, cy, r, body, { size = 16, fill = "#fff", weight = 700, family = SANS, tracking = 1, bottom = false } = {}) {
  const str = String(body || "");
  if (!str) return "";
  const adv = size * (family === MONO ? 0.6 : 0.62) + tracking;
  const span = (str.length * adv) / r;
  const mid = bottom ? Math.PI / 2 : -Math.PI / 2;
  const start = mid + (bottom ? span / 2 : -span / 2);
  const out = [];
  for (let i = 0; i < str.length; i += 1) {
    const ang = start + (bottom ? -1 : 1) * (i + 0.5) * (adv / r);
    const x = (cx + r * Math.cos(ang)).toFixed(1);
    const y = (cy + r * Math.sin(ang)).toFixed(1);
    const deg = ((ang * 180) / Math.PI + (bottom ? -90 : 90)).toFixed(1);
    out.push(`<g transform="rotate(${deg} ${x} ${y})">${text(x, y, str[i], { size, fill, family, weight, anchor: "middle" })}</g>`);
  }
  return out.join("");
}

/** A row of twelve cross-stitches: `frac` of them sewn in the accent thread. */
function patchMeter(c, x, y, w, frac, segs = 12) {
  const out = [];
  const sw = w / segs;
  const lit = frac <= 0 ? 0 : Math.max(1, Math.min(segs, Math.round(frac * segs)));
  for (let i = 0; i < segs; i += 1) {
    const sx = x + i * sw + sw / 2;
    out.push(line(sx - 4.5, y + 7, sx + 4.5, y - 1, i < lit ? c.accent : c.stitch, 'stroke-width="3" stroke-linecap="round"'));
  }
  return out;
}

/** The cloth sheet every lower panel sits on: weave, frame, header strip. */
function patchPage(c, id, H, cap, handle, body) {
  const out = [
    rect(0, 0, W, H, c.ground),
    patchDefs(c, id),
    rect(0, 0, W, H, `url(#ptch-${id})`, 'opacity="0.4"'),
    rect(10, 10, W - 20, H - 20, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(32, 32, cap, { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 32, `github.com/${handle}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    line(32, 40, W - 32, 40, c.rule, 'stroke-width="0.7"'),
  ];
  out.push(...body(c));
  return out;
}

function patchHero(spec, profile, variant, theme) {
  const c = patchColor(paletteOf(spec, variant, theme), variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const all = reposOf(profile);
  const repos = all.slice(0, 4);
  const stars = num(profile, "totalStars");
  const year = yearTotal(profile);
  const followers = num(profile, "followers");
  const total = num(profile, "totalRepos") || all.length;
  const last = clean(all[0]?.pushedAt).slice(0, 10) || "undated";
  const joined = clean(profile.joinedAt).slice(0, 10);
  const body = [
    rect(0, 0, W, HERO_PATCH, c.ground),
    patchDefs(c, "hero"),
    rect(0, 0, W, HERO_PATCH, `url(#ptch-hero)`, 'opacity="0.4"'),
    rect(10, 10, W - 20, HERO_PATCH - 20, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(32, 36, "SPACE MISSION PATCH · EMBROIDERED INSIGNIA", { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 36, "SHEET 1 OF 6", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.4, anchor: "end" }),
    text(32, 82, ellipsise(name.toUpperCase(), 380, 30).text, { size: 30, family: SANS, weight: 700, fill: c.ink, spacing: -0.4 }),
    text(32, 98, ellipsise(`@${handle} · ${clean(profile.location, "unlisted").toUpperCase()}`, 380, 6).text, { size: 6, family: MONO, fill: c.accent, spacing: 1.2 }),
  ];
  clampLines(clean(profile.bio, "No statement on file."), 380, 7.4, 2).forEach((row, i) => body.push(text(32, 113 + i * 10, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));

  // The launch box: the real join date, and the last real push.
  body.push(rect(420, 74, 428, 58, c.panel, `stroke="${c.rule}" stroke-width="1"`));
  body.push(text(434, 92, "LAUNCH DATE · GITHUB JOIN DATE", { size: 4.1, family: MONO, fill: c.soft, spacing: 1.2 }));
  body.push(text(434, 118, joined || "NOT ON FILE", { size: joined ? 15 : 9, family: joined ? SANS : MONO, weight: 700, fill: joined ? c.ink : c.soft, spacing: joined ? 0.4 : 1.2 }));
  body.push(line(636, 84, 636, 122, c.rule, 'stroke-width="0.8"'));
  body.push(text(650, 92, "LATEST LAUNCH · LAST PUSH", { size: 4.1, family: MONO, fill: c.soft, spacing: 1.2 }));
  body.push(text(650, 118, last, { size: 15, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 }));

  // The mission manifest: one row and one patch per pinned repository.
  body.push(text(420, 152, `MISSION MANIFEST · ${repos.length} PINNED OF ${grouped(total)} REPOSITORIES`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2 }));
  for (let i = 0; i < 4; i += 1) {
    const ry = 162 + i * 66;
    const repo = repos[i];
    body.push(rect(420, ry, 428, 60, c.panel, `stroke="${c.rule}" stroke-width="1"`));
    if (!repo) {
      body.push(circle(455, ry + 30, 21, "none", `stroke="${c.rule}" stroke-width="1.4" stroke-dasharray="4 3"`));
      body.push(text(490, ry + 26, `MISSION 0${i + 1}`, { size: 5, family: MONO, fill: c.soft, spacing: 1.4 }));
      body.push(text(490, ry + 40, "NO PATCH · NO REPOSITORY PINNED", { size: 5, family: MONO, fill: c.soft, spacing: 1 }));
      continue;
    }
    const rName = clean(repo.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
    const rLang = clean(repo.language, "mixed").toUpperCase();
    const rDate = clean(repo.pushedAt).slice(0, 10) || "undated";
    const rStars = Number(repo.stars) || 0;
    const rForks = Number(repo.forks) || 0;
    body.push(...patchDisc(c, "hero", 455, ry + 30, 21, patchKind(repo.name), i % 2 ? c.second : c.accent, 5));
    body.push(text(490, ry + 20, ellipsise(rName, 232, 11.5).text, { size: 11.5, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
    clampLines(clean(repo.description, "no description given"), 232, 6, 1).forEach((row) => body.push(text(490, ry + 33, row, { size: 6, family: SANS, fill: c.ink, opacity: 0.8 })));
    body.push(text(490, ry + 51, ellipsise(`MISSION 0${i + 1} · ${rLang} · LAST PUSH ${rDate}`, 232, 4.2).text, { size: 4.2, family: MONO, fill: c.soft, spacing: 0.9 }));
    body.push(text(836, ry + 24, ellipsise(grouped(rStars), 96, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
    body.push(text(836, ry + 35, "STARS", { size: 3.6, family: MONO, fill: c.soft, spacing: 1.3, anchor: "end" }));
    body.push(text(836, ry + 51, `${grouped(rForks)} FORKS`, { size: 3.9, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));
  }

  // The crew patch: cloth, lunar ground, stars, the portrait, name and handle arcs.
  const PX = 228;
  const PY = 286;
  const PR = 150;
  const IN = 112;
  body.push(`<defs><clipPath id="ptch-hero-in"><circle cx="${PX}" cy="${PY}" r="${IN}"/></clipPath></defs>`);
  body.push(circle(PX, PY, PR, c.cloth), circle(PX, PY, PR, `url(#ptch-hero)`));
  const scene = [];
  scene.push(path(`M ${PX - IN - 10} ${PY + 32} Q ${PX} ${PY + 14} ${PX + IN + 10} ${PY + 32} L ${PX + IN + 10} ${PY + IN + 20} L ${PX - IN - 10} ${PY + IN + 20} Z`, `fill="${c.thread}"`));
  [[-62, 74, 26, 8], [34, 82, 30, 9], [-6, 96, 16, 5], [66, 62, 14, 4], [-84, 58, 12, 3.5]].forEach(([dx, dy, rx, ry]) => {
    scene.push(`<ellipse cx="${PX + dx}" cy="${PY + dy}" rx="${rx}" ry="${ry}" fill="${c.cloth}" opacity="0.55"/>`);
    scene.push(`<ellipse cx="${PX + dx}" cy="${PY + dy - 2}" rx="${(rx * 0.7).toFixed(1)}" ry="${(ry * 0.55).toFixed(1)}" fill="${c.thread}" opacity="0.6"/>`);
  });
  if (repos.length) {
    const spanDeg = repos.length === 1 ? 0 : Math.min(96, 24 * (repos.length - 1));
    for (let i = 0; i < repos.length; i += 1) {
      const deg = repos.length === 1 ? -90 : -90 - spanDeg / 2 + (spanDeg * i) / (repos.length - 1);
      const a = (deg * Math.PI) / 180;
      scene.push(patchStar(PX + 86 * Math.cos(a), PY + 86 * Math.sin(a), 6.4, c.second));
    }
  }
  scene.push(...printFace(profile, PX, PY - 22, 44, "ptch-face", c.thread, c.cloth));
  scene.push(circle(PX, PY - 22, 44, "none", `stroke="${c.thread}" stroke-width="2"`));
  scene.push(circle(PX, PY - 22, 48, "none", `stroke="${c.second}" stroke-width="1"`));
  body.push(`<g clip-path="url(#ptch-hero-in)">${scene.join("")}</g>`);
  body.push(patchArc(PX, PY, 128, ellipsise(name.toUpperCase(), 296, 16).text, { size: 16, fill: c.thread, tracking: 2.4 }));
  body.push(patchArc(PX, PY, 139, ellipsise(`@${handle.toUpperCase()}`, 176, 10).text, { size: 10, fill: c.thread, tracking: 1.4, bottom: true }));
  body.push(circle(PX, PY, PR, "none", `stroke="${c.accent}" stroke-width="14"`));
  body.push(circle(PX, PY, PR, "none", `stroke="${mix(c.accent, "#000000", 0.3)}" stroke-width="14" stroke-dasharray="1.6 2.4"`));
  body.push(circle(PX, PY, PR + 7.5, "none", `stroke="${mix(c.accent, "#000000", 0.4)}" stroke-width="1"`));
  body.push(circle(PX, PY, PR - 7.5, "none", `stroke="${mix(c.accent, "#000000", 0.4)}" stroke-width="1"`));

  // The title block with the real counts, and the patch note.
  const tbY = 444;
  const tbH = 58;
  body.push(rect(32, tbY, 816, tbH, c.panel, `stroke="${c.rule}" stroke-width="1.2"`));
  [
    [32, 160, "STARS", grouped(stars)],
    [192, 160, "COMMITS THIS YEAR", grouped(year)],
    [352, 160, "FOLLOWERS", grouped(followers)],
    [512, 136, "REPOSITORIES", grouped(total)],
    [648, 200, "LAST PUSH", last],
  ].forEach(([x, w, key, value]) => {
    if (x > 32) body.push(line(x, tbY, x, tbY + tbH, c.rule, 'stroke-width="0.8"'));
    body.push(text(x + 10, tbY + 16, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4 }));
    body.push(text(x + 10, tbY + 44, ellipsise(value, w - 20, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink }));
  });
  body.push(text(32, 514, "ONE PATCH IS ONE PINNED REPOSITORY · EVERY DATE AND COUNT IS FROM THE PROFILE", { size: 3.9, family: MONO, fill: c.soft, spacing: 0.9 }));
  body.push(text(W - 32, 514, `github.com/${handle}`, { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));

  return `${open(W, HERO_PATCH, `${name}: embroidered mission patch, launch date ${joined || "not on file"}, ${repos.length} pinned missions with their own patches, ${stars} stars, ${year} commits this year, ${followers} followers, ${total} repositories, last push ${last}`)}${body.join("")}</svg>`;
}

function patchAbout(spec, profile, variant, theme) {
  const c = patchColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const name = nameOf(profile);
  const joined = clean(profile.joinedAt).slice(0, 10);
  const body = patchPage(c, "about", PRINT_ABOUT, "CREW RECORD · WHO IS ON THE PATCH", handle, () => {
    const out = [];
    // The founder patch: the portrait sewn into a round cloth medallion.
    const px = 100;
    const py = 106;
    const pr = 66;
    out.push(circle(px, py, pr, c.cloth), circle(px, py, pr, "url(#ptch-about)"));
    out.push(...printFace(profile, px, py, 46, "ptch-about-face", c.thread, c.cloth));
    out.push(circle(px, py, 46, "none", `stroke="${c.thread}" stroke-width="2"`));
    out.push(circle(px, py, 52, "none", `stroke="${c.second}" stroke-width="1"`));
    out.push(circle(px, py, pr, "none", `stroke="${c.accent}" stroke-width="9"`));
    out.push(circle(px, py, pr, "none", `stroke="${mix(c.accent, "#000000", 0.3)}" stroke-width="9" stroke-dasharray="1.4 2.2"`));
    out.push(text(200, 84, ellipsise(name.toUpperCase(), 290, 17).text, { size: 17, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
    out.push(text(200, 100, ellipsise(`@${handle}`, 280, 6.2).text, { size: 6.2, family: MONO, fill: c.accent, spacing: 0.8 }));
    out.push(text(200, 114, ellipsise(`${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")}`.toUpperCase(), 290, 4.4).text, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    clampLines(clean(profile.bio, "No statement on file."), 280, 7.4, 3).forEach((row, i) => out.push(text(200, 134 + i * 11, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));
    out.push(text(200, 178, `${grouped(repos.length)} PINNED MISSIONS · ${langsOf(profile).length} LANGUAGES · LAUNCH ${joined || "NOT ON FILE"}`, { size: 4, family: MONO, fill: c.soft, spacing: 0.9 }));
    // The four counters as rows of cross-stitch, each against a stated full row.
    [
      ["FOLLOWERS", grouped(num(profile, "followers")), Math.min(1, num(profile, "followers") / 50000)],
      ["FOLLOWING", grouped(num(profile, "following")), Math.min(1, num(profile, "following") / 500)],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length), Math.min(1, (num(profile, "totalRepos") || repos.length) / 300)],
      ["STARS", grouped(num(profile, "totalStars")), Math.min(1, num(profile, "totalStars") / 100000)],
    ].forEach(([key, value, frac], i) => {
      const x = 490 + (i % 2) * 186;
      const y = 78 + Math.floor(i / 2) * 54;
      out.push(text(x, y, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.5 }));
      out.push(text(x, y + 22, ellipsise(value, 168, 14).text, { size: 14, family: SANS, weight: 700, fill: c.ink }));
      out.push(...patchMeter(c, x, y + 34, 160, frac, 12));
    });
    return out;
  });
  return `${open(W, PRINT_ABOUT, `${name}: crew record, @${handle}, ${clean(profile.bio, "no bio")}, launch date ${joined || "not on file"}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars`)}${body.join("")}</svg>`;
}

function patchCard(spec, repo, index, variant, theme) {
  const c = patchColor(paletteOf(spec, variant, theme), variant);
  const stars = Number(repo?.stars) || 0;
  const forks = Number(repo?.forks) || 0;
  const lang = clean(repo?.language, "mixed").toUpperCase();
  const name = clean(repo?.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const date = clean(repo?.pushedAt).slice(0, 10) || "undated";
  const kind = patchKind(repo?.name);
  const thread = index % 2 ? c.second : c.accent;
  const out = [
    rect(0, 0, CARD_W, PRINT_CARD_H, c.ground),
    patchDefs(c, `card-${index}`),
    rect(0, 0, CARD_W, PRINT_CARD_H, `url(#ptch-card-${index})`, 'opacity="0.4"'),
    rect(8, 8, CARD_W - 16, PRINT_CARD_H - 16, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(20, 27, `MISSION 0${index + 1} · ${PATCH_EMBLEMS[kind]}`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.6 }),
    text(CARD_W - 20, 27, ellipsise(lang, 90, 4.4).text, { size: 4.4, family: MONO, fill: c.accent, spacing: 1.4, anchor: "end" }),
    line(20, 33, CARD_W - 20, 33, c.rule, 'stroke-width="0.5"'),
  ];
  out.push(...patchDisc(c, `card-${index}`, 68, 104, 50, kind, thread, 7));
  const tx = 138;
  const tw = CARD_W - 20 - tx;
  out.push(text(tx, 58, ellipsise(name, tw, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
  clampLines(clean(repo?.description, "no description given"), tw, 6.2, 2).forEach((row, i) => out.push(text(tx, 78 + i * 10, row, { size: 6.2, family: SANS, fill: c.ink, opacity: 0.85 })));
  out.push(line(tx, 100, CARD_W - 20, 100, c.rule, 'stroke-width="0.5"'));
  [
    ["STARS", grouped(stars), 16, 0, 96],
    ["FORKS", grouped(forks), 11, 110, 62],
    ["LAST PUSH", date, 8, 184, 82],
  ].forEach(([key, value, size, dx, maxW]) => {
    out.push(text(tx + dx, 124, ellipsise(value, maxW, size).text, { size, family: key === "LAST PUSH" ? MONO : SANS, weight: 700, fill: c.ink }));
    out.push(text(tx + dx, 135, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
  });
  const lit = stars <= 0 ? 0 : Math.max(1, Math.min(12, Math.round(stars / 500)));
  out.push(text(tx, 153, "STITCHES · FULL ROW = 6,000 STARS", { size: 3.8, family: MONO, fill: c.soft, spacing: 0.9 }));
  for (let i = 0; i < 12; i += 1) {
    const sx = tx + i * 21.5 + 8;
    out.push(line(sx - 5.5, 171, sx + 5.5, 158, i < lit ? thread : c.stitch, 'stroke-width="5" stroke-linecap="round"'));
  }
  return `${open(CARD_W, PRINT_CARD_H, `${clean(repo?.name, "a repository")}: mission patch ${index + 1}, ${PATCH_EMBLEMS[kind].toLowerCase()}, ${stars} stars, ${forks} forks, ${lang}, last push ${date}`)}${out.join("")}</svg>`;
}

function patchSkills(spec, profile, variant, theme) {
  const c = patchColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = patchPage(c, "threads", PRINT_SKILLS, "THREAD INVENTORY · ONE SPOOL PER LANGUAGE", handle, () => {
    const out = [
      text(32, 56, "THE BAR IS THAT LANGUAGE'S REAL SHARE OF YOUR CODE · ONE STITCH = 5 PERCENT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, `${all.length} THREADS`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    langs.forEach((lang, i) => {
      const y = 82 + i * 30;
      const share = pctOf(lang, all);
      const thread = i % 2 ? c.second : c.accent;
      // The spool: dark cloth flanges with wound thread.
      out.push(rect(32, y - 14, 48, 24, c.cloth, 'rx="2"'));
      out.push(rect(32, y - 14, 6, 24, mix(c.cloth, "#000000", 0.35), 'rx="1"'));
      out.push(rect(74, y - 14, 6, 24, mix(c.cloth, "#000000", 0.35), 'rx="1"'));
      for (let k = 0; k < 4; k += 1) out.push(line(42, y - 9 + k * 5, 70, y - 9 + k * 5, thread, 'stroke-width="2.2" stroke-linecap="round"'));
      out.push(text(96, y + 2, ellipsise(clean(lang.name, "unknown").toUpperCase(), 150, 9).text, { size: 9, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 }));
      const cells = share <= 0 ? 0 : Math.max(1, Math.min(20, Math.round(share / 5)));
      for (let k = 0; k < 20; k += 1) out.push(rect(262 + k * 27, y - 6, 20, 12, k < cells ? thread : c.stitch, 'rx="1"'));
      out.push(text(W - 32, y + 3, `${share}%`, { size: 11, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
      out.push(line(32, y + 17, W - 32, y + 17, c.rule, 'stroke-width="0.5"'));
    });
    if (!langs.length) out.push(text(32, 96, "NO THREADS ON THE SPOOL RACK YET", { size: 7, family: SANS, weight: 700, fill: c.soft }));
    out.push(line(32, 264, W - 32, 264, c.rule, 'stroke-width="0.6"'));
    out.push(text(32, 280, `${all.length} LANGUAGES ON THE SPOOL RACK · ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_SKILLS, `${spec.label} thread inventory: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

function patchActivity(spec, profile, variant, theme) {
  const c = patchColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const totals = weekTotals(profile).slice(-26);
  const peakCount = totals.length ? Math.max(0, ...totals) : 0;
  const max = Math.max(1, peakCount);
  const peak = totals.length ? totals.indexOf(peakCount) : -1;
  const active = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const body = patchPage(c, "log", PRINT_ACT, "FLIGHT LOG · ONE STITCH PER WEEK", handle, () => {
    const x0 = 48;
    const x1 = 832;
    const base = 196;
    const rise = 104;
    const pitch = (x1 - x0) / 26;
    const bw = 10;
    const out = [
      text(32, 56, "EACH STITCH IS ONE WEEK'S REAL COMMIT COUNT · 26 WEEKS FROM LEFT TO RIGHT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, totals.length ? `PEAK WEEK ${peakCount > 0 ? `W${peak + 1} · ` : ""}${peakCount} COMMITS` : "NO WEEKS ON THE LOG", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    totals.forEach((t, i) => {
      const cx = x0 + i * pitch + pitch / 2;
      const h = t > 0 && totals.length ? Math.max(4, (t / max) * rise) : 0;
      if (h > 0) out.push(rect((cx - bw / 2).toFixed(1), (base - h).toFixed(1), bw, h.toFixed(1), i === peak ? c.accent : c.ink, 'rx="4"'));
      else out.push(circle(cx.toFixed(1), base - 2.5, 2.2, c.stitch));
    });
    if (peak >= 0 && peakCount > 0) out.push(patchStar(x0 + peak * pitch + pitch / 2, base - (peakCount / max) * rise - 13, 5.6, c.second));
    out.push(line(32, base, W - 32, base, c.rule, 'stroke-width="0.8"'));
    out.push(line(32, base - rise, W - 32, base - rise, c.rule, 'stroke-width="0.4" opacity="0.55" stroke-dasharray="4 5"'));
    out.push(text(W - 32, base - rise - 5, `${peakCount} COMMITS`, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.1, anchor: "end" }));
    out.push(text(48, base + 14, "W1", { size: 4, family: MONO, fill: c.soft, spacing: 1 }));
    out.push(text(440, base + 14, "W13", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "middle" }));
    out.push(text(832, base + 14, "W26", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));
    [
      ["CURRENT STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["DAYS WORKED", String(active)],
      ["THIS YEAR", `${grouped(yearTotal(profile))} COMMITS`],
    ].forEach(([key, value], i) => {
      const x = 32 + i * 206;
      out.push(text(x, 246, ellipsise(value, 190, 12).text, { size: 12, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, 258, key, { size: 4, family: MONO, fill: c.soft, spacing: 1.4 }));
    });
    out.push(line(32, 268, W - 32, 268, c.rule, 'stroke-width="0.6"'));
    out.push(text(32, 282, `${grouped(yearTotal(profile))} COMMITS THIS YEAR · 26 WEEKS ON THE LOG`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_ACT, `${spec.label} flight log: 26 weeks of commits, ${peakCount} commits in the busiest week, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${active} active days, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

function patchConnect(spec, profile, variant, theme) {
  const c = patchColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const joined = clean(profile.joinedAt).slice(0, 10);
  const kind = patchKind(repos[0]?.name || handle);
  const body = patchPage(c, "signal", PRINT_CONNECT, "MISSION CONTROL · SIGNAL CARD", handle, () => {
    const out = [
      text(32, 66, "MISSION CONTROL", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.8 }),
      text(32, 88, ellipsise(nameOf(profile).toUpperCase(), 400, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink, spacing: 0.3 }),
      text(32, 104, ellipsise(`@${handle} · ${clean(profile.location, "unlisted")}`, 400, 5.6).text, { size: 5.6, family: MONO, fill: c.soft, spacing: 0.8 }),
      text(32, 126, ellipsise(`github.com/${handle}`, 400, 10).text, { size: 10, family: MONO, weight: 700, fill: c.accent, spacing: 0.4 }),
      text(32, 142, ellipsise(`LAUNCH DATE · ${joined || "NOT ON FILE"} · LAST PUSH · ${last}`, 440, 4.2).text, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.1 }),
    ];
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
      ["STARS", grouped(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 486 + (i % 2) * 124;
      const y = 72 + Math.floor(i / 2) * 42;
      out.push(text(x, y, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
      out.push(text(x, y + 18, ellipsise(value, 112, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink }));
    });
    // The last patch: a small embroidered disc for the top mission.
    out.push(...patchDisc(c, "signal", 792, 88, 44, kind, c.accent, 7));
    out.push(text(792, 150, "PATCH · 01", { size: 3.9, family: MONO, fill: c.soft, spacing: 1.4, anchor: "middle" }));
    return out;
  });
  return `${open(W, PRINT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, launch date ${joined || "not on file"}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The perfume note pyramid: stack layers as top, heart, base notes. --- */
export const HERO_PYRAMID = 520;

function pyramidColor(p, variant) {
  const light = variant === "light";
  return {
    light,
    ground: light ? "#f3ecdf" : "#1a1218",
    panel: light ? "#fbf6ec" : "#231a22",
    ink: light ? "#2a2028" : "#f3e9df",
    soft: light ? "#6b5b60" : "#bca8b0",
    rule: light ? "#d8c9b6" : "#493640",
    empty: light ? "#e7dccb" : "#34252e",
    accent: p?.accent || "#fb7185",
    second: p?.second || "#a78bfa",
  };
}

/** Split the real language stack into base, heart and top notes (base = biggest share). */
function pyramidSplit(langs) {
  const n = langs.length;
  const baseN = Math.ceil(n / 3);
  const heartN = Math.ceil((n - baseN) / 2);
  return { base: langs.slice(0, baseN), heart: langs.slice(baseN, baseN + heartN), top: langs.slice(baseN + heartN) };
}

/** A four-point sparkle beside the flacon. */
function pyrSpark(x, y, r, fill) {
  const k = r * 0.26;
  return `<polygon points="${x},${y - r} ${x + k},${y - k} ${x + r},${y} ${x + k},${y + k} ${x},${y + r} ${x - k},${y + k} ${x - r},${y} ${x - k},${y - k}" fill="${fill}"/>`;
}

/** A perfume flacon: faceted glass, liquid, stopper, label. `k` scales the 150x310 unit drawing. */
function flacon(c, id, cx, top, k, liquid, { handle = "", code = "", caption = "EAU DE PARFUM", big = 13 } = {}) {
  const F = (v) => Number(v.toFixed(1));
  const X = (v) => F(cx + v * k);
  const Y = (v) => F(top + v * k);
  const P = (x, y) => `${X(x)} ${Y(y)}`;
  const body = `M ${P(-57, 72)} H ${X(57)} L ${X(75)} ${Y(90)} V ${Y(288)} L ${X(57)} ${Y(306)} H ${X(-57)} L ${X(-75)} ${Y(288)} V ${Y(90)} Z`;
  const cap = `M ${P(-24, 44)} L ${P(-20, 12)} Q ${P(-20, 8)} ${P(-16, 8)} L ${P(16, 8)} Q ${P(20, 8)} ${P(20, 12)} L ${P(24, 44)} Z`;
  const out = [
    `<ellipse cx="${cx}" cy="${Y(310)}" rx="${F(88 * k)}" ry="${F(8 * k)}" fill="${c.ink}" opacity="0.12"/>`,
    rect(X(-14), Y(0), F(28 * k), F(10 * k), mix(c.accent, c.ink, 0.2), `rx="${F(2 * k)}"`),
    path(cap, `fill="${c.accent}" stroke="${mix(c.accent, c.ink, 0.4)}" stroke-width="${F(1.2 * k)}"`),
    line(X(-8), Y(12), X(-8), Y(44), mix(c.accent, c.ink, 0.3), `stroke-width="${F(0.8 * k)}"`),
    line(X(8), Y(12), X(8), Y(44), mix(c.accent, c.ink, 0.3), `stroke-width="${F(0.8 * k)}"`),
    rect(X(-14), Y(44), F(28 * k), F(10 * k), c.panel, `stroke="${c.ink}" stroke-width="${F(1 * k)}"`),
    rect(X(-11), Y(54), F(22 * k), F(18 * k), c.panel, `stroke="${c.ink}" stroke-width="${F(1.2 * k)}"`),
    path(body, `fill="${c.panel}" stroke="${c.ink}" stroke-width="${F(1.6 * k)}" stroke-linejoin="round"`),
    `<defs><clipPath id="pyr-${id}"><path d="${body}"/></clipPath></defs>`,
    `<g clip-path="url(#pyr-${id})">${rect(X(-75), Y(132), F(150 * k), F(174 * k), liquid)}${path(`M ${P(-75, 132)} C ${P(-50, 124)} ${P(-25, 140)} ${P(0, 132)} C ${P(25, 124)} ${P(50, 140)} ${P(75, 132)}`, `fill="none" stroke="${c.accent}" stroke-width="${F(1.4 * k)}"`)}${circle(X(-30), Y(192), F(5 * k), c.accent, 'opacity="0.4"')}${circle(X(28), Y(240), F(4 * k), c.accent, 'opacity="0.4"')}${circle(X(-10), Y(270), F(3 * k), c.accent, 'opacity="0.4"')}</g>`,
    line(X(-64), Y(100), X(-64), Y(272), c.ink, `stroke-width="${F(3 * k)}" opacity="0.22" stroke-linecap="round"`),
    rect(X(-52), Y(150), F(104 * k), F(92 * k), c.panel, `stroke="${c.ink}" stroke-width="${F(1.2 * k)}"`),
    rect(X(-47), Y(155), F(94 * k), F(82 * k), "none", `stroke="${c.ink}" stroke-width="${F(0.5 * k)}" opacity="0.4"`),
  ];
  if (handle) {
    out.push(text(cx, Y(172), caption, { size: F(4 * k), family: MONO, fill: c.soft, spacing: F(1.2 * k), anchor: "middle" }));
    out.push(line(X(-36), Y(180), X(36), Y(180), c.ink, `stroke-width="${F(0.6 * k)}" opacity="0.5"`));
    out.push(text(cx, Y(202), ellipsise(handle, F(88 * k), F(big * k)).text, { size: F(big * k), family: SANS, weight: 700, fill: c.ink, anchor: "middle" }));
    out.push(text(cx, Y(218), "NOTE PYRAMID", { size: F(3.6 * k), family: MONO, fill: c.soft, spacing: F(1.1 * k), anchor: "middle" }));
    out.push(circle(X(-7), Y(229), F(1.6 * k), c.accent), circle(cx, Y(229), F(1.6 * k), c.second), circle(X(7), Y(229), F(1.6 * k), c.accent));
  } else {
    out.push(text(cx, Y(208), code, { size: F(20 * k), family: SANS, weight: 700, fill: c.ink, anchor: "middle", spacing: F(0.6 * k) }));
  }
  return out;
}

/** Twelve small vials, `frac` of them filled. */
function pyrBar(c, x, y, w, frac, segs = 12, h = 6) {
  const out = [];
  const sw = w / segs;
  const lit = frac <= 0 ? 0 : Math.max(1, Math.min(segs, Math.round(frac * segs)));
  for (let i = 0; i < segs; i += 1) out.push(rect((x + i * sw).toFixed(1), y, Math.max(1, sw - 3).toFixed(1), h, i < lit ? c.accent : c.empty, 'rx="1"'));
  return out;
}

/** The label sheet every lower panel sits on: frame and header strip. */
function pyrPage(c, id, H, cap, handle, body) {
  const out = [
    rect(0, 0, W, H, c.ground),
    rect(10, 10, W - 20, H - 20, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(32, 32, cap, { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 32, `github.com/${handle}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    line(32, 40, W - 32, 40, c.rule, 'stroke-width="0.7"'),
  ];
  out.push(...body(c));
  return out;
}

function pyramidHero(spec, profile, variant, theme) {
  const c = pyramidColor(paletteOf(spec, variant, theme), variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const allRepos = reposOf(profile);
  const repos = allRepos.slice(0, 4);
  const stars = num(profile, "totalStars");
  const year = yearTotal(profile);
  const followers = num(profile, "followers");
  const total = num(profile, "totalRepos") || allRepos.length;
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const split = pyramidSplit(langs);
  const body = [
    rect(0, 0, W, HERO_PYRAMID, c.ground),
    rect(10, 10, W - 20, HERO_PYRAMID - 20, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(32, 36, "PERFUME NOTE PYRAMID · EAU DE PARFUM", { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 36, "SHEET 1 OF 6", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.4, anchor: "end" }),
    text(32, 82, ellipsise(name.toUpperCase(), 380, 30).text, { size: 30, family: SANS, weight: 700, fill: c.ink, spacing: -0.4 }),
    text(32, 98, ellipsise(`@${handle} · ${clean(profile.location, "unlisted").toUpperCase()}`, 380, 6).text, { size: 6, family: MONO, fill: c.accent, spacing: 1.2 }),
  ];
  clampLines(clean(profile.bio, "No statement on file."), 380, 7.4, 2).forEach((row, i) => body.push(text(32, 113 + i * 10, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));

  // The pyramid: apex at the top note, base at the biggest real share.
  const half = (y) => (192 * (y - 140)) / 284;
  const tiers = [
    { key: "TOP", y0: 140, y1: 225, ys: [194, 212], size: 7.6, maxW: 68, list: split.top },
    { key: "HEART", y0: 225, y1: 310, ys: [258, 282], size: 9, maxW: 150, list: split.heart },
    { key: "BASE", y0: 310, y1: 424, ys: [346, 376], size: 11, maxW: 264, list: split.base },
  ];
  body.push(`<polygon points="250,140 ${250 + half(225)},225 ${250 - half(225)},225" fill="${mix(c.panel, c.second, 0.18)}"/>`);
  body.push(`<polygon points="${250 + half(225)},225 ${250 + half(310)},310 ${250 - half(310)},310 ${250 - half(225)},225" fill="${mix(c.panel, c.accent, 0.18)}"/>`);
  body.push(`<polygon points="${250 + half(310)},310 442,424 58,424 ${250 - half(310)},310" fill="${mix(c.panel, c.accent, 0.32)}"/>`);
  body.push(line(250 - half(225), 225, 250 + half(225), 225, c.ink, 'stroke-width="0.9" opacity="0.6"'));
  body.push(line(250 - half(310), 310, 250 + half(310), 310, c.ink, 'stroke-width="0.9" opacity="0.6"'));
  body.push(path("M 250 140 L 442 424 H 58 Z", `fill="none" stroke="${c.ink}" stroke-width="1.6" stroke-linejoin="round"`));
  tiers.forEach((t) => {
    if (!t.list.length) {
      body.push(text(250, (t.y0 + t.y1) / 2 + 2, `NO ${t.key} NOTE`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1, anchor: "middle" }));
      return;
    }
    const ys = t.list.length === 1 ? [(t.y0 + t.y1) / 2 + t.size * 0.32] : t.ys;
    t.list.forEach((lang, i) => {
      const share = pctOf(lang, all);
      const raw = `${clean(lang.name, "unknown").toUpperCase()} · ${share}%`;
      body.push(text(250, ys[i], ellipsise(raw, t.maxW, t.size).text, { size: t.size, family: SANS, weight: 700, fill: c.ink, anchor: "middle", spacing: 0.6 }));
    });
  });
  // Tier tags in the clear space left of the pyramid slope.
  [
    ["TOP", split.top, 198],
    ["HEART", split.heart, 286],
    ["BASE", split.base, 356],
  ].forEach(([key, list, ly]) => {
    const share = list.reduce((s, l) => s + pctOf(l, all), 0);
    const edge = 250 - half(ly + 22) - 8;
    body.push(text(44, ly, key, { size: 9.5, family: SANS, weight: 700, fill: c.ink, spacing: 1.4 }));
    body.push(text(44, ly + 13, `${list.length} NOTE${list.length === 1 ? "" : "S"} · ${share}%`, { size: 4.3, family: MONO, fill: c.soft, spacing: 0.8 }));
    if (edge > 52) body.push(line(44, ly + 22, edge, ly + 22, c.accent, 'stroke-width="0.9"'), circle(edge + 2.5, ly + 22, 2.2, c.accent));
  });

  // The flacon on the right, with the handle on its label.
  body.push(...flacon(c, "flacon", 676, 88, 1, mix(c.panel, c.accent, 0.3), { handle: `@${handle}` }));
  [[524, 156, 6, c.second], [824, 186, 5, c.accent], [522, 330, 4, c.accent], [826, 344, 6, c.second]].forEach(([x, y, r, f]) => body.push(pyrSpark(x, y, r, f)));
  body.push(text(676, 432, "THE FLACON · EAU DE PARFUM", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4, anchor: "middle" }));

  // The title block with the real counts, and the note rule.
  const tbY = 444;
  const tbH = 58;
  body.push(rect(32, tbY, 816, tbH, c.panel, `stroke="${c.rule}" stroke-width="1.2"`));
  [
    [32, 160, "STARS", grouped(stars)],
    [192, 160, "COMMITS THIS YEAR", grouped(year)],
    [352, 160, "FOLLOWERS", grouped(followers)],
    [512, 136, "REPOSITORIES", grouped(total)],
    [648, 200, "LAST PUSH", last],
  ].forEach(([x, w, key, value]) => {
    if (x > 32) body.push(line(x, tbY, x, tbY + tbH, c.rule, 'stroke-width="0.8"'));
    body.push(text(x + 10, tbY + 16, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4 }));
    body.push(text(x + 10, tbY + 44, ellipsise(value, w - 20, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink }));
  });
  body.push(text(32, 514, "BASE HOLDS THE LARGEST REAL SHARE · TOP HOLDS THE SMALLEST · EVERY NOTE AND COUNT IS FROM THE PROFILE", { size: 3.9, family: MONO, fill: c.soft, spacing: 0.9 }));
  body.push(text(W - 32, 514, `github.com/${handle}`, { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));

  const tierText = (t) => (t.list.length ? `${t.key.toLowerCase()} ${t.list.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ")}` : `no ${t.key.toLowerCase()} note`);
  return `${open(W, HERO_PYRAMID, `${name}: perfume note pyramid, ${langs.length} languages as notes, ${tiers.map(tierText).join("; ")}; ${stars} stars, ${year} commits this year, ${followers} followers, ${total} repositories, last push ${last}`)}${body.join("")}</svg>`;
}

function pyrAbout(spec, profile, variant, theme) {
  const c = pyramidColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const name = nameOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const body = pyrPage(c, "about", PRINT_ABOUT, "THE HOUSE · WHO BLENDED THE SCENT", handle, () => {
    const out = [];
    // A round seal: double ring, the portrait, two small stars.
    const cx = 100;
    const cy = 106;
    out.push(circle(cx, cy, 66, c.panel, `stroke="${c.ink}" stroke-width="1.2"`));
    out.push(circle(cx, cy, 61, "none", `stroke="${c.accent}" stroke-width="2"`));
    out.push(circle(cx, cy, 53, "none", `stroke="${c.ink}" stroke-width="0.6" opacity="0.4"`));
    out.push(...printFace(profile, cx, cy, 46, "pyr-face", c.ink, c.panel));
    out.push(circle(cx, cy, 46, "none", `stroke="${c.ink}" stroke-width="1.1"`));
    out.push(pyrSpark(cx - 61, cy - 61, 5, c.second), pyrSpark(cx + 61, cy + 61, 5, c.accent));
    out.push(text(200, 84, ellipsise(name.toUpperCase(), 290, 17).text, { size: 17, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
    out.push(text(200, 100, ellipsise(`@${handle}`, 280, 6.2).text, { size: 6.2, family: MONO, fill: c.accent, spacing: 0.8 }));
    out.push(text(200, 114, ellipsise(`${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")}`.toUpperCase(), 290, 4.4).text, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    clampLines(clean(profile.bio, "No statement on file."), 280, 7.4, 3).forEach((row, i) => out.push(text(200, 134 + i * 11, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));
    out.push(text(200, 178, `${all.length} NOTES · 3 TIERS · ${grouped(repos.length)} PINNED REPOSITORIES · ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4, family: MONO, fill: c.soft, spacing: 0.9 }));
    // The four counters as rows of small vials, each against a stated full row.
    [
      ["FOLLOWERS", grouped(num(profile, "followers")), Math.min(1, num(profile, "followers") / 50000)],
      ["FOLLOWING", grouped(num(profile, "following")), Math.min(1, num(profile, "following") / 500)],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length), Math.min(1, (num(profile, "totalRepos") || repos.length) / 300)],
      ["STARS", grouped(num(profile, "totalStars")), Math.min(1, num(profile, "totalStars") / 100000)],
    ].forEach(([key, value, frac], i) => {
      const x = 490 + (i % 2) * 186;
      const y = 78 + Math.floor(i / 2) * 54;
      out.push(text(x, y, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.5 }));
      out.push(text(x, y + 22, ellipsise(value, 168, 14).text, { size: 14, family: SANS, weight: 700, fill: c.ink }));
      out.push(...pyrBar(c, x, y + 31, 160, frac, 12, 7));
    });
    return out;
  });
  return `${open(W, PRINT_ABOUT, `${name}: the house, @${handle}, ${clean(profile.bio, "no bio")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars`)}${body.join("")}</svg>`;
}

function pyrCard(spec, repo, index, variant, theme) {
  const c = pyramidColor(paletteOf(spec, variant, theme), variant);
  const stars = Number(repo?.stars) || 0;
  const forks = Number(repo?.forks) || 0;
  const lang = clean(repo?.language, "mixed").toUpperCase();
  const name = clean(repo?.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const date = clean(repo?.pushedAt).slice(0, 10) || "undated";
  const out = [
    rect(0, 0, CARD_W, PRINT_CARD_H, c.ground),
    rect(8, 8, CARD_W - 16, PRINT_CARD_H - 16, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(20, 27, `EAU DE PARFUM · N\u00b0 0${index + 1}`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.6 }),
    text(CARD_W - 20, 27, ellipsise(lang, 90, 4.4).text, { size: 4.4, family: MONO, fill: c.accent, spacing: 1.4, anchor: "end" }),
    line(20, 33, CARD_W - 20, 33, c.rule, 'stroke-width="0.5"'),
  ];
  out.push(...flacon(c, `card-${index}`, 70, 42, 0.4, mix(c.panel, index % 2 ? c.second : c.accent, 0.3), { code: `0${index + 1}` }));
  const tx = 118;
  const tw = CARD_W - 20 - tx;
  out.push(text(tx, 58, ellipsise(name, tw, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
  clampLines(clean(repo?.description, "no description given"), tw, 6.2, 2).forEach((row, i) => out.push(text(tx, 78 + i * 10, row, { size: 6.2, family: SANS, fill: c.ink, opacity: 0.85 })));
  out.push(line(tx, 100, CARD_W - 20, 100, c.rule, 'stroke-width="0.5"'));
  [
    ["STARS", grouped(stars), 16, 0, 96],
    ["FORKS", grouped(forks), 11, 110, 62],
    ["LAST PUSH", date, 8, 184, 82],
  ].forEach(([key, value, size, dx, maxW]) => {
    out.push(text(tx + dx, 124, ellipsise(value, maxW, size).text, { size, family: key === "LAST PUSH" ? MONO : SANS, weight: 700, fill: c.ink }));
    out.push(text(tx + dx, 135, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
  });
  out.push(text(tx, 153, "FILL LEVEL · FULL BOTTLE = 6,000 STARS", { size: 3.8, family: MONO, fill: c.soft, spacing: 0.9 }));
  out.push(...pyrBar(c, tx, 160, 258, Math.min(1, stars / 6000), 12, 9));
  return `${open(CARD_W, PRINT_CARD_H, `${clean(repo?.name, "a repository")}: eau de parfum number ${index + 1}, ${stars} stars, ${forks} forks, ${lang}, last push ${date}`)}${out.join("")}</svg>`;
}

function pyrNotes(spec, profile, variant, theme) {
  const c = pyramidColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const split = pyramidSplit(langs);
  const tierOf = (i) => (i < split.base.length ? "BASE" : i < split.base.length + split.heart.length ? "HEART" : "TOP");
  const body = pyrPage(c, "notes", PRINT_SKILLS, "NOTE PYRAMID · ONE LANGUAGE PER NOTE", handle, () => {
    const out = [
      text(32, 56, "BASE HOLDS THE LARGEST REAL SHARE · TOP HOLDS THE SMALLEST · ONE CELL = 5 PERCENT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, `${all.length} NOTES`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    langs.forEach((lang, i) => {
      const y = 82 + i * 30;
      const share = pctOf(lang, all);
      const tier = tierOf(i);
      const tint = tier === "BASE" ? c.accent : tier === "HEART" ? c.second : c.soft;
      out.push(rect(32, y - 14, 56, 24, mix(c.panel, tint, 0.2), `stroke="${c.rule}" stroke-width="1"`));
      out.push(rect(32, y - 14, 4, 24, tint));
      out.push(text(62, y + 2, tier, { size: 5, family: MONO, weight: 700, fill: c.ink, spacing: 1, anchor: "middle" }));
      out.push(text(100, y + 2, ellipsise(clean(lang.name, "unknown").toUpperCase(), 150, 9).text, { size: 9, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 }));
      const cells = share <= 0 ? 0 : Math.max(1, Math.min(20, Math.round(share / 5)));
      for (let k = 0; k < 20; k += 1) out.push(rect(266 + k * 27, y - 6, 20, 12, k < cells ? c.accent : c.empty, 'rx="1"'));
      out.push(text(W - 32, y + 3, `${share}%`, { size: 11, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
      out.push(line(32, y + 17, W - 32, y + 17, c.rule, 'stroke-width="0.5"'));
    });
    if (!langs.length) out.push(text(32, 96, "NO NOTES ON THE PYRAMID YET", { size: 7, family: SANS, weight: 700, fill: c.soft }));
    out.push(line(32, 264, W - 32, 264, c.rule, 'stroke-width="0.6"'));
    out.push(text(32, 280, `${all.length} LANGUAGES AS NOTES · ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_SKILLS, `${spec.label} note pyramid: ${langs.length ? langs.map((l, i) => `${l.name} ${pctOf(l, all)} percent as a ${tierOf(i).toLowerCase()} note`).join(", ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

function pyrSillage(spec, profile, variant, theme) {
  const c = pyramidColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const totals = weekTotals(profile).slice(-26);
  const peakCount = totals.length ? Math.max(0, ...totals) : 0;
  const max = Math.max(1, peakCount);
  const peak = totals.length ? totals.indexOf(peakCount) : -1;
  const active = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const body = pyrPage(c, "sillage", PRINT_ACT, "SILLAGE · THE YEAR AS A SCENT TRAIL", handle, () => {
    const x0 = 48;
    const x1 = 832;
    const base = 196;
    const rise = 104;
    const pitch = (x1 - x0) / 26;
    const out = [
      text(32, 56, "THE TRAIL IS EACH WEEK'S REAL COMMIT COUNT · 26 WEEKS FROM LEFT TO RIGHT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, totals.length ? `PEAK WEEK ${peakCount > 0 ? `W${peak + 1} · ` : ""}${peakCount} COMMITS` : "NO WEEKS ON THE TRAIL", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    if (totals.length > 1) {
      const pts = totals.map((t, i) => [Number((x0 + i * pitch + pitch / 2).toFixed(1)), Number((base - (t > 0 ? (t / max) * rise : 0)).toFixed(1))]);
      let d = `M ${pts[0][0]} ${base} L ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length; i += 1) {
        const [px, py] = pts[i - 1];
        const [x, y] = pts[i];
        const mx = ((px + x) / 2).toFixed(1);
        d += ` C ${mx} ${py} ${mx} ${y} ${x} ${y}`;
      }
      out.push(path(`${d} L ${pts[pts.length - 1][0]} ${base} Z`, `fill="${mix(c.panel, c.accent, 0.26)}"`));
      out.push(path(d, `fill="none" stroke="${c.accent}" stroke-width="2" stroke-linecap="round"`));
      pts.forEach(([x, y], i) => {
        if (i % 4 === 0) out.push(circle(x, y, 2.4, c.second));
      });
      if (peak >= 0 && peakCount > 0) {
        const [px, py] = pts[peak];
        out.push(line(px, py, px, base, c.second, 'stroke-width="0.8" stroke-dasharray="3 3" opacity="0.8"'));
        out.push(circle(px, py, 5, c.panel, `stroke="${c.accent}" stroke-width="2"`), circle(px, py, 2, c.accent));
        out.push(text(px, py - 10, `${peakCount} COMMITS`, { size: 4.2, family: MONO, fill: c.ink, spacing: 0.9, anchor: peak > 18 ? "end" : "start" }));
      }
    } else {
      out.push(text(440, base - 40, "NO WEEKS ON THE TRAIL", { size: 6, family: MONO, fill: c.soft, spacing: 1.4, anchor: "middle" }));
    }
    out.push(line(32, base, W - 32, base, c.rule, 'stroke-width="0.8"'));
    out.push(line(32, base - rise, W - 32, base - rise, c.rule, 'stroke-width="0.4" opacity="0.55" stroke-dasharray="4 5"'));
    out.push(text(W - 32, base - rise - 5, `${peakCount} COMMITS`, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.1, anchor: "end" }));
    out.push(text(48, base + 14, "W1", { size: 4, family: MONO, fill: c.soft, spacing: 1 }));
    out.push(text(440, base + 14, "W13", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "middle" }));
    out.push(text(832, base + 14, "W26", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));
    [
      ["CURRENT STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["DAYS WORKED", String(active)],
      ["THIS YEAR", `${grouped(yearTotal(profile))} COMMITS`],
    ].forEach(([key, value], i) => {
      const x = 32 + i * 206;
      out.push(text(x, 246, ellipsise(value, 190, 12).text, { size: 12, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, 258, key, { size: 4, family: MONO, fill: c.soft, spacing: 1.4 }));
    });
    out.push(line(32, 268, W - 32, 268, c.rule, 'stroke-width="0.6"'));
    out.push(text(32, 282, `${grouped(yearTotal(profile))} COMMITS THIS YEAR · 26 WEEKS IN THE TRAIL`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_ACT, `${spec.label} sillage: 26 weeks of commits, ${peakCount} commits in the busiest week, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${active} active days, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

function pyrLabel(spec, profile, variant, theme) {
  const c = pyramidColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const notes = langsOf(profile).filter((l) => Number(l.percentage) > 0).length;
  const body = pyrPage(c, "label", PRINT_CONNECT, "THE LABEL · WHERE TO FIND THE HOUSE", handle, () => {
    const out = [
      text(32, 66, "EAU DE PARFUM", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.8 }),
      text(32, 88, ellipsise(nameOf(profile).toUpperCase(), 420, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink, spacing: 0.3 }),
      text(32, 104, ellipsise(`@${handle} · ${clean(profile.location, "unlisted")}`, 420, 5.6).text, { size: 5.6, family: MONO, fill: c.soft, spacing: 0.8 }),
      text(32, 126, ellipsise(`github.com/${handle}`, 420, 10).text, { size: 10, family: MONO, weight: 700, fill: c.accent, spacing: 0.4 }),
      text(32, 142, `LAST PUSH · ${last}`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.3 }),
    ];
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
      ["STARS", grouped(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 486 + (i % 2) * 124;
      const y = 72 + Math.floor(i / 2) * 42;
      out.push(text(x, y, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
      out.push(text(x, y + 18, ellipsise(value, 112, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink }));
    });
    out.push(...flacon(c, "signal", 794, 46, 0.34, mix(c.panel, c.accent, 0.3), { code: `N\u00b0 ${String(notes).padStart(2, "0")}` }));
    return out;
  });
  return `${open(W, PRINT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${notes} notes, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The cave survey: chambers going deeper underground. -------------- */
export const HERO_CAVE = 520;

// Map slots by real-star rank: rank 0 (most stars) is the deepest chamber.
const CAVE_SLOTS = [
  { x: 430, side: "below" },
  { x: 210, side: "left" },
  { x: 330, side: "right" },
  { x: 150, side: "left" },
];

function caveColor(p, variant) {
  const light = variant === "light";
  return {
    light,
    ground: light ? "#ece4d2" : "#0f1216",
    panel: light ? "#faf5e9" : "#192027",
    ink: light ? "#241d15" : "#ede4d0",
    soft: light ? "#665a48" : "#a69d8b",
    rule: light ? "#cfc3ac" : "#2c3740",
    empty: light ? "#e2d7c1" : "#232d35",
    accent: p?.accent || "#fb923c",
    second: p?.second || "#facc15",
  };
}

const caveHash = (text) => {
  let h = 0;
  for (const ch of String(text || "")) h = (h * 33 + ch.charCodeAt(0)) % 9973;
  return h;
};

/** An organic closed chamber outline: same repository, same chamber shape. */
function caveBlob(cx, cy, r, seed) {
  const rnd = (i) => {
    const v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
  const pts = [];
  for (let i = 0; i < 8; i += 1) {
    const a = (Math.PI / 4) * i;
    const rr = r * (0.86 + 0.26 * rnd(i));
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  const mid = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  let d = `M ${mid(pts[7], pts[0])}`;
  for (let i = 0; i < 8; i += 1) d += ` Q ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mid(pts[i], pts[(i + 1) % 8])}`;
  return `${d} Z`;
}

/** A surveyed passage: ink walls with a hollow core, bowed off the straight line. */
function caveTube(x1, y1, x2, y2, bow, c, w = 7) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const mx = (x1 + x2) / 2 + (-dy / len) * bow;
  const my = (y1 + y2) / 2 + (dx / len) * bow;
  const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  return [
    path(d, `fill="none" stroke="${c.ink}" stroke-width="${w + 4.4}" stroke-linecap="round"`),
    path(d, `fill="none" stroke="${c.panel}" stroke-width="${w}" stroke-linecap="round"`),
  ];
}

/** An eight-point compass rose: diagonal points first, then the four cardinals. */
function caveRose(cx, cy, r, c) {
  const star = (rad, rot, fill) => {
    const pts = [];
    for (let i = 0; i < 8; i += 1) {
      const a = rot - Math.PI / 2 + (i * Math.PI) / 4;
      const rr = i % 2 ? rad * 0.2 : rad;
      pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
    }
    return `<polygon points="${pts.join(" ")}" fill="${fill}"/>`;
  };
  return [star(r * 0.66, Math.PI / 4, c.second), star(r, 0, c.accent), circle(cx, cy, Math.max(1.4, r * 0.08), c.panel, `stroke="${c.ink}" stroke-width="0.8"`)];
}

/** Twelve survey cells, `frac` of them filled. */
function caveMeter(c, x, y, w, frac, segs = 12, h = 7) {
  const out = [];
  const sw = w / segs;
  const lit = frac <= 0 ? 0 : Math.max(1, Math.min(segs, Math.round(frac * segs)));
  for (let i = 0; i < segs; i += 1) out.push(rect((x + i * sw).toFixed(1), y, Math.max(1, sw - 3).toFixed(1), h, i < lit ? c.accent : c.empty, 'rx="1"'));
  return out;
}

/** The survey sheet every lower panel sits on: frame and header strip. */
function cavePage(c, H, cap, handle, body) {
  const out = [
    rect(0, 0, W, H, c.ground),
    rect(10, 10, W - 20, H - 20, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(32, 32, cap, { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 32, `github.com/${handle}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    line(32, 40, W - 32, 40, c.rule, 'stroke-width="0.7"'),
  ];
  out.push(...body(c));
  return out;
}

function caveHero(spec, profile, variant, theme) {
  const c = caveColor(paletteOf(spec, variant, theme), variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const allRepos = reposOf(profile);
  const repos = allRepos.slice(0, 4);
  const stars = num(profile, "totalStars");
  const year = yearTotal(profile);
  const followers = num(profile, "followers");
  const total = num(profile, "totalRepos") || allRepos.length;
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const peakStars = repos.length ? Math.max(...repos.map((r) => Number(r.stars) || 0)) : 0;
  const maxStars = Math.max(1, peakStars);
  const maxForks = Math.max(1, ...repos.map((r) => Number(r.forks) || 0));
  const body = [
    rect(0, 0, W, HERO_CAVE, c.ground),
    rect(10, 10, W - 20, HERO_CAVE - 20, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(32, 36, "CAVE SYSTEM SURVEY · SPELEOLOGY", { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 36, "SHEET 1 OF 6", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.4, anchor: "end" }),
    text(32, 82, ellipsise(name.toUpperCase(), 420, 30).text, { size: 30, family: SANS, weight: 700, fill: c.ink, spacing: -0.4 }),
    text(32, 98, ellipsise(`@${handle} · ${clean(profile.location, "unlisted").toUpperCase()}`, 420, 6).text, { size: 6, family: MONO, fill: c.accent, spacing: 1.2 }),
  ];
  clampLines(clean(profile.bio, "No statement on file."), 420, 7.4, 2).forEach((row, i) => body.push(text(32, 113 + i * 10, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));

  // The surveyor box: portrait medallion and the entrance facts.
  body.push(rect(540, 68, 308, 68, c.panel, `stroke="${c.rule}" stroke-width="1"`));
  body.push(circle(572, 102, 31, "none", `stroke="${c.ink}" stroke-width="0.6" stroke-dasharray="1.5 3" opacity="0.6"`));
  body.push(...printFace(profile, 572, 102, 26, "cave-face", c.ink, c.panel));
  body.push(circle(572, 102, 27.5, "none", `stroke="${c.accent}" stroke-width="1.2"`));
  body.push(text(610, 86, "SURVEYOR · SURFACE ENTRANCE", { size: 4, family: MONO, fill: c.soft, spacing: 1.1 }));
  body.push(text(610, 102, ellipsise(`@${handle}`, 220, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink }));
  body.push(text(610, 116, ellipsise(`${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")}`.toUpperCase(), 220, 4.2).text, { size: 4.2, family: MONO, fill: c.soft, spacing: 1 }));
  body.push(text(610, 129, `${repos.length} CHAMBERS · ${all.length} LANGUAGES`, { size: 4, family: MONO, fill: c.soft, spacing: 1 }));

  // The cross-section map: rock ground, grid, surface and the surveyed cave.
  const mapX = 32;
  const mapY = 144;
  const mapW = 492;
  const mapH = 280;
  body.push(rect(mapX, mapY, mapW, mapH, mix(c.ground, c.panel, 0.6), `stroke="${c.ink}" stroke-width="1.3"`));
  for (let gx = mapX + 20; gx < mapX + mapW; gx += 28) body.push(line(gx, mapY + 1, gx, mapY + mapH - 1, c.rule, 'stroke-width="0.5" opacity="0.55"'));
  for (let gy = mapY + 44; gy < mapY + mapH; gy += 28) body.push(line(mapX + 1, gy, mapX + mapW - 1, gy, c.rule, 'stroke-width="0.5" opacity="0.55"'));
  body.push(text(44, 161, "CROSS-SECTION A-A' · DEPTH = REAL STARS · WIDTH = REAL FORKS", { size: 4, family: MONO, fill: c.soft, spacing: 1 }));
  // Surface line with an entrance gap and survey ticks.
  body.push(line(40, 172, 86, 172, c.ink, 'stroke-width="1.4"'), line(106, 172, 516, 172, c.ink, 'stroke-width="1.4"'));
  for (let hx = 48; hx <= 512; hx += 14) {
    if (hx > 86 && hx < 106) continue;
    body.push(line(hx, 172, hx - 4, 178, c.ink, 'stroke-width="0.7" opacity="0.55"'));
  }
  body.push(text(42, 185, "A", { size: 4.6, family: MONO, weight: 700, fill: c.ink }));
  body.push(text(516, 185, "A'", { size: 4.6, family: MONO, weight: 700, fill: c.ink, anchor: "end" }));
  body.push(text(84, 193, "ENTRANCE", { size: 3.8, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));

  // Stations ranked by real stars: C1 holds the most stars and sits deepest.
  const ranked = [...repos].sort((a, b) => (Number(b?.stars) || 0) - (Number(a?.stars) || 0));
  const chambers = ranked.map((repo, i) => {
    const rStars = Number(repo.stars) || 0;
    const rForks = Number(repo.forks) || 0;
    const slot = CAVE_SLOTS[i] || CAVE_SLOTS[CAVE_SLOTS.length - 1];
    return {
      repo,
      i,
      x: slot.x,
      y: 198 + (rStars / maxStars) * 164,
      r: 20 + Math.min(1, rForks / maxForks) * 16,
      side: slot.side,
      stars: rStars,
      forks: rForks,
    };
  });
  // Passages run shallow to deep; chambers cover the passage ends.
  const route = [...chambers].reverse();
  let prev = [96, 172];
  route.forEach((ch, idx) => {
    const bow = idx === 0 ? 5 : idx % 2 ? -12 : 12;
    body.push(...caveTube(prev[0], prev[1], ch.x, ch.y, bow, c));
    prev = [ch.x, ch.y];
  });
  chambers.forEach((ch) => {
    const seed = caveHash(clean(ch.repo.name, "cave")) + 1;
    body.push(path(caveBlob(ch.x, ch.y, ch.r, seed), `fill="${c.panel}" stroke="${c.ink}" stroke-width="1.8"`));
    body.push(circle(Number((ch.x - ch.r * 0.42).toFixed(1)), Number((ch.y + ch.r * 0.42).toFixed(1)), 2.4, c.ink, 'opacity="0.2"'));
    body.push(circle(Number((ch.x + ch.r * 0.38).toFixed(1)), Number((ch.y + ch.r * 0.48).toFixed(1)), 1.8, c.ink, 'opacity="0.2"'));
    body.push(text(ch.x, Number((ch.y + 2.8).toFixed(1)), `C${ch.i + 1}`, { size: 8, family: SANS, weight: 700, fill: c.ink, anchor: "middle", spacing: 0.4 }));
  });
  chambers.forEach((ch) => {
    const rName = clean(ch.repo.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
    const starText = `${grouped(ch.stars)} STARS`;
    if (ch.side === "below") {
      body.push(text(ch.x, Number((ch.y + ch.r + 12).toFixed(1)), ellipsise(rName, 108, 8.5).text, { size: 8.5, family: SANS, weight: 700, fill: c.ink, anchor: "middle", spacing: 0.3 }));
      body.push(text(ch.x, Number((ch.y + ch.r + 21).toFixed(1)), starText, { size: 4.2, family: MONO, fill: c.soft, anchor: "middle", spacing: 0.8 }));
    } else {
      const lx = ch.side === "right" ? ch.x + ch.r + 7 : ch.x - ch.r - 7;
      const anchor = ch.side === "right" ? "start" : "end";
      body.push(text(Number(lx.toFixed(1)), Number((ch.y + 2).toFixed(1)), ellipsise(rName, 110, 8.5).text, { size: 8.5, family: SANS, weight: 700, fill: c.ink, anchor, spacing: 0.3 }));
      body.push(text(Number(lx.toFixed(1)), Number((ch.y + 12).toFixed(1)), starText, { size: 4.2, family: MONO, fill: c.soft, anchor, spacing: 0.8 }));
    }
  });

  // The depth ruler on the right edge of the map, in real stars.
  body.push(line(506, 198, 506, 362, c.ink, 'stroke-width="0.8"'));
  [[198, "0"], [280, grouped(Math.round(peakStars / 2))], [362, grouped(peakStars)]].forEach(([ty, label]) => {
    body.push(line(502, ty, 510, ty, c.ink, 'stroke-width="0.8"'));
    body.push(text(498, ty + 1.4, label, { size: 4, family: MONO, fill: c.soft, anchor: "end", spacing: 0.6 }));
  });
  body.push(text(498, 192, "STARS", { size: 3.8, family: MONO, fill: c.soft, anchor: "end", spacing: 1 }));
  body.push(text(44, 404, "ONE CHAMBER = ONE PINNED REPOSITORY · DEPTH = STARS · WIDTH = FORKS", { size: 3.5, family: MONO, fill: c.soft, spacing: 0.7 }));

  // The station book on the right: four chambers with their real numbers.
  body.push(text(540, 156, `STATION BOOK · ${repos.length} OF ${grouped(total)} CHAMBERS`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2 }));
  for (let i = 0; i < 4; i += 1) {
    const ry = 166 + i * 62;
    const repo = ranked[i];
    body.push(rect(540, ry, 308, 58, c.panel, `stroke="${c.rule}" stroke-width="1"`));
    if (!repo) {
      body.push(rect(552, ry + 10, 36, 38, "none", `stroke="${c.rule}" stroke-width="1.2" stroke-dasharray="4 3"`));
      body.push(text(600, ry + 25, `C${i + 1} · NOT SURVEYED`, { size: 5, family: MONO, fill: c.soft, spacing: 1.2 }));
      body.push(text(600, ry + 39, "NO REPOSITORY PINNED", { size: 4.4, family: MONO, fill: c.soft, spacing: 0.9 }));
      continue;
    }
    const rName = clean(repo.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
    const rLang = clean(repo.language, "mixed").toUpperCase();
    const rDate = clean(repo.pushedAt).slice(0, 10) || "undated";
    const rStars = Number(repo.stars) || 0;
    const rForks = Number(repo.forks) || 0;
    body.push(rect(552, ry + 10, 36, 38, c.ground, `stroke="${c.ink}" stroke-width="1"`));
    body.push(text(570, ry + 33, `C${i + 1}`, { size: 12, family: SANS, weight: 700, fill: c.accent, anchor: "middle" }));
    body.push(text(600, ry + 20, ellipsise(rName, 180, 10.5).text, { size: 10.5, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
    body.push(text(600, ry + 33, ellipsise(clean(repo.description, "no description given"), 180, 5.4).text, { size: 5.4, family: SANS, fill: c.ink, opacity: 0.8 }));
    body.push(text(600, ry + 49, ellipsise(`${rLang} · LAST PUSH ${rDate}`, 180, 4).text, { size: 4, family: MONO, fill: c.soft, spacing: 0.8 }));
    body.push(text(836, ry + 23, ellipsise(grouped(rStars), 90, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
    body.push(text(836, ry + 34, "STARS", { size: 3.6, family: MONO, fill: c.soft, spacing: 1.3, anchor: "end" }));
    body.push(text(836, ry + 49, `${grouped(rForks)} FORKS`, { size: 3.9, family: MONO, fill: c.soft, spacing: 0.9, anchor: "end" }));
  }

  // The title block with the real counts, and the survey rule.
  const tbY = 444;
  const tbH = 58;
  body.push(rect(32, tbY, 816, tbH, c.panel, `stroke="${c.rule}" stroke-width="1.2"`));
  [
    [32, 160, "STARS", grouped(stars)],
    [192, 160, "COMMITS THIS YEAR", grouped(year)],
    [352, 160, "FOLLOWERS", grouped(followers)],
    [512, 136, "REPOSITORIES", grouped(total)],
    [648, 200, "LAST PUSH", last],
  ].forEach(([x, w, key, value]) => {
    if (x > 32) body.push(line(x, tbY, x, tbY + tbH, c.rule, 'stroke-width="0.8"'));
    body.push(text(x + 10, tbY + 16, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4 }));
    body.push(text(x + 10, tbY + 44, ellipsise(value, w - 20, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink }));
  });
  body.push(text(32, 514, "ONE CHAMBER IS ONE PINNED REPOSITORY · DEPTH IS ITS REAL STAR COUNT · WIDTH IS ITS REAL FORK COUNT", { size: 3.8, family: MONO, fill: c.soft, spacing: 0.85 }));
  body.push(text(W - 32, 514, `github.com/${handle}`, { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));

  return `${open(W, HERO_CAVE, `${name}: cave system survey, ${repos.length} chambers where depth is real stars and width is real forks, ${peakStars} stars in the deepest chamber, ${stars} stars, ${year} commits this year, ${followers} followers, ${total} repositories, last push ${last}`)}${body.join("")}</svg>`;
}

function caveAbout(spec, profile, variant, theme) {
  const c = caveColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const name = nameOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const body = cavePage(c, PRINT_ABOUT, "FIELD NOTES · WHO KEEPS THE SURVEY", handle, () => {
    const out = [];
    // A surveyor's compass dial with the portrait in its centre.
    const cx = 100;
    const cy = 106;
    out.push(circle(cx, cy, 66, c.panel, `stroke="${c.ink}" stroke-width="1.2"`));
    for (let i = 0; i < 24; i += 1) {
      const a = (Math.PI / 12) * i;
      const r1 = i % 6 === 0 ? 55 : 59;
      out.push(line(Number((cx + r1 * Math.cos(a)).toFixed(1)), Number((cy + r1 * Math.sin(a)).toFixed(1)), Number((cx + 64 * Math.cos(a)).toFixed(1)), Number((cy + 64 * Math.sin(a)).toFixed(1)), i === 18 ? c.accent : c.ink, `stroke-width="${i % 6 === 0 ? 1.2 : 0.7}" opacity="0.75"`));
    }
    out.push(circle(cx, cy, 52, "none", `stroke="${c.accent}" stroke-width="1.4"`));
    out.push(...printFace(profile, cx, cy, 46, "cave-face-about", c.ink, c.panel));
    out.push(circle(cx, cy, 46, "none", `stroke="${c.ink}" stroke-width="1.1"`));
    out.push(text(cx, 53, "N", { size: 4.4, family: MONO, weight: 700, fill: c.accent, anchor: "middle" }));
    out.push(text(200, 84, ellipsise(name.toUpperCase(), 290, 17).text, { size: 17, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
    out.push(text(200, 100, ellipsise(`@${handle}`, 280, 6.2).text, { size: 6.2, family: MONO, fill: c.accent, spacing: 0.8 }));
    out.push(text(200, 114, ellipsise(`${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")}`.toUpperCase(), 290, 4.4).text, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    clampLines(clean(profile.bio, "No statement on file."), 280, 7.4, 3).forEach((row, i) => out.push(text(200, 134 + i * 11, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));
    out.push(text(200, 178, `${grouped(repos.length)} PINNED CHAMBERS · ${all.length} LANGUAGES · ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4, family: MONO, fill: c.soft, spacing: 0.9 }));
    [
      ["FOLLOWERS", grouped(num(profile, "followers")), Math.min(1, num(profile, "followers") / 50000)],
      ["FOLLOWING", grouped(num(profile, "following")), Math.min(1, num(profile, "following") / 500)],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length), Math.min(1, (num(profile, "totalRepos") || repos.length) / 300)],
      ["STARS", grouped(num(profile, "totalStars")), Math.min(1, num(profile, "totalStars") / 100000)],
    ].forEach(([key, value, frac], i) => {
      const x = 490 + (i % 2) * 186;
      const y = 78 + Math.floor(i / 2) * 54;
      out.push(text(x, y, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.5 }));
      out.push(text(x, y + 22, ellipsise(value, 168, 14).text, { size: 14, family: SANS, weight: 700, fill: c.ink }));
      out.push(...caveMeter(c, x, y + 31, 160, frac, 12, 7));
    });
    return out;
  });
  return `${open(W, PRINT_ABOUT, `${name}: field notes, @${handle}, ${clean(profile.bio, "no bio")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars`)}${body.join("")}</svg>`;
}

function caveCard(spec, repo, index, variant, theme) {
  const c = caveColor(paletteOf(spec, variant, theme), variant);
  const stars = Number(repo?.stars) || 0;
  const forks = Number(repo?.forks) || 0;
  const lang = clean(repo?.language, "mixed").toUpperCase();
  const name = clean(repo?.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const date = clean(repo?.pushedAt).slice(0, 10) || "undated";
  const tint = index % 2 ? c.second : c.accent;
  const out = [
    rect(0, 0, CARD_W, PRINT_CARD_H, c.ground),
    rect(8, 8, CARD_W - 16, PRINT_CARD_H - 16, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(20, 27, `CHAMBER CARD 0${index + 1} · SURVEY`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.6 }),
    text(CARD_W - 20, 27, ellipsise(lang, 90, 4.4).text, { size: 4.4, family: MONO, fill: c.accent, spacing: 1.4, anchor: "end" }),
    line(20, 33, CARD_W - 20, 33, c.rule, 'stroke-width="0.5"'),
  ];
  // A miniature survey box: rock grid, chamber outline and its station number.
  out.push(rect(22, 44, 88, 118, c.ground, `stroke="${c.rule}" stroke-width="1"`));
  for (let gx = 44; gx < 108; gx += 22) out.push(line(gx, 45, gx, 161, c.rule, 'stroke-width="0.4" opacity="0.6"'));
  for (let gy = 64; gy < 160; gy += 22) out.push(line(23, gy, 109, gy, c.rule, 'stroke-width="0.4" opacity="0.6"'));
  out.push(path(caveBlob(66, 104, 27, caveHash(clean(repo?.name, "cave")) + 1), `fill="${mix(c.panel, tint, 0.22)}" stroke="${c.ink}" stroke-width="1.5"`));
  out.push(text(66, 107, `0${index + 1}`, { size: 9, family: SANS, weight: 700, fill: c.ink, anchor: "middle", spacing: 0.3 }));
  const tx = 126;
  const tw = CARD_W - 20 - tx;
  out.push(text(tx, 58, ellipsise(name, tw, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
  clampLines(clean(repo?.description, "no description given"), tw, 6.2, 2).forEach((row, i) => out.push(text(tx, 78 + i * 10, row, { size: 6.2, family: SANS, fill: c.ink, opacity: 0.85 })));
  out.push(line(tx, 100, CARD_W - 20, 100, c.rule, 'stroke-width="0.5"'));
  [
    ["STARS", grouped(stars), 16, 0, 96],
    ["FORKS", grouped(forks), 11, 110, 62],
    ["LAST PUSH", date, 8, 184, 82],
  ].forEach(([key, value, size, dx, maxW]) => {
    out.push(text(tx + dx, 124, ellipsise(value, maxW, size).text, { size, family: key === "LAST PUSH" ? MONO : SANS, weight: 700, fill: c.ink }));
    out.push(text(tx + dx, 135, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
  });
  out.push(text(tx, 153, "DEPTH BAR · FULL SCALE = 50,000 STARS", { size: 3.8, family: MONO, fill: c.soft, spacing: 0.9 }));
  out.push(...caveMeter(c, tx, 160, 258, Math.min(1, stars / 50000), 12, 9));
  return `${open(CARD_W, PRINT_CARD_H, `${clean(repo?.name, "a repository")}: chamber ${index + 1}, ${stars} stars, ${forks} forks, ${lang}, last push ${date}`)}${out.join("")}</svg>`;
}

function caveStrata(spec, profile, variant, theme) {
  const c = caveColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = cavePage(c, PRINT_SKILLS, "ROCK STRATA · ONE LAYER PER LANGUAGE", handle, () => {
    const out = [
      text(32, 56, "THE BAR IS THAT LANGUAGE'S REAL SHARE OF YOUR CODE · ONE CELL = 5 PERCENT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, `${all.length} LAYERS`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    langs.forEach((lang, i) => {
      const y = 82 + i * 30;
      const share = pctOf(lang, all);
      const tint = i % 2 ? c.second : c.accent;
      // The stratum sample: three bedding lines on a tinted chip.
      out.push(rect(32, y - 14, 52, 24, mix(c.panel, tint, 0.2), `stroke="${c.rule}" stroke-width="1"`));
      out.push(line(36, y - 6, 80, y - 6, tint, 'stroke-width="1.6"'));
      out.push(line(36, y + 1, 80, y + 1, c.ink, 'stroke-width="0.6" opacity="0.45"'));
      out.push(line(36, y + 8, 80, y + 8, tint, 'stroke-width="1.6" opacity="0.6"'));
      out.push(text(96, y + 2, ellipsise(clean(lang.name, "unknown").toUpperCase(), 150, 9).text, { size: 9, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 }));
      const cells = share <= 0 ? 0 : Math.max(1, Math.min(20, Math.round(share / 5)));
      for (let k = 0; k < 20; k += 1) out.push(rect(262 + k * 27, y - 6, 20, 12, k < cells ? c.accent : c.empty, 'rx="1"'));
      out.push(text(W - 32, y + 3, `${share}%`, { size: 11, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
      out.push(line(32, y + 17, W - 32, y + 17, c.rule, 'stroke-width="0.5"'));
    });
    if (!langs.length) out.push(text(32, 96, "NO STRATA SURVEYED YET", { size: 7, family: SANS, weight: 700, fill: c.soft }));
    out.push(line(32, 264, W - 32, 264, c.rule, 'stroke-width="0.6"'));
    out.push(text(32, 280, `${all.length} LANGUAGES IN THE STACK · ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_SKILLS, `${spec.label} rock strata: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

function caveLog(spec, profile, variant, theme) {
  const c = caveColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const totals = weekTotals(profile).slice(-26);
  const peakCount = totals.length ? Math.max(0, ...totals) : 0;
  const max = Math.max(1, peakCount);
  const peak = totals.length ? totals.indexOf(peakCount) : -1;
  const active = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const body = cavePage(c, PRINT_ACT, "DEPTH LOG · ONE SHAFT PER WEEK", handle, () => {
    const x0 = 48;
    const x1 = 832;
    const ceil = 104;
    const drop = 92;
    const pitch = (x1 - x0) / 26;
    const bw = 12;
    const out = [
      text(32, 56, "EACH SHAFT IS ONE WEEK'S REAL COMMIT COUNT · DEPTH FROM THE CEILING", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, totals.length ? `PEAK WEEK ${peakCount > 0 ? `W${peak + 1} · ` : ""}${peakCount} COMMITS` : "NO WEEKS ON THE LOG", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
      line(32, ceil, W - 32, ceil, c.ink, 'stroke-width="1.2"'),
    ];
    for (let hx = 40; hx <= 840; hx += 18) out.push(line(hx, ceil, hx - 4, ceil - 5, c.ink, 'stroke-width="0.6" opacity="0.5"'));
    totals.forEach((t, i) => {
      const cx = x0 + i * pitch + pitch / 2;
      const depth = t > 0 && totals.length ? Math.max(5, (t / max) * drop) : 0;
      if (depth > 0) out.push(rect((cx - bw / 2).toFixed(1), ceil, bw, depth.toFixed(1), i === peak ? c.accent : c.ink, 'rx="6"'));
      else out.push(circle(cx.toFixed(1), ceil + 4, 2, c.empty));
    });
    out.push(line(32, ceil + drop, W - 32, ceil + drop, c.rule, 'stroke-width="0.4" opacity="0.55" stroke-dasharray="4 5"'));
    out.push(text(W - 32, ceil + drop + 6, `${peakCount} COMMITS`, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.1, anchor: "end" }));
    out.push(text(48, ceil + drop + 18, "W1", { size: 4, family: MONO, fill: c.soft, spacing: 1 }));
    out.push(text(440, ceil + drop + 18, "W13", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "middle" }));
    out.push(text(832, ceil + drop + 18, "W26", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));
    [
      ["CURRENT STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["DAYS WORKED", String(active)],
      ["THIS YEAR", `${grouped(yearTotal(profile))} COMMITS`],
    ].forEach(([key, value], i) => {
      const x = 32 + i * 206;
      out.push(text(x, 246, ellipsise(value, 190, 12).text, { size: 12, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, 258, key, { size: 4, family: MONO, fill: c.soft, spacing: 1.4 }));
    });
    out.push(line(32, 268, W - 32, 268, c.rule, 'stroke-width="0.6"'));
    out.push(text(32, 282, `${grouped(yearTotal(profile))} COMMITS THIS YEAR · 26 WEEKS IN THE LOG`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_ACT, `${spec.label} depth log: 26 weeks of commits, ${peakCount} commits in the busiest week, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${active} active days, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

function caveTraverse(spec, profile, variant, theme) {
  const c = caveColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = cavePage(c, PRINT_CONNECT, "TRAVERSE CARD · HOW TO REACH THE ENTRANCE", handle, () => {
    const out = [
      text(32, 66, "SURVEY STATION", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.8 }),
      text(32, 88, ellipsise(nameOf(profile).toUpperCase(), 420, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink, spacing: 0.3 }),
      text(32, 104, ellipsise(`@${handle} · ${clean(profile.location, "unlisted")}`, 420, 5.6).text, { size: 5.6, family: MONO, fill: c.soft, spacing: 0.8 }),
      text(32, 126, ellipsise(`github.com/${handle}`, 420, 10).text, { size: 10, family: MONO, weight: 700, fill: c.accent, spacing: 0.4 }),
      text(32, 142, `LAST PUSH · ${last}`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.3 }),
    ];
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
      ["STARS", grouped(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 486 + (i % 2) * 124;
      const y = 72 + Math.floor(i / 2) * 42;
      out.push(text(x, y, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
      out.push(text(x, y + 18, ellipsise(value, 112, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink }));
    });
    // The compass rose: where the entrance sits on the sheet.
    out.push(circle(794, 88, 40, c.panel, `stroke="${c.ink}" stroke-width="1.2"`));
    out.push(circle(794, 88, 34, "none", `stroke="${c.rule}" stroke-width="0.8"`));
    out.push(...caveRose(794, 88, 30, c));
    out.push(text(794, 42, "N", { size: 4.4, family: MONO, weight: 700, fill: c.ink, anchor: "middle" }));
    out.push(text(794, 148, "ENTRANCE · SURFACE", { size: 3.9, family: MONO, fill: c.soft, spacing: 1.2, anchor: "middle" }));
    return out;
  });
  return `${open(W, PRINT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The ski trail map: runs graded by real stars on a snow slope. ----- */
export const HERO_SKI = 520;

// Waypoints for four runs, from the summit fan out to their base labels.
const SKI_RUNS = [
  [[304, 186], [252, 204], [240, 234], [192, 250], [182, 284], [136, 302], [126, 338], [80, 358], [64, 392]],
  [[308, 186], [322, 212], [296, 238], [302, 268], [258, 294], [262, 328], [220, 350], [212, 392]],
  [[312, 186], [352, 210], [338, 238], [376, 260], [350, 290], [386, 316], [352, 344], [364, 392]],
  [[316, 186], [412, 204], [436, 230], [480, 244], [464, 276], [514, 298], [496, 332], [516, 364], [518, 392]],
];

function skiColor(p, variant) {
  const light = variant === "light";
  return {
    light,
    ground: light ? "#eaf1f7" : "#0c1622",
    panel: light ? "#f9fcfe" : "#122030",
    ink: light ? "#14212e" : "#eef4fa",
    soft: light ? "#566879" : "#9db2c8",
    rule: light ? "#c4d2df" : "#24374c",
    empty: light ? "#dbe5ee" : "#1b2d40",
    accent: p?.accent || "#7dd3fc",
    second: p?.second || "#c4b5fd",
    runG: light ? "#1f9d55" : "#3ddc84",
    runB: light ? "#2563eb" : "#5aa2ff",
    runK: light ? "#111827" : "#e6eef7",
  };
}

/** Real stars set the run colour: under 5,000 green, under 20,000 blue, else black. */
const skiGrade = (stars) => (stars < 5000 ? 0 : stars < 20000 ? 1 : 2);
const SKI_GRADE_NAMES = ["GREEN CIRCLE", "BLUE SQUARE", "BLACK DIAMOND"];
const SKI_GRADE_SHORT = ["GREEN", "BLUE", "BLACK"];
const skiRunColor = (c, g) => [c.runG, c.runB, c.runK][g];

/** The ski-map difficulty mark: green circle, blue square, black diamond. */
function skiMark(c, x, y, g, s = 5) {
  const ring = `stroke="${c.panel}" stroke-width="${(s * 0.28).toFixed(1)}"`;
  if (g === 0) return [circle(x, y, Number((s * 0.82).toFixed(1)), c.runG), circle(x, y, Number((s * 0.82).toFixed(1)), "none", ring)];
  if (g === 1) {
    const d = Number((s * 1.6).toFixed(1));
    return [rect(Number((x - d / 2).toFixed(1)), Number((y - d / 2).toFixed(1)), d, d, c.runB, ring)];
  }
  return [`<polygon points="${x},${(y - s).toFixed(1)} ${(x + s * 0.82).toFixed(1)},${y} ${x},${(y + s).toFixed(1)} ${(x - s * 0.82).toFixed(1)},${y}" fill="${c.runK}" ${ring}/>`];
}

/** A smooth run through its waypoints. */
function skiPath(pts) {
  const mid = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i += 1) d += ` Q ${pts[i][0]} ${pts[i][1]} ${mid(pts[i], pts[i + 1])}`;
  const last = pts[pts.length - 1];
  return `${d} L ${last[0]} ${last[1]}`;
}

/** The snow sheet every lower panel sits on: frame and header strip. */
function skiPage(c, H, cap, handle, body) {
  const out = [
    rect(0, 0, W, H, c.ground),
    rect(10, 10, W - 20, H - 20, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(32, 32, cap, { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 32, `github.com/${handle}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    line(32, 40, W - 32, 40, c.rule, 'stroke-width="0.7"'),
  ];
  out.push(...body(c));
  return out;
}

function skiHero(spec, profile, variant, theme) {
  const c = skiColor(paletteOf(spec, variant, theme), variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const allRepos = reposOf(profile);
  const repos = allRepos.slice(0, 4);
  const ranked = [...repos].sort((a, b) => (Number(b?.stars) || 0) - (Number(a?.stars) || 0));
  const stars = num(profile, "totalStars");
  const year = yearTotal(profile);
  const followers = num(profile, "followers");
  const total = num(profile, "totalRepos") || allRepos.length;
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const maxForks = Math.max(1, ...ranked.map((r) => Number(r.forks) || 0));
  const body = [
    rect(0, 0, W, HERO_SKI, c.ground),
    rect(10, 10, W - 20, HERO_SKI - 20, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(32, 36, "SKI TRAIL MAP · RUNS GRADED BY REAL STARS", { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 36, "SHEET 1 OF 6", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.4, anchor: "end" }),
    text(32, 82, ellipsise(name.toUpperCase(), 420, 30).text, { size: 30, family: SANS, weight: 700, fill: c.ink, spacing: -0.4 }),
    text(32, 98, ellipsise(`@${handle} · ${clean(profile.location, "unlisted").toUpperCase()}`, 420, 6).text, { size: 6, family: MONO, fill: c.accent, spacing: 1.2 }),
  ];
  clampLines(clean(profile.bio, "No statement on file."), 420, 7.4, 2).forEach((row, i) => body.push(text(32, 113 + i * 10, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));

  // The ski patrol box: portrait medallion and the area facts.
  body.push(rect(540, 68, 308, 68, c.panel, `stroke="${c.rule}" stroke-width="1"`));
  body.push(circle(572, 102, 31, "none", `stroke="${c.ink}" stroke-width="0.6" stroke-dasharray="1.5 3" opacity="0.6"`));
  body.push(...printFace(profile, 572, 102, 26, "ski-face", c.ink, c.panel));
  body.push(circle(572, 102, 27.5, "none", `stroke="${c.accent}" stroke-width="1.2"`));
  body.push(text(610, 86, "SKI PATROL · PROFILE", { size: 4, family: MONO, fill: c.soft, spacing: 1.1 }));
  body.push(text(610, 102, ellipsise(`@${handle}`, 220, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink }));
  body.push(text(610, 116, ellipsise(`${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")}`.toUpperCase(), 220, 4.2).text, { size: 4.2, family: MONO, fill: c.soft, spacing: 1 }));
  body.push(text(610, 129, `${ranked.length} RUNS · ${all.length} LANGUAGES`, { size: 4, family: MONO, fill: c.soft, spacing: 1 }));

  // The mountain panel: strip key, contours, pines, runs, summit and lift.
  const mapX = 32;
  const mapY = 144;
  const mapW = 560;
  const mapH = 280;
  body.push(rect(mapX, mapY, mapW, mapH, c.panel, `stroke="${c.rule}" stroke-width="1"`));
  body.push(rect(mapX + 1, mapY + 1, mapW - 2, 21, c.panel));
  body.push(line(mapX, mapY + 22, mapX + mapW, mapY + 22, c.rule, 'stroke-width="0.7"'));
  body.push(text(44, 159.5, "TRAIL MAP · DIFFICULTY = REAL STARS", { size: 4, family: MONO, fill: c.soft, spacing: 1.1 }));
  body.push(...skiMark(c, 304, 155, 0, 4.4));
  body.push(text(314, 158, "UNDER 5,000", { size: 3.6, family: MONO, fill: c.soft, spacing: 0.5 }));
  body.push(...skiMark(c, 378, 155, 1, 4.4));
  body.push(text(388, 158, "5,000-19,999", { size: 3.6, family: MONO, fill: c.soft, spacing: 0.5 }));
  body.push(...skiMark(c, 456, 155, 2, 4.4));
  body.push(text(466, 158, "20,000+ STARS", { size: 3.6, family: MONO, fill: c.soft, spacing: 0.5 }));
  // Snow contours behind the trails.
  [196, 232, 268, 304, 340, 376].forEach((cy, i) => {
    body.push(path(`M 38 ${cy} Q ${150 + i * 6} ${cy - 12} 286 ${cy + 6} T 586 ${cy - 8}`, `fill="none" stroke="${c.rule}" stroke-width="0.6" opacity="0.75"`));
  });
  // Pine clusters.
  [[52, 210], [60, 218], [68, 212], [78, 222], [538, 356], [546, 364], [554, 354], [562, 366], [46, 362], [56, 370]].forEach(([x, y]) => {
    body.push(`<polygon points="${x},${y - 8} ${x - 3.6},${y} ${x + 3.6},${y}" fill="${c.soft}" opacity="0.55"/>`);
  });
  // One run per pinned repository, graded by its real star count.
  const lanes = ranked.map((repo, i) => ({ repo, lane: SKI_RUNS[i] || SKI_RUNS[SKI_RUNS.length - 1] }));
  lanes.forEach(({ repo, lane }) => {
    const rStars = Number(repo.stars) || 0;
    const rForks = Number(repo.forks) || 0;
    const g = skiGrade(rStars);
    const color = skiRunColor(c, g);
    const w = 2.4 + Math.min(1, rForks / maxForks) * 2.6;
    body.push(path(skiPath(lane), `fill="none" stroke="${color}" stroke-width="${w.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"`));
    const end = lane[lane.length - 1];
    body.push(circle(end[0], end[1], 2.8, color));
    const rName = clean(repo.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
    const shown = ellipsise(rName, 48, 7.5).text;
    const pw = 18 + textWidth(shown, 7.5) + 8;
    const left = Math.max(36, Math.min(mapX + mapW - 12 - pw, end[0] - pw / 2));
    body.push(rect(Number(left.toFixed(1)), 398, Number(pw.toFixed(1)), 15, c.panel, `stroke="${color}" stroke-width="1.2"`));
    body.push(...skiMark(c, Number((left + 8).toFixed(1)), 405.5, g, 3.4));
    body.push(text(Number((left + 17).toFixed(1)), 408.4, shown, { size: 7.5, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
  });
  // Summit marker, then the chairlift drawn over the runs.
  body.push(line(310, 183, 310, 169, c.ink, 'stroke-width="1.2"'));
  body.push(`<polygon points="310,169 324,173 310,177" fill="${c.accent}"/>`);
  body.push(circle(310, 183, 4.2, c.panel, `stroke="${c.ink}" stroke-width="1.4"`));
  body.push(text(330, 174, "SUMMIT", { size: 3.8, family: MONO, fill: c.soft, spacing: 1 }));
  const liftA = [574, 392];
  const liftB = [322, 186];
  const liftD = `M ${liftA[0]} ${liftA[1]} L ${liftB[0]} ${liftB[1]}`;
  body.push(path(liftD, `fill="none" stroke="${c.panel}" stroke-width="4.6"`));
  body.push(path(liftD, `fill="none" stroke="${c.accent}" stroke-width="1.6"`));
  [0.28, 0.52, 0.76].forEach((t) => {
    const tx = liftA[0] + (liftB[0] - liftA[0]) * t;
    const ty = liftA[1] + (liftB[1] - liftA[1]) * t;
    body.push(line(Number((tx - 4).toFixed(1)), Number((ty + 2.4).toFixed(1)), Number((tx + 4).toFixed(1)), Number((ty - 2.4).toFixed(1)), c.ink, 'stroke-width="1.6"'));
  });
  body.push(circle(liftA[0], liftA[1], 3, c.ink), circle(liftB[0], liftB[1], 2.4, c.ink));
  body.push(text(584, 382, "LIFT", { size: 3.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }));

  // The trail directory on the right: four runs with real numbers.
  body.push(text(612, 156, `TRAIL DIRECTORY · ${ranked.length} OF ${grouped(total)} RUNS`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.1 }));
  for (let i = 0; i < 4; i += 1) {
    const ry = 166 + i * 62;
    const repo = ranked[i];
    body.push(rect(612, ry, 236, 58, c.panel, `stroke="${c.rule}" stroke-width="1"`));
    if (!repo) {
      body.push(circle(628, ry + 29, 12, "none", `stroke="${c.rule}" stroke-width="1.2" stroke-dasharray="4 3"`));
      body.push(text(650, ry + 25, `RUN 0${i + 1} · NOT SURVEYED`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.1 }));
      body.push(text(650, ry + 39, "NO REPOSITORY PINNED", { size: 4.2, family: MONO, fill: c.soft, spacing: 0.9 }));
      continue;
    }
    const rName = clean(repo.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
    const rLang = clean(repo.language, "mixed").toUpperCase();
    const rDate = clean(repo.pushedAt).slice(0, 10) || "undated";
    const rStars = Number(repo.stars) || 0;
    const rForks = Number(repo.forks) || 0;
    const g = skiGrade(rStars);
    body.push(...skiMark(c, 630, ry + 21, g, 5.6));
    body.push(text(650, ry + 17, ellipsise(rName, 112, 10.5).text, { size: 10.5, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
    body.push(text(840, ry + 22, ellipsise(grouped(rStars), 84, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
    body.push(text(840, ry + 33, "STARS", { size: 3.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }));
    body.push(text(650, ry + 32, ellipsise(`${rLang} · ${grouped(rForks)} FORKS`, 145, 4).text, { size: 4, family: MONO, fill: c.soft, spacing: 0.8 }));
    body.push(text(650, ry + 47, `LAST PUSH ${rDate}`, { size: 3.8, family: MONO, fill: c.soft, spacing: 0.8 }));
  }

  // The title block with the real counts, and the map rule.
  const tbY = 444;
  const tbH = 58;
  body.push(rect(32, tbY, 816, tbH, c.panel, `stroke="${c.rule}" stroke-width="1.2"`));
  [
    [32, 160, "STARS", grouped(stars)],
    [192, 160, "COMMITS THIS YEAR", grouped(year)],
    [352, 160, "FOLLOWERS", grouped(followers)],
    [512, 136, "REPOSITORIES", grouped(total)],
    [648, 200, "LAST PUSH", last],
  ].forEach(([x, w, key, value]) => {
    if (x > 32) body.push(line(x, tbY, x, tbY + tbH, c.rule, 'stroke-width="0.8"'));
    body.push(text(x + 10, tbY + 16, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4 }));
    body.push(text(x + 10, tbY + 44, ellipsise(value, w - 20, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink }));
  });
  body.push(text(32, 514, "ONE RUN IS ONE PINNED REPOSITORY · DIFFICULTY = REAL STARS · RUN WIDTH = REAL FORKS · EVERY NUMBER IS FROM THE PROFILE", { size: 3.5, family: MONO, fill: c.soft, spacing: 0.75 }));
  body.push(text(W - 32, 514, `github.com/${handle}`, { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));

  const runsText = ranked.length
    ? ranked.map((r) => `${clean(r.name, "unnamed")} ${Number(r.stars) || 0} stars ${SKI_GRADE_SHORT[skiGrade(Number(r.stars) || 0)].toLowerCase()}`).join(", ")
    : "no runs";
  return `${open(W, HERO_SKI, `${name}: ski trail map, ${ranked.length} runs graded by real stars (${runsText}), ${stars} stars, ${year} commits this year, ${followers} followers, ${total} repositories, last push ${last}`)}${body.join("")}</svg>`;
}

function skiAbout(spec, profile, variant, theme) {
  const c = skiColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const name = nameOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const body = skiPage(c, PRINT_ABOUT, "SKI PATROL · WHO SETS THE TRAIL", handle, () => {
    const out = [];
    // A round trail badge: rope ring, portrait, two small pines on the ring.
    const cx = 100;
    const cy = 106;
    out.push(circle(cx, cy, 66, c.panel, `stroke="${c.ink}" stroke-width="1.2"`));
    out.push(circle(cx, cy, 61, "none", `stroke="${c.accent}" stroke-width="2.2" stroke-dasharray="3 2.4"`));
    out.push(circle(cx, cy, 52, "none", `stroke="${c.ink}" stroke-width="0.6" opacity="0.4"`));
    out.push(...printFace(profile, cx, cy, 46, "ski-face-about", c.ink, c.panel));
    out.push(circle(cx, cy, 46, "none", `stroke="${c.ink}" stroke-width="1.1"`));
    out.push(`<polygon points="${cx},${cy - 64} ${cx - 4},${cy - 56} ${cx + 4},${cy - 56}" fill="${c.second}"/>`);
    out.push(text(200, 84, ellipsise(name.toUpperCase(), 290, 17).text, { size: 17, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
    out.push(text(200, 100, ellipsise(`@${handle}`, 280, 6.2).text, { size: 6.2, family: MONO, fill: c.accent, spacing: 0.8 }));
    out.push(text(200, 114, ellipsise(`${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")}`.toUpperCase(), 290, 4.4).text, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    clampLines(clean(profile.bio, "No statement on file."), 280, 7.4, 3).forEach((row, i) => out.push(text(200, 134 + i * 11, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));
    out.push(text(200, 178, `${grouped(repos.length)} RUNS · ${all.length} LANGUAGES · ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4, family: MONO, fill: c.soft, spacing: 0.9 }));
    [
      ["FOLLOWERS", grouped(num(profile, "followers")), Math.min(1, num(profile, "followers") / 50000)],
      ["FOLLOWING", grouped(num(profile, "following")), Math.min(1, num(profile, "following") / 500)],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length), Math.min(1, (num(profile, "totalRepos") || repos.length) / 300)],
      ["STARS", grouped(num(profile, "totalStars")), Math.min(1, num(profile, "totalStars") / 100000)],
    ].forEach(([key, value, frac], i) => {
      const x = 490 + (i % 2) * 186;
      const y = 78 + Math.floor(i / 2) * 54;
      out.push(text(x, y, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.5 }));
      out.push(text(x, y + 22, ellipsise(value, 168, 14).text, { size: 14, family: SANS, weight: 700, fill: c.ink }));
      out.push(...caveMeter(c, x, y + 31, 160, frac, 12, 7));
    });
    return out;
  });
  return `${open(W, PRINT_ABOUT, `${name}: ski patrol, @${handle}, ${clean(profile.bio, "no bio")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars`)}${body.join("")}</svg>`;
}

function skiCard(spec, repo, index, variant, theme) {
  const c = skiColor(paletteOf(spec, variant, theme), variant);
  const stars = Number(repo?.stars) || 0;
  const forks = Number(repo?.forks) || 0;
  const lang = clean(repo?.language, "mixed").toUpperCase();
  const name = clean(repo?.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const date = clean(repo?.pushedAt).slice(0, 10) || "undated";
  const g = skiGrade(stars);
  const color = skiRunColor(c, g);
  const out = [
    rect(0, 0, CARD_W, PRINT_CARD_H, c.ground),
    rect(8, 8, CARD_W - 16, PRINT_CARD_H - 16, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(20, 27, `RUN 0${index + 1} · ${SKI_GRADE_NAMES[g]}`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.6 }),
    text(CARD_W - 20, 27, ellipsise(lang, 90, 4.4).text, { size: 4.4, family: MONO, fill: c.accent, spacing: 1.4, anchor: "end" }),
    line(20, 33, CARD_W - 20, 33, c.rule, 'stroke-width="0.5"'),
  ];
  // A miniature slope: contours, one run in its grade colour, the grade mark.
  out.push(rect(22, 44, 88, 118, c.panel, `stroke="${c.rule}" stroke-width="1"`));
  [62, 92, 122].forEach((cy, i) => out.push(path(`M 26 ${cy} Q 54 ${cy - 9} 80 ${cy + 2} T 106 ${cy - 4}`, `fill="none" stroke="${c.rule}" stroke-width="0.7" opacity="0.8"`)));
  out.push(path("M 64 54 C 42 72 86 88 60 104 C 40 118 84 130 64 150", `fill="none" stroke="${color}" stroke-width="3.4" stroke-linecap="round"`));
  out.push(circle(64, 54, 2, color), circle(64, 150, 2.4, color));
  out.push(...skiMark(c, 94, 148, g, 5));
  const tx = 126;
  const tw = CARD_W - 20 - tx;
  out.push(text(tx, 58, ellipsise(name, tw, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
  clampLines(clean(repo?.description, "no description given"), tw, 6.2, 2).forEach((row, i) => out.push(text(tx, 78 + i * 10, row, { size: 6.2, family: SANS, fill: c.ink, opacity: 0.85 })));
  out.push(line(tx, 100, CARD_W - 20, 100, c.rule, 'stroke-width="0.5"'));
  [
    ["STARS", grouped(stars), 16, 0, 96],
    ["FORKS", grouped(forks), 11, 110, 62],
    ["LAST PUSH", date, 8, 184, 82],
  ].forEach(([key, value, size, dx, maxW]) => {
    out.push(text(tx + dx, 124, ellipsise(value, maxW, size).text, { size, family: key === "LAST PUSH" ? MONO : SANS, weight: 700, fill: c.ink }));
    out.push(text(tx + dx, 135, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
  });
  out.push(text(tx, 153, "DIFFICULTY SCALE · FULL BAR = 50,000 STARS", { size: 3.8, family: MONO, fill: c.soft, spacing: 0.9 }));
  out.push(...caveMeter(c, tx, 160, 258, Math.min(1, stars / 50000), 12, 9));
  return `${open(CARD_W, PRINT_CARD_H, `${clean(repo?.name, "a repository")}: ski run ${index + 1}, ${SKI_GRADE_NAMES[g].toLowerCase()}, ${stars} stars, ${forks} forks, ${lang}, last push ${date}`)}${out.join("")}</svg>`;
}

function skiKey(spec, profile, variant, theme) {
  const c = skiColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = skiPage(c, PRINT_SKILLS, "TRAIL KEY · ONE SLOPE PER LANGUAGE", handle, () => {
    const out = [
      text(32, 56, "THE BAR IS THAT LANGUAGE'S REAL SHARE OF YOUR CODE · ONE CELL = 5 PERCENT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, `${all.length} SLOPES`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    langs.forEach((lang, i) => {
      const y = 82 + i * 30;
      const share = pctOf(lang, all);
      const tint = i % 2 ? c.second : c.accent;
      // The trail blaze: a small winding slope on a tinted chip.
      out.push(rect(32, y - 14, 52, 24, mix(c.panel, tint, 0.18), `stroke="${c.rule}" stroke-width="1"`));
      out.push(path(`M 38 ${y + 5} Q 48 ${y - 8} 58 ${y + 2} T 79 ${y - 5}`, `fill="none" stroke="${tint}" stroke-width="2.4" stroke-linecap="round"`));
      out.push(text(96, y + 2, ellipsise(clean(lang.name, "unknown").toUpperCase(), 150, 9).text, { size: 9, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 }));
      const cells = share <= 0 ? 0 : Math.max(1, Math.min(20, Math.round(share / 5)));
      for (let k = 0; k < 20; k += 1) out.push(rect(262 + k * 27, y - 6, 20, 12, k < cells ? c.accent : c.empty, 'rx="1"'));
      out.push(text(W - 32, y + 3, `${share}%`, { size: 11, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
      out.push(line(32, y + 17, W - 32, y + 17, c.rule, 'stroke-width="0.5"'));
    });
    if (!langs.length) out.push(text(32, 96, "NO SLOPES ON THE KEY YET", { size: 7, family: SANS, weight: 700, fill: c.soft }));
    out.push(line(32, 264, W - 32, 264, c.rule, 'stroke-width="0.6"'));
    out.push(text(32, 280, `${all.length} LANGUAGES ON THE KEY · ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_SKILLS, `${spec.label} trail key: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

function skiRidge(spec, profile, variant, theme) {
  const c = skiColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const totals = weekTotals(profile).slice(-26);
  const peakCount = totals.length ? Math.max(0, ...totals) : 0;
  const max = Math.max(1, peakCount);
  const peak = totals.length ? totals.indexOf(peakCount) : -1;
  const active = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const body = skiPage(c, PRINT_ACT, "SNOW RIDGE · ONE PEAK PER WEEK", handle, () => {
    const x0 = 48;
    const x1 = 832;
    const base = 196;
    const rise = 104;
    const pitch = (x1 - x0) / 26;
    const out = [
      text(32, 56, "THE RIDGE IS EACH WEEK'S REAL COMMIT COUNT · 26 WEEKS FROM LEFT TO RIGHT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, totals.length ? `PEAK WEEK ${peakCount > 0 ? `W${peak + 1} · ` : ""}${peakCount} COMMITS` : "NO WEEKS ON THE RIDGE", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    if (totals.length) {
      const pts = totals.map((t, i) => [Number((x0 + i * pitch).toFixed(1)), Number((base - (t > 0 ? (t / max) * rise : 0)).toFixed(1))]);
      const edge = pts.map(([x, y]) => `${x} ${y}`).join(" L ");
      out.push(path(`M ${pts[0][0]} ${base} L ${edge} L ${pts[pts.length - 1][0]} ${base} Z`, `fill="${c.panel}"`));
      out.push(path(`M ${edge}`, `fill="none" stroke="${c.accent}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`));
      pts.forEach(([x, y], i) => {
        if (i % 4 === 0) out.push(circle(x, y, 2.2, c.second));
      });
      if (peak >= 0 && peakCount > 0) {
        const [px, py] = pts[peak];
        out.push(line(px, base, px, py, c.second, 'stroke-width="0.8" stroke-dasharray="3 3" opacity="0.8"'));
        out.push(line(px, py, px, py - 12, c.ink, 'stroke-width="1.2"'));
        out.push(`<polygon points="${px},${py - 12} ${px + 12},${py - 8} ${px},${py - 4}" fill="${c.accent}"/>`);
        out.push(circle(px, py, 3.6, c.accent));
        out.push(text(px > 700 ? px : px + 16, py - 2, `${peakCount} COMMITS`, { size: 4.2, family: MONO, fill: c.ink, spacing: 0.9, anchor: px > 700 ? "end" : "start" }));
      }
    } else {
      out.push(text(440, base - 40, "NO WEEKS ON THE RIDGE", { size: 6, family: MONO, fill: c.soft, spacing: 1.4, anchor: "middle" }));
    }
    out.push(line(32, base, W - 32, base, c.rule, 'stroke-width="0.8"'));
    out.push(line(32, base - rise, W - 32, base - rise, c.rule, 'stroke-width="0.4" opacity="0.55" stroke-dasharray="4 5"'));
    out.push(text(W - 32, base - rise - 5, `${peakCount} COMMITS`, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.1, anchor: "end" }));
    out.push(text(48, base + 14, "W1", { size: 4, family: MONO, fill: c.soft, spacing: 1 }));
    out.push(text(440, base + 14, "W13", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "middle" }));
    out.push(text(832, base + 14, "W26", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));
    [
      ["CURRENT STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["DAYS WORKED", String(active)],
      ["THIS YEAR", `${grouped(yearTotal(profile))} COMMITS`],
    ].forEach(([key, value], i) => {
      const x = 32 + i * 206;
      out.push(text(x, 246, ellipsise(value, 190, 12).text, { size: 12, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, 258, key, { size: 4, family: MONO, fill: c.soft, spacing: 1.4 }));
    });
    out.push(line(32, 268, W - 32, 268, c.rule, 'stroke-width="0.6"'));
    out.push(text(32, 282, `${grouped(yearTotal(profile))} COMMITS THIS YEAR · 26 WEEKS ON THE RIDGE`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_ACT, `${spec.label} snow ridge: 26 weeks of commits, ${peakCount} commits in the busiest week, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${active} active days, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

function skiTrailhead(spec, profile, variant, theme) {
  const c = skiColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const notes = langsOf(profile).filter((l) => Number(l.percentage) > 0).length;
  const body = skiPage(c, PRINT_CONNECT, "TRAILHEAD · WHERE THE LIFT STARTS", handle, () => {
    const out = [
      text(32, 66, "TRAILHEAD", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.8 }),
      text(32, 88, ellipsise(nameOf(profile).toUpperCase(), 420, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink, spacing: 0.3 }),
      text(32, 104, ellipsise(`@${handle} · ${clean(profile.location, "unlisted")}`, 420, 5.6).text, { size: 5.6, family: MONO, fill: c.soft, spacing: 0.8 }),
      text(32, 126, ellipsise(`github.com/${handle}`, 420, 10).text, { size: 10, family: MONO, weight: 700, fill: c.accent, spacing: 0.4 }),
      text(32, 142, `LAST PUSH · ${last}`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.3 }),
    ];
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
      ["STARS", grouped(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 486 + (i % 2) * 124;
      const y = 72 + Math.floor(i / 2) * 42;
      out.push(text(x, y, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
      out.push(text(x, y + 18, ellipsise(value, 112, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink }));
    });
    // The trailhead signpost.
    out.push(line(778, 48, 778, 152, c.ink, 'stroke-width="2.4"'));
    out.push(`<polygon points="778,48 770,58 786,58" fill="${c.panel}" stroke="${c.ink}" stroke-width="1"/>`);
    out.push(rect(700, 52, 156, 28, c.panel, `stroke="${c.ink}" stroke-width="1.2"`));
    out.push(text(778, 70, "TRAILHEAD", { size: 6, family: MONO, weight: 700, fill: c.ink, spacing: 2, anchor: "middle" }));
    out.push(rect(712, 90, 132, 24, mix(c.panel, c.accent, 0.22), `stroke="${c.ink}" stroke-width="1.2"`));
    out.push(text(778, 105, ellipsise(`${repos.length} RUNS · ${notes} LANGUAGES`, 116, 4.6).text, { size: 4.6, family: MONO, fill: c.ink, spacing: 0.8, anchor: "middle" }));
    out.push(`<path d="M 760 152 Q 778 142 796 152 Z" fill="${c.panel}" stroke="${c.rule}" stroke-width="1"/>`);
    return out;
  });
  return `${open(W, PRINT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The matchbook cover: one matchbook per pinned repo on a collector's row. */
export const HERO_MATCH = 520;
const MATCH_EMBLEMS = ["FLAME", "STAR", "DIAMOND", "CHEVRON", "BOLT", "CRESCENT"];
const MATCH_W = 180;
const MATCH_H = 248;

const matchHash = (text) => {
  let h = 0;
  for (const ch of String(text || "")) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return h;
};
/** One stable cover emblem per repository name. */
const matchEmblem = (name) => matchHash(name) % MATCH_EMBLEMS.length;

function matchColor(p, variant) {
  const light = variant === "light";
  return {
    light,
    ground: light ? "#f0e6d2" : "#1a1414",
    panel: light ? "#fbf6ea" : "#241c1b",
    ink: light ? "#2a1d18" : "#f2e8d7",
    soft: light ? "#6d5a4b" : "#bda895",
    rule: light ? "#d6c5ab" : "#3f302c",
    empty: light ? "#e6d8bf" : "#332825",
    strike: light ? "#5c4634" : "#6f5745",
    accent: p?.accent || "#f472b6",
    second: p?.second || "#a78bfa",
  };
}

/** Six cover emblems, drawn around (cx, cy) in a box of radius s. */
function matchEmblemArt(kind, cx, cy, s, c, a, b) {
  const F = (v) => Number(v.toFixed(1));
  const X = (v) => F(cx + v * s);
  const Y = (v) => F(cy + v * s);
  const P = (x, y) => `${X(x)} ${Y(y)}`;
  const star = (r, fill) => {
    const pts = [];
    for (let i = 0; i < 10; i += 1) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = (i % 2 ? r * 0.42 : r) * s;
      pts.push(`${(cx + rr * Math.cos(ang)).toFixed(1)},${(cy + rr * Math.sin(ang)).toFixed(1)}`);
    }
    return `<polygon points="${pts.join(" ")}" fill="${fill}"/>`;
  };
  switch (kind) {
    case 1:
      return [star(0.95, a), circle(cx, cy, F(0.16 * s), b)];
    case 2:
      return [
        `<polygon points="${P(0, -1.02)} ${P(0.72, 0)} ${P(0, 1.02)} ${P(-0.72, 0)}" fill="${a}"/>`,
        `<polygon points="${P(0, -0.66)} ${P(0.46, 0)} ${P(0, 0.66)} ${P(-0.46, 0)}" fill="none" stroke="${b}" stroke-width="${F(0.12 * s)}"/>`,
      ];
    case 3:
      return [0, 1, 2].map((i) => path(`M ${P(-0.62, -0.7 + i * 0.58)} L ${P(0, -1.1 + i * 0.58)} L ${P(0.62, -0.7 + i * 0.58)}`, `fill="none" stroke="${i === 1 ? b : a}" stroke-width="${F(0.2 * s)}" stroke-linecap="round" stroke-linejoin="round"`));
    case 4:
      return [`<polygon points="${P(0.18, -1.0)} ${P(-0.48, 0.08)} ${P(-0.04, 0.08)} ${P(-0.2, 1.0)} ${P(0.48, -0.12)} ${P(0.06, -0.12)}" fill="${a}"/>`];
    case 5:
      return [
        path(`M ${P(0.3, -0.72)} A ${F(0.82 * s)} ${F(0.82 * s)} 0 1 0 ${P(0.3, 0.72)} A ${F(0.68 * s)} ${F(0.68 * s)} 0 1 1 ${P(0.3, -0.72)} Z`, `fill="${a}"`),
        star(0.3, b).replace(`fill="${b}"`, `fill="${b}" transform="translate(${F(0.42 * s)} ${F(0.02 * s)})"`),
      ];
    default:
      return [
        path(`M ${P(0, -1.05)} C ${P(0.55, -0.4)} ${P(0.62, 0.25)} ${P(0, 0.95)} C ${P(-0.58, 0.55)} ${P(-0.6, -0.15)} ${P(0, -1.05)} Z`, `fill="${a}"`),
        path(`M ${P(0, -0.35)} C ${P(0.26, 0.05)} ${P(0.26, 0.4)} ${P(0, 0.7)} C ${P(-0.26, 0.42)} ${P(-0.26, 0.05)} ${P(0, -0.35)} Z`, `fill="${b}"`),
      ];
  }
}

/** One closed matchbook cover in local coordinates (0,0 to 180x248), with matches peeking out. */
function matchbookArt(c, repo, index) {
  const kind = matchEmblem(repo?.name);
  const cover = index % 2 ? c.second : c.accent;
  const alt = index % 2 ? c.accent : c.second;
  const stars = Number(repo?.stars) || 0;
  const forks = Number(repo?.forks) || 0;
  const lang = clean(repo?.language, "mixed").toUpperCase();
  const name = clean(repo?.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const date = clean(repo?.pushedAt).slice(0, 10) || "undated";
  const out = [];
  // Matches peeking out above the fold.
  for (let i = 0; i < 8; i += 1) {
    const mx = 17 + i * 20.9;
    out.push(rect(mx.toFixed(1), -14, 3.4, 18, mix(c.panel, c.ink, 0.18)));
    out.push(`<ellipse cx="${mx.toFixed(1)}" cy="-13" rx="3.2" ry="4.6" fill="${i % 2 ? alt : cover}"/>`);
  }
  // The cover card.
  out.push(rect(0, 0, MATCH_W, MATCH_H, c.panel, `stroke="${c.ink}" stroke-width="1.6" rx="2"`));
  out.push(text(MATCH_W / 2, 15, "SAFETY MATCHES", { size: 3.6, family: MONO, fill: c.soft, spacing: 1.8, anchor: "middle" }));
  out.push(text(MATCH_W / 2, 36, ellipsise(name, 150, 17).text, { size: 17, family: SANS, weight: 700, fill: c.ink, spacing: 0.4, anchor: "middle" }));
  out.push(text(MATCH_W / 2, 50, ellipsise(lang, 140, 4.8).text, { size: 4.8, family: MONO, fill: cover, spacing: 1.4, anchor: "middle" }));
  // The cover emblem tile.
  out.push(rect(34, 62, 112, 74, mix(c.panel, cover, 0.22), `stroke="${c.ink}" stroke-width="1.2"`));
  out.push(rect(38, 66, 104, 66, "none", `stroke="${c.ink}" stroke-width="0.5" opacity="0.4"`));
  out.push(...matchEmblemArt(kind, 90, 99, 22, c, cover, alt));
  // Real numbers printed on the cover.
  out.push(text(MATCH_W / 2, 164, ellipsise(grouped(stars), 140, 20).text, { size: 20, family: SANS, weight: 700, fill: c.ink, anchor: "middle" }));
  out.push(text(MATCH_W / 2, 174, "STARS", { size: 3.6, family: MONO, fill: c.soft, spacing: 1.6, anchor: "middle" }));
  out.push(line(24, 180, 156, 180, c.rule, 'stroke-width="0.6"'));
  out.push(text(58, 197, ellipsise(grouped(forks), 64, 10).text, { size: 10, family: SANS, weight: 700, fill: c.ink, anchor: "middle" }));
  out.push(text(58, 206, "FORKS", { size: 3.4, family: MONO, fill: c.soft, spacing: 1.3, anchor: "middle" }));
  out.push(text(124, 197, ellipsise(date, 68, 7).text, { size: 7, family: MONO, weight: 700, fill: c.ink, anchor: "middle" }));
  out.push(text(124, 206, "LAST PUSH", { size: 3.4, family: MONO, fill: c.soft, spacing: 1.3, anchor: "middle" }));
  out.push(text(MATCH_W / 2, 221, "CLOSE COVER BEFORE STRIKING", { size: 3.2, family: MONO, fill: c.soft, spacing: 1, anchor: "middle" }));
  // Staple, then the striker band along the bottom edge.
  out.push(rect(MATCH_W / 2 - 10, 224, 20, 3.2, mix(c.ink, c.panel, 0.45), 'rx="1"'));
  out.push(rect(0, MATCH_H - 14, MATCH_W, 14, c.strike, 'rx="1"'));
  for (let i = 0; i < 16; i += 1) out.push(line(6 + i * 11.2, MATCH_H - 12, 12 + i * 11.2, MATCH_H - 2, mix(c.strike, "#ffffff", 0.28), 'stroke-width="1" opacity="0.5"'));
  return out;
}

/** The collector's sheet every lower panel sits on: frame and header strip. */
function matchPage(c, H, cap, handle, body) {
  const out = [
    rect(0, 0, W, H, c.ground),
    rect(10, 10, W - 20, H - 20, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(32, 32, cap, { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 32, `github.com/${handle}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    line(32, 40, W - 32, 40, c.rule, 'stroke-width="0.7"'),
  ];
  out.push(...body(c));
  return out;
}

function matchHero(spec, profile, variant, theme) {
  const c = matchColor(paletteOf(spec, variant, theme), variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const allRepos = reposOf(profile);
  const repos = allRepos.slice(0, 4);
  const stars = num(profile, "totalStars");
  const year = yearTotal(profile);
  const followers = num(profile, "followers");
  const total = num(profile, "totalRepos") || allRepos.length;
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const body = [
    rect(0, 0, W, HERO_MATCH, c.ground),
    rect(10, 10, W - 20, HERO_MATCH - 20, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(32, 36, "MATCHBOOK COVERS · COLLECTOR'S ROW", { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 36, "SHEET 1 OF 6", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.4, anchor: "end" }),
    text(32, 82, ellipsise(name.toUpperCase(), 420, 30).text, { size: 30, family: SANS, weight: 700, fill: c.ink, spacing: -0.4 }),
    text(32, 98, ellipsise(`@${handle} · ${clean(profile.location, "unlisted").toUpperCase()}`, 420, 6).text, { size: 6, family: MONO, fill: c.accent, spacing: 1.2 }),
  ];
  clampLines(clean(profile.bio, "No statement on file."), 420, 7.4, 2).forEach((row, i) => body.push(text(32, 113 + i * 10, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));

  // The collector box: portrait medallion and the row facts.
  body.push(rect(540, 68, 308, 68, c.panel, `stroke="${c.rule}" stroke-width="1"`));
  body.push(circle(572, 102, 31, "none", `stroke="${c.ink}" stroke-width="0.6" stroke-dasharray="1.5 3" opacity="0.6"`));
  body.push(...printFace(profile, 572, 102, 26, "match-face", c.ink, c.panel));
  body.push(circle(572, 102, 27.5, "none", `stroke="${c.accent}" stroke-width="1.2"`));
  body.push(text(610, 86, "COLLECTOR · PROFILE", { size: 4, family: MONO, fill: c.soft, spacing: 1.1 }));
  body.push(text(610, 102, ellipsise(`@${handle}`, 220, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink }));
  body.push(text(610, 116, ellipsise(`${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")}`.toUpperCase(), 220, 4.2).text, { size: 4.2, family: MONO, fill: c.soft, spacing: 1 }));
  body.push(text(610, 129, `${repos.length} MATCHBOOKS · ${all.length} LANGUAGES`, { size: 4, family: MONO, fill: c.soft, spacing: 1 }));

  // The collector's tray and the row of matchbooks.
  body.push(text(32, 147, "COLLECTOR'S ROW · ONE MATCHBOOK PER PINNED REPOSITORY", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }));
  body.push(text(W - 32, 147, "EVERY NUMBER ON EVERY COVER IS FROM THE PROFILE", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));
  body.push(rect(32, 152, 816, 280, mix(c.ground, c.panel, 0.55), `stroke="${c.rule}" stroke-width="1"`));
  body.push(rect(38, 158, 804, 268, "none", `stroke="${c.rule}" stroke-width="0.6"`));
  const xs = [40, 247, 453, 660];
  for (let i = 0; i < 4; i += 1) {
    const bx = xs[i];
    const repo = repos[i];
    if (!repo) {
      body.push(rect(bx, 178, MATCH_W, MATCH_H, "none", `stroke="${c.soft}" stroke-width="1.2" stroke-dasharray="6 5"`));
      body.push(text(bx + MATCH_W / 2, 292, `MATCHBOOK 0${i + 1}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.4, anchor: "middle" }));
      body.push(text(bx + MATCH_W / 2, 308, "NO REPOSITORY PINNED", { size: 4.4, family: MONO, fill: c.soft, spacing: 1, anchor: "middle" }));
      continue;
    }
    body.push(`<ellipse cx="${bx + 90}" cy="430" rx="84" ry="4.5" fill="${c.ink}" opacity="0.14"/>`);
    body.push(`<g transform="translate(${bx} 178)">${matchbookArt(c, repo, i).join("")}</g>`);
  }

  // The title block with the real counts.
  const tbY = 444;
  const tbH = 58;
  body.push(rect(32, tbY, 816, tbH, c.panel, `stroke="${c.rule}" stroke-width="1.2"`));
  [
    [32, 160, "STARS", grouped(stars)],
    [192, 160, "COMMITS THIS YEAR", grouped(year)],
    [352, 160, "FOLLOWERS", grouped(followers)],
    [512, 136, "REPOSITORIES", grouped(total)],
    [648, 200, "LAST PUSH", last],
  ].forEach(([x, w, key, value]) => {
    if (x > 32) body.push(line(x, tbY, x, tbY + tbH, c.rule, 'stroke-width="0.8"'));
    body.push(text(x + 10, tbY + 16, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4 }));
    body.push(text(x + 10, tbY + 44, ellipsise(value, w - 20, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink }));
  });
  body.push(text(32, 514, "ONE MATCHBOOK IS ONE PINNED REPOSITORY · EACH COVER HAS ITS OWN EMBLEM FROM THE REPOSITORY NAME", { size: 3.7, family: MONO, fill: c.soft, spacing: 0.8 }));
  body.push(text(W - 32, 514, `github.com/${handle}`, { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));

  const booksText = repos.length
    ? repos.map((r) => `${clean(r.name, "unnamed")} ${Number(r.stars) || 0} stars ${MATCH_EMBLEMS[matchEmblem(r.name)].toLowerCase()}`).join(", ")
    : "no matchbooks";
  return `${open(W, HERO_MATCH, `${name}: matchbook cover row, ${repos.length} matchbooks, one per pinned repository (${booksText}), ${stars} stars, ${year} commits this year, ${followers} followers, ${total} repositories, last push ${last}`)}${body.join("")}</svg>`;
}

function matchAbout(spec, profile, variant, theme) {
  const c = matchColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const name = nameOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const body = matchPage(c, PRINT_ABOUT, "INSIDE COVER · WHO STRIKES THE MATCH", handle, () => {
    const out = [];
    // A round match-head seal: portrait inside a ring of strike dashes.
    const cx = 100;
    const cy = 106;
    out.push(circle(cx, cy, 66, c.panel, `stroke="${c.ink}" stroke-width="1.2"`));
    out.push(circle(cx, cy, 61, "none", `stroke="${c.accent}" stroke-width="2.2" stroke-dasharray="3 2.4"`));
    out.push(circle(cx, cy, 52, "none", `stroke="${c.ink}" stroke-width="0.6" opacity="0.4"`));
    out.push(...printFace(profile, cx, cy, 46, "match-face-about", c.ink, c.panel));
    out.push(circle(cx, cy, 46, "none", `stroke="${c.ink}" stroke-width="1.1"`));
    out.push(...matchEmblemArt(0, cx, cy - 60, 5, c, c.second, c.accent));
    out.push(text(200, 84, ellipsise(name.toUpperCase(), 290, 17).text, { size: 17, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
    out.push(text(200, 100, ellipsise(`@${handle}`, 280, 6.2).text, { size: 6.2, family: MONO, fill: c.accent, spacing: 0.8 }));
    out.push(text(200, 114, ellipsise(`${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")}`.toUpperCase(), 290, 4.4).text, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    clampLines(clean(profile.bio, "No statement on file."), 280, 7.4, 3).forEach((row, i) => out.push(text(200, 134 + i * 11, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));
    out.push(text(200, 178, `${grouped(repos.length)} MATCHBOOKS · ${all.length} LANGUAGES · ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4, family: MONO, fill: c.soft, spacing: 0.9 }));
    [
      ["FOLLOWERS", grouped(num(profile, "followers")), Math.min(1, num(profile, "followers") / 50000)],
      ["FOLLOWING", grouped(num(profile, "following")), Math.min(1, num(profile, "following") / 500)],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length), Math.min(1, (num(profile, "totalRepos") || repos.length) / 300)],
      ["STARS", grouped(num(profile, "totalStars")), Math.min(1, num(profile, "totalStars") / 100000)],
    ].forEach(([key, value, frac], i) => {
      const x = 490 + (i % 2) * 186;
      const y = 78 + Math.floor(i / 2) * 54;
      out.push(text(x, y, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.5 }));
      out.push(text(x, y + 22, ellipsise(value, 168, 14).text, { size: 14, family: SANS, weight: 700, fill: c.ink }));
      out.push(...caveMeter(c, x, y + 31, 160, frac, 12, 7));
    });
    return out;
  });
  return `${open(W, PRINT_ABOUT, `${name}: inside cover, @${handle}, ${clean(profile.bio, "no bio")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars`)}${body.join("")}</svg>`;
}

function matchCard(spec, repo, index, variant, theme) {
  const c = matchColor(paletteOf(spec, variant, theme), variant);
  const stars = Number(repo?.stars) || 0;
  const forks = Number(repo?.forks) || 0;
  const lang = clean(repo?.language, "mixed").toUpperCase();
  const name = clean(repo?.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const date = clean(repo?.pushedAt).slice(0, 10) || "undated";
  const kind = matchEmblem(repo?.name);
  const out = [
    rect(0, 0, CARD_W, PRINT_CARD_H, c.ground),
    rect(8, 8, CARD_W - 16, PRINT_CARD_H - 16, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(20, 27, `MATCHBOOK 0${index + 1} · ${MATCH_EMBLEMS[kind]}`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.6 }),
    text(CARD_W - 20, 27, ellipsise(lang, 90, 4.4).text, { size: 4.4, family: MONO, fill: c.accent, spacing: 1.4, anchor: "end" }),
    line(20, 33, CARD_W - 20, 33, c.rule, 'stroke-width="0.5"'),
  ];
  // The same cover art as the hero, scaled down to a pocket size.
  out.push(`<g transform="translate(30 46) scale(0.48)">${matchbookArt(c, repo, index).join("")}</g>`);
  const tx = 132;
  const tw = CARD_W - 20 - tx;
  out.push(text(tx, 58, ellipsise(name, tw, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
  clampLines(clean(repo?.description, "no description given"), tw, 6.2, 2).forEach((row, i) => out.push(text(tx, 78 + i * 10, row, { size: 6.2, family: SANS, fill: c.ink, opacity: 0.85 })));
  out.push(line(tx, 100, CARD_W - 20, 100, c.rule, 'stroke-width="0.5"'));
  [
    ["STARS", grouped(stars), 16, 0, 96],
    ["FORKS", grouped(forks), 11, 110, 62],
    ["LAST PUSH", date, 8, 184, 82],
  ].forEach(([key, value, size, dx, maxW]) => {
    out.push(text(tx + dx, 124, ellipsise(value, maxW, size).text, { size, family: key === "LAST PUSH" ? MONO : SANS, weight: 700, fill: c.ink }));
    out.push(text(tx + dx, 135, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
  });
  out.push(text(tx, 153, "MATCH HEADS · FULL ROW = 6,000 STARS", { size: 3.8, family: MONO, fill: c.soft, spacing: 0.9 }));
  out.push(...caveMeter(c, tx, 160, 258, Math.min(1, stars / 6000), 12, 9));
  return `${open(CARD_W, PRINT_CARD_H, `${clean(repo?.name, "a repository")}: matchbook ${index + 1}, ${MATCH_EMBLEMS[kind].toLowerCase()} emblem, ${stars} stars, ${forks} forks, ${lang}, last push ${date}`)}${out.join("")}</svg>`;
}

function matchHeads(spec, profile, variant, theme) {
  const c = matchColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = matchPage(c, PRINT_SKILLS, "MATCH HEADS · ONE COLOUR PER LANGUAGE", handle, () => {
    const out = [
      text(32, 56, "THE BAR IS THAT LANGUAGE'S REAL SHARE OF YOUR CODE · ONE CELL = 5 PERCENT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, `${all.length} MATCHES`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    langs.forEach((lang, i) => {
      const y = 82 + i * 30;
      const share = pctOf(lang, all);
      const tint = i % 2 ? c.second : c.accent;
      // A single lying match: wood stick, coloured head.
      out.push(rect(32, y - 15, 52, 24, c.panel, `stroke="${c.rule}" stroke-width="1"`));
      out.push(rect(38, y - 2.2, 34, 4.4, mix(c.panel, c.ink, 0.24)));
      out.push(rect(68, y - 6, 12, 12, tint, 'rx="4"'));
      out.push(text(96, y + 2, ellipsise(clean(lang.name, "unknown").toUpperCase(), 150, 9).text, { size: 9, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 }));
      const cells = share <= 0 ? 0 : Math.max(1, Math.min(20, Math.round(share / 5)));
      for (let k = 0; k < 20; k += 1) out.push(rect(262 + k * 27, y - 6, 20, 12, k < cells ? c.accent : c.empty, 'rx="1"'));
      out.push(text(W - 32, y + 3, `${share}%`, { size: 11, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
      out.push(line(32, y + 17, W - 32, y + 17, c.rule, 'stroke-width="0.5"'));
    });
    if (!langs.length) out.push(text(32, 96, "NO MATCHES IN THE BOX YET", { size: 7, family: SANS, weight: 700, fill: c.soft }));
    out.push(line(32, 264, W - 32, 264, c.rule, 'stroke-width="0.6"'));
    out.push(text(32, 280, `${all.length} LANGUAGES IN THE BOX · ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_SKILLS, `${spec.label} match heads: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

function matchStrike(spec, profile, variant, theme) {
  const c = matchColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const totals = weekTotals(profile).slice(-26);
  const peakCount = totals.length ? Math.max(0, ...totals) : 0;
  const max = Math.max(1, peakCount);
  const peak = totals.length ? totals.indexOf(peakCount) : -1;
  const active = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const body = matchPage(c, PRINT_ACT, "STRIKE LOG · ONE MATCH PER WEEK", handle, () => {
    const x0 = 48;
    const x1 = 832;
    const base = 196;
    const pitch = (x1 - x0) / 26;
    const out = [
      text(32, 56, "EACH MATCH IS ONE WEEK'S REAL COMMIT COUNT · FLAME HEIGHT IS THAT COUNT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, totals.length ? `PEAK WEEK ${peakCount > 0 ? `W${peak + 1} · ` : ""}${peakCount} COMMITS` : "NO WEEKS ON THE LOG", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    totals.forEach((t, i) => {
      const mx = Number((x0 + i * pitch + pitch / 2).toFixed(1));
      if (t > 0 && totals.length) {
        const ratio = t / max;
        const stickH = 14 + ratio * 58;
        const top = base - stickH;
        const headY = top - 3;
        const fh = 6 + ratio * 26;
        const fb = headY - 5;
        out.push(rect(Number((mx - 2).toFixed(1)), Number(top.toFixed(1)), 4, Number(stickH.toFixed(1)), mix(c.panel, c.ink, 0.26)));
        out.push(`<ellipse cx="${mx}" cy="${Number(headY.toFixed(1))}" rx="4.2" ry="5" fill="${i === peak ? c.second : c.ink}"/>`);
        const d = `M ${mx} ${Number(fb.toFixed(1))} C ${mx + 5} ${Number((fb - fh * 0.3).toFixed(1))} ${mx + 4} ${Number((fb - fh * 0.7).toFixed(1))} ${mx} ${Number((fb - fh).toFixed(1))} C ${mx - 4} ${Number((fb - fh * 0.7).toFixed(1))} ${mx - 5} ${Number((fb - fh * 0.3).toFixed(1))} ${mx} ${Number(fb.toFixed(1))} Z`;
        out.push(path(d, `fill="${c.accent}" opacity="${i === peak ? 1 : 0.8}"`));
        if (i === peak) {
          out.push(path(`M ${mx} ${Number((fb - 3).toFixed(1))} C ${mx + 2.4} ${Number((fb - fh * 0.35).toFixed(1))} ${mx + 2} ${Number((fb - fh * 0.6).toFixed(1))} ${mx} ${Number((fb - fh * 0.76).toFixed(1))} C ${mx - 2} ${Number((fb - fh * 0.6).toFixed(1))} ${mx - 2.4} ${Number((fb - fh * 0.35).toFixed(1))} ${mx} ${Number((fb - 3).toFixed(1))} Z`, `fill="${c.second}"`));
          out.push(text(mx > 700 ? mx - 9 : mx + 9, Number((fb - fh - 4).toFixed(1)), `${peakCount} COMMITS`, { size: 4.2, family: MONO, fill: c.ink, spacing: 0.9, anchor: mx > 700 ? "end" : "start" }));
        }
      } else {
        out.push(rect(Number((mx - 2).toFixed(1)), base - 12, 4, 12, mix(c.panel, c.ink, 0.26)));
        out.push(circle(mx, base - 15, 2.6, c.empty));
      }
    });
    out.push(line(32, base, W - 32, base, c.rule, 'stroke-width="0.8"'));
    out.push(text(48, base + 14, "W1", { size: 4, family: MONO, fill: c.soft, spacing: 1 }));
    out.push(text(440, base + 14, "W13", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "middle" }));
    out.push(text(832, base + 14, "W26", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));
    [
      ["CURRENT STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["DAYS WORKED", String(active)],
      ["THIS YEAR", `${grouped(yearTotal(profile))} COMMITS`],
    ].forEach(([key, value], i) => {
      const x = 32 + i * 206;
      out.push(text(x, 246, ellipsise(value, 190, 12).text, { size: 12, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, 258, key, { size: 4, family: MONO, fill: c.soft, spacing: 1.4 }));
    });
    out.push(line(32, 268, W - 32, 268, c.rule, 'stroke-width="0.6"'));
    out.push(text(32, 282, `${grouped(yearTotal(profile))} COMMITS THIS YEAR · 26 WEEKS ON THE STRIKE LOG`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_ACT, `${spec.label} strike log: 26 weeks of commits, ${peakCount} commits in the busiest week, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${active} active days, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

function matchStrip(spec, profile, variant, theme) {
  const c = matchColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = matchPage(c, PRINT_CONNECT, "STRIKE STRIP · WHERE TO FIND THE BOX", handle, () => {
    const out = [
      text(32, 66, "THE BOX", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.8 }),
      text(32, 88, ellipsise(nameOf(profile).toUpperCase(), 420, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink, spacing: 0.3 }),
      text(32, 104, ellipsise(`@${handle} · ${clean(profile.location, "unlisted")}`, 420, 5.6).text, { size: 5.6, family: MONO, fill: c.soft, spacing: 0.8 }),
      text(32, 126, ellipsise(`github.com/${handle}`, 420, 10).text, { size: 10, family: MONO, weight: 700, fill: c.accent, spacing: 0.4 }),
      text(32, 142, `LAST PUSH · ${last}`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.3 }),
    ];
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
      ["STARS", grouped(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 486 + (i % 2) * 124;
      const y = 72 + Math.floor(i / 2) * 42;
      out.push(text(x, y, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
      out.push(text(x, y + 18, ellipsise(value, 112, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink }));
    });
    // The top matchbook of the box, scaled to fit the strip.
    if (repos.length) {
      out.push(`<g transform="translate(748 62) scale(0.34)">${matchbookArt(c, repos[0], 0).join("")}</g>`);
      out.push(text(778, 157, "TOP MATCHBOOK", { size: 3.7, family: MONO, fill: c.soft, spacing: 1.1, anchor: "middle" }));
    } else {
      out.push(rect(748, 62, 62, 84, "none", `stroke="${c.soft}" stroke-width="1.2" stroke-dasharray="4 3"`));
      out.push(text(779, 106, "NO BOX", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2, anchor: "middle" }));
    }
    return out;
  });
  return `${open(W, PRINT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The fire lookout logbook: sightings plotted on a tower map. -------- */
export const HERO_LOOKOUT = 520;

// Bearings in degrees clockwise from north, one per pinned repository.
const LOOKOUT_BEARINGS = [-64, -22, 28, 66];
const LOOKOUT_DIR = (deg) => {
  const a = (deg * Math.PI) / 180;
  return [Math.sin(a), -Math.cos(a)];
};
const lookoutBearing = (index) => (360 + LOOKOUT_BEARINGS[index % LOOKOUT_BEARINGS.length]) % 360;

function lookoutColor(p, variant) {
  const light = variant === "light";
  return {
    light,
    ground: light ? "#efe5cf" : "#121612",
    panel: light ? "#faf4e4" : "#1b231c",
    ink: light ? "#241c14" : "#f2ecdd",
    soft: light ? "#6b5b46" : "#a9b5a3",
    rule: light ? "#d2c2a5" : "#344035",
    empty: light ? "#e2d5bb" : "#283229",
    ridge: light ? "#c4b393" : "#3d4b40",
    fire: light ? "#c2410c" : "#fb923c",
    accent: p?.accent || "#f59e0b",
    second: p?.second || "#fcd34d",
  };
}

/** A flat lookout tower: legs, a glazed cab, a roof and a pennant. */
function lookoutTower(cx, baseY, s, c) {
  const F = (v) => Number(v.toFixed(1));
  const out = [];
  const legT = baseY - 22 * s;
  out.push(line(F(cx - 6 * s), F(legT), F(cx - 10 * s), F(baseY), c.ink, `stroke-width="${F(1.6 * s)}"`));
  out.push(line(F(cx + 6 * s), F(legT), F(cx + 10 * s), F(baseY), c.ink, `stroke-width="${F(1.6 * s)}"`));
  out.push(line(F(cx - 8 * s), F(baseY - 10 * s), F(cx + 8 * s), F(baseY - 10 * s), c.ink, `stroke-width="${F(1 * s)}"`));
  out.push(line(F(cx - 8 * s), F(baseY - 10 * s), F(cx + 10 * s), F(baseY), c.ink, 'stroke-width="0.9"'));
  out.push(line(F(cx + 8 * s), F(baseY - 10 * s), F(cx - 10 * s), F(baseY), c.ink, 'stroke-width="0.9"'));
  out.push(rect(F(cx - 13 * s), F(baseY - 38 * s), F(26 * s), F(16 * s), c.panel, `stroke="${c.ink}" stroke-width="${F(1.3 * s)}"`));
  out.push(rect(F(cx - 9 * s), F(baseY - 34 * s), F(18 * s), F(7 * s), c.fire));
  out.push(`<polygon points="${F(cx)},${F(baseY - 48 * s)} ${F(cx - 17 * s)},${F(baseY - 38 * s)} ${F(cx + 17 * s)},${F(baseY - 38 * s)}" fill="${c.fire}"/>`);
  out.push(line(F(cx), F(baseY - 48 * s), F(cx), F(baseY - 58 * s), c.ink, `stroke-width="${F(1.2 * s)}"`));
  out.push(`<polygon points="${F(cx)},${F(baseY - 58 * s)} ${F(cx + 10 * s)},${F(baseY - 54 * s)} ${F(cx)},${F(baseY - 50 * s)}" fill="${c.second}"/>`);
  return out;
}

/** A sighting plume: a fire dot with two short smoke strokes. */
function lookoutPlume(x, y, c, s = 1) {
  const F = (v) => Number(v.toFixed(1));
  return [
    circle(F(x), F(y), F(3.4 * s), c.fire),
    path(`M ${F(x - 2.4 * s)} ${F(y - 3 * s)} L ${F(x - 4.6 * s)} ${F(y - 7.4 * s)}`, `fill="none" stroke="${c.second}" stroke-width="${F(1.6 * s)}" stroke-linecap="round"`),
    path(`M ${F(x + 1.4 * s)} ${F(y - 3.4 * s)} L ${F(x + 2.6 * s)} ${F(y - 8.4 * s)}`, `fill="none" stroke="${c.fire}" stroke-width="${F(1.4 * s)}" stroke-linecap="round"`),
  ];
}

/** The logbook sheet every lower panel sits on: frame and header strip. */
function lookoutPage(c, H, cap, handle, body) {
  const out = [
    rect(0, 0, W, H, c.ground),
    rect(10, 10, W - 20, H - 20, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(32, 32, cap, { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 32, `github.com/${handle}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    line(32, 40, W - 32, 40, c.rule, 'stroke-width="0.7"'),
  ];
  out.push(...body(c));
  return out;
}

function lookoutHero(spec, profile, variant, theme) {
  const c = lookoutColor(paletteOf(spec, variant, theme), variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const allRepos = reposOf(profile);
  const repos = allRepos.slice(0, 4);
  const stars = num(profile, "totalStars");
  const year = yearTotal(profile);
  const followers = num(profile, "followers");
  const total = num(profile, "totalRepos") || allRepos.length;
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const body = [
    rect(0, 0, W, HERO_LOOKOUT, c.ground),
    rect(10, 10, W - 20, HERO_LOOKOUT - 20, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(32, 36, "FIRE LOOKOUT LOGBOOK · SPOTTER TOWER & SIGHTING MAP", { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 36, "SHEET 1 OF 6", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.4, anchor: "end" }),
    text(32, 82, ellipsise(name.toUpperCase(), 420, 30).text, { size: 30, family: SANS, weight: 700, fill: c.ink, spacing: -0.4 }),
    text(32, 98, ellipsise(`@${handle} · ${clean(profile.location, "unlisted").toUpperCase()}`, 420, 6).text, { size: 6, family: MONO, fill: c.accent, spacing: 1.2 }),
  ];
  clampLines(clean(profile.bio, "No statement on file."), 420, 7.4, 2).forEach((row, i) => body.push(text(32, 113 + i * 10, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));

  // The station box: portrait medallion and the watch facts.
  body.push(rect(540, 68, 308, 68, c.panel, `stroke="${c.rule}" stroke-width="1"`));
  body.push(circle(572, 102, 31, "none", `stroke="${c.ink}" stroke-width="0.6" stroke-dasharray="1.5 3" opacity="0.6"`));
  body.push(...printFace(profile, 572, 102, 26, "lookout-face", c.ink, c.panel));
  body.push(circle(572, 102, 27.5, "none", `stroke="${c.accent}" stroke-width="1.2"`));
  body.push(text(610, 86, "LOOKOUT STATION · PROFILE", { size: 4, family: MONO, fill: c.soft, spacing: 1.1 }));
  body.push(text(610, 102, ellipsise(`@${handle}`, 220, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink }));
  body.push(text(610, 116, ellipsise(`${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")}`.toUpperCase(), 220, 4.2).text, { size: 4.2, family: MONO, fill: c.soft, spacing: 1 }));
  body.push(text(610, 129, `${repos.length} SIGHTINGS · ${all.length} LANGUAGES`, { size: 4, family: MONO, fill: c.soft, spacing: 1 }));

  // The sighting map: strip key, contours, compass ring, rays and the tower.
  const mapX = 32;
  const mapY = 144;
  const mapW = 560;
  const mapH = 280;
  const cx = 300;
  const cy = 294;
  body.push(rect(mapX, mapY, mapW, mapH, c.panel, `stroke="${c.rule}" stroke-width="1"`));
  body.push(rect(mapX + 1, mapY + 1, mapW - 2, 21, c.panel));
  body.push(line(mapX, mapY + 22, mapX + mapW, mapY + 22, c.rule, 'stroke-width="0.7"'));
  body.push(text(44, 159.5, "SIGHTING MAP · BEARING FROM THE TOWER", { size: 4, family: MONO, fill: c.soft, spacing: 1.1 }));
  body.push(text(mapX + mapW - 12, 159.5, "NORTH UP · RINGS = 5,000 STARS", { size: 4, family: MONO, fill: c.soft, spacing: 1.1, anchor: "end" }));
  [[196, 22], [224, 16], [252, 24], [280, 14], [308, 22], [336, 18], [364, 24], [392, 16]].forEach(([yy, amp], i) => {
    body.push(path(`M 38 ${yy} Q ${150 + i * 6} ${yy - amp} 300 ${yy + amp * 0.4} T 586 ${yy - amp * 0.5}`, `fill="none" stroke="${c.ridge}" stroke-width="0.6" opacity="0.7"`));
  });
  [30, 60, 90, 120].forEach((r) => body.push(circle(cx, cy, r, "none", `stroke="${c.rule}" stroke-width="0.6"`)));
  for (let a = 0; a < 360; a += 15) {
    const [dx, dy] = LOOKOUT_DIR(a);
    const major = a % 90 === 0;
    body.push(line(Number((cx + dx * 121).toFixed(1)), Number((cy + dy * 121).toFixed(1)), Number((cx + dx * (major ? 127 : 124)).toFixed(1)), Number((cy + dy * (major ? 127 : 124)).toFixed(1)), major ? c.ink : c.soft, `stroke-width="${major ? 1.2 : 0.6}"`));
  }
  [[0, "N"], [90, "E"], [180, "S"], [270, "W"]].forEach(([a, ch]) => {
    const [dx, dy] = LOOKOUT_DIR(a);
    body.push(text(Number((cx + dx * 109).toFixed(1)), Number((cy + dy * 109 + 1.6).toFixed(1)), ch, { size: 4.4, family: MONO, weight: 700, fill: c.soft, anchor: "middle" }));
  });
  [30, 60, 90, 120].forEach((r, i) => {
    const px = cx - r * 0.707;
    const py = cy + r * 0.707;
    body.push(text(Number((px - 2).toFixed(1)), Number((py + 1.4).toFixed(1)), `${(i + 1) * 5}K`, { size: 3.6, family: MONO, fill: c.soft, spacing: 0.6, anchor: "end" }));
  });
  // One ray per pinned repository: length from real stars, width from real forks.
  repos.forEach((repo, i) => {
    const rStars = Number(repo.stars) || 0;
    const rForks = Number(repo.forks) || 0;
    const deg = LOOKOUT_BEARINGS[i];
    const r = Math.max(30, Math.min(117, (rStars / 5000) * 30));
    const [dx, dy] = LOOKOUT_DIR(deg);
    const ex = Number((cx + dx * r).toFixed(1));
    const ey = Number((cy + dy * r).toFixed(1));
    const w = 1.4 + Math.min(1, rForks / 3000) * 2.4;
    body.push(line(cx, cy, ex, ey, c.accent, `stroke-width="${w.toFixed(1)}" stroke-linecap="round"`));
    body.push(...lookoutPlume(ex, ey, c, 1));
    body.push(circle(ex, ey, 9, c.panel, `stroke="${c.fire}" stroke-width="1.2"`));
    body.push(text(ex, Number((ey + 2.4).toFixed(1)), `0${i + 1}`, { size: 6.4, family: MONO, weight: 700, fill: c.fire, anchor: "middle" }));
  });
  body.push(...lookoutTower(cx, cy + 12, 1, c));
  body.push(text(44, 403, "SPOTTER TOWER AT CENTRE · ONE RAY PER PINNED REPOSITORY", { size: 3.7, family: MONO, fill: c.soft, spacing: 0.8 }));
  body.push(text(44, 414, "RAY LENGTH = REAL STARS · RAY WIDTH = REAL FORKS · MARKER 01-04 = LOG ROW", { size: 3.7, family: MONO, fill: c.soft, spacing: 0.8 }));

  // The sighting log on the right: four entries with real numbers.
  body.push(text(612, 156, `SIGHTING LOG · ${repos.length} OF ${grouped(total)} SIGHTINGS`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.1 }));
  for (let i = 0; i < 4; i += 1) {
    const ry = 166 + i * 62;
    const repo = repos[i];
    body.push(rect(612, ry, 236, 58, c.panel, `stroke="${c.rule}" stroke-width="1"`));
    if (!repo) {
      body.push(circle(631, ry + 29, 12, "none", `stroke="${c.rule}" stroke-width="1.2" stroke-dasharray="4 3"`));
      body.push(text(650, ry + 25, `SIGHTING 0${i + 1} · NO REPORT`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.1 }));
      body.push(text(650, ry + 39, "NO REPOSITORY PINNED", { size: 4.2, family: MONO, fill: c.soft, spacing: 0.9 }));
      continue;
    }
    const rName = clean(repo.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
    const rLang = clean(repo.language, "mixed").toUpperCase();
    const rDate = clean(repo.pushedAt).slice(0, 10) || "undated";
    const rStars = Number(repo.stars) || 0;
    const rForks = Number(repo.forks) || 0;
    body.push(circle(631, ry + 21, 9, "none", `stroke="${c.fire}" stroke-width="1.2"`));
    body.push(text(631, ry + 23.4, `0${i + 1}`, { size: 6.4, family: MONO, weight: 700, fill: c.fire, anchor: "middle" }));
    body.push(text(650, ry + 17, ellipsise(rName, 112, 10.5).text, { size: 10.5, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
    body.push(text(840, ry + 22, ellipsise(grouped(rStars), 84, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
    body.push(text(840, ry + 33, "STARS", { size: 3.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }));
    body.push(text(650, ry + 32, ellipsise(`${rLang} · ${grouped(rForks)} FORKS`, 145, 4).text, { size: 4, family: MONO, fill: c.soft, spacing: 0.8 }));
    body.push(text(650, ry + 47, `BEARING ${lookoutBearing(i)}\u00b0 · LAST PUSH ${rDate}`, { size: 3.8, family: MONO, fill: c.soft, spacing: 0.8 }));
  }

  // The title block with the real counts, and the map rule.
  const tbY = 444;
  const tbH = 58;
  body.push(rect(32, tbY, 816, tbH, c.panel, `stroke="${c.rule}" stroke-width="1.2"`));
  [
    [32, 160, "STARS", grouped(stars)],
    [192, 160, "COMMITS THIS YEAR", grouped(year)],
    [352, 160, "FOLLOWERS", grouped(followers)],
    [512, 136, "REPOSITORIES", grouped(total)],
    [648, 200, "LAST PUSH", last],
  ].forEach(([x, w, key, value]) => {
    if (x > 32) body.push(line(x, tbY, x, tbY + tbH, c.rule, 'stroke-width="0.8"'));
    body.push(text(x + 10, tbY + 16, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4 }));
    body.push(text(x + 10, tbY + 44, ellipsise(value, w - 20, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink }));
  });
  body.push(text(32, 514, "ONE SIGHTING IS ONE PINNED REPOSITORY · RAY LENGTH = REAL STARS · RAY WIDTH = REAL FORKS · EVERY NUMBER IS FROM THE PROFILE", { size: 3.5, family: MONO, fill: c.soft, spacing: 0.75 }));
  body.push(text(W - 32, 514, `github.com/${handle}`, { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));

  const sightingsText = repos.length
    ? repos.map((r, i) => `${clean(r.name, "unnamed")} ${Number(r.stars) || 0} stars at bearing ${lookoutBearing(i)} degrees`).join(", ")
    : "no sightings";
  return `${open(W, HERO_LOOKOUT, `${name}: fire lookout logbook, ${repos.length} sightings on the tower map (${sightingsText}), ${stars} stars, ${year} commits this year, ${followers} followers, ${total} repositories, last push ${last}`)}${body.join("")}</svg>`;
}

function lookoutAbout(spec, profile, variant, theme) {
  const c = lookoutColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const name = nameOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const body = lookoutPage(c, PRINT_ABOUT, "STATION ROSTER · WHO KEEPS THE WATCH", handle, () => {
    const out = [];
    // A firefinder ring: compass ticks around the portrait, a pennant on top.
    const cx = 100;
    const cy = 106;
    out.push(circle(cx, cy, 66, c.panel, `stroke="${c.ink}" stroke-width="1.2"`));
    out.push(circle(cx, cy, 61, "none", `stroke="${c.accent}" stroke-width="2.2" stroke-dasharray="3 2.4"`));
    out.push(circle(cx, cy, 52, "none", `stroke="${c.ink}" stroke-width="0.6" opacity="0.4"`));
    for (let a = 0; a < 360; a += 45) {
      const [dx, dy] = LOOKOUT_DIR(a);
      const major = a % 90 === 0;
      out.push(line(Number((cx + dx * (major ? 54 : 56)).toFixed(1)), Number((cy + dy * (major ? 54 : 56)).toFixed(1)), Number((cx + dx * 60).toFixed(1)), Number((cy + dy * 60).toFixed(1)), major ? c.fire : c.soft, `stroke-width="${major ? 1.6 : 0.8}"`));
    }
    out.push(...printFace(profile, cx, cy, 46, "lookout-face-about", c.ink, c.panel));
    out.push(circle(cx, cy, 46, "none", `stroke="${c.ink}" stroke-width="1.1"`));
    out.push(`<polygon points="${cx},${cy - 64} ${cx - 4},${cy - 56} ${cx + 4},${cy - 56}" fill="${c.second}"/>`);
    out.push(text(200, 84, ellipsise(name.toUpperCase(), 290, 17).text, { size: 17, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
    out.push(text(200, 100, ellipsise(`@${handle}`, 280, 6.2).text, { size: 6.2, family: MONO, fill: c.accent, spacing: 0.8 }));
    out.push(text(200, 114, ellipsise(`${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")}`.toUpperCase(), 290, 4.4).text, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    clampLines(clean(profile.bio, "No statement on file."), 280, 7.4, 3).forEach((row, i) => out.push(text(200, 134 + i * 11, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));
    out.push(text(200, 178, `${grouped(repos.length)} SIGHTINGS · ${all.length} LANGUAGES · ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4, family: MONO, fill: c.soft, spacing: 0.9 }));
    [
      ["FOLLOWERS", grouped(num(profile, "followers")), Math.min(1, num(profile, "followers") / 50000)],
      ["FOLLOWING", grouped(num(profile, "following")), Math.min(1, num(profile, "following") / 500)],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length), Math.min(1, (num(profile, "totalRepos") || repos.length) / 300)],
      ["STARS", grouped(num(profile, "totalStars")), Math.min(1, num(profile, "totalStars") / 100000)],
    ].forEach(([key, value, frac], i) => {
      const x = 490 + (i % 2) * 186;
      const y = 78 + Math.floor(i / 2) * 54;
      out.push(text(x, y, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.5 }));
      out.push(text(x, y + 22, ellipsise(value, 168, 14).text, { size: 14, family: SANS, weight: 700, fill: c.ink }));
      out.push(...caveMeter(c, x, y + 31, 160, frac, 12, 7));
    });
    return out;
  });
  return `${open(W, PRINT_ABOUT, `${name}: station roster, @${handle}, ${clean(profile.bio, "no bio")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars`)}${body.join("")}</svg>`;
}

function lookoutCard(spec, repo, index, variant, theme) {
  const c = lookoutColor(paletteOf(spec, variant, theme), variant);
  const stars = Number(repo?.stars) || 0;
  const forks = Number(repo?.forks) || 0;
  const lang = clean(repo?.language, "mixed").toUpperCase();
  const name = clean(repo?.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const date = clean(repo?.pushedAt).slice(0, 10) || "undated";
  const deg = lookoutBearing(index);
  const out = [
    rect(0, 0, CARD_W, PRINT_CARD_H, c.ground),
    rect(8, 8, CARD_W - 16, PRINT_CARD_H - 16, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(20, 27, `SIGHTING 0${index + 1} · BEARING ${deg}\u00b0`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.6 }),
    text(CARD_W - 20, 27, ellipsise(lang, 90, 4.4).text, { size: 4.4, family: MONO, fill: c.accent, spacing: 1.4, anchor: "end" }),
    line(20, 33, CARD_W - 20, 33, c.rule, 'stroke-width="0.5"'),
  ];
  // A pocket sighting dial: range rings, one bearing ray and a plume.
  const dcx = 66;
  const dcy = 104;
  out.push(rect(22, 44, 88, 118, c.panel, `stroke="${c.rule}" stroke-width="1"`));
  [16, 28, 40].forEach((r) => out.push(circle(dcx, dcy, r, "none", `stroke="${c.rule}" stroke-width="0.6"`)));
  for (let a = 0; a < 360; a += 45) {
    const [dx, dy] = LOOKOUT_DIR(a);
    out.push(line(Number((dcx + dx * 42).toFixed(1)), Number((dcy + dy * 42).toFixed(1)), Number((dcx + dx * 46).toFixed(1)), Number((dcy + dy * 46).toFixed(1)), c.soft, 'stroke-width="0.8"'));
  }
  const r = 10 + Math.min(1, stars / 50000) * 30;
  const [dx, dy] = LOOKOUT_DIR(deg);
  const ex = Number((dcx + dx * r).toFixed(1));
  const ey = Number((dcy + dy * r).toFixed(1));
  out.push(line(dcx, dcy, ex, ey, c.accent, `stroke-width="${(1.4 + Math.min(1, forks / 3000) * 2.2).toFixed(1)}" stroke-linecap="round"`));
  out.push(...lookoutPlume(ex, ey, c, 0.9));
  out.push(rect(dcx - 4, dcy - 6, 8, 7, c.panel, `stroke="${c.ink}" stroke-width="0.9"`));
  out.push(`<polygon points="${dcx - 6},${dcy - 6} ${dcx},${dcy - 11} ${dcx + 6},${dcy - 6}" fill="${c.fire}"/>`);
  out.push(line(dcx, dcy - 11, dcx, dcy - 15, c.ink, 'stroke-width="0.8"'));
  const tx = 126;
  const tw = CARD_W - 20 - tx;
  out.push(text(tx, 58, ellipsise(name, tw, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
  clampLines(clean(repo?.description, "no description given"), tw, 6.2, 2).forEach((row, i) => out.push(text(tx, 78 + i * 10, row, { size: 6.2, family: SANS, fill: c.ink, opacity: 0.85 })));
  out.push(line(tx, 100, CARD_W - 20, 100, c.rule, 'stroke-width="0.5"'));
  [
    ["STARS", grouped(stars), 16, 0, 96],
    ["FORKS", grouped(forks), 11, 110, 62],
    ["LAST PUSH", date, 8, 184, 82],
  ].forEach(([key, value, size, dx2, maxW]) => {
    out.push(text(tx + dx2, 124, ellipsise(value, maxW, size).text, { size, family: key === "LAST PUSH" ? MONO : SANS, weight: 700, fill: c.ink }));
    out.push(text(tx + dx2, 135, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
  });
  out.push(text(tx, 153, "SIGHTING DIAL · FULL DIAL & BAR = 50,000 STARS", { size: 3.8, family: MONO, fill: c.soft, spacing: 0.9 }));
  out.push(...caveMeter(c, tx, 160, 258, Math.min(1, stars / 50000), 12, 9));
  return `${open(CARD_W, PRINT_CARD_H, `${clean(repo?.name, "a repository")}: sighting ${index + 1}, bearing ${deg} degrees, ${stars} stars, ${forks} forks, ${lang}, last push ${date}`)}${out.join("")}</svg>`;
}

function lookoutKey(spec, profile, variant, theme) {
  const c = lookoutColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = lookoutPage(c, PRINT_SKILLS, "FIRELINE KEY · ONE LANGUAGE PER SIGNAL", handle, () => {
    const out = [
      text(32, 56, "THE BAR IS THAT LANGUAGE'S REAL SHARE OF YOUR CODE · ONE CELL = 5 PERCENT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, `${all.length} LANGUAGES`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    langs.forEach((lang, i) => {
      const y = 82 + i * 30;
      const share = pctOf(lang, all);
      const tint = i % 2 ? c.second : c.accent;
      // A signal pennant on a pole, one per language.
      out.push(rect(32, y - 14, 52, 24, mix(c.panel, tint, 0.18), `stroke="${c.rule}" stroke-width="1"`));
      out.push(line(48, y - 10, 48, y + 6, c.ink, 'stroke-width="1.4"'));
      out.push(`<polygon points="48,${y - 10} 74,${y - 4} 48,${y + 2}" fill="${tint}"/>`);
      out.push(text(96, y + 2, ellipsise(clean(lang.name, "unknown").toUpperCase(), 150, 9).text, { size: 9, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 }));
      const cells = share <= 0 ? 0 : Math.max(1, Math.min(20, Math.round(share / 5)));
      for (let k = 0; k < 20; k += 1) out.push(rect(262 + k * 27, y - 6, 20, 12, k < cells ? c.accent : c.empty, 'rx="1"'));
      out.push(text(W - 32, y + 3, `${share}%`, { size: 11, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
      out.push(line(32, y + 17, W - 32, y + 17, c.rule, 'stroke-width="0.5"'));
    });
    if (!langs.length) out.push(text(32, 96, "NO SIGNALS ON THE FIRELINE YET", { size: 7, family: SANS, weight: 700, fill: c.soft }));
    out.push(line(32, 264, W - 32, 264, c.rule, 'stroke-width="0.6"'));
    out.push(text(32, 280, `${all.length} LANGUAGES ON THE KEY · ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_SKILLS, `${spec.label} fireline key: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

function lookoutWatch(spec, profile, variant, theme) {
  const c = lookoutColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const totals = weekTotals(profile).slice(-26);
  const peakCount = totals.length ? Math.max(0, ...totals) : 0;
  const max = Math.max(1, peakCount);
  const peak = totals.length ? totals.indexOf(peakCount) : -1;
  const active = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const body = lookoutPage(c, PRINT_ACT, "WATCH LOG · ONE BAR PER WEEK", handle, () => {
    const x0 = 48;
    const x1 = 832;
    const base = 196;
    const rise = 104;
    const pitch = (x1 - x0) / 26;
    const out = [
      text(32, 56, "EACH BAR IS ONE WEEK'S REAL COMMIT COUNT · 26 WEEKS FROM LEFT TO RIGHT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, totals.length ? `PEAK WEEK ${peakCount > 0 ? `W${peak + 1} · ` : ""}${peakCount} COMMITS` : "NO WEEKS IN THE LOG", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    totals.forEach((t, i) => {
      const bx = Number((x0 + i * pitch + pitch * 0.22).toFixed(1));
      const bw = Number((pitch * 0.56).toFixed(1));
      if (t > 0) {
        const bh = Math.max(4, (t / max) * rise);
        out.push(rect(bx, Number((base - bh).toFixed(1)), bw, Number(bh.toFixed(1)), i === peak ? c.second : c.accent, `opacity="${i === peak ? 1 : 0.72}"`));
        if (i === peak) {
          out.push(circle(Number((bx + bw / 2).toFixed(1)), Number((base - bh - 6).toFixed(1)), 3, c.fire));
          out.push(text(Number((bx + bw / 2 + (peak > 21 ? -8 : 8)).toFixed(1)), Number((base - bh - 3).toFixed(1)), `${peakCount} COMMITS`, { size: 4.2, family: MONO, fill: c.ink, spacing: 0.9, anchor: peak > 21 ? "end" : "start" }));
        }
      } else {
        out.push(rect(bx, base - 3, bw, 3, c.empty));
      }
    });
    out.push(line(32, base, W - 32, base, c.rule, 'stroke-width="0.8"'));
    out.push(line(32, base - rise, W - 32, base - rise, c.rule, 'stroke-width="0.4" opacity="0.55" stroke-dasharray="4 5"'));
    out.push(text(48, base + 14, "W1", { size: 4, family: MONO, fill: c.soft, spacing: 1 }));
    out.push(text(440, base + 14, "W13", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "middle" }));
    out.push(text(832, base + 14, "W26", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));
    [
      ["CURRENT STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["DAYS WORKED", String(active)],
      ["THIS YEAR", `${grouped(yearTotal(profile))} COMMITS`],
    ].forEach(([key, value], i) => {
      const x = 32 + i * 206;
      out.push(text(x, 246, ellipsise(value, 190, 12).text, { size: 12, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, 258, key, { size: 4, family: MONO, fill: c.soft, spacing: 1.4 }));
    });
    out.push(line(32, 268, W - 32, 268, c.rule, 'stroke-width="0.6"'));
    out.push(text(32, 282, `${grouped(yearTotal(profile))} COMMITS THIS YEAR · 26 WEEKS IN THE WATCH LOG`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_ACT, `${spec.label} watch log: 26 weeks of commits, ${peakCount} commits in the busiest week, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${active} active days, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

function lookoutConnect(spec, profile, variant, theme) {
  const c = lookoutColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const notes = langsOf(profile).filter((l) => Number(l.percentage) > 0).length;
  const body = lookoutPage(c, PRINT_CONNECT, "LOOKOUT GATE · WHERE TO FIND THE TOWER", handle, () => {
    const out = [
      text(32, 66, "THE TOWER", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.8 }),
      text(32, 88, ellipsise(nameOf(profile).toUpperCase(), 420, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink, spacing: 0.3 }),
      text(32, 104, ellipsise(`@${handle} · ${clean(profile.location, "unlisted")}`, 420, 5.6).text, { size: 5.6, family: MONO, fill: c.soft, spacing: 0.8 }),
      text(32, 126, ellipsise(`github.com/${handle}`, 420, 10).text, { size: 10, family: MONO, weight: 700, fill: c.accent, spacing: 0.4 }),
      text(32, 142, `LAST PUSH · ${last}`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.3 }),
    ];
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
      ["STARS", grouped(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 486 + (i % 2) * 124;
      const y = 72 + Math.floor(i / 2) * 42;
      out.push(text(x, y, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
      out.push(text(x, y + 18, ellipsise(value, 112, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink }));
    });
    // The lookout tower on its ridge.
    out.push(path("M 722 150 Q 780 140 838 150 Z", `fill="${mix(c.panel, c.ink, 0.12)}"`));
    out.push(...lookoutTower(780, 144, 0.92, c));
    out.push(text(780, 86, "SPOTTER TOWER", { size: 3.9, family: MONO, fill: c.soft, spacing: 1.1, anchor: "middle" }));
    out.push(text(780, 157, `${repos.length} SIGHTINGS · ${notes} LANGUAGES`, { size: 3.7, family: MONO, fill: c.soft, spacing: 0.8, anchor: "middle" }));
    return out;
  });
  return `${open(W, PRINT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The rail timetable board: split-flap departures ranked by activity. */
export const HERO_RAIL = 520;

function railColor(p, variant) {
  const light = variant === "light";
  return {
    light,
    ground: light ? "#e9e3d5" : "#141312",
    panel: light ? "#f7f2e6" : "#1e1c1a",
    ink: light ? "#1f1c18" : "#f1e9d8",
    soft: light ? "#625a4e" : "#b3a893",
    rule: light ? "#c9c0ad" : "#3a352e",
    empty: light ? "#ddd4c0" : "#2a2723",
    board: light ? "#24221e" : "#0f0f0e",
    flap: light ? "#141311" : "#1b1a18",
    cream: "#f4ead4",
    dim: "#a79d88",
    accent: p?.accent || "#f59e0b",
    second: p?.second || "#fcd34d",
  };
}

/** One split-flap tile: two flat halves, a hinge line and a centred glyph. */
function railCell(c, x, y, w, h, ch, size, fill = c.flap, tint = c.cream) {
  const m = y + h / 2;
  const X = Number(x.toFixed(1));
  const Y = Number(y.toFixed(1));
  const Wd = Number(w.toFixed(1));
  const Ht = Number(h.toFixed(1));
  const out = [
    rect(X, Y, Wd, Ht, fill),
    rect(X, Y, Wd, Number((h / 2 - 0.5).toFixed(1)), mix(fill, "#ffffff", 0.05)),
    line(X, Number(m.toFixed(1)), Number((x + w).toFixed(1)), Number(m.toFixed(1)), "#000000", 'stroke-width="0.8" opacity="0.5"'),
    rect(X, Y, Wd, Ht, "none", `stroke="${c.rule}" stroke-width="0.5"`),
  ];
  if (ch) out.push(text(Number((x + w / 2).toFixed(1)), Number((m + size * 0.36).toFixed(1)), ch, { size, family: MONO, weight: 700, fill: tint, anchor: "middle" }));
  return out;
}

/** A run of flap cells; text longer than the cell count ends in an ellipsis. */
function railRun(c, x, y, cols, step, cw, h, str, size, fill = c.flap, tint = c.cream) {
  const chars = Array.from(String(str ?? ""));
  const cut = chars.length > cols;
  const shown = cut ? [...chars.slice(0, cols - 1), "\u2026"] : chars;
  const out = [];
  for (let i = 0; i < cols; i += 1) out.push(...railCell(c, x + i * step, y, cw, h, shown[i] ?? "", size, fill, tint));
  return out;
}

/** The station sheet every lower panel sits on: frame and header strip. */
function railPage(c, H, cap, handle, body) {
  const out = [
    rect(0, 0, W, H, c.ground),
    rect(10, 10, W - 20, H - 20, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(32, 32, cap, { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 32, `github.com/${handle}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    line(32, 40, W - 32, 40, c.rule, 'stroke-width="0.7"'),
  ];
  out.push(...body(c));
  return out;
}

function railHero(spec, profile, variant, theme) {
  const c = railColor(paletteOf(spec, variant, theme), variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const allRepos = reposOf(profile);
  const repos = allRepos.slice(0, 4);
  // Activity is the real last push date: newest first, ties broken by real stars.
  const ranked = [...repos].sort((a, b) =>
    String(b?.pushedAt || "").localeCompare(String(a?.pushedAt || "")) ||
    (Number(b?.stars) || 0) - (Number(a?.stars) || 0));
  const stars = num(profile, "totalStars");
  const year = yearTotal(profile);
  const followers = num(profile, "followers");
  const total = num(profile, "totalRepos") || allRepos.length;
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const body = [
    rect(0, 0, W, HERO_RAIL, c.ground),
    rect(10, 10, W - 20, HERO_RAIL - 20, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(32, 36, "RAIL TIMETABLE BOARD · SPLIT-FLAP DEPARTURES", { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 36, "SHEET 1 OF 6", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.4, anchor: "end" }),
    text(32, 82, ellipsise(name.toUpperCase(), 420, 30).text, { size: 30, family: SANS, weight: 700, fill: c.ink, spacing: -0.4 }),
    text(32, 98, ellipsise(`@${handle} · ${clean(profile.location, "unlisted").toUpperCase()}`, 420, 6).text, { size: 6, family: MONO, fill: c.accent, spacing: 1.2 }),
  ];
  clampLines(clean(profile.bio, "No statement on file."), 420, 7.4, 2).forEach((row, i) => body.push(text(32, 113 + i * 10, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));

  // The station master box: portrait medallion and the board facts.
  body.push(rect(540, 68, 308, 68, c.panel, `stroke="${c.rule}" stroke-width="1"`));
  body.push(circle(572, 102, 31, "none", `stroke="${c.ink}" stroke-width="0.6" stroke-dasharray="1.5 3" opacity="0.6"`));
  body.push(...printFace(profile, 572, 102, 26, "rail-face", c.ink, c.panel));
  body.push(circle(572, 102, 27.5, "none", `stroke="${c.accent}" stroke-width="1.2"`));
  body.push(text(610, 86, "STATION MASTER · PROFILE", { size: 4, family: MONO, fill: c.soft, spacing: 1.1 }));
  body.push(text(610, 102, ellipsise(`@${handle}`, 220, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink }));
  body.push(text(610, 116, ellipsise(`${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")}`.toUpperCase(), 220, 4.2).text, { size: 4.2, family: MONO, fill: c.soft, spacing: 1 }));
  body.push(text(610, 129, `${ranked.length} DEPARTURES · ${all.length} LANGUAGES`, { size: 4, family: MONO, fill: c.soft, spacing: 1 }));

  // The departure board: header strip, column labels and four split-flap rows.
  body.push(rect(32, 144, 816, 280, c.board, `stroke="${c.rule}" stroke-width="1"`));
  body.push(rect(40, 154, 4, 4, c.accent));
  body.push(text(50, 158.4, "DEPARTURES · RANKED BY REAL ACTIVITY (LATEST PUSH FIRST)", { size: 4.2, family: MONO, fill: c.dim, spacing: 1.1 }));
  body.push(text(816, 158.4, "TIES BROKEN BY STARS", { size: 4.2, family: MONO, fill: c.dim, spacing: 1.1, anchor: "end" }));
  body.push(rect(824, 154, 4, 4, c.second));
  body.push(line(40, 166, 840, 166, c.rule, 'stroke-width="0.7"'));
  body.push(text(52, 179, "NO", { size: 3.5, family: MONO, fill: c.dim, spacing: 1 }));
  body.push(text(94, 179, "DESTINATION · PINNED REPOSITORY", { size: 3.5, family: MONO, fill: c.dim, spacing: 1 }));
  body.push(text(356, 179, "SERVICE", { size: 3.5, family: MONO, fill: c.dim, spacing: 1 }));
  body.push(text(494, 179, "STARS", { size: 3.5, family: MONO, fill: c.dim, spacing: 1 }));
  body.push(text(602, 179, "FORKS", { size: 3.5, family: MONO, fill: c.dim, spacing: 1 }));
  body.push(text(692, 179, "LAST PUSH", { size: 3.5, family: MONO, fill: c.dim, spacing: 1 }));
  for (let i = 0; i < 4; i += 1) {
    const ry = 188 + i * 54;
    const cy = ry + 9;
    const repo = ranked[i];
    body.push(rect(44, ry, 792, 48, mix(c.board, c.cream, 0.03), `stroke="${i === 0 && repo ? c.second : c.rule}" stroke-width="${i === 0 && repo ? 1.2 : 0.6}"`));
    if (!repo) {
      body.push(rect(52, ry + 6, 776, 36, "none", `stroke="${c.dim}" stroke-width="0.8" stroke-dasharray="5 4" opacity="0.6"`));
      body.push(text(440, ry + 23, `DEPARTURE 0${i + 1} · NO SERVICE`, { size: 4.6, family: MONO, fill: c.dim, spacing: 1.2, anchor: "middle" }));
      body.push(text(440, ry + 35, "NO REPOSITORY PINNED", { size: 3.9, family: MONO, fill: c.dim, spacing: 1, anchor: "middle" }));
      continue;
    }
    const rName = clean(repo.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
    const rLang = clean(repo.language, "mixed").toUpperCase();
    const rDate = clean(repo.pushedAt).slice(0, 10) || "undated";
    const rStars = Number(repo.stars) || 0;
    const rForks = Number(repo.forks) || 0;
    const sStr = grouped(rStars);
    const fStr = grouped(rForks);
    body.push(...railRun(c, 52, cy, 2, 15.5, 14.5, 30, `0${i + 1}`, 11, mix(c.flap, i === 0 ? c.second : c.soft, i === 0 ? 0.4 : 0.18)));
    body.push(...railRun(c, 94, cy, 16, 15.5, 14.5, 30, rName, 10.5, c.flap));
    body.push(...railRun(c, 356, cy, 10, 12.2, 11.4, 30, rLang, 8.2, mix(c.flap, c.accent, 0.16)));
    body.push(...railRun(c, 494, cy, 6, 15.5, 14.5, 30, sStr.length <= 6 ? sStr.padStart(6, " ") : sStr, 10.5, c.flap));
    body.push(...railRun(c, 602, cy, 5, 15, 14, 30, fStr.length <= 5 ? fStr.padStart(5, " ") : fStr, 9.5, c.flap));
    body.push(...railRun(c, 692, cy, 10, 12.5, 11.6, 30, rDate, 8.2, c.flap));
  }
  body.push(text(44, 414, "ONE ROW IS ONE PINNED REPOSITORY · RANKED BY REAL LAST PUSH (NEWEST FIRST, TIES BY STARS) · EVERY NUMBER IS FROM THE PROFILE", { size: 3.5, family: MONO, fill: c.dim, spacing: 0.75 }));
  body.push(text(836, 414, `github.com/${handle}`, { size: 3.9, family: MONO, fill: c.dim, spacing: 1, anchor: "end" }));

  // The title block with the real counts, and the board rule.
  const tbY = 444;
  const tbH = 58;
  body.push(rect(32, tbY, 816, tbH, c.panel, `stroke="${c.rule}" stroke-width="1.2"`));
  [
    [32, 160, "STARS", grouped(stars)],
    [192, 160, "COMMITS THIS YEAR", grouped(year)],
    [352, 160, "FOLLOWERS", grouped(followers)],
    [512, 136, "REPOSITORIES", grouped(total)],
    [648, 200, "LAST PUSH", last],
  ].forEach(([x, w, key, value]) => {
    if (x > 32) body.push(line(x, tbY, x, tbY + tbH, c.rule, 'stroke-width="0.8"'));
    body.push(text(x + 10, tbY + 16, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4 }));
    body.push(text(x + 10, tbY + 44, ellipsise(value, w - 20, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink }));
  });
  body.push(text(32, 514, "ONE DEPARTURE IS ONE PINNED REPOSITORY · RANKED BY REAL LAST PUSH · EVERY NUMBER IS FROM THE PROFILE", { size: 3.5, family: MONO, fill: c.soft, spacing: 0.75 }));
  body.push(text(W - 32, 514, `github.com/${handle}`, { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));

  const departuresText = ranked.length
    ? ranked.map((r, i) => `number ${i + 1} ${clean(r.name, "unnamed")} last push ${clean(r.pushedAt).slice(0, 10) || "undated"} with ${Number(r.stars) || 0} stars`).join(", ")
    : "no departures";
  return `${open(W, HERO_RAIL, `${name}: rail timetable board, ${ranked.length} departures ranked by latest push (${departuresText}), ${stars} stars, ${year} commits this year, ${followers} followers, ${total} repositories, last push ${last}`)}${body.join("")}</svg>`;
}

function railAbout(spec, profile, variant, theme) {
  const c = railColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const name = nameOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const body = railPage(c, PRINT_ABOUT, "PLATFORM NOTES · WHO KEEPS THE BOARD", handle, () => {
    const out = [];
    // A station clock ring around the portrait: hour ticks, no hands.
    const cx = 100;
    const cy = 106;
    out.push(circle(cx, cy, 66, c.panel, `stroke="${c.ink}" stroke-width="1.2"`));
    out.push(circle(cx, cy, 61, "none", `stroke="${c.accent}" stroke-width="2.2" stroke-dasharray="3 2.4"`));
    out.push(circle(cx, cy, 52, "none", `stroke="${c.ink}" stroke-width="0.6" opacity="0.4"`));
    for (let i = 0; i < 12; i += 1) {
      const a = (i * 30 * Math.PI) / 180;
      const major = i % 3 === 0;
      const r0 = major ? 54 : 56;
      out.push(line(Number((cx + Math.sin(a) * r0).toFixed(1)), Number((cy - Math.cos(a) * r0).toFixed(1)), Number((cx + Math.sin(a) * 60).toFixed(1)), Number((cy - Math.cos(a) * 60).toFixed(1)), major ? c.accent : c.ink, `stroke-width="${major ? 1.6 : 0.8}"`));
    }
    out.push(...printFace(profile, cx, cy, 46, "rail-face-about", c.ink, c.panel));
    out.push(circle(cx, cy, 46, "none", `stroke="${c.ink}" stroke-width="1.1"`));
    out.push(rect(cx - 10, cy - 66, 20, 5, c.second));
    out.push(text(200, 84, ellipsise(name.toUpperCase(), 290, 17).text, { size: 17, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
    out.push(text(200, 100, ellipsise(`@${handle}`, 280, 6.2).text, { size: 6.2, family: MONO, fill: c.accent, spacing: 0.8 }));
    out.push(text(200, 114, ellipsise(`${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")}`.toUpperCase(), 290, 4.4).text, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    clampLines(clean(profile.bio, "No statement on file."), 280, 7.4, 3).forEach((row, i) => out.push(text(200, 134 + i * 11, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));
    out.push(text(200, 178, `${grouped(repos.length)} DEPARTURES · ${all.length} LANGUAGES · ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4, family: MONO, fill: c.soft, spacing: 0.9 }));
    [
      ["FOLLOWERS", grouped(num(profile, "followers")), Math.min(1, num(profile, "followers") / 50000)],
      ["FOLLOWING", grouped(num(profile, "following")), Math.min(1, num(profile, "following") / 500)],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length), Math.min(1, (num(profile, "totalRepos") || repos.length) / 300)],
      ["STARS", grouped(num(profile, "totalStars")), Math.min(1, num(profile, "totalStars") / 100000)],
    ].forEach(([key, value, frac], i) => {
      const x = 490 + (i % 2) * 186;
      const y = 78 + Math.floor(i / 2) * 54;
      out.push(text(x, y, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.5 }));
      out.push(text(x, y + 22, ellipsise(value, 168, 14).text, { size: 14, family: SANS, weight: 700, fill: c.ink }));
      out.push(...caveMeter(c, x, y + 31, 160, frac, 12, 7));
    });
    return out;
  });
  return `${open(W, PRINT_ABOUT, `${name}: platform notes, @${handle}, ${clean(profile.bio, "no bio")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars`)}${body.join("")}</svg>`;
}

function railCard(spec, repo, index, variant, theme) {
  const c = railColor(paletteOf(spec, variant, theme), variant);
  const stars = Number(repo?.stars) || 0;
  const forks = Number(repo?.forks) || 0;
  const lang = clean(repo?.language, "mixed").toUpperCase();
  const name = clean(repo?.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const date = clean(repo?.pushedAt).slice(0, 10) || "undated";
  const out = [
    rect(0, 0, CARD_W, PRINT_CARD_H, c.ground),
    rect(8, 8, CARD_W - 16, PRINT_CARD_H - 16, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(20, 27, `DEPARTURE 0${index + 1} · SPLIT-FLAP`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.6 }),
    text(CARD_W - 20, 27, ellipsise(lang, 90, 4.4).text, { size: 4.4, family: MONO, fill: c.accent, spacing: 1.4, anchor: "end" }),
    line(20, 33, CARD_W - 20, 33, c.rule, 'stroke-width="0.5"'),
  ];
  // A pocket split-flap display: the destination name in two rows of tiles.
  out.push(rect(22, 44, 88, 118, c.board, `stroke="${c.rule}" stroke-width="1"`));
  out.push(text(66, 57, "DESTINATION", { size: 3.4, family: MONO, fill: c.dim, spacing: 1.1, anchor: "middle" }));
  const chars = Array.from(name);
  const cut = chars.length > 14;
  const line1 = chars.slice(0, 7).join("");
  const line2 = (cut ? [...chars.slice(7, 13), "\u2026"] : chars.slice(7, 14)).join("");
  out.push(...railRun(c, 30.7, 68, 7, 10.2, 9.4, 18, line1, 8.4, c.flap));
  out.push(...railRun(c, 30.7, 92, 7, 10.2, 9.4, 18, line2, 8.4, c.flap));
  out.push(line(30, 122, 102, 122, c.rule, 'stroke-width="0.6"'));
  out.push(circle(66, 138, 8, "none", `stroke="${c.second}" stroke-width="1.4"`));
  out.push(rect(54, 136, 24, 4, c.second));
  out.push(text(66, 156, "RAIL BOARD", { size: 3.2, family: MONO, fill: c.dim, spacing: 1.1, anchor: "middle" }));
  const tx = 126;
  const tw = CARD_W - 20 - tx;
  out.push(text(tx, 58, ellipsise(name, tw, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
  clampLines(clean(repo?.description, "no description given"), tw, 6.2, 2).forEach((row, i) => out.push(text(tx, 78 + i * 10, row, { size: 6.2, family: SANS, fill: c.ink, opacity: 0.85 })));
  out.push(line(tx, 100, CARD_W - 20, 100, c.rule, 'stroke-width="0.5"'));
  [
    ["STARS", grouped(stars), 16, 0, 96],
    ["FORKS", grouped(forks), 11, 110, 62],
    ["LAST PUSH", date, 8, 184, 82],
  ].forEach(([key, value, size, dx, maxW]) => {
    out.push(text(tx + dx, 124, ellipsise(value, maxW, size).text, { size, family: key === "LAST PUSH" ? MONO : SANS, weight: 700, fill: c.ink }));
    out.push(text(tx + dx, 135, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
  });
  out.push(text(tx, 153, "DEPARTURE BOARD · FULL BAR = 50,000 STARS", { size: 3.8, family: MONO, fill: c.soft, spacing: 0.9 }));
  out.push(...caveMeter(c, tx, 160, 258, Math.min(1, stars / 50000), 12, 9));
  return `${open(CARD_W, PRINT_CARD_H, `${clean(repo?.name, "a repository")}: departure ${index + 1}, ${stars} stars, ${forks} forks, ${lang}, last push ${date}`)}${out.join("")}</svg>`;
}

function railServices(spec, profile, variant, theme) {
  const c = railColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = railPage(c, PRINT_SKILLS, "SERVICES · ONE LINE PER LANGUAGE", handle, () => {
    const out = [
      text(32, 56, "THE BAR IS THAT LANGUAGE'S REAL SHARE OF YOUR CODE · ONE CELL = 5 PERCENT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, `${all.length} SERVICES`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    langs.forEach((lang, i) => {
      const y = 82 + i * 30;
      const share = pctOf(lang, all);
      const tint = i % 2 ? c.second : c.accent;
      // A three-letter flap departure code per language.
      out.push(rect(32, y - 14, 52, 24, mix(c.panel, tint, 0.16), `stroke="${c.rule}" stroke-width="1"`));
      out.push(...railRun(c, 36.2, y - 10, 3, 14.2, 12.8, 16, clean(lang.name, "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3), 7.6, c.flap));
      out.push(rect(32, y + 8, 52, 2, tint));
      out.push(text(96, y + 2, ellipsise(clean(lang.name, "unknown").toUpperCase(), 150, 9).text, { size: 9, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 }));
      const cells = share <= 0 ? 0 : Math.max(1, Math.min(20, Math.round(share / 5)));
      for (let k = 0; k < 20; k += 1) out.push(rect(262 + k * 27, y - 6, 20, 12, k < cells ? c.accent : c.empty, 'rx="1"'));
      out.push(text(W - 32, y + 3, `${share}%`, { size: 11, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
      out.push(line(32, y + 17, W - 32, y + 17, c.rule, 'stroke-width="0.5"'));
    });
    if (!langs.length) out.push(text(32, 96, "NO SERVICES ON THE BOARD YET", { size: 7, family: SANS, weight: 700, fill: c.soft }));
    out.push(line(32, 264, W - 32, 264, c.rule, 'stroke-width="0.6"'));
    out.push(text(32, 280, `${all.length} LANGUAGES ON THE BOARD · ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_SKILLS, `${spec.label} services: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

function railLog(spec, profile, variant, theme) {
  const c = railColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const totals = weekTotals(profile).slice(-26);
  const peakCount = totals.length ? Math.max(0, ...totals) : 0;
  const max = Math.max(1, peakCount);
  const peak = totals.length ? totals.indexOf(peakCount) : -1;
  const active = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const body = railPage(c, PRINT_ACT, "ACTIVITY LOG · ONE COLUMN PER WEEK", handle, () => {
    const x0 = 48;
    const x1 = 832;
    const base = 196;
    const rise = 104;
    const pitch = (x1 - x0) / 26;
    const out = [
      text(32, 56, "EACH COLUMN IS ONE WEEK'S REAL COMMIT COUNT · 26 WEEKS FROM LEFT TO RIGHT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, totals.length ? `PEAK WEEK ${peakCount > 0 ? `W${peak + 1} · ` : ""}${peakCount} COMMITS` : "NO WEEKS IN THE LOG", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    totals.forEach((t, i) => {
      const bx = Number((x0 + i * pitch + pitch * 0.22).toFixed(1));
      const bw = Number((pitch * 0.56).toFixed(1));
      if (t > 0) {
        const bh = Math.max(6, (t / max) * rise);
        const segs = Math.max(1, Math.round(bh / 9));
        const sh = bh / segs;
        for (let k = 0; k < segs; k += 1) {
          out.push(rect(bx, Number((base - (k + 1) * sh).toFixed(1)), bw, Number((sh - 1).toFixed(1)), i === peak ? c.second : c.accent, `opacity="${i === peak ? 1 : 0.74}"`));
        }
        if (i === peak) {
          out.push(circle(Number((bx + bw / 2).toFixed(1)), Number((base - bh - 6).toFixed(1)), 3, c.ink));
          out.push(text(Number((bx + bw / 2 + (peak > 21 ? -8 : 8)).toFixed(1)), Number((base - bh - 3).toFixed(1)), `${peakCount} COMMITS`, { size: 4.2, family: MONO, fill: c.ink, spacing: 0.9, anchor: peak > 21 ? "end" : "start" }));
        }
      } else {
        out.push(rect(bx, base - 3, bw, 3, c.empty));
      }
    });
    out.push(line(32, base, W - 32, base, c.rule, 'stroke-width="0.8"'));
    out.push(line(32, base - rise, W - 32, base - rise, c.rule, 'stroke-width="0.4" opacity="0.55" stroke-dasharray="4 5"'));
    out.push(text(48, base + 14, "W1", { size: 4, family: MONO, fill: c.soft, spacing: 1 }));
    out.push(text(440, base + 14, "W13", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "middle" }));
    out.push(text(832, base + 14, "W26", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));
    [
      ["CURRENT STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["DAYS WORKED", String(active)],
      ["THIS YEAR", `${grouped(yearTotal(profile))} COMMITS`],
    ].forEach(([key, value], i) => {
      const x = 32 + i * 206;
      out.push(text(x, 246, ellipsise(value, 190, 12).text, { size: 12, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, 258, key, { size: 4, family: MONO, fill: c.soft, spacing: 1.4 }));
    });
    out.push(line(32, 268, W - 32, 268, c.rule, 'stroke-width="0.6"'));
    out.push(text(32, 282, `${grouped(yearTotal(profile))} COMMITS THIS YEAR · 26 WEEKS IN THE ACTIVITY LOG`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_ACT, `${spec.label} activity log: 26 weeks of commits, ${peakCount} commits in the busiest week, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${active} active days, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

function railTicket(spec, profile, variant, theme) {
  const c = railColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const notes = langsOf(profile).filter((l) => Number(l.percentage) > 0).length;
  const body = railPage(c, PRINT_CONNECT, "TICKET OFFICE · WHERE TO BOARD", handle, () => {
    const out = [
      text(32, 66, "TERMINUS", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.8 }),
      text(32, 88, ellipsise(nameOf(profile).toUpperCase(), 420, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink, spacing: 0.3 }),
      text(32, 104, ellipsise(`@${handle} · ${clean(profile.location, "unlisted")}`, 420, 5.6).text, { size: 5.6, family: MONO, fill: c.soft, spacing: 0.8 }),
      text(32, 126, ellipsise(`github.com/${handle}`, 420, 10).text, { size: 10, family: MONO, weight: 700, fill: c.accent, spacing: 0.4 }),
      text(32, 142, `LAST PUSH · ${last}`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.3 }),
    ];
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
      ["STARS", grouped(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 486 + (i % 2) * 124;
      const y = 72 + Math.floor(i / 2) * 42;
      out.push(text(x, y, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
      out.push(text(x, y + 18, ellipsise(value, 112, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink }));
    });
    // The platform board: five flap tiles carry the handle.
    out.push(rect(726, 52, 118, 94, c.board, `stroke="${c.rule}" stroke-width="1"`));
    out.push(text(785, 66, "PLATFORM", { size: 3.8, family: MONO, fill: c.dim, spacing: 1.4, anchor: "middle" }));
    const code = handle.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5).padEnd(5, " ");
    out.push(...railRun(c, 732, 78, 5, 21.5, 20, 34, code, 11.5, c.flap));
    out.push(line(734, 122, 836, 122, c.rule, 'stroke-width="0.6"'));
    out.push(text(785, 136, "ALL REPOSITORIES", { size: 3.4, family: MONO, fill: c.dim, spacing: 1, anchor: "middle" }));
    out.push(text(785, 157, `${repos.length} DEPARTURES · ${notes} LANGUAGES`, { size: 3.7, family: MONO, fill: c.soft, spacing: 0.8, anchor: "middle" }));
    return out;
  });
  return `${open(W, PRINT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The beekeeper's hive frame: a wooden frame of comb, one hex per day. --- */
export const HERO_HIVE = 520;

function hiveColor(p, variant) {
  const light = variant === "light";
  return {
    light,
    ground: light ? "#f3e9d2" : "#17120c",
    panel: light ? "#fbf5e6" : "#221a11",
    ink: light ? "#2a1f12" : "#f4ead4",
    soft: light ? "#6b5636" : "#b09a76",
    rule: light ? "#d6c39c" : "#3d3020",
    empty: light ? "#e6d7b4" : "#2c2216",
    wood: light ? "#9a6a34" : "#7a5226",
    woodDark: light ? "#6f4a22" : "#553818",
    cream: "#f8eed8",
    accent: p?.accent || "#f59e0b",
    second: p?.second || "#fcd34d",
  };
}

/** A flat-top hexagon: points at the left and right, flat edges top and bottom. */
function hiveHex(cx, cy, r, fill, extra = "") {
  const pts = [];
  for (let i = 0; i < 6; i += 1) {
    const a = (Math.PI / 3) * i;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="${fill}"${extra ? ` ${extra}` : ""}/>`;
}

/** The busiest real day in the 26-week log: the first cell at the top level. */
function hivePeak(levels) {
  let best = 0;
  let at = null;
  for (let i = 0; i < levels.length; i += 1) {
    for (let j = 0; j < levels[i].length; j += 1) {
      if (levels[i][j] > best) {
        best = levels[i][j];
        at = { i, j };
      }
    }
  }
  return at ? { ...at, level: best } : null;
}

/** A comb of flat-top hexes: one column per week, one cell per day. */
function hiveComb(c, x0, y0, cols, rows, r, levels, peak, stroke = 0.6) {
  const out = [];
  const dx = 1.5 * r;
  const dy = Math.sqrt(3) * r;
  for (let i = 0; i < cols; i += 1) {
    for (let j = 0; j < rows; j += 1) {
      const cx = x0 + r + i * dx;
      const cy = y0 + dy / 2 + j * dy + (i % 2 ? dy / 2 : 0);
      const lvl = levels?.[i]?.[j] ?? 0;
      const isPeak = Boolean(peak && peak.i === i && peak.j === j);
      const fill = isPeak ? c.second : lvl > 0 ? levelFill(c.empty, c.accent, lvl) : c.empty;
      const edge = isPeak ? c.second : lvl > 0 ? mix(c.accent, c.ink, 0.25) : c.rule;
      out.push(hiveHex(cx, cy, r * 0.94, fill, `stroke="${edge}" stroke-width="${stroke}"`));
    }
  }
  return out;
}

/** The keeper's sheet every lower panel sits on: frame and header strip. */
function hivePage(c, H, cap, handle, body) {
  const out = [
    rect(0, 0, W, H, c.ground),
    rect(10, 10, W - 20, H - 20, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(32, 32, cap, { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 32, `github.com/${handle}`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    line(32, 40, W - 32, 40, c.rule, 'stroke-width="0.7"'),
  ];
  out.push(...body(c));
  return out;
}

/** A wooden frame with corner brackets: the shared plate for hero and card. */
function hiveFrame(c, x, y, w, h, border) {
  const out = [
    rect(x, y, w, h, c.wood, `stroke="${c.woodDark}" stroke-width="1.2"`),
    rect(x + border, y + border, w - border * 2, h - border * 2, c.panel, `stroke="${c.woodDark}" stroke-width="1"`),
    line(x + 8, y + border / 2, x + w - 8, y + border / 2, c.woodDark, 'stroke-width="0.6" opacity="0.5"'),
    line(x + 8, y + h - border / 2, x + w - 8, y + h - border / 2, c.woodDark, 'stroke-width="0.6" opacity="0.5"'),
  ];
  const b = Math.min(18, border + 4);
  [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(([px, py, sx, sy]) => {
    out.push(rect(sx > 0 ? px : px - b, sy > 0 ? py : py - 3, b, 3, c.second));
    out.push(rect(sx > 0 ? px : px - 3, sy > 0 ? py : py - b, 3, b, c.second));
  });
  return out;
}

function hiveHero(spec, profile, variant, theme) {
  const c = hiveColor(paletteOf(spec, variant, theme), variant);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const allRepos = reposOf(profile);
  const repos = allRepos.slice(0, 4);
  const stars = num(profile, "totalStars");
  const year = yearTotal(profile);
  const followers = num(profile, "followers");
  const total = num(profile, "totalRepos") || allRepos.length;
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const weeks = weekRows(profile);
  const levels = Array.from({ length: 26 }, (_, i) => weeks[i] ?? [0, 0, 0, 0, 0, 0, 0]);
  const peak = hivePeak(levels);
  const active = levels.reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const body = [
    rect(0, 0, W, HERO_HIVE, c.ground),
    rect(10, 10, W - 20, HERO_HIVE - 20, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(32, 36, "BEEKEEPER'S HIVE FRAME · COMB OF COMMITS", { size: 5.2, family: MONO, fill: c.soft, spacing: 2 }),
    text(W - 32, 36, "SHEET 1 OF 6", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.4, anchor: "end" }),
    text(32, 82, ellipsise(name.toUpperCase(), 420, 30).text, { size: 30, family: SANS, weight: 700, fill: c.ink, spacing: -0.4 }),
    text(32, 98, ellipsise(`@${handle} · ${clean(profile.location, "unlisted").toUpperCase()}`, 420, 6).text, { size: 6, family: MONO, fill: c.accent, spacing: 1.2 }),
  ];
  clampLines(clean(profile.bio, "No statement on file."), 420, 7.4, 2).forEach((row, i) => body.push(text(32, 113 + i * 10, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));

  // The keeper box: a hex portrait medallion and the hive facts.
  body.push(rect(540, 68, 308, 68, c.panel, `stroke="${c.rule}" stroke-width="1"`));
  body.push(hiveHex(572, 102, 31, c.panel, `stroke="${c.accent}" stroke-width="1.4"`));
  body.push(...printFace(profile, 572, 102, 25, "hive-face", c.ink, c.panel));
  body.push(text(610, 86, "KEEPER'S HIVE · PROFILE", { size: 4, family: MONO, fill: c.soft, spacing: 1.1 }));
  body.push(text(610, 102, ellipsise(`@${handle}`, 220, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink }));
  body.push(text(610, 116, ellipsise(`${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")}`.toUpperCase(), 220, 4.2).text, { size: 4.2, family: MONO, fill: c.soft, spacing: 1 }));
  body.push(text(610, 129, `${repos.length} FRAMES · ${all.length} LANGUAGES`, { size: 4, family: MONO, fill: c.soft, spacing: 1 }));

  // The hive frame: wooden rails, a comb of 26 weeks by 7 days, and the peak day.
  body.push(...hiveFrame(c, 32, 144, 816, 280, 14));
  body.push(...hiveComb(c, 74.6, 163.9, 26, 7, 18.5, levels, peak, 0.6));
  body.push(text(440, 421, `FRAME 01 · 26 WEEKS · 182 CELLS · ONE HEX = ONE DAY · ${active} ACTIVE DAYS`, { size: 3.6, family: MONO, fill: c.cream, spacing: 0.9, anchor: "middle" }));

  // The title block with the real counts.
  const tbY = 444;
  const tbH = 58;
  body.push(rect(32, tbY, 816, tbH, c.panel, `stroke="${c.rule}" stroke-width="1.2"`));
  [
    [32, 160, "STARS", grouped(stars)],
    [192, 160, "COMMITS THIS YEAR", grouped(year)],
    [352, 160, "FOLLOWERS", grouped(followers)],
    [512, 136, "REPOSITORIES", grouped(total)],
    [648, 200, "LAST PUSH", last],
  ].forEach(([x, w, key, value]) => {
    if (x > 32) body.push(line(x, tbY, x, tbY + tbH, c.rule, 'stroke-width="0.8"'));
    body.push(text(x + 10, tbY + 16, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.4 }));
    body.push(text(x + 10, tbY + 44, ellipsise(value, w - 20, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink }));
  });
  body.push(text(32, 514, "ONE HEX CELL IS ONE DAY · FILLED CELLS ARE REAL COMMITS · EVERY NUMBER IS FROM THE PROFILE", { size: 3.5, family: MONO, fill: c.soft, spacing: 0.75 }));
  body.push(text(W - 32, 514, `github.com/${handle}`, { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));

  const peakText = peak ? `peak day week ${peak.i + 1} day ${peak.j + 1}` : "no active days";
  return `${open(W, HERO_HIVE, `${name}: beekeeper's hive frame, 26 weeks of commits in 182 hex cells (${active} active days, ${peakText}), ${stars} stars, ${year} commits this year, ${followers} followers, ${total} repositories, last push ${last}`)}${body.join("")}</svg>`;
}

function hiveAbout(spec, profile, variant, theme) {
  const c = hiveColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const name = nameOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const body = hivePage(c, PRINT_ABOUT, "KEEPER'S NOTES · WHO TENDS THE HIVE", handle, () => {
    const out = [];
    const cx = 100;
    const cy = 108;
    out.push(hiveHex(cx, cy, 64, c.panel, `stroke="${c.ink}" stroke-width="1.2"`));
    out.push(hiveHex(cx, cy, 55, "none", `stroke="${c.accent}" stroke-width="2.2"`));
    out.push(...printFace(profile, cx, cy, 44, "hive-face-about", c.ink, c.panel));
    out.push(hiveHex(cx, cy - 68, 5, c.second));
    out.push(text(200, 84, ellipsise(name.toUpperCase(), 290, 17).text, { size: 17, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
    out.push(text(200, 100, ellipsise(`@${handle}`, 280, 6.2).text, { size: 6.2, family: MONO, fill: c.accent, spacing: 0.8 }));
    out.push(text(200, 114, ellipsise(`${clean(profile.company, "independent")} · ${clean(profile.location, "unlisted")}`.toUpperCase(), 290, 4.4).text, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    clampLines(clean(profile.bio, "No statement on file."), 280, 7.4, 3).forEach((row, i) => out.push(text(200, 134 + i * 11, row, { size: 7.4, family: SANS, fill: c.ink, opacity: 0.9 })));
    out.push(text(200, 178, `${grouped(repos.length)} FRAMES · ${all.length} LANGUAGES · ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4, family: MONO, fill: c.soft, spacing: 0.9 }));
    [
      ["FOLLOWERS", grouped(num(profile, "followers")), Math.min(1, num(profile, "followers") / 50000)],
      ["FOLLOWING", grouped(num(profile, "following")), Math.min(1, num(profile, "following") / 500)],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length), Math.min(1, (num(profile, "totalRepos") || repos.length) / 300)],
      ["STARS", grouped(num(profile, "totalStars")), Math.min(1, num(profile, "totalStars") / 100000)],
    ].forEach(([key, value, frac], i) => {
      const x = 490 + (i % 2) * 186;
      const y = 78 + Math.floor(i / 2) * 54;
      out.push(text(x, y, key, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.5 }));
      out.push(text(x, y + 22, ellipsise(value, 168, 14).text, { size: 14, family: SANS, weight: 700, fill: c.ink }));
      out.push(...caveMeter(c, x, y + 31, 160, frac, 12, 7));
    });
    return out;
  });
  return `${open(W, PRINT_ABOUT, `${name}: keeper's notes, @${handle}, ${clean(profile.bio, "no bio")}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars`)}${body.join("")}</svg>`;
}

function hiveCard(spec, repo, index, variant, theme) {
  const c = hiveColor(paletteOf(spec, variant, theme), variant);
  const stars = Number(repo?.stars) || 0;
  const forks = Number(repo?.forks) || 0;
  const lang = clean(repo?.language, "mixed").toUpperCase();
  const name = clean(repo?.name, "untitled").replace(/[-_]/g, " ").toUpperCase();
  const date = clean(repo?.pushedAt).slice(0, 10) || "undated";
  const out = [
    rect(0, 0, CARD_W, PRINT_CARD_H, c.ground),
    rect(8, 8, CARD_W - 16, PRINT_CARD_H - 16, "none", `stroke="${c.rule}" stroke-width="1"`),
    text(20, 27, `FRAME 0${index + 1} · PINNED REPOSITORY`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.6 }),
    text(CARD_W - 20, 27, ellipsise(lang, 90, 4.4).text, { size: 4.4, family: MONO, fill: c.accent, spacing: 1.4, anchor: "end" }),
    line(20, 33, CARD_W - 20, 33, c.rule, 'stroke-width="0.5"'),
  ];
  // A pocket hive frame: 20 hex cells, filled in proportion to real stars.
  out.push(...hiveFrame(c, 22, 44, 88, 118, 6));
  const lit = stars <= 0 ? 0 : Math.max(1, Math.min(20, Math.round(Math.min(1, stars / 50000) * 20)));
  const levels = Array.from({ length: 4 }, (_, i) => Array.from({ length: 5 }, (_, j) => (i * 5 + j < lit ? 1 : 0)));
  const peak = lit > 0 ? { i: Math.floor((lit - 1) / 5), j: (lit - 1) % 5 } : null;
  out.push(...hiveComb(c, 40, 71.8, 4, 5, 8, levels, peak, 0.5));
  out.push(text(66, 174, "COMB · FULL = 50,000 STARS", { size: 3.4, family: MONO, fill: c.soft, spacing: 0.8, anchor: "middle" }));
  const tx = 126;
  const tw = CARD_W - 20 - tx;
  out.push(text(tx, 58, ellipsise(name, tw, 13).text, { size: 13, family: SANS, weight: 700, fill: c.ink, spacing: 0.2 }));
  clampLines(clean(repo?.description, "no description given"), tw, 6.2, 2).forEach((row, i) => out.push(text(tx, 78 + i * 10, row, { size: 6.2, family: SANS, fill: c.ink, opacity: 0.85 })));
  out.push(line(tx, 100, CARD_W - 20, 100, c.rule, 'stroke-width="0.5"'));
  [
    ["STARS", grouped(stars), 16, 0, 96],
    ["FORKS", grouped(forks), 11, 110, 62],
    ["LAST PUSH", date, 8, 184, 82],
  ].forEach(([key, value, size, dx, maxW]) => {
    out.push(text(tx + dx, 124, ellipsise(value, maxW, size).text, { size, family: key === "LAST PUSH" ? MONO : SANS, weight: 700, fill: c.ink }));
    out.push(text(tx + dx, 135, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
  });
  out.push(text(tx, 153, "HIVE FRAME · FULL BAR = 50,000 STARS", { size: 3.8, family: MONO, fill: c.soft, spacing: 0.9 }));
  out.push(...caveMeter(c, tx, 160, 258, Math.min(1, stars / 50000), 12, 9));
  return `${open(CARD_W, PRINT_CARD_H, `${clean(repo?.name, "a repository")}: frame ${index + 1}, ${stars} stars, ${forks} forks, ${lang}, last push ${date}`)}${out.join("")}</svg>`;
}

function hiveNectar(spec, profile, variant, theme) {
  const c = hiveColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const body = hivePage(c, PRINT_SKILLS, "NECTAR SOURCES · ONE ROW PER LANGUAGE", handle, () => {
    const out = [
      text(32, 56, "ONE HEX CELL = 5 PERCENT OF YOUR CODE · FILLED CELLS ARE THAT LANGUAGE'S REAL SHARE", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, `${all.length} SOURCES`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    langs.forEach((lang, i) => {
      const y = 82 + i * 30;
      const share = pctOf(lang, all);
      const tint = i % 2 ? c.second : c.accent;
      out.push(hiveHex(58, y - 2, 13, mix(c.panel, tint, 0.2), `stroke="${c.rule}" stroke-width="1"`));
      out.push(text(58, y + 1.5, clean(lang.name, "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3) || "?", { size: 6.5, family: MONO, weight: 700, fill: c.ink, anchor: "middle" }));
      out.push(text(96, y + 2, ellipsise(clean(lang.name, "unknown").toUpperCase(), 150, 9).text, { size: 9, family: SANS, weight: 700, fill: c.ink, spacing: 0.4 }));
      const cells = share <= 0 ? 0 : Math.max(1, Math.min(20, Math.round(share / 5)));
      for (let k = 0; k < 20; k += 1) {
        out.push(hiveHex(268.5 + k * 9.75, y - 2, 6.5, k < cells ? c.accent : c.empty, `stroke="${k < cells ? mix(c.accent, c.ink, 0.25) : c.rule}" stroke-width="0.5"`));
      }
      out.push(text(W - 32, y + 3, `${share}%`, { size: 11, family: SANS, weight: 700, fill: c.ink, anchor: "end" }));
      out.push(line(32, y + 17, W - 32, y + 17, c.rule, 'stroke-width="0.5"'));
    });
    if (!langs.length) out.push(text(32, 96, "NO NECTAR SOURCES ON THE FRAME YET", { size: 7, family: SANS, weight: 700, fill: c.soft }));
    out.push(line(32, 264, W - 32, 264, c.rule, 'stroke-width="0.6"'));
    out.push(text(32, 280, `${all.length} LANGUAGES ON THE FRAME · ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 4.6, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_SKILLS, `${spec.label} nectar sources: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)} percent`).join(", ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

function hiveLog(spec, profile, variant, theme) {
  const c = hiveColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const weeks = weekRows(profile);
  const levels = Array.from({ length: 26 }, (_, i) => weeks[i] ?? [0, 0, 0, 0, 0, 0, 0]);
  const peak = hivePeak(levels);
  const active = levels.reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const body = hivePage(c, PRINT_ACT, "COMB LOG · ONE HEX PER DAY", handle, () => {
    const out = [
      text(32, 56, "ONE HEX CELL = ONE DAY · FILL LEVEL = THAT DAY'S REAL COMMIT COUNT", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.1 }),
      text(W - 32, 56, peak ? `PEAK DAY · WEEK ${peak.i + 1} · DAY ${peak.j + 1}` : "NO DAYS IN THE LOG", { size: 4.2, family: MONO, fill: c.soft, spacing: 1.2, anchor: "end" }),
    ];
    out.push(...hiveComb(c, 48, 66, 26, 7, 11, levels, peak, 0.6));
    out.push(text(48, 222, "W1", { size: 4, family: MONO, fill: c.soft, spacing: 1 }));
    out.push(text(265, 222, "W13", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "middle" }));
    out.push(text(482, 222, "W26", { size: 4, family: MONO, fill: c.soft, spacing: 1, anchor: "end" }));
    // The fill key: one hex per level, plus the peak marker.
    out.push(text(540, 78, "FILL KEY", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.6 }));
    for (let k = 0; k < 5; k += 1) {
      const hx = 552 + k * 34;
      out.push(hiveHex(hx, 100, 9, k === 0 ? c.empty : levelFill(c.empty, c.accent, k), `stroke="${k === 0 ? c.rule : mix(c.accent, c.ink, 0.25)}" stroke-width="0.6"`));
      out.push(text(hx, 120, k === 4 ? "4+" : String(k), { size: 4.2, family: MONO, fill: c.soft, anchor: "middle" }));
    }
    out.push(text(540, 144, "0 = NO COMMITS · 4+ = BUSIEST DAYS", { size: 4, family: MONO, fill: c.soft, spacing: 0.9 }));
    out.push(hiveHex(552, 168, 9, c.second, `stroke="${c.second}" stroke-width="0.6"`));
    out.push(text(570, 171, "PEAK DAY · HIGHEST REAL LEVEL", { size: 4, family: MONO, fill: c.soft, spacing: 0.9 }));
    out.push(text(540, 196, `${active} ACTIVE DAYS · 26 WEEKS · 182 CELLS`, { size: 4, family: MONO, fill: c.soft, spacing: 0.9 }));
    [
      ["CURRENT STREAK", `${num(profile, "streak")} DAYS`],
      ["BEST STREAK", `${num(profile, "bestStreak")} DAYS`],
      ["DAYS WORKED", String(active)],
      ["THIS YEAR", `${grouped(yearTotal(profile))} COMMITS`],
    ].forEach(([key, value], i) => {
      const x = 32 + i * 206;
      out.push(text(x, 246, ellipsise(value, 190, 12).text, { size: 12, family: SANS, weight: 700, fill: c.ink }));
      out.push(text(x, 258, key, { size: 4, family: MONO, fill: c.soft, spacing: 1.4 }));
    });
    out.push(line(32, 268, W - 32, 268, c.rule, 'stroke-width="0.6"'));
    out.push(text(32, 282, `${grouped(yearTotal(profile))} COMMITS THIS YEAR · 26 WEEKS IN THE COMB LOG`, { size: 4.4, family: MONO, fill: c.soft, spacing: 1.2 }));
    return out;
  });
  return `${open(W, PRINT_ACT, `${spec.label} comb log: 26 weeks of commits in 182 hex cells, ${active} active days, ${peak ? `peak day week ${peak.i + 1} day ${peak.j + 1}` : "no peak day"}, ${num(profile, "streak")} day streak, ${num(profile, "bestStreak")} day best, ${yearTotal(profile)} contributions this year`)}${body.join("")}</svg>`;
}

function hiveConnect(spec, profile, variant, theme) {
  const c = hiveColor(paletteOf(spec, variant, theme), variant);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const notes = langsOf(profile).filter((l) => Number(l.percentage) > 0).length;
  const body = hivePage(c, PRINT_CONNECT, "LANDING BOARD · WHERE TO FIND THE KEEPER", handle, () => {
    const out = [
      text(32, 66, "KEEPER", { size: 4.4, family: MONO, fill: c.soft, spacing: 1.8 }),
      text(32, 88, ellipsise(nameOf(profile).toUpperCase(), 420, 15).text, { size: 15, family: SANS, weight: 700, fill: c.ink, spacing: 0.3 }),
      text(32, 104, ellipsise(`@${handle} · ${clean(profile.location, "unlisted")}`, 420, 5.6).text, { size: 5.6, family: MONO, fill: c.soft, spacing: 0.8 }),
      text(32, 126, ellipsise(`github.com/${handle}`, 420, 10).text, { size: 10, family: MONO, weight: 700, fill: c.accent, spacing: 0.4 }),
      text(32, 142, `LAST PUSH · ${last}`, { size: 4.2, family: MONO, fill: c.soft, spacing: 1.3 }),
    ];
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
      ["STARS", grouped(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 486 + (i % 2) * 124;
      const y = 72 + Math.floor(i / 2) * 42;
      out.push(text(x, y, key, { size: 3.9, family: MONO, fill: c.soft, spacing: 1.3 }));
      out.push(text(x, y + 18, ellipsise(value, 112, 11).text, { size: 11, family: SANS, weight: 700, fill: c.ink }));
    });
    // The landing board: a small wooden frame with a seven-cell comb rosette.
    out.push(...hiveFrame(c, 726, 52, 118, 94, 6));
    const rosette = [[785, 99, c.second], [770, 99, c.accent], [800, 99, c.accent], [777.5, 90.3, c.accent], [792.5, 90.3, c.accent], [777.5, 107.7, c.accent], [792.5, 107.7, c.accent]];
    rosette.forEach(([hx, hy, fill]) => out.push(hiveHex(hx, hy, 9.4, fill, `stroke="${mix(fill, c.ink, 0.25)}" stroke-width="0.6"`)));
    out.push(text(785, 134, "ALL FRAMES", { size: 3.4, family: MONO, fill: c.soft, spacing: 1, anchor: "middle" }));
    out.push(text(785, 160, `${repos.length} FRAMES · ${notes} LANGUAGES`, { size: 3.7, family: MONO, fill: c.soft, spacing: 0.8, anchor: "middle" }));
    return out;
  });
  return `${open(W, PRINT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/* --- The tarot deck: cream cards on a cloth, dealt from the real stars. --- */
export const HERO_TAROT = 520;

const TAROT_NUMERALS = ["I", "II", "III"];

function tarotColor(p, variant, light) {
  const cloth = variant === "light" ? "#e8e1d2" : "#14110f";
  const card = variant === "light" ? "#fffdf5" : "#efe6d0";
  return {
    cloth,
    card,
    cardInk: "#16130f",
    cardDim: "#6f6553",
    text: variant === "light" ? "#1a1712" : "#e4dbc7",
    dim: variant === "light" ? "#6a6250" : "#8c8471",
    accent: legible(p?.accent || "#c8a15a", [cloth], variant === "light" ? "#000000" : "#ffffff", 3),
    cardAccent: legible(p?.accent || "#8a5a1e", [card], "#000000", 4.5),
    second: legible(p?.second || "#8c8471", [cloth], variant === "light" ? "#000000" : "#ffffff", 2.4),
  };
}

/** A filled woodcut star: five points, black on cream. */
const tarotStar = (cx, cy, r) => {
  const pts = [];
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 ? r * 0.44 : r;
    const a = ((-90 + i * 36) * Math.PI) / 180;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(2)} ${(cy + Math.sin(a) * rad).toFixed(2)}`);
  }
  return `M ${pts.join(" L ")} Z`;
};

/**
 * The card is the repository: the deck's sun at the top, then one woodcut star
 * for every 2,000 real stars the repository has. Nothing on the card is invented.
 */
function tarotEmblem(cx, top, bottom, count, c, hollow = false) {
  const ink = c.cardInk;
  const out = [circle(cx, top + 22, 11, ink)];
  for (let i = 0; i < 12; i += 1) {
    const [x1, y1] = polarP(cx, top + 22, 15, i * 30);
    const [x2, y2] = polarP(cx, top + 22, 22, i * 30);
    out.push(line(x1, y1, x2, y2, ink, 'stroke-width="1.2"'));
  }
  if (!count) {
    if (hollow) out.push(path(tarotStar(cx, bottom - 8, 9), `fill="none" stroke="${ink}" stroke-width="1.2"`));
    return out;
  }
  const cols = Math.min(6, Math.max(3, Math.ceil(Math.sqrt(count))));
  const rows = Math.ceil(count / cols);
  const pitch = 21;
  const y0 = bottom - (rows - 1) * pitch;
  for (let i = 0; i < count; i += 1) {
    const k = i % cols;
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, count - row * cols);
    out.push(path(tarotStar(cx + (k - (inRow - 1) / 2) * pitch, y0 + row * pitch, 6.4), `fill="${ink}"`));
  }
  return out;
}

/** One card: double rule, numeral, framed woodcut panel, banner, real numbers. */
function tarotCard(c, x, y, w, h, { numeral, title, stars, foot }) {
  const out = [];
  out.push(rect(x + 4, y + 5, w, h, "#000000", 'opacity="0.35"'));
  out.push(rect(x, y, w, h, c.card));
  out.push(rect(x + 4, y + 4, w - 8, h - 8, "none", `stroke="${c.cardInk}" stroke-width="1" opacity="0.9"`));
  out.push(rect(x + 8, y + 8, w - 16, h - 16, "none", `stroke="${c.cardInk}" stroke-width="0.5" opacity="0.45"`));
  out.push(text(x + w / 2, y + 30, numeral, { size: 11, family: SERIF, weight: 700, fill: c.cardAccent, spacing: 1.6, anchor: "middle" }));
  out.push(circle(x + w / 2 - 22, y + 26, 1.3, c.cardInk), circle(x + w / 2 + 22, y + 26, 1.3, c.cardInk));
  const ix = x + 14;
  const iy = y + 40;
  const iw = w - 28;
  const ih = h - 108;
  out.push(rect(ix, iy, iw, ih, "none", `stroke="${c.cardInk}" stroke-width="0.7" opacity="0.6"`));
  // The engraved sky: dashed rules above the figure, then small stars.
  for (let i = 0; i < 11; i += 1) {
    out.push(line(ix + 6, iy + 10 + i * 8, ix + iw - 6, iy + 10 + i * 8, c.cardInk, `stroke-width="0.4" opacity="${(0.04 + 0.07 * i / 10).toFixed(2)}" stroke-dasharray="3 5"`));
  }
  [[0.2, 0.1], [0.5, 0.06], [0.8, 0.13], [0.32, 0.24], [0.7, 0.26], [0.88, 0.33], [0.14, 0.38]].forEach(([u, v]) => {
    const sx = ix + iw * u;
    const sy = iy + ih * v;
    out.push(line(sx - 2.4, sy, sx + 2.4, sy, c.cardInk, 'stroke-width="0.6" opacity="0.7"'));
    out.push(line(sx, sy - 2.4, sx, sy + 2.4, c.cardInk, 'stroke-width="0.6" opacity="0.7"'));
  });
  // One woodcut star per 2,000 real stars. Below 2,000 the card shows one hollow star.
  const marks = Math.min(24, Math.floor((Number(stars) || 0) / 2000));
  out.push(...tarotEmblem(ix + iw / 2, iy + 2, iy + ih - 30, marks, c, (Number(stars) || 0) > 0));
  out.push(text(x + w / 2, iy + ih - 12, marks || (Number(stars) || 0) > 0 ? "ONE MARK PER 2,000 STARS" : "NO STARS YET", { size: 4.2, family: MONO, fill: c.cardDim, spacing: 1, anchor: "middle" }));
  out.push(rect(x + 16, y + h - 60, w - 32, 22, "none", `stroke="${c.cardInk}" stroke-width="0.7" opacity="0.85"`));
  out.push(text(x + w / 2, y + h - 44, ellipsise(title, w - 44, 8.4).text, { size: 8.4, family: SERIF, weight: 700, fill: c.cardInk, spacing: 1, anchor: "middle" }));
  out.push(text(x + w / 2, y + h - 24, foot, { size: 4.4, family: MONO, fill: c.cardDim, spacing: 1.2, anchor: "middle" }));
  return out;
}

/** The back of a card: a diamond lattice, for a slot with no repository. */
function tarotBack(c, x, y, w, h) {
  const out = [rect(x + 4, y + 5, w, h, "#000000", 'opacity="0.35"'), rect(x, y, w, h, c.card)];
  out.push(rect(x + 4, y + 4, w - 8, h - 8, "none", `stroke="${c.cardAccent}" stroke-width="1.2" opacity="0.9"`));
  for (let r = 0; r < 14; r += 1) {
    for (let k = 0; k < 9; k += 1) {
      const px = x + 12 + k * 20;
      const py = y + 14 + r * 20;
      if (px > x + w - 12 || py > y + h - 12) continue;
      out.push(path(`M ${px} ${py - 5} L ${px + 5} ${py} L ${px} ${py + 5} L ${px - 5} ${py} Z`, `fill="none" stroke="${c.cardInk}" stroke-width="0.5" opacity="0.22"`));
    }
  }
  out.push(circle(x + w / 2, y + h / 2, 26, "none", `stroke="${c.cardAccent}" stroke-width="1" opacity="0.8"`));
  out.push(text(x + w / 2, y + h / 2 + 5, "\u2726", { size: 18, fill: c.cardAccent, anchor: "middle" }));
  return out;
}

function tarotHero(spec, profile, variant, theme) {
  const p = paletteOf(spec, variant, theme);
  const light = variant === "light";
  const c = tarotColor(p, variant, light);
  const name = nameOf(profile);
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const total = num(profile, "totalRepos") || repos.length;
  const stars = num(profile, "totalStars");
  const year = yearTotal(profile);
  const dealt = [...repos].sort((a, b) => (Number(b.stars) || 0) - (Number(a.stars) || 0)).slice(0, 3);
  const positions = ["MOST STARRED", "SECOND MOST STARRED", "THIRD MOST STARRED"];
  const body = [rect(0, 0, W, HERO_TAROT, c.cloth)];

  // The cloth: a faint cross grain, so the table reads as cloth and not as a flat fill.
  for (let i = 0; i < 26; i += 1) {
    body.push(line(0, 20 + i * 20, W, 20 + i * 20, c.text, 'stroke-width="0.4" opacity="0.035" stroke-dasharray="2 6"'));
  }

  body.push(text(36, 46, "TAROT DECK", { size: 13, family: SERIF, weight: 700, fill: c.text, spacing: 3.4 }));
  body.push(text(36, 62, "A THREE-CARD SPREAD \u00b7 EVERY CARD IS A REAL REPOSITORY", { size: 4.8, family: MONO, fill: c.dim, spacing: 1.4 }));
  body.push(text(844, 46, ellipsise(name.toUpperCase(), 320, 10).text, { size: 10, family: SERIF, weight: 700, fill: c.text, spacing: 1.4, anchor: "end" }));
  body.push(text(844, 62, `@${handle} \u00b7 ${clean(profile.location, "unlisted").toUpperCase()}`, { size: 4.8, family: MONO, fill: c.dim, spacing: 1.2, anchor: "end" }));
  body.push(line(36, 74, 844, 74, c.accent, 'stroke-width="0.9" opacity="0.8"'));

  const cw = 190;
  const ch = 316;
  const cy = 100;
  dealt.forEach((repo, i) => {
    const cx = 119 + i * (cw + 36);
    const repoStars = Number(repo.stars) || 0;
    body.push(...tarotCard(c, cx, cy, cw, ch, {
      numeral: TAROT_NUMERALS[i],
      title: clean(repo.name, "untitled").replace(/[-_]/g, " ").toUpperCase(),
      stars: repoStars,
      foot: `${formatCompact(repoStars)} STARS \u00b7 ${clean(repo.language, "mixed").toUpperCase()}`,
    }));
    body.push(text(cx + cw / 2, cy + ch + 24, positions[i], { size: 5.2, family: MONO, fill: c.dim, spacing: 1.8, anchor: "middle" }));
    body.push(text(cx + cw / 2, cy + ch + 38, `${grouped(repoStars)} STARS`, { size: 7.4, family: SERIF, weight: 700, fill: c.text, spacing: 0.6, anchor: "middle" }));
  });
  for (let i = dealt.length; i < 3; i += 1) {
    const cx = 119 + i * (cw + 36);
    body.push(...tarotBack(c, cx, cy, cw, ch));
    body.push(text(cx + cw / 2, cy + ch + 24, "NO CARD DEALT", { size: 5.2, family: MONO, fill: c.dim, spacing: 1.8, anchor: "middle" }));
  }

  // The reading: what the spread is made of, then the address.
  body.push(line(36, 470, 844, 470, c.second, 'stroke-width="0.8" opacity="0.7"'));
  body.push(text(36, 490, `${grouped(total)} REPOSITORIES \u00b7 ${grouped(year)} COMMITS THIS YEAR \u00b7 ${grouped(stars)} STARS`, { size: 5.2, family: MONO, fill: c.dim, spacing: 1.4 }));
  body.push(text(440, 490, `${dealt.length} OF ${grouped(total)} CARDS FACE UP \u00b7 ONE MARK PER 2,000 STARS`, { size: 5.2, family: MONO, fill: c.text, spacing: 1.2, anchor: "middle" }));
  body.push(text(844, 490, `github.com/${handle}`, { size: 5.2, family: MONO, fill: c.dim, spacing: 1.2, anchor: "end" }));
  if (light) {
    body.push(text(844, 506, "FIG. 5 \u00b7 THREE-CARD SPREAD", { size: 4.6, family: MONO, fill: c.dim, spacing: 1.4, anchor: "end" }));
  }

  return `${open(W, HERO_TAROT, `${name}: tarot spread, ${dealt.length} cards face up from ${total} repositories, one woodcut star mark per 2,000 stars; card one ${dealt[0] ? clean(dealt[0].name, "no repo") + " at " + (Number(dealt[0].stars) || 0) + " stars" : "not dealt"}, card two ${dealt[1] ? clean(dealt[1].name, "no repo") + " at " + (Number(dealt[1].stars) || 0) + " stars" : "not dealt"}, card three ${dealt[2] ? clean(dealt[2].name, "no repo") + " at " + (Number(dealt[2].stars) || 0) + " stars" : "not dealt"}, ${stars} stars and ${year} commits this year`)}${body.join("")}</svg>`;
}

/* --- The tarot panels: the same cloth and the same cream cards. --- */
export const TAROT_ABOUT = 200;
export const TAROT_CARD_H = 190;
export const TAROT_SKILLS = 300;
export const TAROT_YEAR = 300;
export const TAROT_CONNECT = 172;

function tarotPanel(p, variant, H, cap, handle, body) {
  const light = variant === "light";
  const c = tarotColor(p, variant, light);
  const out = [rect(0, 0, W, H, c.cloth)];
  for (let i = 0; i < Math.ceil(H / 20); i += 1) out.push(line(0, 10 + i * 20, W, 10 + i * 20, c.text, 'stroke-width="0.4" opacity="0.035" stroke-dasharray="2 6"'));
  out.push(text(28, 30, cap, { size: 5.4, family: MONO, fill: c.dim, spacing: 2 }));
  out.push(text(W - 28, 30, `github.com/${handle}`, { size: 5, family: MONO, fill: c.dim, spacing: 1.2, anchor: "end" }));
  out.push(line(28, 40, W - 28, 40, c.accent, 'stroke-width="0.8" opacity="0.65"'));
  out.push(...body(c));
  if (light) out.push(rect(6, 6, W - 12, H - 12, "none", `stroke="${c.text}" stroke-width="0.5" opacity="0.3"`));
  return out;
}

/** A centred row of pips. */
function tarotPips(c, cx, y, count, r = 3.2, gap = 11) {
  const out = [];
  for (let i = 0; i < count; i += 1) out.push(circle(cx + (i - (count - 1) / 2) * gap, y, r, c.cardInk));
  return out;
}

/** The four suits, as woodcut emblems: cup, wand, sword, coin. */
function tarotSuit(c, cx, cy, kind) {
  const ink = c.cardInk;
  if (kind === "cup") {
    return [
      path(`M ${cx - 15} ${cy - 12} Q ${cx - 12} ${cy + 8} ${cx} ${cy + 10} Q ${cx + 12} ${cy + 8} ${cx + 15} ${cy - 12} Z`, `fill="${ink}"`),
      rect(cx - 2.4, cy + 10, 4.8, 9, ink),
      rect(cx - 10, cy + 19, 20, 3.4, ink),
    ];
  }
  if (kind === "wand") {
    return [
      line(cx, cy - 22, cx, cy + 22, ink, 'stroke-width="3.4"'),
      circle(cx, cy - 24, 4.4, ink),
      path(`M ${cx} ${cy - 8} Q ${cx + 14} ${cy - 10} ${cx + 12} ${cy + 2} Q ${cx + 4} ${cy + 2} ${cx} ${cy - 8} Z`, `fill="${ink}"`),
      path(`M ${cx} ${cy + 8} Q ${cx - 14} ${cy + 6} ${cx - 12} ${cy + 18} Q ${cx - 4} ${cy + 18} ${cx} ${cy + 8} Z`, `fill="${ink}"`),
    ];
  }
  if (kind === "sword") {
    return [
      path(`M ${cx} ${cy - 24} L ${cx + 4.4} ${cy + 2} L ${cx} ${cy + 10} L ${cx - 4.4} ${cy + 2} Z`, `fill="${ink}"`),
      rect(cx - 13, cy + 8, 26, 3.4, ink),
      rect(cx - 2.4, cy + 11, 4.8, 10, ink),
      circle(cx, cy + 23, 3, ink),
    ];
  }
  return [
    circle(cx, cy, 20, "none", `stroke="${ink}" stroke-width="3"`),
    circle(cx, cy, 15, "none", `stroke="${ink}" stroke-width="0.8"`),
    path(tarotStar(cx, cy, 11), `fill="${ink}"`),
  ];
}

/** 002 — the reading: who the deck is about, and what the three lines say. */
function tarotAbout(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const langs = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const top = [...langs].sort((a, b) => (Number(b.percentage) || 0) - (Number(a.percentage) || 0))[0];
  const total = num(profile, "totalRepos") || reposOf(profile).length;
  const body = tarotPanel(paletteOf(spec, variant, theme), variant, TAROT_ABOUT, "THE READING \u00b7 WHO THE DECK IS ABOUT", handle, (c) => {
    const out = [rect(24, 54, 832, 132, "#000000", 'opacity="0.3"'), rect(24, 54, 832, 132, c.card)];
    out.push(rect(28, 58, 824, 124, "none", `stroke="${c.cardInk}" stroke-width="1" opacity="0.9"`));
    const px = 40;
    const py = 66;
    if (Array.isArray(profile?.avatarGrid)) {
      out.push(`<defs><clipPath id="tr-ab"><rect x="${px}" y="${py}" width="56" height="56"/></clipPath></defs>`);
      out.push(mosaic(profile.avatarGrid, { x: px, y: py, cell: 56 / 28, clipId: "tr-ab-grid" }));
    } else {
      out.push(rect(px, py, 56, 56, c.cardInk, 'opacity="0.08"'));
      out.push(text(px + 28, py + 36, nameOf(profile).split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase(), { size: 20, family: SERIF, weight: 700, fill: c.cardInk, anchor: "middle" }));
    }
    out.push(rect(px - 2, py - 2, 60, 60, "none", `stroke="${c.cardInk}" stroke-width="1"`));
    out.push(text(112, 90, ellipsise(nameOf(profile).toUpperCase(), 340, 16).text, { size: 16, family: SERIF, weight: 700, fill: c.cardInk, spacing: 1.2 }));
    out.push(text(112, 106, `@${handle} \u00b7 ${clean(profile.location, "unlisted")}`, { size: 5.6, family: MONO, fill: c.cardDim, spacing: 1.2 }));
    clampLines(clean(profile.bio, "No bio given."), 340, 7.4, 2).forEach((row, i) => out.push(text(112, 128 + i * 12, row, { size: 7.4, family: SERIF, fill: c.cardInk, opacity: 0.92 })));
    out.push(text(112, 166, `SIGNED ${clean(profile.company, "independent").toUpperCase()} \u00b7 ${clean(profile.location, "unlisted").toUpperCase()}`, { size: 4.4, family: MONO, fill: c.cardDim, spacing: 1.3 }));
    out.push(line(494, 66, 494, 174, c.cardInk, 'stroke-width="0.6" opacity="0.4"'));
    [
      ["THE DECK", `${grouped(total)} REPOSITORIES \u00b7 ${grouped(num(profile, "totalStars"))} STARS`],
      ["THE SIGNIFICATOR", top ? `${clean(top.name, "no language").toUpperCase()} \u00b7 ${pctOf(top, langs)}% OF YOUR CODE` : "NO LANGUAGE YET"],
      ["THE YEAR", `${grouped(yearTotal(profile))} COMMITS \u00b7 BEST STREAK ${num(profile, "bestStreak")} DAYS`],
    ].forEach(([key, value], i) => {
      const y = 78 + i * 34;
      out.push(text(516, y, key, { size: 4.6, family: MONO, fill: c.cardAccent, spacing: 1.8 }));
      out.push(text(516, y + 15, ellipsise(value, 320, 11).text, { size: 11, family: SERIF, weight: 700, fill: c.cardInk, spacing: 0.6 }));
    });
    return out;
  });
  return `${open(W, TAROT_ABOUT, `${nameOf(profile)}: the reading, @${handle}, ${total} repositories, ${num(profile, "totalStars")} stars, signifier ${top ? clean(top.name, "none") : "none"}, ${yearTotal(profile)} commits this year, best streak ${num(profile, "bestStreak")} days, ${clean(profile.bio, "no bio")}`)}${body.join("")}</svg>`;
}

/** 003 — one repository as a small card: a pip grid and the real numbers. */
function tarotCardPanel(spec, repo, index, variant, theme) {
  const c = tarotColor(paletteOf(spec, variant, theme), variant, variant === "light");
  const stars = Number(repo.stars) || 0;
  const marks = Math.min(12, Math.round(stars / 1000));
  const out = [rect(0, 0, CARD_W, TAROT_CARD_H, c.cloth)];
  out.push(rect(10, 10, CARD_W - 20, TAROT_CARD_H - 20, c.card));
  out.push(rect(14, 14, CARD_W - 28, TAROT_CARD_H - 28, "none", `stroke="${c.cardInk}" stroke-width="0.9" opacity="0.85"`));
  out.push(line(124, 22, 124, TAROT_CARD_H - 22, c.cardInk, 'stroke-width="0.6" opacity="0.4"'));
  // One pip per 1,000 stars, in three columns.
  const cols = 3;
  for (let i = 0; i < marks; i += 1) {
    const k = i % cols;
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, marks - row * cols);
    out.push(path(tarotStar(58 + (k - (inRow - 1) / 2) * 20, 56 + row * 20, 6), `fill="${c.cardInk}"`));
  }
  if (!marks) out.push(path(tarotStar(58, 62, 8), `fill="none" stroke="${c.cardInk}" stroke-width="1.1"`));
  out.push(text(58, 40, "MINOR", { size: 4.2, family: MONO, fill: c.cardAccent, spacing: 2, anchor: "middle" }));
  out.push(text(58, TAROT_CARD_H - 26, `${marks || 0} \u00d7 1K`, { size: 4.2, family: MONO, fill: c.cardDim, spacing: 1.2, anchor: "middle" }));
  out.push(text(140, 40, ellipsise(clean(repo.name, "untitled").replace(/[-_]/g, " ").toUpperCase(), 232, 12).text, { size: 12, family: SERIF, weight: 700, fill: c.cardInk, spacing: 0.8 }));
  out.push(text(140, 52, clean(repo.language, "mixed").toUpperCase(), { size: 4.4, family: MONO, fill: c.cardAccent, spacing: 1.4 }));
  clampLines(clean(repo.description, "no description given"), 232, 7, 2).forEach((row, i) => out.push(text(140, 72 + i * 11, row, { size: 7, family: SERIF, fill: c.cardInk, opacity: 0.9 })));
  out.push(line(140, 104, CARD_W - 20, 104, c.cardInk, 'stroke-width="0.6" opacity="0.4"'));
  [
    ["STARS", grouped(stars)],
    ["FORKS", grouped(Number(repo.forks) || 0)],
    ["LAST PUSH", clean(repo.pushedAt).slice(0, 10) || "undated"],
  ].forEach(([key, value], i) => {
    const x = 140 + i * 84;
    out.push(text(x, 124, ellipsise(value, 80, 9).text, { size: 9, family: SERIF, weight: 700, fill: c.cardInk }));
    out.push(text(x, 136, key, { size: 4, family: MONO, fill: c.cardDim, spacing: 1.2 }));
  });
  out.push(text(140, TAROT_CARD_H - 30, `CARD ${String(index + 1).padStart(2, "0")} OF THE MINOR ARCANA`, { size: 4, family: MONO, fill: c.cardDim, spacing: 1.2 }));
  if (variant === "light") out.push(rect(4, 4, CARD_W - 8, TAROT_CARD_H - 8, "none", `stroke="${c.text}" stroke-width="0.5" opacity="0.3"`));
  return `${open(CARD_W, TAROT_CARD_H, `${clean(repo.name, "a repository")}: minor arcana card ${index + 1}, ${stars} stars as ${marks} star marks, ${Number(repo.forks) || 0} forks, ${clean(repo.language, "mixed")}, last push ${clean(repo.pushedAt).slice(0, 10) || "undated"}`)}${out.join("")}</svg>`;
}

/** 004 — the suits: one card per language, a suit emblem and a pip per ten percent. */
function tarotSkills(spec, profile, variant, theme) {
  const all = langsOf(profile).filter((l) => Number(l.percentage) > 0);
  const langs = all.slice(0, 6);
  const kinds = ["cup", "wand", "sword", "coin"];
  const body = tarotPanel(paletteOf(spec, variant, theme), variant, TAROT_SKILLS, "THE SUITS \u00b7 ONE CARD PER LANGUAGE", handleOf(profile), (c) => {
    const out = [text(28, 60, "EVERY LANGUAGE IS A SUIT \u00b7 ONE PIP IS TEN PERCENT OF YOUR CODE", { size: 5.4, family: MONO, fill: c.dim, spacing: 1.4 })];
    const n = Math.max(1, langs.length);
    const w = n > 4 ? 124 : 172;
    const gap = n > 1 ? (824 - n * w) / (n - 1) : 0;
    langs.forEach((lang, i) => {
      const x = 28 + i * (w + gap);
      const share = pctOf(lang, all);
      out.push(rect(x + 3, 79, w, 180, "#000000", 'opacity="0.28"'));
      out.push(rect(x, 76, w, 180, c.card));
      out.push(rect(x + 4, 80, w - 8, 172, "none", `stroke="${c.cardInk}" stroke-width="0.9" opacity="0.85"`));
      out.push(...tarotSuit(c, x + w / 2, 126, kinds[i % 4]));
      out.push(line(x + 16, 156, x + w - 16, 156, c.cardInk, 'stroke-width="0.6" opacity="0.4"'));
      out.push(text(x + w / 2, 176, ellipsise(clean(lang.name, "unknown").toUpperCase(), w - 18, 8).text, { size: 8, family: SERIF, weight: 700, fill: c.cardInk, spacing: 0.8, anchor: "middle" }));
      out.push(text(x + w / 2, 202, `${share}%`, { size: 17, family: SERIF, weight: 700, fill: c.cardAccent, anchor: "middle" }));
      out.push(...tarotPips(c, x + w / 2, 222, Math.min(10, Math.max(1, Math.round(share / 10))), 3.2, 12));
      out.push(text(x + w / 2, 240, "OF YOUR CODE", { size: 3.8, family: MONO, fill: c.cardDim, spacing: 1.2, anchor: "middle" }));
      out.push(text(x + w / 2, 250, `RANK ${String(i + 1).padStart(2, "0")}`, { size: 3.8, family: MONO, fill: c.cardDim, spacing: 1.2, anchor: "middle" }));
    });
    if (!langs.length) out.push(text(28, 120, "no suits in the deck yet", { size: 9, family: SERIF, fill: c.text }));
    out.push(line(28, 274, W - 28, 274, c.second, 'stroke-width="0.8" opacity="0.6"'));
    out.push(text(28, 288, `${all.length} LANGUAGES IN THE DECK \u00b7 ${grouped(yearTotal(profile))} COMMITS THIS YEAR`, { size: 5, family: MONO, fill: c.dim, spacing: 1.3 }));
    return out;
  });
  return `${open(W, TAROT_SKILLS, `${spec.label} suits: ${langs.length ? langs.map((l) => `${l.name} ${pctOf(l, all)}%`).join(", ") : "no languages"}, ${yearTotal(profile)} commits this year`)}${body.join("")}</svg>`;
}

/** 005 — the year dealt out: one small card per week, face down when the week was empty. */
function tarotYear(spec, profile, variant, theme) {
  const totals = weekTotals(profile).slice(-26);
  const active = weekRows(profile).reduce((n, week) => n + week.filter((lvl) => lvl > 0).length, 0);
  const peak = totals.length ? Math.max(...totals) : 0;
  const body = tarotPanel(paletteOf(spec, variant, theme), variant, TAROT_YEAR, "THE YEAR, DEALT \u00b7 ONE CARD A WEEK", handleOf(profile), (c) => {
    const out = [text(28, 60, "FACE DOWN MEANS NO COMMITS THAT WEEK \u00b7 THE TALLEST NUMBER IS YOUR BEST WEEK", { size: 5.4, family: MONO, fill: c.dim, spacing: 1.4 })];
    const w = 56;
    const h = 86;
    const gap = 8;
    totals.forEach((t, i) => {
      const x = 28 + (i % 13) * (w + gap);
      const y = 74 + Math.floor(i / 13) * (h + 18);
      if (t > 0) {
        out.push(rect(x + 2, y + 3, w, h, "#000000", 'opacity="0.3"'));
        out.push(rect(x, y, w, h, c.card));
        out.push(rect(x + 3, y + 3, w - 6, h - 6, "none", `stroke="${t === peak ? c.cardAccent : c.cardInk}" stroke-width="${t === peak ? 1.4 : 0.7}" opacity="0.9"`));
        out.push(text(x + w / 2, y + 14, String(i + 1), { size: 3.8, family: MONO, fill: c.cardDim, spacing: 1, anchor: "middle" }));
        out.push(line(x + w / 2 - 6, y + 22, x + w / 2 + 6, y + 22, c.cardAccent, 'stroke-width="0.8" opacity="0.8"'));
        out.push(text(x + w / 2, y + 62, String(t), { size: t > 99 ? 15 : 18, family: SERIF, weight: 700, fill: c.cardInk, anchor: "middle" }));
        out.push(text(x + w / 2, y + 74, t === 1 ? "COMMIT" : "COMMITS", { size: 3.4, family: MONO, fill: c.cardDim, spacing: 1, anchor: "middle" }));
      } else {
        out.push(rect(x, y, w, h, c.card, 'opacity="0.5"'));
        out.push(rect(x + 3, y + 3, w - 6, h - 6, "none", `stroke="${c.cardInk}" stroke-width="0.6" opacity="0.3"`));
        for (let r = 0; r < 3; r += 1) {
          for (let k = 0; k < 2; k += 1) out.push(path(`M ${x + 18 + k * 20} ${y + 24 + r * 20} l 5 5 l -5 5 l -5 -5 Z`, `fill="none" stroke="${c.cardInk}" stroke-width="0.5" opacity="0.22"`));
        }
        out.push(text(x + w / 2, y + 78, String(i + 1), { size: 3.4, family: MONO, fill: c.cardDim, spacing: 1, anchor: "middle", opacity: 0.7 }));
      }
    });
    out.push(line(28, 274, W - 28, 274, c.second, 'stroke-width="0.8" opacity="0.6"'));
    out.push(text(28, 288, `${active} DAYS WORKED \u00b7 BEST WEEK ${peak} COMMITS \u00b7 BEST STREAK ${num(profile, "bestStreak")} DAYS`, { size: 5, family: MONO, fill: c.dim, spacing: 1.3 }));
    return out;
  });
  return `${open(W, TAROT_YEAR, `${spec.label} year: 26 weeks dealt, ${active} days worked, best week ${peak} commits, best streak ${num(profile, "bestStreak")} days`)}${body.join("")}</svg>`;
}

/** 006 — the draw: the signifier card, the deck, and the counts on the table. */
function tarotConnect(spec, profile, variant, theme) {
  const handle = handleOf(profile);
  const repos = reposOf(profile);
  const last = clean(repos[0]?.pushedAt).slice(0, 10) || "undated";
  const body = tarotPanel(paletteOf(spec, variant, theme), variant, TAROT_CONNECT, "THE DRAW \u00b7 THE SIGNIFICATOR CARD", handle, (c) => {
    const out = [rect(27, 55, 456, 104, "#000000", 'opacity="0.3"'), rect(24, 52, 456, 104, c.card)];
    out.push(rect(28, 56, 448, 96, "none", `stroke="${c.cardInk}" stroke-width="0.9" opacity="0.85"`));
    out.push(text(44, 76, "SIGNIFICATOR", { size: 4.2, family: MONO, fill: c.cardAccent, spacing: 2 }));
    out.push(text(44, 98, ellipsise(nameOf(profile).toUpperCase(), 410, 15).text, { size: 15, family: SERIF, weight: 700, fill: c.cardInk, spacing: 1 }));
    out.push(text(44, 116, `@${handle} \u00b7 ${clean(profile.location, "unlisted")} \u00b7 LAST PUSH ${last}`, { size: 4.8, family: MONO, fill: c.cardDim, spacing: 1.2 }));
    out.push(text(44, 140, `github.com/${handle}`, { size: 10, family: SERIF, weight: 700, fill: c.cardAccent }));
    // The rest of the deck, face down beside the card.
    [0, 7].forEach((dx) => {
      out.push(rect(498 + dx, 58 + dx, 54, 92, c.card, 'opacity="0.9"'));
      out.push(rect(501 + dx, 61 + dx, 48, 86, "none", `stroke="${c.cardInk}" stroke-width="0.6" opacity="0.35"`));
    });
    [
      ["FOLLOWERS", grouped(num(profile, "followers"))],
      ["FOLLOWING", grouped(num(profile, "following"))],
      ["REPOSITORIES", grouped(num(profile, "totalRepos") || repos.length)],
      ["STARS", grouped(num(profile, "totalStars"))],
    ].forEach(([key, value], i) => {
      const x = 596 + (i % 2) * 136;
      const y = 72 + Math.floor(i / 2) * 50;
      out.push(text(x, y, value, { size: 13, family: SERIF, weight: 700, fill: c.text }));
      out.push(text(x, y + 12, key, { size: 4, family: MONO, fill: c.dim, spacing: 1.3 }));
    });
    return out;
  });
  return `${open(W, TAROT_CONNECT, `${nameOf(profile)} on GitHub: @${handle}, github.com/${handle}, ${num(profile, "followers")} followers, ${num(profile, "following")} following, ${num(profile, "totalRepos") || repos.length} repositories, ${num(profile, "totalStars")} stars, last push ${last}`)}${body.join("")}</svg>`;
}

/** [name, render, width, height, cards?] — the same tuple the pro drivers use. */
export function worldPanels(spec) {
  const legend = spec.panels;
  const cyber = spec.heroLayout === "cyber";
  const y2k = spec.heroLayout === "y2k";
  const subject = spec.heroLayout === "subject";
  const icons = spec.heroLayout === "icons";
  const chart = spec.heroLayout === "chart";
  const glass = spec.heroLayout === "terrarium";
  const flyer = spec.heroLayout === "flyer";
  const vest = spec.heroLayout === "vest";
  const note = spec.heroLayout === "notebook";
  const stamp = spec.heroLayout === "stamp";
  const arcade = spec.heroLayout === "arcade";
  const cockpit = spec.heroLayout === "cockpit";
  const tarot = spec.heroLayout === "tarot";
  const sonar = spec.heroLayout === "sonar";
  const ipa = spec.heroLayout === "ipa";
  const patch = spec.heroLayout === "patch";
  const pyramid = spec.heroLayout === "pyramid";
  const cave = spec.heroLayout === "cave";
  const ski = spec.heroLayout === "ski";
  const match = spec.heroLayout === "matchbook";
  const lookout = spec.heroLayout === "lookout";
  const rail = spec.heroLayout === "timetable";
  const hive = spec.heroLayout === "hive";
  const pcb = spec.heroLayout === "pcb";
  const statcard = spec.heroLayout === "statcard";
  const pulp = spec.heroLayout === "pulp";
  const want = spec.heroLayout === "wanted";
  const splash = spec.heroLayout === "splash";
  const backpage = spec.heroLayout === "backpage";
  const knit = spec.heroLayout === "knit";
  const rpg = spec.heroLayout === "rpg";
  // The six printed worlds share one set of five lower panels: about, card,
  // skills, activity, connect. One lookup keeps the tuple list readable.
  const printSet = pulp ? [pulpAbout, pulpCard, pulpSkills, pulpActivity, pulpConnect]
    : want ? [wantedAbout, wantedCard, wantedSkills, wantedActivity, wantedConnect]
      : splash ? [splashAbout, splashCard, splashSkills, splashActivity, splashConnect]
        : backpage ? [backpageAbout, backpageCard, backpageSkills, backpageActivity, backpageConnect]
          : knit ? [knitAbout, knitCard, knitSkills, knitActivity, knitConnect]
            : rpg ? [rpgAbout, rpgCard, rpgSkills, rpgActivity, rpgConnect] : null;
  const panels = [
    [legend.hero, (profile, theme, variant) => (rpg ? rpgHero(spec, profile, variant, theme) : knit ? knitHero(spec, profile, variant, theme) : backpage ? backpageHero(spec, profile, variant, theme) : splash ? splashHero(spec, profile, variant, theme) : pulp ? pulpHero(spec, profile, variant, theme) : want ? wantedHero(spec, profile, variant, theme) : statcard ? statHero(spec, profile, variant, theme) : ipa ? ipaHero(spec, profile, variant, theme) : patch ? patchHero(spec, profile, variant, theme) : pyramid ? pyramidHero(spec, profile, variant, theme) : cave ? caveHero(spec, profile, variant, theme) : ski ? skiHero(spec, profile, variant, theme) : match ? matchHero(spec, profile, variant, theme) : lookout ? lookoutHero(spec, profile, variant, theme) : rail ? railHero(spec, profile, variant, theme) : hive ? hiveHero(spec, profile, variant, theme) : pcb ? pcbHero(spec, profile, variant, theme) : sonar ? sonarHero(spec, profile, variant, theme) : tarot ? tarotHero(spec, profile, variant, theme) : cockpit ? cockpitHero(spec, profile, variant, theme) : arcade ? arcadeHero(spec, profile, variant, theme) : stamp ? stampHero(spec, profile, variant, theme) : note ? notebookHero(spec, profile, variant, theme) : cyber ? cyberHero(spec, profile, variant, theme) : heroPanel(spec, profile, variant, theme)), W, rpg ? HERO_RPG : knit ? HERO_KNIT : backpage ? HERO_BACKPAGE : splash ? HERO_SPLASH : pulp ? HERO_PULP : want ? HERO_WANTED : statcard ? HERO_STAT : ipa ? HERO_IPA : patch ? HERO_PATCH : pyramid ? HERO_PYRAMID : cave ? HERO_CAVE : ski ? HERO_SKI : match ? HERO_MATCH : lookout ? HERO_LOOKOUT : rail ? HERO_RAIL : hive ? HERO_HIVE : pcb ? HERO_PCB : sonar ? HERO_SONAR : tarot ? HERO_TAROT : cockpit ? HERO_COCKPIT : arcade ? HERO_ARCADE : subject ? HERO_SUBJECT : y2k ? HERO_Y2K : icons ? HERO_ICONS : chart ? HERO_CHART : glass ? HERO_GLASS : flyer ? HERO_FLYER : vest ? HERO_VEST : note ? HERO_NOTEBOOK : stamp ? HERO_STAMP : cyber ? HERO_CYBER : HERO],
    [legend.about, (profile, theme, variant) => (printSet ? printSet[0](spec, profile, variant, theme) : statcard ? statAbout(spec, profile, variant, theme) : ipa ? ipaAbout(spec, profile, variant, theme) : patch ? patchAbout(spec, profile, variant, theme) : pyramid ? pyrAbout(spec, profile, variant, theme) : cave ? caveAbout(spec, profile, variant, theme) : ski ? skiAbout(spec, profile, variant, theme) : match ? matchAbout(spec, profile, variant, theme) : lookout ? lookoutAbout(spec, profile, variant, theme) : rail ? railAbout(spec, profile, variant, theme) : hive ? hiveAbout(spec, profile, variant, theme) : pcb ? pcbAbout(spec, profile, variant, theme) : sonar ? sonarAbout(spec, profile, variant, theme) : tarot ? tarotAbout(spec, profile, variant, theme) : cockpit ? cockpitAbout(spec, profile, variant, theme) : arcade ? arcadeAbout(spec, profile, variant, theme) : stamp ? stampAbout(spec, profile, variant, theme) : note ? noteAbout(spec, profile, variant, theme) : chart ? chartAbout(spec, profile, variant, theme) : glass ? glassSpecimen(spec, profile, variant, theme) : flyer ? gigHandbill(spec, profile, variant, theme) : vest ? vestLining(spec, profile, variant, theme) : y2k ? y2kAbout(spec, profile, variant, theme) : subject ? subjectAbout(spec, profile, variant, theme) : icons ? iconAbout(spec, profile, variant, theme) :         aboutPanel(spec, profile, variant, theme)), W, printSet ? PRINT_ABOUT : statcard ? STAT_ABOUT : ipa ? PRINT_ABOUT : patch ? PRINT_ABOUT : pyramid ? PRINT_ABOUT : cave ? PRINT_ABOUT : ski ? PRINT_ABOUT : match ? PRINT_ABOUT : lookout ? PRINT_ABOUT : rail ? PRINT_ABOUT : hive ? PRINT_ABOUT : pcb ? PRINT_ABOUT : sonar ? SONAR_ABOUT : tarot ? TAROT_ABOUT : cockpit ? COCKPIT_ABOUT : arcade ? ARCADE_ABOUT : stamp ? STAMP_ABOUT : note ? NOTE_ABOUT : subject ? SUBJECT_ABOUT : y2k ? Y2K_ABOUT : icons ? ICON_ABOUT : chart ? CHART_ABOUT : glass ? GLASS_ABOUT : flyer ? GIG_ABOUT : vest ? VEST_ABOUT : ABOUT],
    ["card", (repo, index, theme, variant) => (printSet ? printSet[1](spec, repo, index, variant, theme) : statcard ? statCard(spec, repo, index, variant, theme) : ipa ? ipaCard(spec, repo, index, variant, theme) : patch ? patchCard(spec, repo, index, variant, theme) : pyramid ? pyrCard(spec, repo, index, variant, theme) : cave ? caveCard(spec, repo, index, variant, theme) : ski ? skiCard(spec, repo, index, variant, theme) : match ? matchCard(spec, repo, index, variant, theme) : lookout ? lookoutCard(spec, repo, index, variant, theme) : rail ? railCard(spec, repo, index, variant, theme) : hive ? hiveCard(spec, repo, index, variant, theme) : pcb ? pcbCard(spec, repo, index, variant, theme) : sonar ? sonarCard(spec, repo, index, variant, theme) : tarot ? tarotCardPanel(spec, repo, index, variant, theme) : cockpit ? cockpitCard(spec, repo, index, variant, theme) : arcade ? arcadeCard(spec, repo, index, variant, theme) : stamp ? stampCard(spec, repo, index, variant, theme) : note ? noteCard(spec, repo, index, variant, theme) : chart ? chartCard(spec, repo, index, variant, theme) : glass ? glassCard(spec, repo, index, variant, theme) : flyer ? gigCard(spec, repo, index, variant, theme) : vest ? vestCard(spec, repo, index, variant, theme) : y2k ? y2kCard(spec, repo, index, variant, theme) : subject ? subjectCard(spec, repo, index, variant, theme) : icons ? iconCard(spec, repo, index, variant, theme) :         cardPanel(spec, repo, index, variant, theme)), CARD_W, printSet ? PRINT_CARD_H : statcard ? STAT_CARD_H : ipa ? PRINT_CARD_H : patch ? PRINT_CARD_H : pyramid ? PRINT_CARD_H : cave ? PRINT_CARD_H : ski ? PRINT_CARD_H : match ? PRINT_CARD_H : lookout ? PRINT_CARD_H : rail ? PRINT_CARD_H : hive ? PRINT_CARD_H : pcb ? PRINT_CARD_H : sonar ? SONAR_CARD_H : tarot ? TAROT_CARD_H : cockpit ? COCKPIT_CARD_H : arcade ? ARCADE_CARD_H : stamp ? STAMP_CARD_H : note ? NOTE_CARD_H : subject ? SUBJECT_CARD_H : y2k ? Y2K_CARD_H : icons ? ICON_CARD_H : chart ? CHART_CARD_H : glass ? GLASS_CARD_H : flyer ? GIG_CARD_H : vest ? VEST_CARD_H : CARD_H, true],
    [legend.skills, (profile, theme, variant) => (printSet ? printSet[2](spec, profile, variant, theme) : statcard ? statSkills(spec, profile, variant, theme) : ipa ? ipaPhonemes(spec, profile, variant, theme) : patch ? patchSkills(spec, profile, variant, theme) : pyramid ? pyrNotes(spec, profile, variant, theme) : cave ? caveStrata(spec, profile, variant, theme) : ski ? skiKey(spec, profile, variant, theme) : match ? matchHeads(spec, profile, variant, theme) : lookout ? lookoutKey(spec, profile, variant, theme) : rail ? railServices(spec, profile, variant, theme) : hive ? hiveNectar(spec, profile, variant, theme) : pcb ? pcbSkills(spec, profile, variant, theme) : sonar ? sonarSkills(spec, profile, variant, theme) : tarot ? tarotSkills(spec, profile, variant, theme) : cockpit ? cockpitSkills(spec, profile, variant, theme) : arcade ? arcadeSkills(spec, profile, variant, theme) : stamp ? stampSkills(spec, profile, variant, theme) : note ? noteSkills(spec, profile, variant, theme) : chart ? chartSkills(spec, profile, variant, theme) : glass ? glassVarieties(spec, profile, variant, theme) : flyer ? gigGear(spec, profile, variant, theme) : vest ? vestThreads(spec, profile, variant, theme) : y2k ? y2kSkills(spec, profile, variant, theme) : subject ? subjectSkills(spec, profile, variant, theme) : icons ? iconSkills(spec, profile, variant, theme) :         skillsPanel(spec, profile, variant, theme)), W, printSet ? PRINT_SKILLS : statcard ? STAT_SKILLS : ipa ? PRINT_SKILLS : patch ? PRINT_SKILLS : pyramid ? PRINT_SKILLS : cave ? PRINT_SKILLS : ski ? PRINT_SKILLS : match ? PRINT_SKILLS : lookout ? PRINT_SKILLS : rail ? PRINT_SKILLS : hive ? PRINT_SKILLS : pcb ? PRINT_SKILLS : sonar ? SONAR_SKILLS : tarot ? TAROT_SKILLS : cockpit ? COCKPIT_SKILLS : arcade ? ARCADE_SKILLS : stamp ? STAMP_SKILLS : note ? NOTE_SKILLS : subject ? SUBJECT_SKILLS : y2k ? Y2K_SKILLS : icons ? ICON_SKILLS : chart ? CHART_SKILLS : glass ? GLASS_VARIETIES : flyer ? GIG_GEAR : vest ? VEST_THREADS : SKILLS],
    [legend.activity, (profile, theme, variant) => (printSet ? printSet[3](spec, profile, variant, theme) : statcard ? statYear(spec, profile, variant, theme) : ipa ? ipaUtterance(spec, profile, variant, theme) : patch ? patchActivity(spec, profile, variant, theme) : pyramid ? pyrSillage(spec, profile, variant, theme) : cave ? caveLog(spec, profile, variant, theme) : ski ? skiRidge(spec, profile, variant, theme) : match ? matchStrike(spec, profile, variant, theme) : lookout ? lookoutWatch(spec, profile, variant, theme) : rail ? railLog(spec, profile, variant, theme) : hive ? hiveLog(spec, profile, variant, theme) : pcb ? pcbActivity(spec, profile, variant, theme) : sonar ? sonarYear(spec, profile, variant, theme) : tarot ? tarotYear(spec, profile, variant, theme) : cockpit ? cockpitLog(spec, profile, variant, theme) : arcade ? arcadeLog(spec, profile, variant, theme) : stamp ? stampLog(spec, profile, variant, theme) : note ? noteLog(spec, profile, variant, theme) : chart ? chartActivity(spec, profile, variant, theme) : glass ? glassYear(spec, profile, variant, theme) : flyer ? gigWall(spec, profile, variant, theme) : vest ? vestWear(spec, profile, variant, theme) : y2k ? y2kActivity(spec, profile, variant, theme) : subject ? subjectActivity(spec, profile, variant, theme) : icons ? iconActivity(spec, profile, variant, theme) :         activityPanel(spec, profile, variant, theme)), W, printSet ? PRINT_ACT : statcard ? STAT_YEAR : ipa ? PRINT_ACT : patch ? PRINT_ACT : pyramid ? PRINT_ACT : cave ? PRINT_ACT : ski ? PRINT_ACT : match ? PRINT_ACT : lookout ? PRINT_ACT : rail ? PRINT_ACT : hive ? PRINT_ACT : pcb ? PRINT_ACT : sonar ? SONAR_YEAR : tarot ? TAROT_YEAR : cockpit ? COCKPIT_LOG : arcade ? ARCADE_LOG : stamp ? STAMP_LOG : note ? NOTE_LOG : subject ? SUBJECT_ACT : y2k ? Y2K_ACT : icons ? ICON_ACT : chart ? CHART_ACT : glass ? GLASS_RINGS : flyer ? GIG_WALL : vest ? VEST_WEAR : ACT],
  ];
  // The y2k world closes on a connect window, the subject world on a contact
  // strip, the icon shelf on a small connect dialog, the chart on an ephemeris,
  // the greenhouse on a colophon.
  if ((y2k || subject || icons || chart || glass || flyer || vest || note || stamp || arcade || cockpit || tarot || sonar || pcb || ipa || patch || pyramid || cave || ski || match || lookout || rail || hive || statcard || printSet) && legend.connect) {
    panels.push([legend.connect, (profile, theme, variant) => (printSet ? printSet[4](spec, profile, variant, theme) : statcard ? statTrade(spec, profile, variant, theme) : ipa ? ipaGloss(spec, profile, variant, theme) : patch ? patchConnect(spec, profile, variant, theme) : pyramid ? pyrLabel(spec, profile, variant, theme) : cave ? caveTraverse(spec, profile, variant, theme) : ski ? skiTrailhead(spec, profile, variant, theme) : match ? matchStrip(spec, profile, variant, theme) : lookout ? lookoutConnect(spec, profile, variant, theme) : rail ? railTicket(spec, profile, variant, theme) : hive ? hiveConnect(spec, profile, variant, theme) : pcb ? pcbConnect(spec, profile, variant, theme) : sonar ? sonarConnect(spec, profile, variant, theme) : tarot ? tarotConnect(spec, profile, variant, theme) : cockpit ? cockpitConnect(spec, profile, variant, theme) : arcade ? arcadeConnect(spec, profile, variant, theme) : stamp ? stampConnect(spec, profile, variant, theme) : note ? noteConnect(spec, profile, variant, theme) : chart ? chartConnect(spec, profile, variant, theme) : glass ? glassColophon(spec, profile, variant, theme) : flyer ? gigDoor(spec, profile, variant, theme) : vest ? vestCollar(spec, profile, variant, theme) : y2k ? y2kConnect(spec, profile, variant, theme) : subject ? subjectConnect(spec, profile, variant, theme) :         iconConnect(spec, profile, variant, theme)), W, printSet ? PRINT_CONNECT : statcard ? STAT_TRADE : ipa ? PRINT_CONNECT : patch ? PRINT_CONNECT : pyramid ? PRINT_CONNECT : cave ? PRINT_CONNECT : ski ? PRINT_CONNECT : match ? PRINT_CONNECT : lookout ? PRINT_CONNECT : rail ? PRINT_CONNECT : hive ? PRINT_CONNECT : pcb ? PRINT_CONNECT : sonar ? SONAR_CONNECT : tarot ? TAROT_CONNECT : cockpit ? COCKPIT_CONNECT : arcade ? ARCADE_CONNECT : stamp ? STAMP_CONNECT : note ? NOTE_CONNECT : y2k ? Y2K_CONNECT : subject ? SUBJECT_CONNECT : chart ? CHART_CONNECT : glass ? GLASS_COLOPHON : flyer ? GIG_DOOR : vest ? VEST_COLLAR : ICON_CONNECT]);
  }
  return panels;
}
