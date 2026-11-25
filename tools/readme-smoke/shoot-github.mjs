// GitHub-side half of the README smoke test: capture the live README at
// 1280 and 375 wide in both themes, and probe which variant actually loaded.
// Same CDP approach as shoot.mjs (headless Chrome's --force-dark-mode only
// follows the OS theme, so prefers-color-scheme must be emulated).
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const README = "https://github.com/whoissanity/readme-smoke";
const PORT = 9533 + Math.floor(Math.random() * 200);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function jsonList() {
  for (let i = 0; i < 80; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === "page");
      if (page) return page;
    } catch {}
    await sleep(150);
  }
  throw new Error("chrome did not expose a page target");
}

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    ws.onmessage = (m) => {
      const msg = JSON.parse(m.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }
}

const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--no-first-run",
    "--no-default-browser-check",
    `--remote-debugging-port=${PORT}`,
    "--window-size=1600,1200",
    "about:blank",
  ],
  { stdio: "ignore" },
);

try {
  const target = await jsonList();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  const cdp = new CDP(ws);
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");

  const shots = [
    { name: "github-1280-light", width: 1280, height: 900, scheme: "light" },
    { name: "github-1280-dark", width: 1280, height: 900, scheme: "dark" },
    { name: "github-375-light", width: 375, height: 760, scheme: "light" },
    { name: "github-375-dark", width: 375, height: 760, scheme: "dark" },
  ];

  const outDir = join(process.cwd(), "docs", "research", "smoke");
  mkdirSync(outDir, { recursive: true });
  const report = [];

  for (const shot of shots) {
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: shot.width,
      height: shot.height,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send("Emulation.setEmulatedMedia", {
      media: "screen",
      features: [{ name: "prefers-color-scheme", value: shot.scheme }],
    });
    await cdp.send("Page.navigate", { url: README + "?cb=" + Date.now() });
    await sleep(2500);

    for (let i = 0; i < 40; i++) {
      const st = await cdp.send("Runtime.evaluate", {
        returnByValue: true,
        expression: `(() => { const im = document.querySelector('article picture img'); return im ? (im.complete && im.naturalWidth > 0) : false; })()`,
      });
      if (st.result.value) break;
      await sleep(250);
    }

    const probe = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `(() => {
        const im = document.querySelector('article picture img');
        if (!im) return { error: "no img inside article picture" };
        im.scrollIntoView({ block: "center" });
        const r = im.getBoundingClientRect();
        const src = im.parentElement.querySelector('source');
        return {
          viewport: innerWidth + "x" + innerHeight,
          schemeMatches: {
            light: matchMedia("(prefers-color-scheme: light)").matches,
            dark: matchMedia("(prefers-color-scheme: dark)").matches,
          },
          renderedBox: Math.round(r.width) + "x" + Math.round(r.height),
          natural: im.naturalWidth + "x" + im.naturalHeight,
          currentSrc: im.currentSrc.split("/").pop(),
          complete: im.complete,
          parentTag: im.parentElement.tagName,
          sourceMedia: src ? src.getAttribute("media") : null,
          sourceSrcset: src ? src.getAttribute("srcset").split("/").pop() : null,
        };
      })()`,
    });

    await sleep(500);
    const png = await cdp.send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: false,
    });
    writeFileSync(join(outDir, `${shot.name}.png`), Buffer.from(png.data, "base64"));
    report.push({ shot: shot.name, ...probe.result.value });
    console.log(shot.name, JSON.stringify(report.at(-1)));
  }

  writeFileSync(join(outDir, "github-report.json"), JSON.stringify(report, null, 2));
  ws.close();
} finally {
  chrome.kill();
}
