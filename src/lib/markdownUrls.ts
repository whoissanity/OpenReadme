/**
 * URL rewriting for a template's markdown.
 *
 * Two destinations: the live preview wants inline `data:` panels, and a copied
 * README wants real URLs on our own host. Neither belongs in `renderSections.ts`,
 * which pulls the lazy builder loader, so they live here where a test can import
 * them without a bundler.
 */

const escapeRe = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Copied Markdown is read on GitHub, not here: point its `/sections/...` images
 * and links at this site, or they resolve against the user's own repo.
 */
export function withAbsoluteUrls(markdown: string, origin: string): string {
  return markdown
    .replace(/((?:srcset|src|href)=")\/(?!\/)/g, `$1${origin}/`)
    .replace(/(\]\()\/(?!\/)/g, `$1${origin}/`);
}

/** Swap a template's `/sections/<id>/<panel>-<variant>.svg` sources for live panels. */
export function withRenderedSections(
  markdown: string,
  templateId: string,
  panels: Record<string, string>,
) {
  // Sources carry a cache token (`…-dark.svg?v=1`); the whole URL goes, or the
  // leftover query ends up inside the data URI and the SVG stops parsing.
  const pattern = new RegExp(
    `/sections/${escapeRe(templateId)}/([a-z0-9-]+)-(dark|light)\\.svg(?:\\?[^)"'\\s]*)?`,
    "g",
  );
  return markdown.replace(pattern, (source, name: string, variant: string) => {
    return panels[`${name}-${variant}`] ?? source;
  });
}

/**
 * Point a template's `/sections/...` images at the SVG endpoint instead.
 *
 * This is the form that belongs in a README: a real URL GitHub can proxy, with
 * the light/dark pair intact and a `v` to bust camo when a panel is redrawn.
 */
export function withSvgApiUrls(
  markdown: string,
  templateId: string,
  {
    origin,
    username,
    theme,
    version = "1",
  }: { origin: string; username: string; theme: string; version?: string },
): string {
  const pattern = new RegExp(
    `/sections/${escapeRe(templateId)}/([a-z0-9-]+)-(dark|light)\\.svg(?:\\?[^)"'\\s]*)?`,
    "g",
  );
  const query =
    `?username=${encodeURIComponent(username)}&theme=${encodeURIComponent(theme)}` +
    `&v=${encodeURIComponent(version)}`;
  return markdown.replace(
    pattern,
    (_source, name: string, variant: string) =>
      `${origin.replace(/\/+$/, "")}/api/svg/${templateId}/${name}.svg${query}&mode=${variant}`,
  );
}
