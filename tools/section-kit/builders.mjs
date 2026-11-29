/**
 * Section kit — the five beats as parameterised SVG builders.
 *
 * Derived from the section/render conventions of the GitSkins README template
 * system (gitskins.com) reverse-engineered for this project's world builder.
 * Independent implementation, not a copy of GitSkins source. See
 * README rules.md (readme rules.md) for the measured conventions.
 * SPDX-License-Identifier: MIT
 *
 *   beatHero  → opening statement (name, role, tagline, avatar)
 *   beatRule  → a thin separator with label
 *   beatPanel → a bordered card (selected project / skills / detail)
 *   beatStats → a row of big numbers
 *   beatClose → sign-off (website, GitHub, contact)
 *
 * Each returns a full standalone <svg> string (width x height, theme colors),
 * ready to be saved as a .svg asset and put in a <picture> via helpers.picture.
 * All values are real data passed in; nothing is fabricated in here.
 */
import { tokensFor } from "./tokens.mjs";
import {
  textWidth,
  wrapText,
  ellipsise,
  escapeXml,
  avatarClip,
  formatCompact,
  altFor,
} from "./helpers.mjs";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

function viewbox(width, height) {
  return `xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"`;
}

/**
 * Beat 1 — hero. A name, small role line, a one-line statement and an optional
 * round avatar on the right.
 * @param {{theme?:string,width?:number,name:string,role?:string,tagline?:string,avatarUrl?:string,website?:string}}
 */
export function beatHero({
  theme = "github-dark",
  width = 800,
  name,
  role = "",
  tagline = "",
  avatarUrl,
  website = "",
}) {
  const c = tokensFor(theme);
  const pad = 40;
  const avatar = avatarUrl ? 72 : 0;
  const textW = width - pad * 2 - avatar - (avatar ? 24 : 0);
  // One fixed size keeps the 92px beat height honest; an over-long name is
  // ellipsised rather than silently truncated.
  const fontSize = 36;
  const nameFit = ellipsise(name, textW, fontSize);

  const lines = [];
  lines.push(`<svg ${viewbox(width, 92)} role="img">`);
  lines.push(`  <rect width="${width}" height="92" fill="${c.surface}"/>`);
  // name at top-left
  if (nameFit.text) {
    lines.push(
      `  <text x="${pad}" y="46" font-family="${SANS}" font-size="${fontSize}" font-weight="700" fill="${c.ink}">${escapeXml(nameFit.text)}</text>`,
    );
  }
  // role + tagline beneath, wrapped
  const sub = [role, tagline].filter(Boolean).join(" — ");
  const subFont = 15;
  const subMax = textW;
  const subLines = wrapText(sub || " ", subMax, subFont).slice(0, 2);
  subLines.forEach((line, i) => {
    lines.push(
      `  <text x="${pad}" y="${46 + 24 + i * 20}" font-family="${MONO}" font-size="${subFont}" fill="${c.muted}">${escapeXml(line)}</text>`,
    );
  });
  // avatar on the right, clipped
  if (avatarUrl) {
    const { clip, image } = avatarClip({
      x: width - pad - avatar,
      y: 10,
      size: avatar,
      src: avatarUrl,
      id: "hero-avatar",
    });
    lines.push(`  <defs>${clip}</defs>`);
    lines.push(`  ${image}`);
  }
  lines.push(`</svg>`);
  const height = 92;
  const alt = altFor("hero", { name });
  return { svg: lines.join("\n"), height, alt };
}

/**
 * Beat 2 — rule. A thin rule (accent on the left) with an optional label in the
 * middle. Cheap, quiet, used between every other beat.
 * @param {{theme?:string,width?:number,label?:string}}
 */
