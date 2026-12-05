/**
 * The one list of what a world can draw.
 *
 * `src/lib/renderSections.ts` still loads the same modules lazily in the browser
 * (so opening one template does not download forty), but the *names* live here:
 * the Worker's `/api/svg/:world/:panel.svg` route, the placeholder renderer and
 * the browser all have to agree, or a copied README asks for a panel nobody draws.
 *
 * Panel entry: [name, render, width, height, cards?, cardKind?]
 *   still → render(profile, theme, variant)
 *   card  → render(repo, index, theme, variant)          (cardKind "ticket")
 *         → render(repo, index, profile, theme, variant) (cardKind "card")
 */
import * as h from "./collection-h.mjs";
import * as i from "./collection-i.mjs";
import * as j from "./collection-j.mjs";
import * as k from "./collection-k.mjs";
import * as l from "./collection-l.mjs";
import * as m from "./collection-m.mjs";
import * as n from "./collection-n.mjs";
import * as o from "./collection-o.mjs";
import * as p from "./collection-p.mjs";
import * as q from "./collection-q.mjs";
import * as r from "./collection-r.mjs";
import * as s from "./collection-s.mjs";
import * as t from "./collection-t.mjs";
import * as u from "./collection-u.mjs";
import * as v from "./collection-v.mjs";
import * as w from "./collection-w.mjs";
import * as x from "./collection-x.mjs";
import * as y from "./collection-y.mjs";
import * as z from "./collection-z.mjs";
import * as aa from "./collection-aa.mjs";
import * as ab from "./collection-ab.mjs";
import * as ac from "./collection-ac.mjs";
import * as ad from "./collection-ad.mjs";
import * as ae from "./collection-ae.mjs";
import * as af from "./collection-af.mjs";
import * as ag from "./collection-ag.mjs";
import * as ah from "./collection-ah.mjs";
import * as ai from "./collection-ai.mjs";
import * as aj from "./collection-aj.mjs";
import * as ak from "./collection-ak.mjs";
import * as al from "./collection-al.mjs";
import * as am from "./collection-am.mjs";
import * as an from "./collection-an.mjs";
import * as ao from "./collection-ao.mjs";
import * as ap from "./collection-ap.mjs";
import * as aq from "./collection-aq.mjs";
import * as ar from "./collection-ar.mjs";
import * as as from "./collection-as.mjs";
import * as at from "./collection-at.mjs";
import * as au from "./collection-au.mjs";
import * as av from "./collection-av.mjs";
import { FREE_WORLDS } from "./free-worlds.mjs";
import { worldPanels } from "./free-kit.mjs";

/** The nine hand-wired worlds: named panels instead of a `*_PANELS` array. */
const SPECIALS = {
  "pixel-room": [
    ["room", h.renderRoom, 880, 430],
    ["about", h.renderAbout, 880, 156],
    ["stats", h.renderStats, 880, 120],
    ["projects", h.renderProjectsRule, 880, 60],
    ["log", h.renderLog, 880, 288],
    ["card", h.renderCard, 420, 178, true, "card"],
  ],
  "foil-pass": [
    ["pass", j.renderPass, 880, 430],
    ["cardholder", j.renderCardholder, 880, 168],
    ["ledger", j.renderLedger, 880, 262],
    ["season", j.renderSeason, 880, 262],
    ["card", j.renderTicket, 420, 152, true, "ticket"],
  ],
  "signal-portrait": [
    ["identity", i.renderIdentity, 1000, 570],
    ["focus", i.renderFocus, 1000, 490],
    ["spectrum", i.renderSpectrum, 1000, 490],
    ["constellation", i.renderConstellation, 1000, 490],
    ["launch", i.renderLaunch, 1000, 490],
    ["signal", i.renderSignal, 1000, 490],
    ["energy", i.renderEnergy, 1000, 490],
    ["channel", i.renderChannel, 1000, 490],
  ],
};

