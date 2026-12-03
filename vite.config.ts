import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { profileResponse, clientKeyFrom } from "./src/server/githubProfile";

/**
 * A built page has no server to send headers, so the CSP rides in a meta tag.
 * Build only: Vite's dev server injects an inline HMR script that 'self' blocks.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self'",
  "connect-src 'self' https://api.github.com https://github-contributions-api.jogruber.de",
  "base-uri 'none'",
  "form-action 'none'",
  "object-src 'none'",
].join("; ");

export default defineConfig(({ mode }) => {
  // All vars (no prefix filter): GITHUB_TOKEN is server-side only and never
  // reaches the bundle unless it is referenced here in `define`.
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [
      react(),
      {
        name: "csp-meta",
        apply: "build",
        transformIndexHtml: () => [
          {
            tag: "meta",
            attrs: { "http-equiv": "Content-Security-Policy", content: CSP },
            injectTo: "head-prepend",
          },
        ],
      },
      {
        // Same route the deployed functions answer, so personalization works on
        // 127.0.0.1 with the same code path.
        name: "github-profile-proxy",
        configureServer(server) {
          server.middlewares.use("/api/profile", async (request, response, next) => {
            const handle = (request.url ?? "").split("?")[0].replace(/^\//, "");
            if (!handle) return next();
            const result = await profileResponse(
              handle,
              env.GITHUB_TOKEN || process.env.GITHUB_TOKEN,
              clientKeyFrom(request.headers),
            );
            response.statusCode = result.status;
            result.headers.forEach((value, name) => response.setHeader(name, value));
            response.end(await result.text());
          });
        },
      },
    ],
  };
});