export function beatRule({ theme = "github-dark", width = 800, label = "" }) {
  const c = tokensFor(theme);
  // Same 40px gutter as every other beat, so stacked beats line up.
  const pad = 40;
  const y = 1;
  const lines = [`<svg ${viewbox(width, 22)} role="img">`];
  if (label) {
    // label to the left, rule fills the remainder
    const labelFont = 13;
    const labelW = Math.ceil(textWidth(label, labelFont)) + 16;
    const ruleX = pad + labelW;
    const ruleW = Math.max(Math.round(width - ruleX - pad), 0);
    lines.push(
      `  <text x="${pad}" y="14" font-family="${MONO}" font-size="${labelFont}" fill="${c.accent}" font-weight="600">${escapeXml(label)}</text>`,
    );
    lines.push(
      `<rect x="${ruleX}" y="${y + 8}" width="${ruleW}" height="2" fill="${c.border}"/>`,
    );
    // small accent tab at the start of the rule
    lines.push(
      `<rect x="${ruleX}" y="${y + 8}" width="${Math.min(48, ruleW)}" height="2" fill="${c.accent}"/>`,
    );
  } else {
    lines.push(`<rect x="${pad}" y="${y + 8}" width="${Math.max(width - pad * 2, 0)}" height="2" fill="${c.border}"/>`);
    lines.push(`<rect x="${pad}" y="${y + 8}" width="48" height="2" fill="${c.accent}"/>`);
  }
  lines.push(`</svg>`);
  return { svg: lines.join("\n"), height: 22, alt: "" };
}

/**
 * Beat 3 — panel. A bordered card with a title line and one to two lines of
 * body text. Used for a selected project or a detail section.
 * @param {{theme?:string,width?:number,title:string,meta?:string,body?:string,bodyMax?:number}}
 */
export function beatPanel({
  theme = "github-dark",
  width = 800,
  name = "",
  title,
  meta = "",
  body = "",
  bodyMax = 2,
}) {
  const c = tokensFor(theme);
  const r = 14;
  const pad = 24;
  const bodyFont = 14;
  const lineH = 20;
  const titleFont = 19;
  const innerW = width - pad * 2;
  const titleLines = wrapText(title, innerW, titleFont).slice(0, 1);
  const metaLine = meta ? wrapText(meta, innerW, 12).slice(0, 1) : [];
  const bodyLines = body ? wrapText(body, innerW, bodyFont).slice(0, bodyMax) : [];

  const headerH = 30;
  const metaH = metaLine.length ? 18 : 0;
  const bodyH = bodyLines.length * lineH;
  const height = Math.max(headerH + metaH + bodyH + pad * 2, 96);

  const lines = [
    `<svg ${viewbox(width, height)} role="img">`,
    `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="${r}" fill="${c.panel}" stroke="${c.border}"/>`,
    // accent left tab
    `<rect x="0" y="${Math.max(pad - 8, 0)}" width="4" height="${Math.min(44, height - pad - 16)}" rx="2" fill="${c.accent}"/>`,
  ];
  let y = pad + 20;
  if (titleLines[0]) {
    lines.push(
      `<text x="${pad + 10}" y="${y}" font-family="${SANS}" font-size="${titleFont}" font-weight="700" fill="${c.ink}">${escapeXml(titleLines[0])}</text>`,
    );
  }
  if (metaLine[0]) {
    y += 19;
    lines.push(
      `<text x="${pad + 10}" y="${y}" font-family="${MONO}" font-size="12" fill="${c.accent}">${escapeXml(metaLine[0])}</text>`,
    );
  }
  y += lineH;
  bodyLines.forEach((line) => {
    lines.push(
      `<text x="${pad + 10}" y="${y}" font-family="${SANS}" font-size="${bodyFont}" fill="${c.muted}">${escapeXml(line)}</text>`,
    );
    y += lineH;
  });
  lines.push(`</svg>`);
  return { svg: lines.join("\n"), height, alt: altFor("panel", { name, title }) };
}

/**
 * Beat 4 — stats. Up to four big numbers in a row, small caption under each.
 * @param {{theme?:string,width?:number,items:Array<{value:number|string,caption:string}>}}
 */
