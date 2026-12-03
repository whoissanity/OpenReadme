#!/usr/bin/env node
// measure.mjs — Measurement study of GitSkins Pro + Free templates.
//
// Parses the *saved local* captures under export/pro/<id>/ and export/free/<id>/
// (markdown + SVG panels + meta.json). No network, no scraping.
//
// Scope decision (stateful, see report): Pro = every dir under export/pro/
// (41, all "paid"). Free = the 13 first-party dirs under export/free/ that are not
// community-* remixes (recruiter, creative-portfolio, everything-hub, founder,
// front-page, devops, indie-hacker, student, backend, data-lab, frontend,
// case-file, plain-terminal). Community-* dirs are auto-generated forks -> excluded
// ("human-made" templates only, per the task).
//
// Outputs:
//   study/templates.json — one object per template + one object per SVG panel
//   study/fields.csv     — field x position x source percentages
//   prints aggregations  — the numbers consumed by study/report.md
//
// Run: node study/measure.mjs
import { readFileSync, readdirSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.cwd(); // run from the repo root
const PRO_DIR = join(ROOT, 'export', 'pro');
const FREE_DIR = join(ROOT, 'export', 'free');
const OUT = fileURLToPath(new URL('.', import.meta.url)); // .../study/

// ---------------------------------------------------------------- field tables
// Role inference from an endpoint/token string (the 'NN-<endpoint>-' filename
// and the src '/api/section/<endpoint>' both carry it). Map endpoint -> role.
// Free templates use the generic endpoint vocabulary; pro templates prefix it
// (<world>-tank, <world>-log, ...). Unknown endpoints fall through to the
// section type, then to 'other'. First match wins; calibrated to the observed
// token inventory in this capture (see report).
const ROLE_HINTS = [
  [/portrait|avatar-base|image-1-base/i, 'portrait'],
  [/wordmark|divider|page-rule|credit|made-with|thanks/i, 'footer'],
  [/chess|gamepad|board/i, 'game'],
  [/social|connect|say-hi|start-a-conversation|github-|build-with-me|follow-my|insta|linkedin|dribbble/i, 'social'],
  [/heatmap|calendar|log-base|-log\b|contribution|streaks|activity|bubbles/i, 'heatmap'],
  [/statistics|stats-base|stats-wow|count|profile-views|repositories|public-repos|followers-|building-|proof|score|radar|stars-|forks-/i, 'stats'],
  [/language|langs|stack-base|-stack|toolkit|skills|icons-base|technology-stack|hud|python|typescript|javascript|html|c-sharp|css|shell|powershell|makefile|assembly|golang|flake/i, 'skills'],
  [/about|profile|bio|intro|identity|life|slice|headline/i, 'about'],
  [/card|list|work|shelf|projects|specimen|quests|inventory|timeline|trophy|case/i, 'projects'],
  [/hero|main|tank|room|city|sky|scene|deck|set|cover|tape|mast|grid|orbits|galaxy|device|bars|scores|chart|neofetch|living|identity|establish|wide/i, 'hero'],
];
const KNOWN_LANGUAGES = /python|typescript|javascript|html|css|shell|powershell|makefile|assembly|c\+\+|golang|rust|java|swift|kotlin|dart|php|ruby|go\b/i;

function roleFromToken(token) {
  if (!token) return 'other';
  // language-name badges -> skills
  if (KNOWN_LANGUAGES.test(token) && /^[a-z0-9]+-/.test(token) && !/about|stack|log/i.test(token)) return 'skills';
  for (const [re, role] of ROLE_HINTS) if (re.test(token)) return role;
  return 'other';
}

// Position buckets used in the report (the section-type vocabulary of the builder).
const SECTION_POS = {
  header: 'header', about: 'about', projects: 'projects', skills: 'skills',
  stack: 'skills', languages: 'skills', stats: 'activity', heatmap: 'activity',
  activity: 'activity', highlights: 'about', social: 'connect', connect: 'connect',
  footer: 'footer', custom: 'footer', game: 'projects',
};
const ROLE_POS = {
  hero: 'header', portrait: 'header', about: 'about', stats: 'activity',
  heatmap: 'activity', skills: 'skills', projects: 'projects', social: 'connect',
  footer: 'footer', game: 'projects', other: 'other',
};

// Profile fields we try to locate in each of three sources:
//   md  = visible markdown text (outside images)
//   svg = concatenated <text> content + aria-label across that template's SVGs
//   alt = the alt text of every <img> in the markdown
// Each detector is a RegExp. 'name'/'handle' key on the captured profile
// (whoissanity / sanity.), which every template renders for the same user.
const USER_NAME = 'sanity';
const USER_HANDLE = 'whoissanity';
const FIELD_DETECTORS = {
  name: new RegExp(`\\b${USER_NAME}\\b[\\.!]?|${USER_NAME}`, 'i'),
  handle: new RegExp(`@?\\b${USER_HANDLE}\\b`, 'i'),
  avatar: /avatars\.githubusercontent|avatar|u\/238437060|data:image\/png/i,
  tagline: /engineer|developer|founder|designer|architect|hacker|scientist|full-stack|frontend|backend|build with|keeper|technical|builder|creator/i,
  bio: /building|useful software|sharing the work|learning in public|useful things|passionate|one-line|about me/i,
  location: /bangladesh|banngladesh|based in|located|in bangladesh|dhaka/i,
  following: /\bfollowing\b/i,
  repos: /\brepos\b|\brepositories?\b/i,
  stars: /\bstar[s]?\b|★|\bstarred\b/i,
  forks: /\bforks?\b|⑂/i,
  contributions: /\bcontributions?\b|\bcontribution\b/i,
  streak: /\bstreak\b/i,
  languages: new RegExp([
    'typescript', 'javascript', 'python', 'html', 'css', 'shell', 'rust', 'go\\b',
    'c\\+\\+|csharp', 'java\\b', 'ruby', 'php', 'swift', 'kotlin', 'dart', 'vue',
    'react\\b', 'next\\.js', 'node\\.js', 'powershell', 'c\\b', 'makefile', 'assembly',
    'docker', 'sql\\b', 'graphql', 'svelte', 'astro', 'golang',
  ].join('|'), 'i'),
  pinnedRepos: new RegExp(`${USER_HANDLE}\\/[\\w-]+|Ekta-Search|repos=`, 'i'),
  repoDesc: /retailer|price comparison|ownership|specimen|description|kernel source|Linux|component|builder|insights|community-driven/i,
  contribGraph: /26 weeks|last 26|contribution calendar|heatmap|year of|days of activity|weather/i,
  links: /github\.com|linkedin|twitter|x\.com|social|connect|follow me|reddit|stackoverflow/i,
};
// Normalise the 'followers' key typo into a clean field id.
delete FIELD_DETECTORS.followers;
FIELD_DETECTORS.followers = /followers?/i;

const FIELDS = Object.keys(FIELD_DETECTORS);

// ---------------------------------------------------------------------------- utils
function brStrip(s) {
  return s.replace(/\r/g, '').replace(/\t/g, ' ');
}
function wordsOf(text) {
  if (!text) return [];
  return brStrip(text)
    .replace(/&[a-z]+;/gi, ' ')      // html entities -> space
    .split(/[\s,;"‘’“”—:()\[\]{}\/\\<>|*_`~+#=@!?.'’]+/)
    .filter((w) => w && !/^\d+(\.\d+)?%?$/.test(w)); // drop pure tokens? keep numbers separately
}
function countNumeric(text) {
  if (!text) return 0;
  const mt = text.match(/\d+(?:[.,]\d+)?/g);
  return mt ? mt.length : 0;
}
function textContentOf(svg) {
  // All <text ...>...</text> inner text, and <tspan> inside.
  const out = [];
  const re = /<text\b[^>]*>([\s\S]*?)<\/text>/g;
  let m;
  while ((m = re.exec(svg))) out.push(m[1].replace(/<tspan\b[^>]*>/g, ' ').replace(/<\/tspan>/g, ' ').replace(/<[^>]+>/g, ' '));
  return out.join(' ');
}
function ariaLabelOf(svg) {
  const m = svg.match(/aria-label="([^"]*)"/);
  return m ? m[1] : null;
}
function fontSizesOf(svg) {
  const sizes = [];
  const re = /font-size="\s*([\d.]+)\s*"/g;
  let m;
  while ((m = re.exec(svg))) sizes.push(parseFloat(m[1]));
  return sizes.filter((n) => Number.isFinite(n));
}
function elementCountOf(svg) {
  // count of element open tags, excluding self-closing handled by the generic match
  const re = /<[a-z][\w-]*(\s[^>]*)?>/g;
  let n = 0, m;
  while ((m = re.exec(svg))) if (!m[0].endsWith('/>')) n++;
  return n;
}
function keyframesOf(svg) {
  const re = /@keyframes\s+([A-Za-z0-9_-]+)/g;
  let n = 0, m;
  while ((m = re.exec(svg))) { m; n++; }
  return n;
}
function reducerif(svg) {
  return /prefers-reduced-motion/i.test(svg) && /animation\s*:\s*none|animation:\s*none/i.test(svg);
}
function nestedImagesOf(svg) {
  const re = /<image\b/g;
  let n = 0, m;
  while ((m = re.exec(svg))) n++;
  return n;
}

// --------------------------------------------------------------- markdown parsing
function stripTagsButKeepAlt(img) {
  // Pull just the alt of an <img ... alt="..."> or guard.
  const m = img.match(/alt="([^"]*)"/);
  return m ? m[1] : img;
}

function parseMarkdown(md) {
  // Remove <style> + <script> blocks entirely (not rendered).
  md = brStrip(md).replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<script[\s\S]*?<\/script>/gi, ' ');
  // Collect <img> nodes, then rip out all images + their containers' payload.
  const imgs = [];
  const imgRe = /<img\b[^>]*>/g;
  let im;
  while ((im = imgRe.exec(md))) {
    imgs.push({ raw: im[0], alt: stripTagsButKeepAlt(im[0]), src: (im[0].match(/src="([^"]*)"/) || [])[1] || '' });
  }
  // Outbound <a href="..."> (skip anchors / mailto / # / api.section self).
  const outbound = [];
  const aRe = /<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g;
  let am;
  while ((am = aRe.exec(md))) {
    const h = am[1];
    if (/^https?:\/\/|^mailto:/i.test(h)) outbound.push({ href: h, label: am[2].replace(/<[^>]+>/g, ' ').trim() });
  }
  // picture blocks (light/dark pairs)
  const pictureRe = /<picture\b[\s\S]*?<\/picture>/g;
  const pictures = (md.match(pictureRe) || []).length;
  // widths used on imgs
  const widths = [];
  const wRe = /<img\b[^>]*width="([^"]*)"/g;
  let wm;
  while ((wm = wRe.exec(md))) widths.push(wm[1]);
  // layout tables
  const tables = (md.match(/<table\b/gi) || []).length;

  // Visible text: strip every tag, keep text; also drop the srcset/src urls.
  let visible = md
    .replace(/<source\b[^>]*>/g, ' ')                  // source carries only a URL -> drop
    .replace(/<img\b[^>]*>/g, ' ')                     // images carry no visible text
    .replace(/<picture\b/g, ' ')
    .replace(/<\/picture>/g, ' ')
    .replace(/<a\b[^>]*>/g, ' ')
    .replace(/<\/a>/g, ' ')
    .replace(/<[^>]+>/g, ' ');                          // remaining tags
  visible = visible.replace(/https?:\/\/\S+/g, ' ').replace(/&[a-z]+;/gi, ' ');

  // Sections = heading count (h2 primarily; count h1/h3 too).
  const h2 = (visible.match(/\n?#{1,6} /g) || []).length;
  const headings = (visible.match(/\n?#{1,6}\s+[^\n]+/g) || []).map((h) => h.trim().replace(/^#+\s*/, ''));

  const visibleWords = wordsOf(visible);

  return { imgs, outbound, pictures, widths, tables, headings, h2, visibleText: visible, visibleWords };
}

// ---------------------------------------------------------------- SVG parsing
function parseSvg(file, name) {
  const svg = brStrip(readFileSync(file, 'utf8'));
  const text = textContentOf(svg);
  const aria = ariaLabelOf(svg);
  const sizes = fontSizesOf(svg).sort((a, b) => a - b);
  const bytes = statSync(file).size;
  const endpointToken = name.replace(/^\d+-/, '').replace(/-(?:base|dark|light).*$/i, '');
  const role = roleFromToken(endpointToken);
  return {
    file: name,
    path: file,
    role,
    roleFrom: 'endpoint-filename',
    isDark: /-dark\./i.test(name),
    isLight: /-light\./i.test(name),
    bytes,
    elements: elementCountOf(svg),
    keyframes: keyframesOf(svg),
    reducedMotion: reducerif(svg),
    words: wordsOf(text).length,
    numericTokens: countNumeric(text),
    fontSizes: sizes,
    minFont: sizes[0] || null,
    medianFont: sizes.length ? sizes[Math.floor(sizes.length / 2)] : null,
    text: text.trim(),
    ariaLabel: aria,
    textPlusAria: (text + ' ' + (aria || '')).trim(),
    nestedImages: nestedImagesOf(svg),
    sectionType: null, // filled by template mapping
  };
}

// ---------------------------------------------------------------- field detection
function detectFields(sourceText) {
  const present = {};
  for (const f of FIELDS) present[f] = FIELD_DETECTORS[f].test(sourceText || '');
  return present;
}

// ------------------------------------------------------------------ main build
function listTemplateDirs(sub) {
  return readdirSync(sub, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .filter((n) => n !== 'index.json' && n !== 'analysis.json' && n !== 'STUDY.md' && !n.startsWith('.'));
}

function buildTemplates() {
  const templates = [];

  const proDirs = listTemplateDirs(PRO_DIR);
  for (const slug of proDirs) templates.push(loadTemplate(join(PRO_DIR, slug), 'pro', 'paid', slug));

  const freeDirs = listTemplateDirs(FREE_DIR).filter((n) => !n.startsWith('community-'));
  for (const slug of freeDirs) templates.push(loadTemplate(join(FREE_DIR, slug), 'free', 'free', slug));

  return templates;
}

function loadTemplate(dir, tier, pricingDefault, slug) {
  const metaPath = join(dir, 'meta.json');
  let meta = null, templateMeta = null, sections = [];
  const mdPath = join(dir, 'markdown.md');
  if (existsSync(metaPath)) {
    meta = JSON.parse(readFileSync(metaPath, 'utf8'));
    templateMeta = meta.template || {};
    sections = templateMeta.sections || [];
  }
  const pricing = (templateMeta && templateMeta.pricing) || pricingDefault;
  const category = (templateMeta && templateMeta.category) || 'other';
  const animated = !!(templateMeta && templateMeta.animated);
  const theme = (templateMeta && templateMeta.theme) || '';

  // Collect SVG files (skip light duplicates for most metrics; mark which have a light twin).
  const assetsDir = join(dir, 'assets');
  let svgFiles = [];
  if (existsSync(assetsDir)) {
    svgFiles = readdirSync(assetsDir)
      .filter((f) => /\.svg$/i.test(f))
      .map((f) => parseSvg(join(assetsDir, f), f));
  }

  // attach section type by matching file index/endpoint to sections
  const hasPicture = svgFiles.some((s) => s.isLight);

  // markdown
  const mdPresent = existsSync(mdPath);
  const md = mdPresent ? readFileSync(mdPath, 'utf8') : '';
  const parsed = mdPresent ? parseMarkdown(md) : null;

  // alt text for field detection (all imgs) + svg text corpus
  const altText = (parsed ? parsed.imgs.map((i) => i.alt).join(' ') : '') + ' ' +
    svgFiles.filter((s) => s.isDark).map((s) => s.textPlusAria).join(' ');
  const svgCorpus = svgFiles.filter((s) => s.isDark).map((s) => s.textPlusAria).join(' ');
  // Raw dark-SVG markup (for avatar / nested-image / data-uri detection).
  const svgMarkup = svgFiles.filter((s) => s.isDark).map((s) => brStrip(readFileSync(s.path, 'utf8'))).join(' ');
  const mdCorpus = parsed ? parsed.visibleText : '';

  const fieldsMd = detectFields(mdCorpus);
  const fieldsSvg = detectFields(svgCorpus);
  const fieldsSvgMarkup = detectFields(svgMarkup);
  // avatar lives in nested <image> markup, not <text>
  const fieldsSvgEffective = { ...fieldsSvg };
  fieldsSvgEffective.avatar = fieldsSvgMarkup.avatar || fieldsSvg.avatar;
  // combine raw markup for avatar image detection in alt/md
  const fieldsAlt = detectFields(altText);

  // Words: visible markdown words, svg words (dark svgs only to avoid doubling), total.
  const svgWordCount = svgFiles.filter((s) => s.isDark).reduce((a, s) => a + s.words, 0);
  const mdVisibleWords = parsed ? parsed.visibleWords.filter((w) => !/^(https?:\/\/)/i.test(w)).length : 0;
  const totalWords = mdVisibleWords + svgWordCount;

  // images per section: imgs per md heading block (fallback per svg role if no headings)
  const imgCount = parsed ? parsed.imgs.length : 0;
  const sections_p = sections.map((s) => s.type);
  const imgsPerSection = sections_p.length ? imgCount / sections_p.length : (imgCount ? imgCount : 0);

  return {
    slug, label: (meta && meta.label) || slug, tier, pricing, category, animated, theme,
    templateId: (templateMeta && (templateMeta.id || templateMeta.templateId)) || slug,
    sections: sections_p,
    sectionCount: sections_p.length,
    svgCount: svgFiles.filter((s) => s.isDark).length,
    svgTotalFiles: svgFiles.length,
    hasPicture,
    mdPresent,
    mdBytes: mdPresent ? Buffer.byteLength(md, 'utf8') : 0,
    mdVisibleWords,
    svgWords: svgWordCount,
    totalWords,
    imgCount,
    imgsPerSection: Number(imgsPerSection.toFixed(2)),
    outboundLinks: parsed ? parsed.outbound.length : 0,
    tables: parsed ? parsed.tables : 0,
    headings: parsed ? parsed.headings : [],
    h2: parsed ? parsed.h2 : 0,
    widths: parsed ? parsed.widths : [],
    pictureBlocks: parsed ? parsed.pictures : 0,
    fieldSources: {
      md: fieldsMd, svg: fieldsSvgEffective, alt: fieldsAlt,
    },
    rawImgs: parsed ? parsed.imgs : [],
    visibleText: parsed ? parsed.visibleText : '',
    svgs: svgFiles,
    assetsDir,
    markdown: md,
  };
}

// ---------------------------------------------------------------- aggregation
function percentile(arr, p) {
  if (!arr.length) return null;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx];
}
function statsOf(values) {
  const v = values.filter((n) => Number.isFinite(n));
  if (!v.length) return { n: 0, min: null, p10: null, median: null, p90: null, max: null };
  return {
    n: v.length, min: Math.min(...v),
    p10: percentile(v, 10), median: percentile(v, 50),
    p90: percentile(v, 90), max: Math.max(...v),
  };
}

// ---------------------------------------------------------------- main
const templates = buildTemplates();

// ---- templates.json: one row per template, then per svg
const templatesJson = templates.map((t) => ({
  slug: t.slug, label: t.label, tier: t.tier, pricing: t.pricing, category: t.category,
  animated: t.animated, theme: t.theme, sectionCount: t.sectionCount, sections: t.sections,
  svgCount: t.svgCount, hasPicture: t.hasPicture, mdVisibleWords: t.mdVisibleWords,
  svgWords: t.svgWords, totalWords: t.totalWords, imgCount: t.imgCount,
  imgsPerSection: t.imgsPerSection, outboundLinks: t.outboundLinks, tables: t.tables,
  h2: t.h2, headings: t.headings, widths: t.widths, pictureBlocks: t.pictureBlocks,
  mdBytes: t.mdBytes, fields: t.fieldSources,
}));

// Per-svg rows keyed by template
const svgRows = [];
for (const t of templates) {
  for (const s of t.svgs) {
    svgRows.push({
      template: t.slug, tier: t.tier, category: t.category,
      file: s.file, role: s.role, isDark: s.isDark, bytes: s.bytes,
      elements: s.elements, keyframes: s.keyframes, reducedMotion: s.reducedMotion,
      words: s.words, numericTokens: s.numericTokens, minFont: s.minFont, medianFont: s.medianFont,
      nestedImages: s.nestedImages, ariaLabel: s.ariaLabel,
    });
  }
}

writeFileSync(join(OUT, 'templates.json'), JSON.stringify({ templates: templatesJson, svgRows }, null, 2));

// ---- field placement: field x position x source percentages across templates
// Attribution rule (documented in report):
//   - An md text-chunk's position = the position of the image that precedes it
//     (prologue text before the first image -> header; epilogue after the last -> footer).
//     MD segments are the gap between consecutive <img> occurrences.
//   - An svg position = the section-type position of that svg (by image index
//     into sections[]), falling back to the svg's role->position.
//   - A field's position for a template = its md position when found in md, else
//     its first svg position.
// Position attribution for a field, per template:
//   segment the raw markdown by consecutive <img> tags; the text between img i
//   and img i+1 belongs to position imgPosition(t, i). Prologue (before img0) ->
//   header; epilogue (after last img) -> footer.
function imgPosition(t, imgIdx) {
  if (imgIdx < t.sections.length) {
    const pos = SECTION_POS[t.sections[imgIdx]] || 'other';
    if (pos !== 'other') return pos;
  }
  const dark = t.svgs.filter((s) => s.isDark)[imgIdx];
  return dark ? (ROLE_POS[dark.role] || 'other') : 'header';
}
function mdPositionOf(det, t) {
  const imgs = t.rawImgs.length ? t.rawImgs.map((i) => i.raw) : [];
  if (!imgs.length) return null;
  const loc = t.markdown;
  // prologue
  const firstIdx = loc.indexOf(imgs[0]);
  const prologue = firstIdx > 0 ? loc.slice(0, firstIdx) : '';
  if (det.test(prologue)) return 'header';
  for (let i = 0; i < imgs.length; i++) {
    const start = loc.indexOf(imgs[i]) + imgs[i].length;
    const end = i + 1 < imgs.length ? loc.indexOf(imgs[i + 1]) : loc.length;
    const body = loc.slice(start, end < start ? loc.length : end);
    if (det.test(body)) return imgPosition(t, i);
  }
  const last = loc.lastIndexOf(imgs[imgs.length - 1]);
  const epilogue = loc.slice(last + imgs[imgs.length - 1].length);
  if (det.test(epilogue)) return 'footer';
  return null;
}

const fieldSummary = {};
for (const f of FIELDS) {
  const positions = {};      // position -> count of templates where field present (any source)
  let mdCount = 0, svgCount = 0, altOnlyCount = 0, noneCount = 0, anyCount = 0;
  for (const t of templates) {
    const det = FIELD_DETECTORS[f];
    const inMd = t.fieldSources.md[f];
    const inSvg = t.fieldSources.svg[f];
    const inAlt = t.fieldSources.alt[f];

    // svg position(s): dark svgs whose text+aria carries the field
    let svgPosList = [];
    t.svgs.filter((s) => s.isDark).forEach((s, i) => {
      if (det.test(s.textPlusAria)) svgPosList.push(imgPosition(t, i));
    });

    const mdPos = inMd ? (mdPositionOf(det, t) || svgPosList[0] || 'header') : null;

    const chosePos = mdPos || svgPosList[0] || null;
    if (chosePos) positions[chosePos] = (positions[chosePos] || 0) + 1;
    if (inMd) mdCount++;
    if (inSvg) svgCount++;
    if (inAlt && !inMd && !inSvg) altOnlyCount++;
    if (inMd || inSvg || inAlt) anyCount++; else noneCount++;
  }
  const n = templates.length;
  fieldSummary[f] = {
    n,
    inMdPct: +(100 * mdCount / n).toFixed(1),
    inSvgPct: +(100 * svgCount / n).toFixed(1),
    altOnlyPct: +(100 * altOnlyCount / n).toFixed(1),
    anyPct: +(100 * anyCount / n).toFixed(1),
    nonePct: +(100 * noneCount / n).toFixed(1),
    dominantPosition: Object.entries(positions).sort((a, b) => b[1] - a[1])[0]?.[0] || 'none',
    byPosition: Object.fromEntries(Object.entries(positions).sort((a, b) => b[1] - a[1])),
  };
}

// Write fields.csv: field,n,mdPct,svgPct,altOnlyPct,anyPct,nonePct,dominantPosition
const csvLines = ['field,n,mdPct,svgPct,altOnlyPct,anyPct,nonePct,dominantPosition'];
for (const f of FIELDS) {
  const s = fieldSummary[f];
  csvLines.push([f, s.n, s.inMdPct, s.inSvgPct, s.altOnlyPct, s.anyPct, s.nonePct, s.dominantPosition].join(','));
}
writeFileSync(join(OUT, 'fields.csv'), csvLines.join('\n'));

// ---- console report -------------------------------------------------------
const log = [];
const p = (s = '') => log.push(s);

p('GITSKINS TEMPLATE MEASUREMENT STUDY');
p('Sample: ' + templates.length + ' templates (Pro ' + templates.filter(t=>t.tier==='pro').length + ', Free ' + templates.filter(t=>t.tier==='free').length + ')');
const cats = {};
for (const t of templates) cats[t.category] = (cats[t.category] || 0) + 1;
p('Category split: ' + JSON.stringify(cats));
p('');
p('INVENTORY');
for (const [cat, n] of Object.entries(cats)) {
  p(`  ${cat}: ${n} (Pro ${templates.filter(t=>t.category===cat&&t.tier==='pro').length}, Free ${templates.filter(t=>t.category===cat&&t.tier==='free').length})`);
}
p('');

p('PER TEMPLATE AGGREGATES');
const agg = (fn, tier) => statsOf(templates.filter((t)=>!tier||t.tier===tier).map(fn));
const rows = [
  ['sections', t=>t.sectionCount], ['svg count', t=>t.svgCount], ['md visible words', t=>t.mdVisibleWords],
  ['svg words', t=>t.svgWords], ['total words', t=>t.totalWords], ['imgs per section', t=>t.imgsPerSection],
  ['outbound links', t=>t.outboundLinks], ['layout tables', t=>t.tables], ['headings h2', t=>t.h2],
  ['picture blocks (ld pairs)', t=>t.pictureBlocks],
];
const headInfo = {
  svgWords: 'svg words text in dark svg <text>',
  totalWords: 'md visible + svg words',
};
p('metric | overall | pro | free | unit');
for (const [name, fn] of rows) {
  const o = agg(fn), pr = agg(fn,'pro'), fr = agg(fn,'free');
  p(`${name} | ${JSON.stringify(o)} | ${JSON.stringify(pr)} | ${JSON.stringify(fr)}`);
}
p('');

p('PER TEMPLATE: light/dark picture pairs, widths, numeric fields');
for (const t of templates) {
  if (t.hasPicture) p(`  ${t.slug} (${t.tier}) has light/dark pairs; svgCount=${t.svgCount}; words md=${t.mdVisibleWords} svg=${t.svgWords}; widths=${JSON.stringify(t.widths)}`);
}

p('');
p('PER SVG BY ROLE aggregate');
for (const role of [...new Set(svgRows.filter(s=>s.isDark).map(s=>s.role))]) {
  const rs = svgRows.filter((s)=>s.isDark && s.role===role);
  const minFonts = rs.map(r=>r.minFont);
  const medFonts = rs.map(r=>r.medianFont);
  p(`role ${role}: n=${rs.length} ` + JSON.stringify({
    words: statsOf(rs.map(r=>r.words)), numeric: statsOf(rs.map(r=>r.numericTokens)),
    minFont: statsOf(minFonts), medianFont: statsOf(medFonts),
    // fonts excluding shields-badge size 100 (text on 28px badges uses path-space 100)
    minFontNoBadge: statsOf(minFonts.filter((v)=>v && v<100)),
    medianFontNoBadge: statsOf(medFonts.filter((v)=>v && v<100)),
    bytes: statsOf(rs.map(r=>r.bytes)), elements: statsOf(rs.map(r=>r.elements)),
    keyframes: statsOf(rs.map(r=>r.keyframes)),
  }));
}

// field placement summary
p('');
p('FIELD PLACEMENT (perc of templates where present in source)');
for (const f of FIELDS) p(`  ${f}: ${JSON.stringify(fieldSummary[f])}`);

// section order patterns
p('');
p('SECTION ORDER PATTERNS (by tier)');
const orders = {};
for (const t of templates) {
  const seq = t.sections.join('>');
  orders[seq] = (orders[seq] || 0) + 1;
}
const sortedOrders = Object.entries(orders).sort((a,b)=>b[1]-a[1]);
for (const [seq,n] of sortedOrders.slice(0,8)) p(`  ${n} (${+(100*n/templates.length).toFixed(1)}%) ${seq}`);

// exemplars: top 5 by breadth+depth (sections*3 + svgCount + word coverage)
p('');
p('EXEMPLARS (top 5 by 4*sections + 3*roleDiversity + capped svg words)');
const scored = templates.map((t)=>{
  const roles = new Set(t.svgs.filter(s=>s.isDark).map(s=>s.role)).size;
  const s = t.sectionCount*4 + roles*3 + Math.min(t.svgWords,120);
  return { t, s };
}).sort((a,b)=>b.s-a.s).slice(0,5);
for (const {t,s} of scored) {
  p(`== ${t.slug} (${t.tier}, cat=${t.category}) score=${s}`);
  p(`   sections: ${t.sections.join(' > ')} (${t.sectionCount})`);
  p(`   md words=${t.mdVisibleWords} svg words=${t.svgWords} total=${t.totalWords} tables=${t.tables}`);
  const byPos={};
  t.svgs.filter(s=>s.isDark).forEach((sv,idx)=>{
    const pos = imgPosition(t,idx);
    const key = `${sv.role}/${pos}`;
    byPos[key]=(byPos[key]||0)+sv.words;
  });
  p(`   svg roles/pos (words): ${Object.entries(byPos).map(([k,v])=>`${k}=${v}`).join(' ')}`);
}

p('');
p('RATIOS: words-per-image, images-per-section, svgText-vs-mdText (overall + per tier + per category)');
function ratiosFor(list) {
  const wpi = list.map((t)=>t.svgWords / Math.max(t.imgCount,1));
  const ips = list.map((t)=>t.imgsPerSection);
  const ratio = list.map((t)=> t.svgWords / Math.max(t.mdVisibleWords,1));
  return { n:list.length, wpi:statsOf(wpi), ips:statsOf(ips), mdVsSvg: {svgPerMd:statsOf(ratio), mdPerSvg:statsOf(ratio.map(r=>1/r))} };
}
p('overall ' + JSON.stringify(ratiosFor(templates)));
p('pro     ' + JSON.stringify(ratiosFor(templates.filter(t=>t.tier==='pro'))));
p('free    ' + JSON.stringify(ratiosFor(templates.filter(t=>t.tier==='free'))));
for (const cat of Object.keys(cats)) {
  p(`${cat}    ` + JSON.stringify(ratiosFor(templates.filter(t=>t.category===cat))));
}

p('');
p('SECTION ORDER PATTERNS (per tier)');
for (const tier of ['pro','free']) {
  const o = {};
  for (const t of templates.filter((x)=>x.tier===tier)) { const s=t.sections.join('>'); o[s]=(o[s]||0)+1; }
  const top = Object.entries(o).sort((a,b)=>b[1]-a[1])[0];
  p(`  ${tier} most common: ${top[1]}/${templates.filter(x=>x.tier===tier).length} (${+(100*top[1]/templates.filter(x=>x.tier===tier).length).toFixed(1)}%) ${top[0]}`);
}

writeFileSync(join(OUT, 'console.log.txt'), log.join('\n'));
console.log(log.join('\n'));