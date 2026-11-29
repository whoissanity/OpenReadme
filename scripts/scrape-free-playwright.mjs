/**
 * GitSkins Free-template scraper (Playwright, headed, persistent profile).
 *
 * Opens the README Studio builder, clicks the **"Free templates"** filter
 * toggle, then for every card shown saves the template's markdown and every
 * image the preview references - mirroring scripts/scrape-pro-playwright.mjs
 * but only for the free (non-Pro) tier.
 *
 * Modes
 *   node scripts/scrape-free-playwright.mjs --probe   # DOM diagnostics
 *   node scripts/scrape-free-playwright.mjs           # scrape every Free template
 *   node scripts/scrape-free-playwright.mjs --limit 5 # first N unsaved only
 *
 * Output: export/free/<slug>/{markdown.md, preview.html, assets/*, meta.json}
 *         export/free/index.json (progress, so a re-run resumes)
 * The browser profile lives in the OS temp dir, never inside the repo, so a
 * one-time manual login survives runs. No credentials are stored here.
 *
 * Anti-bot: uses a persistent headed Chromium profile with the automation
 * flags stripped (the same approach as the Pro scraper), never curl/requests.
 */
import { mkdirSync, writeFileSync, existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { chromium } from "playwright";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const OUT = join(ROOT, "export", "free");
const PROBE = join(ROOT, "export", "free-probe");
const PROFILE = join(tmpdir(), "gitskins-playwright-profile");
const ORIGIN = "https://www.gitskins.com";

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const opt = (name, fallback) => {
  const hit = argv.find((a) => a.startsWith(`--${name}=`));
  if (hit) return hit.slice(name.length + 3);
  const at = argv.indexOf(`--${name}`);
  return at >= 0 && argv[at + 1] && !argv[at + 1].startsWith("--") ? argv[at + 1] : fallback;
};

const USERNAME = opt("username", "whoissanity");
const START = opt("url", `${ORIGIN}/readme-builder?username=${encodeURIComponent(USERNAME)}`);
const LIMIT = Number(opt("limit", "0"));

const slugify = (value) =>
  (String(value || "template")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64) || "template");
const escapeRe = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Build an output slug from a card. Prefers the template's own id (which is
 * unique) so two cards that share a display label land in separate folders;
 * falls back to the label slug. The label slug is used for the artifact
 * filenames inside the folder so names stay readable.
 */
const slugFor = (id, label) => {
  const idSlug = slugify(id);
  return idSlug && idSlug !== "template" ? idSlug : slugify(label);
};