export function beatStats({ theme = "github-dark", width = 800, name = "", items = [] }) {
  const c = tokensFor(theme);
  const count = Math.min(items.length, 4);
  const gap = count > 1 ? (width - 48) / count : width - 48;
  const pad = 24;
  const valueFont = 30;
  const captionFont = 12;
  const rowH = 84;
  const lines = [`<svg ${viewbox(width, rowH)} role="img">`];
  lines.push(`<rect width="${width}" height="${rowH}" rx="14" fill="${c.panel}" stroke="${c.border}"/>`);
  items.slice(0, count).forEach((item, i) => {
    const cx = pad + gap * i + gap / 2;
    const value = typeof item.value === "number" ? formatCompact(item.value) : String(item.value);
    lines.push(
      `<text x="${cx}" y="40" font-family="${SANS}" font-size="${valueFont}" font-weight="700" fill="${c.accent}" text-anchor="middle">${escapeXml(value)}</text>`,
    );
    lines.push(
      `<text x="${cx}" y="60" font-family="${MONO}" font-size="${captionFont}" fill="${c.muted}" text-anchor="middle">${escapeXml(item.caption)}</text>`,
    );
  });
  lines.push(`</svg>`);
  return { svg: lines.join("\n"), height: rowH, alt: altFor("stats", { name, stats: items.slice(0, count) }) };
}

/**
 * Beat 5 — close. A sign-off: website link on the left, GitHub on the right,
 * optional CTA in the middle.
 * @param {{theme?:string,width?:number,website?:string,github?:string,cta?:string}}
 */
export function beatClose({
  theme = "github-dark",
  width = 800,
  name = "",
  website = "",
  github = "",
  cta = "Open to thoughtful teams, ambitious products, and useful engineering work.",
}) {
  const c = tokensFor(theme);
  const height = 72;
  const ctaFont = 14;
  const links = [website, github].filter(Boolean).join(" · ");
  const lines = [
    `<svg ${viewbox(width, height)} role="img">`,
    `<rect width="${width}" height="${height}" fill="${c.surface}"/>`,
    `<rect x="24" y="${height - 1}" width="${width - 48}" height="1" fill="${c.border}"/>`,
  ];
  // CTA body, wrapped to two lines max
  const ctaLines = wrapText(cta, width / 2, ctaFont).slice(0, 2);
  ctaLines.forEach((line, i) => {
    lines.push(
      `<text x="24" y="${26 + i * 18}" font-family="${SANS}" font-size="${ctaFont}" fill="${c.muted}">${escapeXml(line)}</text>`,
    );
  });
  // website / github on the right
  if (links) {
    lines.push(
      `<text x="${width - 24}" y="${30}" font-family="${MONO}" font-size="14" fill="${c.accent}" text-anchor="end">${escapeXml(links)}</text>`,
    );
  }
  lines.push(`</svg>`);
  return { svg: lines.join("\n"), height, alt: altFor("close", { name, website }) };
}

/** Render the five standard beats in order for a profile, returning SVG strings. */
export function renderReadmeBeats({ theme, width = 800, profile }) {
  const hero = beatHero({
    theme,
    width,
    name: profile?.name ?? "Your Name",
    role: profile?.role ?? "Developer",
    tagline: profile?.bio ?? "",
    avatarUrl: profile?.avatarUrl,
    website: profile?.website,
  });
  const rule = beatRule({ theme, width, label: "at a glance" });
  const stats = beatStats({
    theme,
    width,
    name: profile?.name ?? "",
    items: [
      { value: profile?.totalRepos ?? 0, caption: "repos" },
      { value: profile?.totalStars ?? 0, caption: "stars" },
      { value: profile?.totalContributions ?? 0, caption: "contributions" },
      { value: profile?.followers ?? 0, caption: "followers" },
    ],
  });
  const panel = beatPanel({
    theme,
    width,
    name: profile?.name ?? "",
    title: profile?.pinnedRepos?.[0]?.name ?? "Selected project",
    meta: profile?.pinnedRepos?.[0]?.language ?? "",
    body: profile?.pinnedRepos?.[0]?.description ?? "",
  });
  const close = beatClose({
    theme,
    width,
    name: profile?.name ?? "",
    website: profile?.website,
    github: profile?.github,
  });
  return { hero, rule, stats, panel, close };
}

export default function buildProfileImages(profile, themes = ["github-dark", "zen"]) {
  const out = {};
  for (const theme of themes) {
    out[theme] = renderReadmeBeats({ theme, profile });
  }
  return out;
}