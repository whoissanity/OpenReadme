import { useEffect, useState } from "react";
import CommandPalette from "./CommandPalette";
import { catalog } from "./data/catalog";
import ReadmeBuilder from "./pages/ReadmeBuilder";
import HomeMarkup from "./site/HomeMarkup";

const SOURCE = "https://www.gitskins.com";

/** Routes cloned locally; everything else is handed to the source site. */
const LOCAL_ROUTES = new Set(["/", "/readme-builder"]);

const TITLES: Record<string, string> = {
  "/": "OpenReadme — GitHub profile READMEs in themed styles",
  "/readme-builder":
    "README Studio: build your GitHub profile README from a template | GitSkins",
};

function normalize(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

export default function App() {
  const [open, setOpen] = useState(false);
  const [route, setRoute] = useState(() => normalize(window.location.pathname));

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
      if (LOCAL_ROUTES.has(path)) {
        event.preventDefault();
        window.history.pushState({}, "", href);
        setRoute(path);
        window.scrollTo(0, 0);
      } else {
        event.preventDefault();
        window.location.href = `${SOURCE}${href}`;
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
      window.location.href = `${SOURCE}${action}`;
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

  return (
    <>
      {localRoute === "/readme-builder" ? <ReadmeBuilder /> : <HomeMarkup />}
      {open ? (
        <CommandPalette
          entries={catalog}
          onSelect={(entry) => {
            setOpen(false);
            window.location.href = entry.href.startsWith("/") ? `${SOURCE}${entry.href}` : entry.href;
          }}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