const log = (...a) => console.log(...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const preview = (page) => page.locator('article[aria-label$="README preview"]').first();

/** Dismiss the cookie banner so it cannot swallow clicks. */
async function dismissCookies(page) {
  for (const name of [/reject all/i, /accept all/i]) {
    const btn = page.getByRole("button", { name }).first();
    if (await btn.isVisible().catch(() => false)) {
      await btn.click({ timeout: 5000 }).catch(() => {});
      await sleep(400);
      return;
    }
  }
}

/** Close any dialog/toast left over from a previous card so clicks land. */
async function clearOverlays(page) {
  await page.keyboard.press("Escape").catch(() => {});
  const dialog = page.locator('[role="dialog"]:visible').first();
  if (await dialog.isVisible().catch(() => false)) {
    const close = dialog.locator('button[aria-label*="close" i], button:has-text("Close")').first();
    if (await close.isVisible().catch(() => false)) await close.click({ timeout: 4000 }).catch(() => {});
    else await page.keyboard.press("Escape").catch(() => {});
    await sleep(300);
  }
  await dismissCookies(page);
}

/** Click the "Free templates" toggle in the Template categories filter group. */
async function clickFreeFilter(page) {
  const btn = page
    .locator('[role="group"][aria-label="Template categories"] button')
    .filter({ hasText: /^Free templates\s*$/ })
    .first();
  await btn.waitFor({ state: "visible", timeout: 20000 });
  await btn.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await sleep(150);
  await btn.click({ timeout: 15000 });
  const pressed = await btn.getAttribute("aria-pressed").catch(() => null);
  await sleep(1200);
  return pressed === "true";
}

/**
 * Every visible card, keyed off the clickable _cardSelect_ button. Each card
 * is a <div id="template-<id>"> whose title row holds that button, so we can
 * read the card's unique template id as well as its label.
 */
async function cards(page) {
  return page.evaluate(() => {
    const out = [];
    for (const btn of document.querySelectorAll('button[class*="_cardSelect_"]')) {
      if (btn.offsetParent === null) continue; // skip hidden (filtered-out) cards
      const title = btn.closest('div[class*="_templateCardTitle_"]');
      const meta = title?.closest('div[class*="_templateCardMeta_"]');
      const card = meta?.closest('div[class*="_templateCard_"]') || btn.closest("div[id^='template-']");
      const id = (card?.getAttribute("id") || "").replace(/^template-/, "");
      const label = (btn.textContent || "").trim();
      if (label) out.push({ id, label, selected: btn.getAttribute("aria-pressed") === "true" });
    }
    return out;
  });
}

/** Click a card's title button, keeping it clear of the sticky nav. */
async function clickCard(page, label) {
  const btn = page
    .locator('button[class*="_cardSelect_"]')
    .filter({ hasText: new RegExp(`^\\s*${escapeRe(label)}\\s*$`) })
    .first();
  await btn.waitFor({ state: "visible", timeout: 20000 });
  await btn.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await sleep(200);
  await btn.click({ timeout: 20000 });
}

/** Wait until the preview markup has changed and its images have loaded. */
async function waitPreviewSettled(page, previousSignature) {
  const art = preview(page);
  await art.waitFor({ state: "visible", timeout: 30000 });
  const started = Date.now();
  let signature = previousSignature;
  while (Date.now() - started < 25000) {
    const next = await art
      .evaluate((el) => `${el.innerHTML.length}:${el.querySelectorAll("img").length}:${el.textContent.slice(0, 60)}`)
      .catch(() => "");
    if (next && next !== previousSignature) {
      signature = next;
      break;
    }
    await sleep(250);
  }
  await art
    .evaluate(async (el) => {
      const imgs = [...el.querySelectorAll("img")];
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((resolve) => {
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
                setTimeout(resolve, 10000);
              }),
        ),
      );
    })
    .catch(() => {});
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  await sleep(400);
  return signature;
}

/**
 * Second pass: every captured panel also has a `mode=light` render referenced by
 * the markdown's <picture> srcset. Re-request each dark URL with mode=light and
 * save it beside the dark file, so the pair is complete.
 */
async function lightPass(page) {
  const dirs = readdirSync(OUT).filter((name) => {
    try {
      return statSync(join(OUT, name)).isDirectory();
    } catch {
      return false;
    }
  });
  let saved = 0;
  let skipped = 0;
  let failed = 0;
  for (const slug of dirs) {
    const metaFile = join(OUT, slug, "meta.json");
    if (!existsSync(metaFile)) continue;
    const meta = JSON.parse(readFileSync(metaFile, "utf8"));
    if (meta.lightPass) continue;
    for (const image of meta.images || []) {
      if (!image.src || image.skipped) continue;
      const url = new URL(image.src);
      if ((url.searchParams.get("mode") || "dark") !== "dark") continue;
      url.searchParams.set("mode", "light");
      const name = image.name.replace(/-dark(\.[a-z]+)$/, "-light$1");
      const file = join(OUT, slug, "assets", name);
      if (existsSync(file)) {
        skipped += 1;
        continue;
      }
      const response = await page.request.get(url.toString(), {
        headers: { referer: `${ORIGIN}/readme-builder?username=${encodeURIComponent(USERNAME)}`, accept: "image/svg+xml,*/*" },
      });
      const body = await response.body();
      if (!response.ok()) {
        failed += 1;
        log(`  MISS light ${slug}/${name} (${response.status()})`);
        continue;
      }
      writeFileSync(file, body);
      image.lightName = name;
      image.lightBytes = body.length;
      saved += 1;
    }
    meta.lightPass = new Date().toISOString();
    writeFileSync(metaFile, `${JSON.stringify(meta, null, 2)}\n`);
    log(`  ${slug}: light set done`);
  }
  log(`light pass: ${saved} saved, ${skipped} already present, ${failed} failed`);
}