export const PRO_WORLDS = {
  "night-line": k.NIGHT_LINE_PANELS,
  "quest-sheet": l.QUEST_SHEET_PANELS,
  "reef-tank": m.REEF_TANK_PANELS,
  "tape-deck": n.TAPE_DECK_PANELS,
  "data-broadsheet": o.DATA_BROADSHEET_PANELS,
  "neon-blocks": p.NEON_BLOCKS_PANELS,
  "orbit-chart": q.ORBIT_CHART_PANELS,
  "broadcast-set": r.BROADCAST_SET_PANELS,
  "market-tape": s.MARKET_TAPE_PANELS,
  "credit-roll": t.CREDIT_ROLL_PANELS,
  hatchling: u.HATCHLING_PANELS,
  "high-score": v.HIGH_SCORE_PANELS,
  "deck-of-weeks": w.DECK_OF_WEEKS_PANELS,
  openings: x.OPENINGS_PANELS,
  "weather-window": y.WEATHER_WINDOW_PANELS,
  "type-in-motion": z.TYPE_IN_MOTION_PANELS,
  "trail-runner": aa.TRAIL_RUNNER_PANELS,
  "northern-band": ab.NORTHERN_BAND_PANELS,
  "race-board": ac.RACE_BOARD_PANELS,
  "silver-frame": ad.SILVER_FRAME_PANELS,
  "grid-district": ae.GRID_DISTRICT_PANELS,
  "set-page": af.SET_PAGE_PANELS,
  parlour: ag.PARLOUR_PANELS,
  "issue-one": ah.ISSUE_ONE_PANELS,
  "the-commons": ai.COMMONS_PANELS,
  "proof-sheet": aj.PROOF_SHEET_PANELS,
  "build-log": ak.BUILD_LOG_PANELS,
  "loop-station": al.LOOP_STATION_PANELS,
  "atlas-plate": am.ATLAS_PLATE_PANELS,
  "deep-field": an.DEEP_FIELD_PANELS,
  spotlight: ao.SPOTLIGHT_PANELS,
  relay: ap.RELAY_PANELS,
  "cap-tip": aq.CAP_TIP_PANELS,
  serpentine: ar.SERPENTINE_PANELS,
  "star-run": as.STAR_RUN_PANELS,
  "shell-session": at.SHELL_SESSION_PANELS,
  "marquee-profile": au.MARQUEE_PANELS,
  "fetch-card": av.FETCH_CARD_PANELS,
  ...SPECIALS,
};

export const ALL_WORLD_IDS = [...Object.keys(PRO_WORLDS), ...FREE_WORLDS.map((spec) => spec.id)];

/** Every panel that world can draw, or null for an unknown id. */
export function panelsFor(id) {
  if (PRO_WORLDS[id]) return PRO_WORLDS[id];
  const spec = FREE_WORLDS.find((entry) => entry.id === id);
  return spec ? worldPanels(spec) : null;
}

/** The world's own theme, so a served panel matches its preview. */
export function themeFor(id) {
  const spec = FREE_WORLDS.find((entry) => entry.id === id);
  return spec ? spec.theme : null;
}

/**
 * One addressable panel. Cards use two conventions: the hand-wired worlds write
 * `card-0`…`card-3` (zero-based) and every other world writes `card-01`…`card-04`,
 * so the digit count says which base the name is in.
 */
export function panelFor(id, panel) {
  const panels = panelsFor(id);
  if (!panels) return null;
  const card = /^card-(\d{1,2})$/.exec(panel);
  const cardIndex = card ? (card[1].length === 2 ? Number(card[1]) - 1 : Number(card[1])) : -1;
  if (cardIndex > 3) return null;
  for (const [name, render, , , cards, kind] of panels) {
    if (cards) {
      if (cardIndex >= 0) return { kind: "card", index: cardIndex, render, cardKind: kind ?? "ticket" };
      continue;
    }
    if (name === panel) return { kind: "still", render };
  }
  return null;
}
