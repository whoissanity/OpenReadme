import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Load CRAWL4AI_API_KEY from a .env file next to this module (best effort),
// falling back to process.env. The key is NEVER hardcoded or committed.
function loadKey() {
  if (process.env.CRAWL4AI_API_KEY) return process.env.CRAWL4AI_API_KEY;
  try {
    const here = dirname(fileURLToPath(import.meta.url));
    const envPath = join(here, ".env");
    if (existsSync(envPath)) {
      const text = readFileSync(envPath, "utf8");
      const line = text.split(/\r?\n/).find((l) => l.startsWith("CRAWL4AI_API_KEY="));
      const value = line?.split("=").slice(1).join("=").trim();
      if (value) return value;
    }
  } catch (_) { /* ignore */ }
  return null;
}

const CRAWL4AI_KEY = loadKey();
if (!CRAWL4AI_KEY) {
  throw new Error("crawl4ai bridge: CRAWL4AI_API_KEY not set. Add it to crawl4ai-bridge/.env or the environment.");
}
const CRAWL4AI_URL = "https://api.crawl4ai.com/mcp";

// Connect to the remote Crawl4AI Cloud server as the upstream.
const client = new Client({ name: "crawl4ai-bridge", version: "1.0.0" });
const transport = new StreamableHTTPClientTransport(
  new URL(CRAWL4AI_URL),
  {
    requestInit: {
      headers: {
        Authorization: `Bearer ${CRAWL4AI_KEY}`,
        "Content-Type": "application/json",
      },
    },
  }
);

await client.connect(transport);

// Fetch the tool catalogue once to mirror it on the local server.
const toolList = await client.listTools();
const server = new Server(
  { name: "crawl4ai-local", version: "1.0.0" },
  {
    capabilities: {
      tools: { listChanged: false },
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => toolList);

server.setRequestHandler(
  CallToolRequestSchema,
  async (req) => client.callTool({ name: req.params.name, arguments: req.params.arguments })
);

const stdio = new StdioServerTransport();
await server.connect(stdio);