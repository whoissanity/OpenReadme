import type { LiveProfile } from "./githubProfile";

/**
 * Live section artwork for the builder preview.
 *
 * Every template's README points at SVG panels under `/sections/<id>/`; those
 * files are drawn by this project's own builders in `tools/collections` and
 * baked with the sample profile. For a real GitHub user we run the same
 * builders in the browser against their profile, so the preview shows that
 * person's repositories, languages, calendar and streaks.
 *
 * The builders are shared with the render scripts, so they are loaded lazily:
 * opening a template downloads only that world's module.
 */
type PanelFn = (...args: unknown[]) => string;
type Panel = [name: string, render: PanelFn, width: number, height: number, cards?: boolean];

const modules = import.meta.glob([
  "../../tools/collections/collection-{h,i,j,k,l,m,n,o,p,q,r,s,t,u,v,w,x,y,z,aa,ab,ac,ad,ae,af,ag,ah,ai,aj,ak,al,am,an,ao,ap,aq,ar,as,at,au,av}.mjs",
  "../../tools/collections/free-kit.mjs",
  "../../tools/collections/free-worlds.mjs",
]);

/** Worlds whose panels are named exports arrayed as `[name, render, w, h, cards?]`. */
const WORLDS: Record<string, [file: string, panels: string]> = {
  "night-line": ["collection-k.mjs", "NIGHT_LINE_PANELS"],
  "quest-sheet": ["collection-l.mjs", "QUEST_SHEET_PANELS"],
  "reef-tank": ["collection-m.mjs", "REEF_TANK_PANELS"],
  "tape-deck": ["collection-n.mjs", "TAPE_DECK_PANELS"],
  "data-broadsheet": ["collection-o.mjs", "DATA_BROADSHEET_PANELS"],
  "neon-blocks": ["collection-p.mjs", "NEON_BLOCKS_PANELS"],
  "orbit-chart": ["collection-q.mjs", "ORBIT_CHART_PANELS"],
  "broadcast-set": ["collection-r.mjs", "BROADCAST_SET_PANELS"],
  "market-tape": ["collection-s.mjs", "MARKET_TAPE_PANELS"],
  "credit-roll": ["collection-t.mjs", "CREDIT_ROLL_PANELS"],
  hatchling: ["collection-u.mjs", "HATCHLING_PANELS"],
  "high-score": ["collection-v.mjs", "HIGH_SCORE_PANELS"],
  "deck-of-weeks": ["collection-w.mjs", "DECK_OF_WEEKS_PANELS"],
  openings: ["collection-x.mjs", "OPENINGS_PANELS"],
  "weather-window": ["collection-y.mjs", "WEATHER_WINDOW_PANELS"],
  "type-in-motion": ["collection-z.mjs", "TYPE_IN_MOTION_PANELS"],
  "trail-runner": ["collection-aa.mjs", "TRAIL_RUNNER_PANELS"],
  "northern-band": ["collection-ab.mjs", "NORTHERN_BAND_PANELS"],
  "race-board": ["collection-ac.mjs", "RACE_BOARD_PANELS"],
  "silver-frame": ["collection-ad.mjs", "SILVER_FRAME_PANELS"],
  "grid-district": ["collection-ae.mjs", "GRID_DISTRICT_PANELS"],
  "set-page": ["collection-af.mjs", "SET_PAGE_PANELS"],
  parlour: ["collection-ag.mjs", "PARLOUR_PANELS"],
  "issue-one": ["collection-ah.mjs", "ISSUE_ONE_PANELS"],
  "the-commons": ["collection-ai.mjs", "COMMONS_PANELS"],
  "proof-sheet": ["collection-aj.mjs", "PROOF_SHEET_PANELS"],
  "build-log": ["collection-ak.mjs", "BUILD_LOG_PANELS"],
  "loop-station": ["collection-al.mjs", "LOOP_STATION_PANELS"],
  "atlas-plate": ["collection-am.mjs", "ATLAS_PLATE_PANELS"],
  "deep-field": ["collection-an.mjs", "DEEP_FIELD_PANELS"],
  spotlight: ["collection-ao.mjs", "SPOTLIGHT_PANELS"],
  relay: ["collection-ap.mjs", "RELAY_PANELS"],
  "cap-tip": ["collection-aq.mjs", "CAP_TIP_PANELS"],
  serpentine: ["collection-ar.mjs", "SERPENTINE_PANELS"],
  "star-run": ["collection-as.mjs", "STAR_RUN_PANELS"],
  "shell-session": ["collection-at.mjs", "SHELL_SESSION_PANELS"],
  "marquee-profile": ["collection-au.mjs", "MARQUEE_PANELS"],
  "fetch-card": ["collection-av.mjs", "FETCH_CARD_PANELS"],
};

const VARIANTS = ["dark", "light"] as const;
const CARD_NAMES = ["card-01", "card-02", "card-03", "card-04"];

const dataUri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

async function load(file: string): Promise<Record<string, unknown>> {
  const key = Object.keys(modules).find((path) => path.endsWith(`/${file}`));
  if (!key) throw new Error(`No section builder for ${file}`);
  return (await modules[key]()) as Record<string, unknown>;
}

