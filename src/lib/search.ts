import type { Entry } from "../data/catalog";

/**
 * The field a query is matched against, transcribed from the source palette:
 *   nav entries   -> `${label} ${keywords}`
 *   theme entries -> `${name} ${description}`
 */
export function haystack(entry: Entry): string {
  return entry.kind === "page"
    ? `${entry.label} ${entry.keywords}`
    : `${entry.label} ${entry.description}`;
}

/** Lowercased + trimmed query, as the source computes it. */
export function normalizeQuery(raw: string): string {
  return raw.toLowerCase().trim();
}

/**
 * Case-insensitive substring filter over the flat index, preserving index order.
 * An empty query matches everything (the source lists the whole catalog on open).
 */
export function searchEntries(entries: Entry[], rawQuery: string): Entry[] {
  const query = normalizeQuery(rawQuery);
  if (!query) return entries;
  return entries.filter((entry) => haystack(entry).toLowerCase().includes(query));
}