/** Template payload from the site's own endpoint, inside this browser session. */
async function fetchPayload(page) {
  const response = await page.request.get(`${ORIGIN}/api/onboarding/templates?username=${encodeURIComponent(USERNAME)}`);
  if (!response.ok()) throw new Error(`templates API ${response.status()}`);
  return response.json();
}

/** Read the preview's Code tab, then switch back to the rendered preview. */
async function readCodeTab(page) {
  const codeTab = page.getByRole("button", { name: /^code$/i }).first();
  if (!(await codeTab.isVisible().catch(() => false))) return "";
  await codeTab.click({ timeout: 8000 }).catch(() => {});
  await sleep(1000);
  const text = await page
    .evaluate(() => {
      const blocks = [...document.querySelectorAll("pre, textarea")]
        .map((el) => (el.tagName === "TEXTAREA" ? el.value : el.textContent || ""))
        .map((t) => t.trim())
        .filter((t) => t.length > 40);
      return blocks.sort((a, b) => b.length - a.length)[0] || "";
    })
    .catch(() => "");
  const previewTab = page.getByRole("button", { name: /^preview$/i }).first();
  if (await previewTab.isVisible().catch(() => false)) await previewTab.click({ timeout: 8000 }).catch(() => {});
  await sleep(400);
  return text;
}

/**
 * The markdown, best source first: the site's own template payload for this
 * card, matched on its unique id first then label (complete, personalized to
 * the preview username); then the preview's Code tab; then COPY README. The
 * Download button is gated behind sign-in so it is not used (same as the Pro
 * scraper).
 */
async function grabMarkdown(page, label, id, payload, codeTabText) {
  const notes = [];
  notes.push("download skipped: gated behind sign-in");

  const templates = payload?.templates || [];
  const byId = templates.find((t) => t.id === id);
  const byLabel = templates.find((t) => (t.label || "").trim().toLowerCase() === label.trim().toLowerCase());
  const chosen = byId || byLabel;
  if (chosen?.markdown) return { text: chosen.markdown, source: `template-payload:${chosen.id}`, notes, template: chosen };
  notes.push(`no payload match (id=${id || "unknown"})`);

  if (codeTabText) {
    notes.push(`code tab clipped at ${codeTabText.length} chars`);
    return { text: codeTabText, source: "code-tab", notes };
  }

  const copy = page.getByRole("button", { name: /copy readme/i }).first();
  if (await copy.isVisible().catch(() => false)) {
    if (await copy.isDisabled().catch(() => false)) notes.push("copy button disabled");
    else {
      await copy.click({ timeout: 8000 }).catch(() => {});
      await sleep(900);
      const text = await page.evaluate(() => navigator.clipboard.readText().catch(() => "")).catch(() => "");
      if (text && text.trim().length > 30) return { text, source: "clipboard", notes };
      notes.push("clipboard empty");
    }
  }
  return { text: "", source: null, notes };
}

