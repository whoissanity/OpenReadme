/**
 * Converts the captured SSR markup (docs/research/gitskins/page-markup.html)
 * into a JSX component so the clone is real, editable code rather than an iframe.
 *
 * Usage: node tools/html-to-jsx.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

// HTML void elements only: SVG children keep their explicit closing tags.
const VOID = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta",
  "param", "source", "track", "wbr",
]);

const BOOLEAN = new Set([
  "muted", "autoPlay", "loop", "playsInline", "disabled", "readOnly", "required",
  "hidden", "open", "noValidate", "defaultOpen", "controls", "defaultChecked",
  "multiple", "selected", "autoFocus",
]);

const ATTR_MAP = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  maxlength: "maxLength",
  minlength: "minLength",
  autocomplete: "autoComplete",
  autofocus: "autoFocus",
  autoplay: "autoPlay",
  spellcheck: "spellCheck",
  srcset: "srcSet",
  colspan: "colSpan",
  rowspan: "rowSpan",
  contenteditable: "contentEditable",
  crossorigin: "crossOrigin",
  referrerpolicy: "referrerPolicy",
  fetchpriority: "fetchPriority",
  playsinline: "playsInline",
  frameborder: "frameBorder",
  allowfullscreen: "allowFullScreen",
  novalidate: "noValidate",
  enctype: "encType",
  formaction: "formAction",
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-dasharray": "strokeDasharray",
  "stroke-dashoffset": "strokeDashoffset",
  "stroke-miterlimit": "strokeMiterlimit",
  "fill-rule": "fillRule",
  "clip-rule": "clipRule",
  "clip-path": "clipPath",
  "stop-color": "stopColor",
  "stop-opacity": "stopOpacity",
  "text-anchor": "textAnchor",
  "dominant-baseline": "dominantBaseline",
  "shape-rendering": "shapeRendering",
  "color-interpolation-filters": "colorInterpolationFilters",
  "flood-color": "floodColor",
  "flood-opacity": "floodOpacity",
  "xmlns:xlink": "xmlnsXlink",
  "xlink:href": "xlinkHref",
  "letter-spacing": "letterSpacing",
  "font-size": "fontSize",
  "font-family": "fontFamily",
  "font-weight": "fontWeight",
  "stroke-opacity": "strokeOpacity",
  "fill-opacity": "fillOpacity",
  "vector-effect": "vectorEffect",
  "paint-order": "paintOrder",
};

const NUMERIC = new Set(["tabIndex", "colSpan", "rowSpan", "maxLength", "minLength"]);

function toCamel(prop) {
  if (prop.startsWith("--")) return prop;
  return prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

function styleToObject(raw) {
  const parts = raw
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  const entries = parts.map((part) => {
    const idx = part.indexOf(":");
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    const prop = key.startsWith("--") ? `"${key}"` : toCamel(key);
    return `${prop}: ${JSON.stringify(value)}`;
  });
  return `{{ ${entries.join(", ")} } as CSSProperties}`;
}

function convertAttrs(rawAttrs, tag) {
  const out = [];
  const attrRe = /([@:\w-]+)(?:\s*=\s*"([^"]*)")?/g;
  let m;
  while ((m = attrRe.exec(rawAttrs))) {
    const name = m[1];
    const value = m[2];
    if (name === "style" && value !== undefined) {
      out.push(`style=${styleToObject(value)}`);
      continue;
    }
    if (name.startsWith("on")) continue; // inline handlers from SSR are not reusable
    let mapped = ATTR_MAP[name] ?? (name.startsWith("aria-") || name.startsWith("data-") ? name : toCamel(name));
    if (name === "value" && tag === "input") mapped = "defaultValue";
    if (BOOLEAN.has(mapped)) {
      out.push(`${mapped}={true}`);
      continue;
    }
    if (value === undefined) {
      out.push(`${mapped}={true}`);
      continue;
    }
    if (NUMERIC.has(mapped) && /^-?\d+$/.test(value)) {
      out.push(`${mapped}={${value}}`);
      continue;
    }
    out.push(`${mapped}=${JSON.stringify(value)}`);
  }
  return out.join(" ");
}

function convert(html) {
  let out = "";
  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf("<", i);
    if (lt === -1) {
      out += escapeText(html.slice(i));
      break;
    }
    out += escapeText(html.slice(i, lt));
    if (html.startsWith("<!--", lt)) {
      const end = html.indexOf("-->", lt);
      i = end === -1 ? html.length : end + 3;
      continue;
    }
    if (html.startsWith("<!", lt) || html.startsWith("<?", lt)) {
      const end = html.indexOf(">", lt);
      i = end === -1 ? html.length : end + 1;
      continue;
    }
    const gt = findTagEnd(html, lt);
    const rawTag = html.slice(lt + 1, gt);
    const closing = rawTag.startsWith("/");
    const selfClosing = rawTag.endsWith("/");
    const body = rawTag.replace(/^\/?/, "").replace(/\/$/, "").trim();
    const spaceIdx = body.search(/\s/);
    const name = (spaceIdx === -1 ? body : body.slice(0, spaceIdx)).toLowerCase();
    const attrs = spaceIdx === -1 ? "" : body.slice(spaceIdx + 1);

    if (closing) {
      out += `</${name}>`;
    } else if (VOID.has(name) || selfClosing) {
      const converted = convertAttrs(attrs, name);
      out += `<${name}${converted ? " " + converted : ""} />`;
    } else {
      const converted = convertAttrs(attrs, name);
      out += `<${name}${converted ? " " + converted : ""}>`;
    }
    i = gt + 1;
  }
  return out;
}

function findTagEnd(html, start) {
  let quote = null;
  for (let i = start + 1; i < html.length; i += 1) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ">") {
      return i;
    }
  }
  return html.length;
}

function escapeText(text) {
  if (!text) return "";
  return text.replace(/[{}]/g, (ch) => `{"${ch}"}`);
}

const source = readFileSync("docs/research/gitskins/page-markup.html", "utf8");
const cleaned = source
  .replace(/\s*style="visibility:hidden"/, "")
  .replace(/<style[\s\S]*?<\/style>/g, "")
  .replace(/<script[\s\S]*?<\/script>/g, "");

const jsx = convert(cleaned);
const footer = convert(readFileSync("docs/research/gitskins/footer-markup.html", "utf8"));

// The source renders a nav skeleton until its auth state hydrates; the captured
// markup has the skeleton, so substitute the element it becomes.
const hydrated = jsx.replace(
  /<span className="_skeleton_rcbuc_76" aria-hidden="true"><\/span>/,
  '<a href="/readme-builder" className="_btn_rcbuc_64 _btnSolid_rcbuc_68"><span className="_upgradeLong_rcbuc_144">Get started free</span><span className="_upgradeShort_rcbuc_115">Get started</span></a>',
);

mkdirSync("src/site", { recursive: true });
writeFileSync(
  "src/site/HomeMarkup.tsx",
  `// Generated from the captured SSR markup by tools/html-to-jsx.mjs.
// Edit freely: this is the cloned page structure, not an iframe.
import type { CSSProperties } from "react";

export default function HomeMarkup() {
  return (
    <>
      <main className="animate-fade-in">
${hydrated}
      </main>
${footer}
    </>
  );
}
`,
);
console.log("wrote src/site/HomeMarkup.tsx", jsx.length, "chars");
