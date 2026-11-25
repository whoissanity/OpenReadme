// Exact-size capture for the README smoke test (and, later, preview cards).
// Drives Chrome over CDP so prefers-color-scheme and viewport are controlled
// precisely — headless Chrome's --force-dark-mode only follows the OS theme.
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9333 + Math.floor(Math.random() * 200);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function jsonList() {
  for (let i = 0; i < 60; i++) {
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
    this.events = [];
    ws.onmessage = (m) => {
      const msg = JSON.parse(m.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg.method);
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
    { name: "harness-1280-light", width: 1280, height: 440, scheme: "light" },
    { name: "harness-1280-dark", width: 1280, height: 440, scheme: "dark" },
    { name: "harness-375-light", width: 375, height: 150, scheme: "light" },
    { name: "harness-375-dark", width: 375, height: 150, scheme: "dark" },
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
    await cdp.send("Page.navigate", {
      url: `http://127.0.0.1:5173/smoke/harness.html?cb=${Date.now()}`,
    });
    await sleep(900);

    const probe = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `(() => {
        const im = document.querySelector("img");
        const r = im.getBoundingClientRect();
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
          fontDiff: window.__fontDiff || null,
        };
      })()`,
    });

    const png = await cdp.send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: false,
    });
    writeFileSync(join(outDir, `${shot.name}.png`), Buffer.from(png.data, "base64"));
    report.push({ shot: shot.name, ...probe.result.value });
  }

  writeFileSync(join(outDir, "report.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  ws.close();
} finally {
  chrome.kill();
}