async function captureTemplate(page, { slug, id, label, payload }) {
  const dir = join(OUT, slug);
  mkdirSync(join(dir, "assets"), { recursive: true });

  const art = preview(page);
  const images = await art
    .locator("img")
    .evaluateAll((els) => els.map((e) => ({ src: e.currentSrc || e.src, alt: e.alt || "" })));
  const previewHtml = await art.evaluate((el) => el.outerHTML);

  const codeTabText = await readCodeTab(page);
  const markdown = await grabMarkdown(page, label, id, payload, codeTabText);
  writeFileSync(join(dir, "markdown.md"), markdown.text ? `${markdown.text.replace(/\s+$/, "")}\n` : "");
  writeFileSync(join(dir, "preview.html"), `${previewHtml}\n`);
  if (codeTabText) writeFileSync(join(dir, "page-code-view.md"), `${codeTabText}\n`);

  const saved = [];
  for (const [i, image] of images.entries()) {
    if (!/^https?:/i.test(image.src)) {
      saved.push({ index: i, src: image.src.slice(0, 60), skipped: "not-http" });
      continue;
    }
    const url = new URL(image.src);
    const endpoint = url.pathname.split("/").pop() || `image-${i}`;
    const variant = url.searchParams.get("variant") || "base";
    const mode = url.searchParams.get("mode") || "dark";
    const response = await page.request.get(image.src, {
      headers: { referer: page.url(), accept: "image/avif,image/webp,image/svg+xml,*/*" },
    });
    const type = (response.headers()["content-type"] || "").toLowerCase();
    const ext = type.includes("svg") ? "svg" : type.includes("gif") ? "gif" : type.includes("webp") ? "webp" : type.includes("png") ? "png" : "bin";
    const name = `${String(i + 1).padStart(2, "0")}-${slugify(endpoint)}-${slugify(variant)}-${mode}.${ext}`;
    const body = await response.body();
    const ok = response.ok();
    if (ok) writeFileSync(join(dir, "assets", name), body);
    saved.push({
      index: i,
      name,
      src: image.src,
      status: response.status(),
      contentType: type || null,
      bytes: ok ? body.length : 0,
      alt: image.alt,
      params: Object.fromEntries(url.searchParams),
    });
    log(`  ${ok ? "saved" : "MISS "} ${name} (${ok ? body.length : response.status()})`);
  }
  if (saved.length === 0) log("  no images in preview");

  writeFileSync(
    join(dir, "meta.json"),
    `${JSON.stringify(
      {
        slug,
        label,
        username: USERNAME,
        captured: new Date().toISOString(),
        markdownSource: markdown.source,
        markdownBytes: markdown.text.length,
        codeTabBytes: codeTabText.length,
        notes: markdown.notes,
        template: (() => {
          const hit =
            markdown.template ||
            (payload?.templates || []).find((t) => (t.label || "").trim().toLowerCase() === label.trim().toLowerCase());
          if (!hit) return null;
          return {
            id: hit.id,
            label: hit.label,
            description: hit.description,
            pricing: hit.pricing,
            category: hit.category,
            theme: hit.theme,
            previewMode: hit.previewMode,
            animated: hit.animated,
            previewAsset: hit.previewAsset,
            sections: hit.sections,
            saves: hit.saves,
            likes: hit.likes,
          };
        })(),
        previewText: "",
        images: saved,
      },
      null,
      2,
    )}\n`,
  );
  return { images: saved, markdown };
}

