import { lazy, Suspense, useEffect, useState } from "react";
import CommandPalette from "./CommandPalette";
import { catalog } from "./data/catalog";
import { carrySavedTemplates } from "./lib/configs";
import AuthPage from "./pages/AuthPage";
import HomeMarkup from "./site/HomeMarkup";

const ReadmeBuilder = lazy(() => import("./pages/ReadmeBuilder"));

/** Routes cloned locally; everything else is handed to the source site. */
const LOCAL_ROUTES = new Set(["/", "/readme-builder", "/login", "/signup"]);

const TITLES: Record<string, string> = {
  "/": "BetterReadme — GitHub profile READMEs, beautifully made",
  "/readme-builder": "BetterReadme Studio — Build your GitHub profile README",
  "/login": "Sign in — BetterReadme",
  "/signup": "Create your account — BetterReadme",
};

function normalize(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

export default function App() {
  const [open, setOpen] = useState(false);
  const [comingSoon, setComingSoon] = useState<string | null>(null);
  const [route, setRoute] = useState(() => normalize(window.location.pathname));

  // First load after signing in: move the browser's saved templates into configs.
  useEffect(() => {
    void carrySavedTemplates();
  }, []);

  // Ctrl+K / Cmd+K, plus the page's own search button, as on the source.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    }
    function onClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest('[aria-label="Search templates and pages"]')) {
        event.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onClick);
    };
  }, []);

  // Local routes navigate in place; every other in-site link goes to the source.
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as HTMLElement | null)?.closest("a");
      const href = anchor?.getAttribute("href");
      if (!href || !href.startsWith("/") || href.startsWith("//")) return;
      const path = normalize(href.split("?")[0].split("#")[0]);
      // Server routes and downloads leave the SPA router alone.
      if (path.startsWith("/api/") || path.startsWith("/auth/")) return;
      if (LOCAL_ROUTES.has(path)) {
        event.preventDefault();
        window.history.pushState({}, "", href);
        setRoute(path);
        window.scrollTo(0, 0);
      } else {
        event.preventDefault();
        setComingSoon(path);
      }
    }
    function onPopState() {
      setRoute(normalize(window.location.pathname));
    }
    function onSubmit(event: Event) {
      const form = event.target as HTMLFormElement | null;
      const action = form?.getAttribute("action");
      if (!action || !action.startsWith("/")) return;
      // Forms that target a cloned route submit here; the rest go to the source.
      if (LOCAL_ROUTES.has(normalize(action.split("?")[0]))) return;
      event.preventDefault();
      setComingSoon(normalize(action.split("?")[0]));
    }
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPopState);
    document.addEventListener("submit", onSubmit);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("submit", onSubmit);
    };
  }, []);

  useEffect(() => {
    document.title = TITLES[route] ?? TITLES["/"];
  }, [route]);

  const localRoute = LOCAL_ROUTES.has(route) ? route : "/";

  const page =
    localRoute === "/readme-builder" ? (
      <Suspense fallback={null}>
        <ReadmeBuilder />
      </Suspense>
    ) : localRoute === "/login" || localRoute === "/signup" ? (
      <AuthPage />
    ) : (
      <HomeMarkup />
    );

  return (
    <>
      {page}
      {comingSoon ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="coming-soon-title"
          style={{
            position: "fixed",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(11, 10, 14, 0.72)",
            backdropFilter: "blur(4px)",
            zIndex: 1000,
          }}
          onClick={() => setComingSoon(null)}
        >
          <div
            style={{
              background: "#15121b",
              color: "#f4f1ea",
              border: "1px solid #4b435c",
              boxShadow: "0 24px 64px rgba(0, 0, 0, 0.65)",
              padding: "24px 28px",
              borderRadius: 12,
              maxWidth: 420,
              width: "90%",
              fontFamily: '"Geist Variable", "Geist", system-ui, sans-serif',
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <h2
              id="coming-soon-title"
              style={{
                margin: "0 0 8px",
                fontSize: 18,
                fontWeight: 600,
                letterSpacing: "-0.02em",
              }}
            >
              Coming soon
            </h2>
            <p style={{ margin: "0 0 18px", lineHeight: 1.55, color: "#a29aad", fontSize: 14 }}>
              {comingSoon} isn't built yet. This page is still being put together.
            </p>
            <button
              type="button"
              onClick={() => setComingSoon(null)}
              style={{
                padding: "10px 18px",
                border: "1px solid #c9c1f4",
                borderRadius: 8,
                background: "#c9c1f4",
                color: "#1d1a24",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Got it
            </button>
          </div>
        </div>
      ) : null}
      {open ? (
        <CommandPalette
          entries={catalog}
          onSelect={(entry) => {
            setOpen(false);
            const path = entry.href.split("?")[0].split("#")[0];
            if (entry.href.startsWith("/") && LOCAL_ROUTES.has(normalize(path))) {
              window.history.pushState({}, "", entry.href);
              setRoute(normalize(path));
              window.scrollTo(0, 0);
            } else {
              setComingSoon(normalize(path));
            }
          }}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
