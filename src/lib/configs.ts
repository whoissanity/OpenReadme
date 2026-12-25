import { me } from "./auth";

const SAVED_KEY = "gitskins_saved_templates";
const DONE_KEY = "gitskins_templates_migrated";
const LIMIT = 50;

/** One row from `/api/configs`, as the Worker returns it. */
export type SavedConfig = {
  id: string;
  name: string;
  templateId: string;
  config: unknown;
  updatedAt: number;
};

function savedIds(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

async function request(path: string, init?: RequestInit): Promise<Response | null> {
  try {
    return await fetch(path, { credentials: "same-origin", ...init });
  } catch {
    return null;
  }
}

/** The signed-in account's configs, or null when the session/network failed. */
export async function listConfigs(): Promise<SavedConfig[] | null> {
  const response = await request("/api/configs", { headers: { accept: "application/json" } });
  if (!response?.ok) return null;
  const parsed = (await response.json().catch(() => null)) as { configs?: unknown } | null;
  return Array.isArray(parsed?.configs) ? (parsed.configs as SavedConfig[]) : [];
}

export async function saveConfig(
  templateId: string,
  name: string,
  config: unknown = {},
): Promise<SavedConfig | null> {
  const response = await request("/api/configs", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: name.slice(0, 80), templateId, config }),
  });
  if (!response?.ok) return null;
  const parsed = (await response.json().catch(() => null)) as { config?: SavedConfig } | null;
  return parsed?.config ?? null;
}

export async function removeConfig(id: string): Promise<boolean> {
  const response = await request(`/api/configs/${encodeURIComponent(id)}`, { method: "DELETE" });
  return Boolean(response?.ok);
}

let carrying: Promise<void> | null = null;

/** App and the builder both ask on load; only one copy of the move runs. */
export function carrySavedTemplates(): Promise<void> {
  carrying ??= carry().finally(() => {
    carrying = null;
  });
  return carrying;
}

/**
 * The browser's saved templates were the only "account" data before sign-in.
 * On the first page load after signing in, copy the ones the account does not
 * already have into configs, then drop the local key.
 */
async function carry(): Promise<void> {
  try {
    if (localStorage.getItem(DONE_KEY)) return;
    if (!(await me())) return;
    const ids = savedIds();
    const existing = await listConfigs();
    if (!existing) return; // signed out mid-flight: try again on the next load
    const known = new Set(existing.map((config) => config.templateId));

    // The catalog is only needed to render a label for a saved id, and only
    // when there actually is one to move — so load it lazily, off-migration.
    const { templates } = ids.length ? await import("../data/readmeBuilder") : { templates: [] as { id: string; label: string }[] };

    for (const id of ids.slice(0, LIMIT)) {
      const template = templates.find((entry) => entry.id === id);
      if (!template || known.has(id)) continue;
      const created = await saveConfig(id, template.label);
      if (created) known.add(id);
      else if (!(await me())) return;
    }

    localStorage.removeItem(SAVED_KEY);
    localStorage.setItem(DONE_KEY, "1");
  } catch {
    /* storage or network blocked: nothing is lost, the key stays for next time */
  }
}