async function main() {
  mkdirSync(PROFILE, { recursive: true });
  mkdirSync(OUT, { recursive: true });

  const context = await chromium.launchPersistentContext(PROFILE, {
    headless: false,
    viewport: { width: 1440, height: 980 },
    acceptDownloads: true,
    args: ["--disable-blink-features=AutomationControlled"],
  });
  await context.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => undefined });
  });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: ORIGIN }).catch(() => {});
  const page = context.pages()[0] || (await context.newPage());
  page.setDefaultTimeout(30000);

  log(`navigating to ${START}`);
  await page.goto(START, { waitUntil: "domcontentloaded" });
  await page.locator('[class*="_cardSelect_"]').first().waitFor({ state: "visible", timeout: 60000 }).catch(() => {});
  await sleep(2000);
  await dismissCookies(page);

  log('clicking "Free templates" filter…');
  const freeActive = await clickFreeFilter(page);

  if (flag("light")) {
    await lightPass(page);
    await context.close();
    return;
  }

  if (flag("probe")) {
    const found = await cards(page);
    const dump = {
      url: page.url(),
      freeFilterActive: freeActive,
      freeCards: found,
      cardCount: found.length,
      paidTagsVisible: await page.locator('[class*="_paidTag_"]:visible').count(),
      previewHtml: (await preview(page).evaluate((el) => el.outerHTML).catch(() => "")).slice(0, 3000),
    };
    mkdirSync(PROBE, { recursive: true });
    writeFileSync(join(PROBE, "probe.json"), `${JSON.stringify(dump, null, 2)}\n`);
    log(`probe written (${found.length} Free cards)`);
    await context.close();
    return;
  }

  if (!freeActive) {
    log('WARNING: "Free templates" filter did not report pressed; continuing anyway.');
  }

  const indexFile = join(OUT, "index.json");
  const index = existsSync(indexFile) ? JSON.parse(readFileSync(indexFile, "utf8")) : { username: USERNAME, saved: {} };
  index.username = USERNAME;
  index.saved ||= {};

  let payload = null;
  try {
    payload = await fetchPayload(page);
    log(`template payload: ${payload.templates?.length ?? 0} templates`);
  } catch (error) {
    log(`template payload unavailable: ${error.message}`);
  }

  const found = await cards(page);
  log(`${found.length} Free cards: ${found.map((l) => l.label).join(", ")}\n`);

  let processed = 0;
  let failures = 0;
  for (let i = 0; i < found.length; i += 1) {
    if (LIMIT && processed >= LIMIT) break;
    const { id, label } = found[i];
    const slug = slugFor(id, label);
    if (index.saved[slug]?.complete) {
      log(`skip ${slug} (saved)`);
      continue;
    }
    log(`[${i + 1}/${found.length}] ${label} -> ${slug}`);
    try {
      await clearOverlays(page);
      const before = await preview(page).evaluate((el) => el.innerHTML.length).catch(() => 0);
      await clickCard(page, label).catch(async (error) => {
        await clearOverlays(page);
        await sleep(800);
        await clickCard(page, label).catch(() => {
          throw error;
        });
      });
      await waitPreviewSettled(page, String(before));
      const { images, markdown } = await captureTemplate(page, { slug, label, payload });
      log(`  markdown from ${markdown.source || "NONE"} (${markdown.text.length} bytes), ${images.length} assets`);
      index.saved[slug] = {
        label,
        complete: Boolean(markdown.text) && images.length > 0,
        markdownSource: markdown.source,
        assets: images.length,
        at: new Date().toISOString(),
      };
      writeFileSync(indexFile, `${JSON.stringify(index, null, 2)}\n`);
      processed += 1;
    } catch (error) {
      failures += 1;
      const detail = error.message.split("\n").filter((l) => /intercepts|not visible|detached|resolved to/i.test(l)).slice(0, 3);
      log(`  FAILED: ${error.message.split("\n")[0]}`);
      if (detail.length) log(`    ${detail.join("\n    ")}`);
      mkdirSync(PROBE, { recursive: true });
      await page.screenshot({ path: join(PROBE, `fail-${slug}.png`) }).catch(() => {});
      index.saved[slug] = { label, complete: false, error: error.message.split("\n")[0], at: new Date().toISOString() };
      writeFileSync(indexFile, `${JSON.stringify(index, null, 2)}\n`);
      if (failures >= 5) {
        log("five failures, stopping so the page can be inspected");
        break;
      }
    }
  }

  const done = Object.values(index.saved).filter((s) => s.complete).length;
  log(`\nrun done: ${processed} captured, ${failures} failed; ${done}/${found.length} Free templates saved`);
  await context.close();
}

process.on("SIGINT", () => {
  log("\ninterrupted");
  process.exit(130);
});

await main();