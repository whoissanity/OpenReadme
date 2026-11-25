/**
 * QA harness audit — opens public/qa-harness.html in headless Chromium and
 * checks the harness itself plus every pane it renders.
 *
 *   node tools/qa-harness/check.mjs
 *
 * Exit 0 = every template has all four states and no pane overflows
 * horizontally. Writes docs/research/qa-harness-report.json either way.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PAGE = join(ROOT, "public", "qa-harness.html");
const OUT = join(ROOT, "docs", "research", "qa-harness-report.json");
const WIDTHS = ["1280", "375"];
const THEMES = ["light", "dark"];

const payload = JSON.parse(readFileSync(join(ROOT, "src", "data", "readme-templates.json"), "utf8"));
const templates = (payload.templates ?? payload).map((t) => t.id);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
const consoleErrors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") consoleErrors.push(msg.text());
});
page.on("pageerror", (err) => consoleErrors.push(err.message));

await page.goto(pathToFileURL(PAGE).href, { waitUntil: "load" });
// images are lazy + remote; give them a bounded chance, then measure
await page.waitForTimeout(2500);

const probe = await page.evaluate(() => {
  const panes = [...document.querySelectorAll(".pane")];
  const data = panes.map((pane) => {
    const doc = pane.querySelector(".doc");
    const box = pane.getBoundingClientRect();
    const imgs = [...doc.querySelectorAll("img")];
    return {
      tpl: pane.dataset.tpl,
      theme: pane.dataset.t,
      width: Number(pane.dataset.w),
      rendered: Math.round(box.width * 100) / 100,
      contentWidth: doc.clientWidth,
      scrollWidth: doc.scrollWidth,
      overflow: Math.max(0, doc.scrollWidth - doc.clientWidth),
      images: imgs.length,
      brokenImages: imgs.filter((i) => i.complete && i.naturalWidth === 0).length,
      docHeight: doc.clientHeight,
    };
  });
  return { total: panes.length, panes: data, templates: [...document.querySelectorAll("section.tpl")].length };
});

await browser.close();

const problems = [];
const seen = new Map();
for (const pane of probe.panes) {
  const key = `${pane.tpl}|${pane.theme}|${pane.width}`;
  if (seen.has(key)) problems.push(`duplicate pane ${key}`);
  seen.set(key, true);
  if (pane.rendered !== pane.width) problems.push(`${key}: rendered ${pane.rendered}px, expected ${pane.width}px`);
  if (pane.overflow > 1) problems.push(`${key}: content overflows by ${pane.overflow}px`);
}
for (const id of templates) {
  for (const width of WIDTHS) {
    for (const theme of THEMES) {
      if (!seen.has(`${id}|${theme}|${width}`)) problems.push(`missing pane ${id} ${theme} ${width}`);
    }
  }
}

const overflow = probe.panes.filter((p) => p.overflow > 1);
const broken = probe.panes.filter((p) => p.brokenImages > 0);
const report = {
  generatedAt: new Date().toISOString(),
  page: "public/qa-harness.html",
  templates: probe.templates,
  expectedPanes: templates.length * WIDTHS.length * THEMES.length,
  panes: probe.total,
  widths: WIDTHS,
  themes: THEMES,
  panesWithOverflow: overflow.map((p) => ({ tpl: p.tpl, theme: p.theme, width: p.width, overflow: p.overflow })),
  panesWithBrokenImages: broken.map((p) => ({ tpl: p.tpl, theme: p.theme, width: p.width, broken: p.brokenImages, images: p.images })),
  consoleErrors: consoleErrors.slice(0, 20),
  problems,
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(report, null, 2), "utf8");

console.log(`templates: ${report.templates}`);
console.log(`panes:     ${report.panes} (expected ${report.expectedPanes})`);
console.log(`overflow:  ${report.panesWithOverflow.length} pane(s) wider than their box`);
console.log(`images:    ${report.panesWithBrokenImages.length} pane(s) with broken images`);
console.log(`console:   ${consoleErrors.length} error(s)`);
if (overflow.length) {
  const byTpl = new Map();
  for (const p of overflow) {
    const key = `${p.tpl} @${p.width} ${p.theme}`;
    byTpl.set(key, Math.max(byTpl.get(key) ?? 0, p.overflow));
  }
  console.log("\noverflow offenders:");
  for (const [k, v] of byTpl) console.log(`  ${k}: +${v}px`);
}
if (problems.length) {
  console.log(`\n${problems.length} problem(s):`);
  for (const p of problems.slice(0, 30)) console.log("  " + p);
} else {
  console.log("\nAll panes present, correctly sized, no horizontal overflow.");
}
process.exit(problems.length === 0 ? 0 : 1);
