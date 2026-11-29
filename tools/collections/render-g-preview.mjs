import fs from "node:fs";
import { chromium } from "playwright";
import { renderTemplate } from "./collection-g.mjs";

const prof = {
  username: "antfu",
  name: "Anthony Fu",
  repos: 242,
  followers: 40817,
  following: 8,
  totalStars: 62958,
  totalContributions: 3999,
  languages: [
    { name: "TypeScript", percentage: 61 },
    { name: "Vue", percentage: 27 },
    { name: "Rust", percentage: 12 },
  ],
  pinnedRepos: [
    { name: "vitest", stars: 13000 },
    { name: "unocss", stars: 17000 },
    { name: "vite-plugin-inspect", stars: 1800 },
  ],
};

const svg = renderTemplate("neofetch", prof);
const html = `<!doctype html><meta charset="utf-8"><body style="margin:0;padding:0">${svg}</body>`;
const out = "public/template-previews/collections/g-neofetch.webp";
fs.mkdirSync("public/template-previews/collections", { recursive: true });

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1586, height: 992 } });
  await page.setContent(html);
  await page.screenshot({ path: out, type: "webp" });
  console.log("OK", out, fs.statSync(out).size, "bytes");
} finally {
  await browser.close();
}