/** The shared panel grammar: stills take the profile, cards take one repo. */
function renderPanels(panels: Panel[], theme: string, profile: LiveProfile) {
  const svg: Record<string, string> = {};
  for (const [name, render, , , cards] of panels) {
    if (cards) {
      CARD_NAMES.forEach((cardName, index) => {
        const repo = profile.pinnedRepos[index] ?? {};
        for (const variant of VARIANTS) {
          svg[`${cardName}-${variant}`] = dataUri(render(repo as never, index as never, theme, variant));
        }
      });
    } else {
      for (const variant of VARIANTS) {
        svg[`${name}-${variant}`] = dataUri(render(profile as never, theme, variant));
      }
    }
  }
  return svg;
}

async function pixelRoom(theme: string, profile: LiveProfile) {
  const builders = await load("collection-h.mjs");
  const svg: Record<string, string> = {};
  const stills: [string, PanelFn][] = [
    ["room", builders.renderRoom as PanelFn],
    ["about", builders.renderAbout as PanelFn],
    ["stats", builders.renderStats as PanelFn],
    ["projects", builders.renderProjectsRule as PanelFn],
    ["log", builders.renderLog as PanelFn],
  ];
  for (const [name, render] of stills) {
    for (const variant of VARIANTS) {
      svg[`${name}-${variant}`] = dataUri(render(profile as never, theme, variant));
    }
  }
  profile.pinnedRepos.slice(0, 4).forEach((repo, index) => {
    for (const variant of VARIANTS) {
      svg[`card-${index}-${variant}`] = dataUri(
        (builders.renderCard as PanelFn)(repo as never, index as never, profile as never, theme, variant),
      );
    }
  });
  return svg;
}

async function foilPass(theme: string, profile: LiveProfile) {
  const builders = await load("collection-j.mjs");
  const svg: Record<string, string> = {};
  const stills: [string, PanelFn][] = [
    ["pass", builders.renderPass as PanelFn],
    ["cardholder", builders.renderCardholder as PanelFn],
    ["ledger", builders.renderLedger as PanelFn],
    ["season", builders.renderSeason as PanelFn],
  ];
  for (const [name, render] of stills) {
    for (const variant of VARIANTS) {
      svg[`${name}-${variant}`] = dataUri(render(profile as never, theme, variant));
    }
  }
  profile.pinnedRepos.slice(0, 4).forEach((repo, index) => {
    for (const variant of VARIANTS) {
      svg[`${CARD_NAMES[index]}-${variant}`] = dataUri(
        (builders.renderTicket as PanelFn)(repo as never, index as never, theme, variant),
      );
    }
  });
  return svg;
}

async function signalPortrait(theme: string, profile: LiveProfile) {
  const builders = await load("collection-i.mjs");
  const panels: Panel[] = [
    ["identity", builders.renderIdentity as PanelFn, 1000, 570],
    ["focus", builders.renderFocus as PanelFn, 1000, 490],
    ["spectrum", builders.renderSpectrum as PanelFn, 1000, 490],
    ["constellation", builders.renderConstellation as PanelFn, 1000, 490],
    ["launch", builders.renderLaunch as PanelFn, 1000, 490],
    ["signal", builders.renderSignal as PanelFn, 1000, 490],
    ["energy", builders.renderEnergy as PanelFn, 1000, 490],
    ["channel", builders.renderChannel as PanelFn, 1000, 490],
  ];
  return renderPanels(panels, theme, profile);
}

let freeWorlds: Promise<{ specs: { id: string }[]; panelsFor: (spec: unknown) => Panel[] }> | null = null;

function loadFreeWorlds() {
  freeWorlds ??= Promise.all([load("free-worlds.mjs"), load("free-kit.mjs")]).then(([specs, kit]) => ({
    specs: specs.FREE_WORLDS as { id: string }[],
    panelsFor: kit.worldPanels as (spec: unknown) => Panel[],
  }));
  return freeWorlds;
}

async function freeWorld(id: string, theme: string, profile: LiveProfile) {
  const { specs, panelsFor } = await loadFreeWorlds();
  const spec = specs.find((entry) => entry.id === id);
  return spec ? renderPanels(panelsFor(spec), theme, profile) : null;
}

/** Every panel SVG for a template, as `<panel>-<variant>` → inline data URI. */
export async function renderSections(
  template: { id: string; theme: string },
  profile: LiveProfile,
): Promise<Record<string, string>> {
  const free = await freeWorld(template.id, template.theme, profile);
  if (free) return free;
  if (template.id === "pixel-room") return pixelRoom(template.theme, profile);
  if (template.id === "foil-pass") return foilPass(template.theme, profile);
  if (template.id === "signal-portrait") return signalPortrait(template.theme, profile);

  const world = WORLDS[template.id];
  if (!world) return {};
  const builders = await load(world[0]);
  const panels = builders[world[1]] as Panel[] | undefined;
  return panels ? renderPanels(panels, template.theme, profile) : {};
}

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
