/**
 * Genre presets for the world press.
 *
 * A brief names one genre and a few words of copy; the preset supplies the art
 * direction (palette tint, motif, three layouts), the panel legend, the default
 * motion and a plausible stack/projects so a readme can be built in one command.
 *
 * Every value here is validated against the real kit by press.mjs — motif names
 * against free-kit's MOTIFS, themes against section-kit's THEMES. Adding a genre
 * is one object; nothing else has to change.
 */

export const HERO_LAYOUTS = ["band", "poster", "left", "cyber", "y2k", "subject", "icons", "chart", "terrarium", "flyer", "vest", "notebook", "stamp", "arcade", "cockpit", "tarot", "sonar", "statcard", "pulp", "wanted", "splash", "backpage", "knit", "rpg", "pcb", "ipa", "patch", "pyramid", "cave", "ski", "matchbook", "lookout", "timetable", "hive"];
export const SKILLS_LAYOUTS = ["bars", "chips", "columns"];
export const ACTIVITY_LAYOUTS = ["grid", "bars", "curve"];
export const HERO_MOTION = ["sweep", "pulse", "orbit", "drift", "blink"];
export const MOTIFS = [
  "racks", "pipes", "beakers", "browsers", "frames", "orbit", "boat", "notebook",
  "sheet", "hub", "terminal", "columns", "skyline", "scatter", "moon", "hexes",
  "sparks", "arcs", "tiles", "route", "quiet", "globe", "disc", "scan", "stars", "leaves",
  "paper", "denim",
];
export const CATEGORIES = ["creative", "technical", "open-source", "recruiter"];

/** [name, share of code] — the skills panel re-normalises, so shares need not sum to 100. */
const T = (a, b, c, d) => [[a[0], a[1]], [b[0], b[1]], [c[0], c[1]], [d[0], d[1]]];

export const GENRES = {
  cyberpunk: {
    category: "creative",
    theme: "neon",
    paper: "#080c14",
    motif: "skyline",
    heroLayout: "poster",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "skyline", about: "feed", skills: "signals", activity: "cycles" },
    noun: "district",
    animated: true,
    motion: { hero: "blink", skills: null, activity: "blink" },
    kicker: "after dark",
    caption: "A skyline that changes height with the week, drawn from the same numbers the profile already carries.",
    tagline: "the grid is the year",
    stack: T(["TypeScript", 44], ["Rust", 26], ["GLSL", 18], ["Shell", 12]),
    projects: [
      ["night-driver", "A headless shader runner for demo scenes that must not drop a frame.", "GLSL"],
      ["signal-mesh", "Typed message bus with an audit trail on every hop.", "TypeScript"],
      ["grid-proxy", "A local proxy that prints the request graph instead of logging lines.", "Rust"],
      ["neon-lexer", "A syntax highlighter built for terminals that only know one accent.", "TypeScript"],
    ],
  },

  cyber: {
    category: "creative",
    theme: "neon",
    paper: "#070a10",
    motif: "globe",
    heroLayout: "cyber",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "portal", about: "brief", skills: "stack", activity: "year" },
    noun: "district",
    animated: true,
    motion: { hero: "blink", skills: null, activity: "blink" },
    kicker: "night drive",
    caption: "A window onto the profile: one screen, a wireframe globe, and the year drawn as a grid.",
    tagline: "the signal never sleeps",
    stack: T(["TypeScript", 41], ["JavaScript", 29], ["Vue", 18], ["Markdown", 6]),
    projects: [
      ["night-drive", "A local proxy that draws the request graph instead of logging lines.", "TypeScript"],
      ["chrome-arc", "A shader that keeps a wireframe globe readable at any zoom.", "GLSL"],
      ["disc-reader", "Reads a build artefact the way a CD player reads a disc.", "Rust"],
      ["scanline", "A CSS layer that adds scanlines without poisoning text contrast.", "CSS"],
    ],
  },

  y2k: {
    category: "creative",
    theme: "dracula",
    paper: "#07030d",
    motif: "disc",
    heroLayout: "y2k",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "desktop", about: "toolbar", skills: "drivers", activity: "readout", connect: "connect" },
    noun: "window",
    animated: true,
    motion: { hero: "blink", skills: null, activity: "blink" },
    kicker: "insert disk",
    caption: "A desktop that boots into the profile: windows, popups and the year behind the chrome.",
    tagline: "crash, then read",
    stack: T(["TypeScript", 42], ["C++", 23], ["Rust", 20], ["Shell", 15]),
    projects: [
      ["shell-dock", "A window manager for one screen, written to survive a reboot.", "C++"],
      ["popup-lab", "Dialog boxes that show a real number instead of nagging.", "TypeScript"],
      ["cd-reader", "Reads a disk image and prints its table of contents.", "Rust"],
      ["scanline-css", "A texture layer that never eats text contrast.", "Shell"],
    ],
  },

  dossier: {
    category: "creative",
    theme: "midnight",
    paper: "#0a0d10",
    motif: "scan",
    heroLayout: "subject",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "subject", about: "record", skills: "waveform", activity: "calendar", connect: "contact" },
    noun: "exhibit",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "on file",
    caption: "A subject card laid out as a poster: every field on it is a number the profile already carries.",
    tagline: "the file is the profile",
    stack: T(["TypeScript", 42], ["Rust", 24], ["Python", 19], ["Shell", 15]),
    projects: [
      ["field-notes", "A static site generator that prints its own build graph.", "TypeScript"],
      ["quiet-queue", "A job queue that reports the age of every item it holds.", "Python"],
      ["shell-index", "An index of every command in a dotfiles repo, built on commit.", "Shell"],
      ["type-scale", "A type scale calculator that exports tokens, not screenshots.", "TypeScript"],
    ],
  },

  // An old desktop seen as an icon shelf: 12x12 lattice art, grey chrome
  // bevels, a dithered ground, one dashed selection, one pixel cursor. It is
  // not the y2k world: that one is windows, discs and popups; this one has no
  // windows at all, and every icon is a 12x12 tile on the desktop.
  icons: {
    category: "technical",
    theme: "github-dark",
    paper: "#0b2a2e",
    motif: "tiles",
    heroLayout: "icons",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "desk", about: "properties", skills: "disk-map", activity: "year-map", connect: "connect" },
    noun: "icon",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "double click",
    caption: "An old desktop icon shelf: every icon is a repo, and the counts sit in the status bar.",
    tagline: "icons, not cards",
    stack: T(["C", 38], ["TypeScript", 26], ["Python", 21], ["Shell", 15]),
    projects: [
      ["icon-forge", "A sprite editor that exports a 12 by 12 palette, not a screenshot.", "C"],
      ["disk-copy", "Copies a folder and prints the sectors it never read.", "TypeScript"],
      ["key-calc", "Adds up a codebase and shows the sum key by key.", "Python"],
      ["boot-pad", "A notepad that saves plain text and nothing else.", "Shell"],
    ],
  },

  // An engraved star plate: a double rule, two discs with a degree ring, one
  // star per real day, one constellation per pinned repo, the best week as a
  // supernova. Not the `space` genre: that one is satellite orbits and
  // telemetry; this one is a printed chart of the heavens.
  observatory: {
    category: "creative",
    theme: "midnight",
    paper: "#0a1024",
    motif: "stars",
    heroLayout: "chart",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "chart", about: "legend", skills: "spectra", activity: "transits", connect: "ephemeris" },
    noun: "constellation",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "a map of the heavens",
    caption: "Your year as a night sky: every day a star, every repository a constellation, your best week a supernova.",
    tagline: "the sky is the record",
    stack: T(["TypeScript", 41], ["Rust", 24], ["Python", 21], ["Shell", 14]),
    projects: [
      ["ephemeris", "Computes rise and set times without a library.", "TypeScript"],
      ["star-catalog", "A queryable sky that fits in one file.", "Rust"],
      ["plate-maker", "Draws a chart plate from a table of coordinates.", "Python"],
      ["night-log", "Records every clear night and nothing else.", "Shell"],
    ],
  },

  // A terrarium cut in section: a glass vessel with four labelled beds, one
  // plant per pinned repo (height is its stars), roots in the soil, and the
  // year as tree rings. Not the `botanical` genre: that one is a bed of cells
  // seen from above, with no vessel, no layers and no roots.
  greenhouse: {
    category: "creative",
    theme: "forest",
    paper: "#0e150f",
    motif: "leaves",
    heroLayout: "terrarium",
    side: "left",
    skillsLayout: "columns",
    activityLayout: "curve",
    panels: { hero: "glasshouse", about: "specimen", skills: "varieties", activity: "rings", connect: "colophon" },
    noun: "plant",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "grown under glass",
    caption: "A terrarium cut in section: one plant per repository, tree rings for the year, a bloom on the busiest week.",
    tagline: "grown, then measured",
    stack: T(["TypeScript", 38], ["Rust", 24], ["Python", 22], ["Shell", 16]),
    projects: [
      ["pollen", "A static site generator that never publishes a broken page.", "TypeScript"],
      ["root-bound", "Fixes a monorepo layout without rewriting anyone's history.", "Rust"],
      ["loam", "A schema for field notes that survives bad handwriting.", "Python"],
      ["wick", "One-line shell guards that stop a long job early.", "Shell"],
    ],
  },

  // A xeroxed punk show flyer: ransom-note bars, one red disc, a tour date
  // taken from the busiest week, the repositories as a lineup, the year as 26
  // torn strips. Not the `music` genre: that one is a set list on a sleeve;
  // this one is one black-and-red photocopied handbill.
  punk: {
    category: "creative",
    theme: "satan",
    paper: "#0d0a09",
    motif: "paper",
    heroLayout: "flyer",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "bars",
    panels: { hero: "flyer", about: "handbill", skills: "gear", activity: "year-wall", connect: "door" },
    noun: "act",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "one night only",
    caption: "A xeroxed show flyer: your repositories are the lineup, and your busiest week is the date on the door.",
    tagline: "no encore, all real",
    stack: T(["TypeScript", 42], ["Rust", 24], ["Shell", 19], ["CSS", 15]),
    projects: [
      ["amplifier", "A build step that stays loud and never clips.", "TypeScript"],
      ["feedback", "Turns compiler errors into one readable line.", "Rust"],
      ["torn-set", "Splits a monorepo without cutting the history.", "Shell"],
      ["loud-quiet", "A stylesheet that only gets louder on hover.", "CSS"],
    ],
  },

  // A battle jacket seen from the back: a denim vest, one sewn patch per
  // pinned repo sized by its stars, the top project on the big back patch, and
  // one stud on the hem for every week you worked. Not the `punk` genre: that
  // one is a printed flyer; this one is a garment you wear.
  jacket: {
    category: "creative",
    theme: "ocean",
    paper: "#14161a",
    motif: "denim",
    heroLayout: "vest",
    side: "left",
    skillsLayout: "chips",
    activityLayout: "bars",
    panels: { hero: "vest", about: "lining", skills: "threads", activity: "wear", connect: "collar" },
    noun: "patch",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "sewn, not printed",
    caption: "A battle jacket seen from the back: one patch per repository, the biggest one for your top project.",
    tagline: "every patch is a repo",
    stack: T(["TypeScript", 44], ["Rust", 22], ["Shell", 20], ["Go", 14]),
    projects: [
      ["backpatch", "The project everything else is sewn onto.", "TypeScript"],
      ["loose-thread", "Finds the import nobody uses and cuts it.", "Rust"],
      ["stud", "One command that checks every repo before a push.", "Shell"],
      ["rinse", "A tiny cache that empties itself on Friday.", "Go"],
    ],
  },

  // A philatelic sheet: perforated stamps on one sheet, one stamp per pinned
  // repo with its own engraved monogram, and a postmark dated from the newest
  // real push. Not the `proof-sheet` world: that one is a typed certificate
  // with a stamped log of days; this one is paper you could tear and post.
  philately: {
    category: "creative",
    theme: "autumn",
    paper: "#171310",
    motif: "paper",
    heroLayout: "stamp",
    side: "left",
    skillsLayout: "columns",
    activityLayout: "grid",
    panels: { hero: "sheet", about: "legend", skills: "denominations", activity: "cancels", connect: "postmark" },
    noun: "stamp",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "cancelled by hand",
    caption: "A philatelic sheet: one perforated stamp per repository, its own tiny engraving, and a postmark dated from your last push.",
    tagline: "posted from your last push",
    stack: T(["TypeScript", 41], ["Rust", 24], ["Shell", 21], ["Go", 14]),
    projects: [
      ["first-day", "An issue that prints its own perforations.", "TypeScript"],
      ["canceller", "Marks a release the day it happens, not after.", "Rust"],
      ["perforator", "Cuts a grid without tearing the sheet.", "Shell"],
      ["postmark", "Dates a build from the last real commit.", "Go"],
    ],
  },

  // A grid-ruled chemistry lab notebook: one taped photo, a hand-drawn
  // periodic-table block where each cell is a language, and margin counters in
  // ballpoint. Not the `data` genre: that one plots samples on a bench; this one
  // is a page someone wrote on by hand.
  chemistry: {
    category: "technical",
    theme: "minimal",
    paper: "#f4f0e6",
    motif: "notebook",
    heroLayout: "notebook",
    side: "left",
    skillsLayout: "columns",
    activityLayout: "grid",
    panels: { hero: "page", about: "marginalia", skills: "elements", activity: "log", connect: "signature" },
    noun: "element",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "bench notes",
    caption: "A lab notebook kept by hand: each language is an element on its own card, each repository a compound you made.",
    tagline: "everything here was measured",
    stack: T(["TypeScript", 41], ["Rust", 24], ["Python", 21], ["Shell", 14]),
    projects: [
      ["reagent", "A test runner that reports what it never touched.", "TypeScript"],
      ["titration", "Measures a build step until the numbers stop moving.", "Rust"],
      ["beaker", "A container for experiments that must not leak.", "Python"],
      ["wash", "One command that clears every stale artefact.", "Shell"],
    ],
  },

  // A CRT arcade screen: a black tube, scanlines, an orange title, and the
  // pinned repos ranked by real stars. Not the `retro` genre: that one is the
  // cabinet (marquee, cartridges, credits); this one is only the screen.
  arcade: {
    category: "creative",
    theme: "retro",
    paper: "#05060a",
    motif: "scan",
    heroLayout: "arcade",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "screen", about: "attract", skills: "cartridges", activity: "credits", connect: "coin" },
    noun: "score",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "insert coin",
    caption: "A CRT arcade screen: your repositories ranked by real stars, your streak blinking in the corner.",
    tagline: "no continues, all real",
    stack: T(["TypeScript", 42], ["Rust", 24], ["Shell", 20], ["Go", 14]),
    projects: [
      ["top-repos", "A leaderboard that reads the real numbers, never a guess.", "TypeScript"],
      ["coin-slot", "Takes one input and refuses the second.", "Rust"],
      ["scanline", "A CRT layer that keeps the type readable.", "Shell"],
      ["attract-mode", "A demo loop that shows the true state of the build.", "Go"],
    ],
  },

  // A cockpit instrument panel: a black plate, chrome bezels, and one gauge per
  // fact. Not `arcade` (a game screen) and not `chart` (engraved plates): this is
  // a real panel, and every needle is set from a real number.
  cockpit: {
    category: "creative",
    theme: "midnight",
    paper: "#131418",
    motif: "arcs",
    heroLayout: "cockpit",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "dashboard", about: "checklist", skills: "gauges", activity: "log", connect: "flightplan" },
    noun: "gauge",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "pre-flight",
    caption: "A cockpit panel: the altimeter counts your stars, the compass points at your top language, the horizon tilts with your last month of commits.",
    tagline: "no autopilot",
    stack: T(["TypeScript", 44], ["Rust", 22], ["Shell", 19], ["Go", 15]),
    projects: [
      ["altimeter", "Counts the stars and never guesses the last digit.", "TypeScript"],
      ["compass", "Finds the language you actually write.", "Rust"],
      ["horizon", "Tilts on the last four weeks, not the last four days.", "Shell"],
      ["checklist", "A pre-flight list that fails loudly.", "Go"],
    ],
  },

  // A printed tarot deck laid face up: cream cards, woodcut figures, a roman
  // numeral at the top and the repository name in a banner at the foot. Not
  // `philately` (stamps and a postmark) and not `editorial` (a typeset spread):
  // this is a deck you deal, and the hero is a three-card spread.
  tarot: {
    category: "creative",
    theme: "autumn",
    paper: "#14110f",
    motif: "stars",
    heroLayout: "tarot",
    side: "left",
    skillsLayout: "columns",
    activityLayout: "grid",
    panels: { hero: "spread", about: "reading", skills: "suits", activity: "year", connect: "draw" },
    noun: "card",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "three cards, face up",
    caption: "A tarot deck dealt from your repositories: high-star projects become Major Arcana cards, small ones become Minor Arcana, and your profile is read as a three-card spread.",
    tagline: "every card is a repo",
    stack: T(["TypeScript", 42], ["Vue", 26], ["Markdown", 18], ["Shell", 14]),
    projects: [
      ["the-magician", "A tool that turns an idea into a working build in one command.", "TypeScript"],
      ["the-star", "A chart that stays readable at every zoom level.", "Vue"],
      ["the-wheel", "A scheduler that reports the real time of every turn.", "Shell"],
      ["the-moon", "A theme that swaps light and dark without a flash.", "Markdown"],
    ],
  },

  // A comic-print stat card: a cyan art panel with a yellow burst, a name
  // plate, and five stat bars, each one a real GitHub count on a stated scale.
  // Not `arcade` (a game screen) and not `tarot` (a printed deck): this is a
  // trading card you could hold, and no power on it is invented.
  statcard: {
    category: "creative",
    theme: "retro",
    paper: "#141210",
    motif: "arcs",
    heroLayout: "statcard",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "face", about: "sheet", skills: "powers", activity: "season", connect: "trade" },
    noun: "card",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "one card, real numbers",
    caption: "A printed stat card: five bars for strength, speed, agility, stamina and intelligence, each one a real GitHub count against a stated full bar.",
    tagline: "no invented powers",
    stack: T(["TypeScript", 44], ["Vue", 26], ["Markdown", 17], ["Shell", 13]),
    projects: [
      ["strength", "Adds the stars you actually have, not the ones you wish for.", "TypeScript"],
      ["speed", "Counts a year of commits and prints the scale under the bar.", "Vue"],
      ["stamina", "Keeps the daily streak honest across every timezone.", "Markdown"],
      ["foil", "One mark of rarity, and the number that earned it.", "Shell"],
    ],
  },

  // A pulp comic cover: a newsprint sheet, a slanted masthead, Ben-Day dot
  // plates, and the most-starred repository as the cover story. Not `statcard`
  // (a card on a table) and not `arcade` (a game screen): this is the cover of
  // a cheap comic you would pull from a wire rack.
  pulp: {
    category: "creative",
    theme: "sunset",
    paper: "#f0e3c4",
    motif: "paper",
    heroLayout: "pulp",
    side: "left",
    skillsLayout: "chips",
    activityLayout: "grid",
    panels: { hero: "cover", about: "inside-cover", skills: "rogues", activity: "back-page", connect: "mail-order" },
    noun: "issue",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "two bits a copy",
    caption: "A pulp comic cover: halftone plates, a slanted masthead, and your most-starred repository as the cover story.",
    tagline: "all true stories inside",
    stack: T(["TypeScript", 40], ["Rust", 24], ["Go", 20], ["Shell", 16]),
    projects: [
      ["the-last-commit", "A tool that finishes what the ticket started.", "TypeScript"],
      ["dead-code", "Finds the lines no one has run in a year.", "Rust"],
      ["night-build", "A build that reports its own failures.", "Go"],
      ["paper-trail", "Every change, printed on one page.", "Shell"],
    ],
  },

  // A back page: a newsprint sheet of mail-order ads, priced in stars, with a
  // cut-out coupon. Not `pulp` (the cover) and not `ballot` (a form): this is
  // the last page of the book, so its unit is the small ad and the order line.
  backpage: {
    category: "creative",
    theme: "autumn",
    paper: "#ecdcb6",
    motif: "paper",
    heroLayout: "backpage",
    side: "left",
    skillsLayout: "chips",
    activityLayout: "grid",
    panels: { hero: "ad", about: "house-ad", skills: "specials", activity: "order-log", connect: "coupon" },
    noun: "ad",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "as seen in the back of the book",
    caption: "A comic back page: a house ad for the profile, three repo specials and an order coupon that lists only real counts.",
    tagline: "send no money",
    stack: T(["TypeScript", 41], ["Vue", 26], ["Rust", 19], ["Shell", 14]),
    projects: [
      ["xray-specs", "See through the abstraction, not through the code.", "TypeScript"],
      ["sea-monkeys", "Tiny tools that grow into a build.", "Vue"],
      ["joy-buzzer", "A test runner with a small electric shock.", "Rust"],
      ["whoopee-cushion", "A dependency that fails loudly on demand.", "Shell"],
    ],
  },

  // A character sheet: six ability boxes from real counts, a proficiency list
  // and an inventory whose rarity is a real star count. Not `statcard` (a
  // trading card) and not `ballot` (a form): this is the sheet a player keeps.
  rpg: {
    category: "creative",
    theme: "summer",
    paper: "#f1e5c9",
    motif: "paper",
    heroLayout: "rpg",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "sheet", about: "background", skills: "proficiencies", activity: "sessions", connect: "party" },
    noun: "score",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "no rolls, real numbers",
    caption: "A tabletop character sheet: six ability scores from real counts, a proficiency list of languages, and an inventory of repos with rarity tied to stars.",
    tagline: "roll for deployment",
    stack: T(["TypeScript", 40], ["Vue", 26], ["Rust", 20], ["Shell", 14]),
    projects: [
      ["bag-of-holding", "Keeps every dependency, and the receipt.", "TypeScript"],
      ["long-rest", "Ends the day without losing state.", "Vue"],
      ["initiative", "Starts the slowest job first, every time.", "Rust"],
      ["spellbook", "One file per trick, all of them tested.", "Shell"],
    ],
  },

  // A knitting chart: a stitch grid read from the bottom up, a yarn key and a
  // legend. Not `chart` (a plotted graph) and not `tube` (a map): this is a
  // printed pattern sheet you could knit from.
  knit: {
    category: "creative",
    theme: "ocean",
    paper: "#f8f4e9",
    motif: "paper",
    heroLayout: "knit",
    side: "left",
    skillsLayout: "chips",
    activityLayout: "grid",
    panels: { hero: "chart", about: "yarn-key", skills: "stash", activity: "rows", connect: "care-card" },
    noun: "stitch",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "one square, one day",
    caption: "A knitting chart: 26 rows of 7 stitches, one square per day, with a yarn key and a legend you can read.",
    tagline: "read it bottom up",
    stack: T(["TypeScript", 38], ["Vue", 27], ["Rust", 20], ["Shell", 15]),
    projects: [
      ["ribbing", "A layout that holds its shape after a wash.", "TypeScript"],
      ["fair-isle", "Two colours, one row, no floats left behind.", "Vue"],
      ["blocking", "Sizes every panel before it is worn.", "Rust"],
      ["cast-off", "Ends a build without dropping a stitch.", "Shell"],
    ],
  },

  // A splash page: one big panel for the profile, then one speed-lined panel
  // per most-starred repository. Not `pulp` (the cover) and not `ballot` (a
  // form): this is the inside page, so the unit is the panel and the gutter.
  splash: {
    category: "creative",
    theme: "satan",
    paper: "#141110",
    motif: "sparks",
    heroLayout: "splash",
    side: "left",
    skillsLayout: "chips",
    activityLayout: "bars",
    panels: { hero: "splash", about: "caption", skills: "cast", activity: "issue-log", connect: "letters" },
    noun: "panel",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "three panels, three repos",
    caption: "An action page: one splash panel for the profile, then one speed-lined panel per most-starred repository.",
    tagline: "no quiet panels",
    stack: T(["TypeScript", 42], ["Vue", 27], ["Rust", 18], ["Shell", 13]),
    projects: [
      ["the-splash", "One panel that carries the whole page.", "TypeScript"],
      ["speed-lines", "Draws motion from a still image.", "Vue"],
      ["krakoom", "A shout you can read from the back row.", "Rust"],
      ["gutter", "The space that keeps the panels apart.", "Shell"],
    ],
  },

  // A bounty poster: aged paper, a mugshot, a reward counted in stars and the
  // last commit printed as "last seen". Not `pulp` (a newsstand cover) and not
  // `subject` (a paper dossier): this is a poster nailed to a board.
  wanted: {
    category: "creative",
    theme: "autumn",
    paper: "#e6d3ae",
    motif: "paper",
    heroLayout: "wanted",
    side: "left",
    skillsLayout: "chips",
    activityLayout: "grid",
    panels: { hero: "poster", about: "particulars", skills: "crimes", activity: "sightings", connect: "sheriff" },
    noun: "poster",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "dead or alive",
    caption: "A wanted poster: a mugshot, a reward counted in stars, and the last commit printed as the last sighting.",
    tagline: "one dollar a star",
    stack: T(["TypeScript", 39], ["Vue", 25], ["Rust", 20], ["Shell", 16]),
    projects: [
      ["the-getaway", "A build that leaves no cache behind.", "TypeScript"],
      ["dead-or-alive", "Checks whether a dependency is still maintained.", "Rust"],
      ["bounty-board", "Pays out in stars, and never rounds up.", "Vue"],
      ["last-seen", "Prints the date of the last push, not the last visit.", "Shell"],
    ],
  },

  // Sonar: a sweep screen, one blip per repository, distance is days since push.
  sonar: {
    category: "technical",
    theme: "matrix",
    paper: "#040906",
    motif: "scan",
    heroLayout: "sonar",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "scope", about: "contact", skills: "bands", activity: "sweeps", connect: "station" },
    noun: "blip",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "active scan",
    caption: "A sonar screen: every repository is a blip, its distance is how long since you last pushed, and every week of commits is a ping on the rim.",
    tagline: "every blip is a repo",
    stack: T(["TypeScript", 41], ["Rust", 24], ["Shell", 21], ["Go", 14]),
    projects: [
      ["sweep", "One pass over every repository, and a report of what moved.", "TypeScript"],
      ["bearing", "Finds the file a bug came from, not the line.", "Rust"],
      ["range-gate", "Ignores every push that is not yours.", "Shell"],
      ["echo", "Repeats a build until the output stops changing.", "Go"],
    ],
  },

  // A circuit board: repositories are components wired to the profile chip by
  // copper traces, and trace width is the real star count. Not `sonar` (a scope
  // screen) and not `knit` (a printed chart): this is a board artwork, a dark
  // solder mask or a light artwork positive.
  pcb: {
    category: "technical",
    theme: "forest",
    paper: "#07130f",
    motif: "scan",
    heroLayout: "pcb",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "layout", about: "silkscreen", skills: "bom", activity: "pulse", connect: "edge" },
    noun: "component",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "copper traces, real numbers",
    caption: "A circuit board: every pinned repository is a component wired to the profile chip by a copper trace as wide as its real stars.",
    tagline: "every trace is real",
    stack: T(["TypeScript", 41], ["Rust", 24], ["Shell", 20], ["Go", 15]),
    projects: [
      ["trace-router", "Routes a dependency graph on one 45 degree layer.", "TypeScript"],
      ["via", "Finds the shortest path between two modules without a detour.", "Rust"],
      ["solder-mask", "Keeps every generated file off the copper.", "Shell"],
      ["footprint", "Draws a package from its real dimensions, not a guess.", "Go"],
    ],
  },

  // A phonetic chart: every language is a phoneme with its own glyph, a share
  // bar, and a point in the mouth. Not `knit` (a stitch chart) and not `tube`
  // (a map): this is a linguistics chart poster with a side-view diagram.
  ipa: {
    category: "technical",
    theme: "summer",
    paper: "#17140d",
    motif: "sheet",
    heroLayout: "ipa",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "chart", about: "speaker", skills: "phonemes", activity: "utterance", connect: "gloss" },
    noun: "phoneme",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "every language is a sound",
    caption: "A phonetic chart: each language is a phoneme with its own symbol, its real share of your code, and a place in the mouth.",
    tagline: "read it out loud",
    stack: T(["TypeScript", 41], ["JavaScript", 29], ["Vue", 18], ["Markdown", 6]),
    projects: [
      ["syllable", "Splits a long build log into short, readable lines.", "TypeScript"],
      ["glottal", "A parser that stops on the first unvoiced token.", "Rust"],
      ["sonorant", "Keeps a streaming job calm under a burst of traffic.", "Shell"],
      ["diacritic", "Adds one small mark to a value without changing it.", "Go"],
    ],
  },

  // An embroidered mission patch: one round cloth insignia per pinned repo,
  // the profile as the crew patch and the GitHub join date as the launch
  // date. Not `observatory` (a printed star chart) and not `space` (satellite
  // orbits and telemetry): this is sewn cloth, thread and a merrowed border.
  patch: {
    category: "creative",
    theme: "autumn",
    paper: "#0b1322",
    motif: "stars",
    heroLayout: "patch",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "patch", about: "crew", skills: "threads", activity: "log", connect: "signal" },
    noun: "mission",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "embroidered, not printed",
    caption: "An embroidered mission patch: your profile is the crew patch, each pinned repository is its own mission with its own patch design, and your GitHub join date is the launch date.",
    tagline: "one patch, one mission",
    stack: T(["TypeScript", 41], ["Rust", 24], ["Shell", 20], ["Markdown", 15]),
    projects: [
      ["apollo-01", "A build that starts on the pad and lands on time.", "TypeScript"],
      ["lunar-loop", "An event loop that reports every orbit it completes.", "Rust"],
      ["pad-script", "One shell command that arms the whole launch.", "Shell"],
      ["mission-log", "Every release written down the day it happens.", "Markdown"],
    ],
  },

  // A perfume note pyramid: the language stack split into top, heart and base
  // notes, each a real share of code, with a flacon carrying the handle. Not
  // `chemistry` (elements on cards) and not `tube` (a map): this is a fragrance
  // pyramid on a label sheet.
  pyramid: {
    category: "creative",
    theme: "sunset",
    paper: "#1a1218",
    motif: "sheet",
    heroLayout: "pyramid",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "curve",
    panels: { hero: "pyramid", about: "house", skills: "notes", activity: "sillage", connect: "label" },
    noun: "note",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "eau de parfum, real notes",
    caption: "A perfume note pyramid: your language stack is split into top, heart and base notes, each a real share of your code, with a flacon carrying your handle.",
    tagline: "the stack, bottled",
    stack: T(["TypeScript", 41], ["JavaScript", 29], ["Vue", 18], ["Markdown", 6]),
    projects: [
      ["bergamot", "A build step that opens fast and never lingers.", "TypeScript"],
      ["rosewood", "A layout that holds its shape all day.", "Vue"],
      ["ambrette", "A test runner with a clean dry finish.", "JavaScript"],
      ["cedarwood", "A release script that leaves a long trail.", "Markdown"],
    ],
  },

  // A cave system survey: chambers going deeper underground, one chamber per
  // pinned repo, depth from real stars and chamber width from real forks. Not
  // `observatory` (a star plate) and not `mountain` (a route): this is a
  // speleology cross-section on survey paper.
  speleology: {
    category: "technical",
    theme: "autumn",
    paper: "#0f1216",
    motif: "sheet",
    heroLayout: "cave",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "survey", about: "notes", skills: "strata", activity: "depth-log", connect: "traverse" },
    noun: "chamber",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "chambers going deeper",
    caption: "A cave system survey: every pinned repository is a chamber, the deeper chambers hold the most real stars, and every passage is drawn like a speleology cross-section.",
    tagline: "surveyed, not guessed",
    stack: T(["TypeScript", 41], ["Rust", 24], ["Shell", 20], ["Python", 15]),
    projects: [
      ["entrance", "A build step that starts at the surface and never gets lost.", "TypeScript"],
      ["bedrock", "A schema that holds its shape under pressure.", "Rust"],
      ["torch", "A lint pass that lights every dark corner.", "Shell"],
      ["sumps", "Finds the slow query hiding in the code.", "Python"],
    ],
  },

  // A ski trail map: one run per pinned repo, colour-coded by real stars
  // (green under 5,000, blue under 20,000, black 20,000 or more). Not `cave`
  // (a speleology cross-section) and not `tube` (a transit map): this is a
  // snow slope poster with graded runs and a chairlift.
  ski: {
    category: "creative",
    theme: "winter",
    paper: "#0c1622",
    motif: "route",
    heroLayout: "ski",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "curve",
    panels: { hero: "trail", about: "patrol", skills: "piste", activity: "snow-ridge", connect: "trailhead" },
    noun: "run",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "graded by real stars",
    caption: "A ski trail map: every pinned repository is a run, graded green, blue or black by its real star count, and the widest runs carry the most real forks.",
    tagline: "all runs, real numbers",
    stack: T(["TypeScript", 41], ["Rust", 24], ["Shell", 20], ["Go", 15]),
    projects: [
      ["first-track", "A build step that lays the first track cleanly.", "TypeScript"],
      ["gondola", "A scheduler that keeps every job on the lift.", "Rust"],
      ["snowpack", "Packs a release without leaving a bump.", "Shell"],
      ["patrol", "One command that checks the whole slope before opening.", "Go"],
    ],
  },

  // A collector's row of vintage matchbook covers: one matchbook per pinned
  // repo, each with its own emblem and its real numbers printed on the cover.
  matchbook: {
    category: "creative",
    theme: "retro",
    paper: "#1a1414",
    motif: "paper",
    heroLayout: "matchbook",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "curve",
    panels: { hero: "row", about: "inside", skills: "heads", activity: "strike", connect: "strip" },
    noun: "matchbook",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "one matchbook per repo",
    caption: "A collector's row of matchbook covers: every pinned repository is its own matchbook, with a cover emblem from the repository name and the real stars, forks and last push printed on the cover.",
    tagline: "close cover before striking",
    stack: T(["Rust", 38], ["TypeScript", 28], ["C", 19], ["Python", 15]),
    projects: [
      ["strike", "A box of matches for every build.", "Rust"],
      ["ember", "Keeps the flame lit on long jobs.", "TypeScript"],
      ["phosphor", "One match, one clean start.", "C"],
      ["paperbox", "Folds a release into a neat cover.", "Python"],
    ],
  },

  // A fire lookout logbook: pinned repositories are sightings on a tower map,
  // each with a bearing, a plume and a row in the watch log. Not `cave` (a
  // speleology cross-section) and not `tube` (a transit map): this is a
  // spotter tower's plate with a compass ring and a paper log.
  lookout: {
    category: "creative",
    theme: "autumn",
    paper: "#121612",
    motif: "sheet",
    heroLayout: "lookout",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "bars",
    panels: { hero: "tower", about: "roster", skills: "fireline", activity: "watch-log", connect: "gate" },
    noun: "sighting",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "spotter tower · sighting map",
    caption: "A fire lookout logbook: every pinned repository is a sighting from the tower, mapped by bearing with its real stars, forks and last push in the watch log.",
    tagline: "every sighting is a repo",
    stack: T(["TypeScript", 41], ["Rust", 24], ["Shell", 20], ["Go", 15]),
    projects: [
      ["bearing", "A build step that finds the shortest path to a release.", "TypeScript"],
      ["smoke-report", "A parser that reports the first sign of a failure.", "Rust"],
      ["fireline", "One command that cuts the dead code out of a push.", "Shell"],
      ["watch-log", "Every release written down the day it happens.", "Go"],
    ],
  },

  // A split-flap rail departure board: pinned repositories are departures
  // ranked by real activity (newest push first, ties by stars), set in flap
  // cells on a dark board. Not `arcade` (a CRT score table) and not `tube` (a
  // transit map): this is a station solari board with split-flap tiles.
  timetable: {
    category: "creative",
    theme: "midnight",
    paper: "#141312",
    motif: "sheet",
    heroLayout: "timetable",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "bars",
    panels: { hero: "board", about: "platform", skills: "services", activity: "activity-log", connect: "ticket" },
    noun: "departure",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "split-flap · ranked by activity",
    caption: "A split-flap departure board: every pinned repository is a departure ranked by its real last push, with stars, forks, language and date set in flap tiles.",
    tagline: "all departures, real pushes",
    stack: T(["TypeScript", 41], ["Rust", 24], ["Shell", 20], ["Go", 15]),
    projects: [
      ["last-call", "A release script that boards the newest change first.", "TypeScript"],
      ["platform", "A scheduler that keeps every job on time.", "Rust"],
      ["timetable", "One command that prints the order of the next build.", "Shell"],
      ["signal-box", "A guard that stops a stale branch at the gate.", "Go"],
    ],
  },

  // A beekeeper's hive frame: a wooden frame of honeycomb where one hex cell
  // is one day of commits and the fill level is that day's real activity.
  // Not `botanical` (a bed of cells seen from above) and not `knit` (a stitch
  // chart): this is a wooden frame you lift out of a hive.
  hive: {
    category: "creative",
    theme: "autumn",
    paper: "#17120c",
    motif: "hexes",
    heroLayout: "hive",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "frame", about: "keeper", skills: "nectar", activity: "comb-log", connect: "landing-board" },
    noun: "frame",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "wooden frame · comb of commits",
    caption: "A beekeeper's hive frame: every hex cell is one day of commits, filled cells show real activity density, and each pinned repository is a frame with its own comb.",
    tagline: "every cell is a day",
    stack: T(["TypeScript", 41], ["Rust", 24], ["Shell", 20], ["Go", 15]),
    projects: [
      ["queen-cell", "A build step that keeps the busiest day on schedule.", "TypeScript"],
      ["wax-cap", "A release script that seals every artefact before it ships.", "Rust"],
      ["smoker", "One command that clears the stale cache out of the hive.", "Shell"],
      ["nectar-log", "Every release written down the day it happens.", "Go"],
    ],
  },

  terminal: {
    category: "technical",
    theme: "matrix",
    paper: "#0a0d0c",
    motif: "terminal",
    heroLayout: "band",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "session", about: "manifest", skills: "utilities", activity: "commits" },
    noun: "command",
    animated: true,
    motion: { hero: "blink", skills: null, activity: "march" },
    kicker: "no decoration",
    caption: "Only what a terminal would print: a session, a manifest, the tools, and a year of commits.",
    tagline: "just the output",
    stack: T(["Shell", 38], ["Go", 31], ["Python", 21], ["Lua", 10]),
    projects: [
      ["dotfiles", "One repo, every machine, and a bootstrap that fits on a screen.", "Shell"],
      ["tmux-scratch", "Throwaway shells that survive a reboot.", "Go"],
      ["logtail", "Follows several logs and colours only what changed.", "Python"],
      ["nvim-tags", "A tag index that rebuilds in the time the editor takes to open.", "Lua"],
    ],
  },

  editorial: {
    category: "creative",
    theme: "pastel",
    paper: "#f7f3ec",
    motif: "columns",
    heroLayout: "band",
    side: "left",
    skillsLayout: "columns",
    activityLayout: "curve",
    panels: { hero: "spread", about: "colophon", skills: "index", activity: "issues" },
    noun: "feature",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "typeset, not templated",
    caption: "A spread set in type: a masthead, a colophon, an index and the year as an issue count.",
    tagline: "set, not assembled",
    stack: T(["TypeScript", 40], ["CSS", 27], ["Markdown", 20], ["Svelte", 13]),
    projects: [
      ["field-notes", "Essays on interfaces, published as one static page.", "Markdown"],
      ["kerning", "A tiny library for measuring type before it renders.", "TypeScript"],
      ["grid-paper", "A layout grid you can print and actually draw on.", "CSS"],
      ["masthead", "A publication template with real editorial rules.", "Svelte"],
    ],
  },

  zen: {
    category: "open-source",
    theme: "zen",
    paper: "#faf7f0",
    motif: "quiet",
    heroLayout: "left",
    side: "right",
    skillsLayout: "chips",
    activityLayout: "grid",
    panels: { hero: "plate", about: "note", skills: "tools", activity: "days" },
    noun: "repo",
    animated: true,
    motion: { hero: "pulse", skills: "fade", activity: null },
    kicker: "quiet craft",
    caption: "Almost nothing on the page, and all of it true: a plate, a note, the tools and the days.",
    tagline: "less, and honest",
    stack: T(["JavaScript", 36], ["TypeScript", 30], ["HTML", 22], ["CSS", 12]),
    projects: [
      ["small-tools", "A shelf of one-file utilities, each with a test.", "JavaScript"],
      ["paper-log", "A journal that writes to plain text and nothing else.", "TypeScript"],
      ["tea-timer", "A timer with no notifications and no account.", "HTML"],
      ["margin", "A reading layout with the margins doing the work.", "CSS"],
    ],
  },

  retro: {
    category: "creative",
    theme: "retro",
    paper: "#130f0c",
    motif: "arcs",
    heroLayout: "band",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "bars",
    panels: { hero: "cabinet", about: "marquee", skills: "cartridges", activity: "credits" },
    noun: "cartridge",
    animated: true,
    motion: { hero: "pulse", skills: null, activity: "march" },
    kicker: "insert coin",
    caption: "A cabinet view of the year: a marquee, four cartridges, and credits that only count up.",
    tagline: "no continues",
    stack: T(["C", 42], ["Assembly", 24], ["Lua", 20], ["JavaScript", 14]),
    projects: [
      ["pocket-arcade", "Four small games that fit in one bitmap font.", "C"],
      ["sprite-forge", "A sprite editor that exports the palette, not a screenshot.", "JavaScript"],
      ["scanline", "A CRT shader tuned for handheld screens.", "Lua"],
      ["cart-rom", "A tiny ROM builder with reproducible output.", "Assembly"],
    ],
  },

  botanical: {
    category: "creative",
    theme: "spring",
    paper: "#f6f8f1",
    motif: "hexes",
    heroLayout: "poster",
    side: "left",
    skillsLayout: "chips",
    activityLayout: "curve",
    panels: { hero: "bed", about: "label", skills: "cuttings", activity: "seasons" },
    noun: "plot",
    animated: true,
    motion: { hero: "drift", skills: "fade", activity: null },
    kicker: "grown, not shipped",
    caption: "A bed of cells where each cell is a repository and each row a week of real growth.",
    tagline: "everything here grew",
    stack: T(["Python", 39], ["R", 26], ["Julia", 19], ["SQL", 16]),
    projects: [
      ["seed-bank", "A catalogue of datasets with their provenance attached.", "Python"],
      ["greenhouse", "A scheduler for long jobs that reports like a weather chart.", "Julia"],
      ["cuttings", "Small scripts for splitting a monorepo without losing history.", "R"],
      ["soil", "A schema for field notes that survives bad handwriting.", "SQL"],
    ],
  },

  space: {
    category: "technical",
    theme: "midnight",
    paper: "#070b14",
    motif: "orbit",
    heroLayout: "poster",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "orbit", about: "telemetry", skills: "payloads", activity: "passes" },
    noun: "satellite",
    animated: true,
    motion: { hero: "orbit", skills: null, activity: "blink" },
    kicker: "in orbit",
    caption: "A satellite map of the profile: orbits sized by real work, passes drawn from the calendar.",
    tagline: "everything in orbit",
    stack: T(["Rust", 37], ["C++", 28], ["Python", 23], ["WASM", 12]),
    projects: [
      ["ground-station", "Decodes telemetry packets and plots the passes.", "Rust"],
      ["star-catalog", "A queryable sky with no dependencies.", "C++"],
      ["payload-sim", "Runs a payload schedule against a fake clock.", "Python"],
      ["orbit-wasm", "Two-body propagation small enough for a browser tab.", "WASM"],
    ],
  },

  ocean: {
    category: "creative",
    theme: "ocean",
    paper: "#08131a",
    motif: "boat",
    heroLayout: "poster",
    side: "right",
    skillsLayout: "bars",
    activityLayout: "curve",
    panels: { hero: "harbour", about: "log", skills: "cargo", activity: "tides" },
    noun: "voyage",
    animated: true,
    motion: { hero: "drift", skills: null, activity: "march" },
    kicker: "out with the tide",
    caption: "A harbour view: the boat is the profile, the cargo is the stack, the tide is the year.",
    tagline: "small boat, real water",
    stack: T(["Go", 41], ["TypeScript", 27], ["SQL", 18], ["YAML", 14]),
    projects: [
      ["harbour-master", "A deploy queue that waits for the tide instead of retrying.", "Go"],
      ["tide-chart", "Reads shipping data and draws it without a chart library.", "TypeScript"],
      ["cargo-manifest", "A lockfile diff you can actually read.", "YAML"],
      ["lighthouse", "A status page that only turns on when something breaks.", "SQL"],
    ],
  },

  mountain: {
    category: "technical",
    theme: "winter",
    paper: "#0b1016",
    motif: "route",
    heroLayout: "band",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "curve",
    panels: { hero: "traverse", about: "pack", skills: "gear", activity: "ascents" },
    noun: "traverse",
    animated: true,
    motion: { hero: "sweep", skills: null, activity: "march" },
    kicker: "one route up",
    caption: "A route drawn stop by stop, where the ground covered is a real week of work.",
    tagline: "all stops, no detours",
    stack: T(["TypeScript", 35], ["Rust", 29], ["Shell", 21], ["Nix", 15]),
    projects: [
      ["basecamp", "A reproducible dev environment that boots in one command.", "Nix"],
      ["rope-team", "Paired review tooling that keeps the diff in view.", "TypeScript"],
      ["summit-log", "Release notes generated from the commits, not the tickets.", "Rust"],
      ["crampons", "Small shell guards that stop a bad deploy early.", "Shell"],
    ],
  },

  music: {
    category: "creative",
    theme: "dracula",
    paper: "#0d0b14",
    motif: "arcs",
    heroLayout: "poster",
    side: "left",
    skillsLayout: "columns",
    activityLayout: "bars",
    panels: { hero: "set", about: "liner", skills: "tracks", activity: "sessions" },
    noun: "track",
    animated: true,
    motion: { hero: "pulse", skills: null, activity: "march" },
    kicker: "pressing play",
    caption: "A set list for the profile: tracks are projects, and the session log is the year.",
    tagline: "press play on the year",
    stack: T(["TypeScript", 40], ["C++", 26], ["WebAudio", 20], ["Rust", 14]),
    projects: [
      ["loop-station", "A browser looper with real latency measurement.", "WebAudio"],
      ["tape-deck", "A sampler that stores its state as plain files.", "TypeScript"],
      ["mixdown", "Offline renderer for stems that has to match the live mix.", "C++"],
      ["metronome", "A clock good enough to record against.", "Rust"],
    ],
  },

  cinema: {
    category: "creative",
    theme: "minimal",
    paper: "#f6f5f2",
    motif: "frames",
    heroLayout: "band",
    side: "left",
    skillsLayout: "columns",
    activityLayout: "curve",
    panels: { hero: "still", about: "credits", skills: "reel", activity: "screenings" },
    noun: "still",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "one take",
    caption: "A quiet frame with a credit block: four stills, a reel, and a year of screenings.",
    tagline: "a still film about a moving year",
    stack: T(["TypeScript", 38], ["GLSL", 25], ["Python", 22], ["Rust", 15]),
    projects: [
      ["grain", "A film-grain shader that respects the frame budget.", "GLSL"],
      ["slate", "A shot list that stays in sync with the edit.", "TypeScript"],
      ["dailies", "Daily builds of a render pipeline, versioned by hand.", "Python"],
      ["cutting-room", "A timeline that diffs two edits cleanly.", "Rust"],
    ],
  },

  academic: {
    category: "technical",
    theme: "autumn",
    paper: "#f7f2e9",
    motif: "notebook",
    heroLayout: "band",
    side: "left",
    skillsLayout: "columns",
    activityLayout: "bars",
    panels: { hero: "paper", about: "abstract", skills: "sources", activity: "terms" },
    noun: "paper",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "due friday",
    caption: "A paper with the abstract already written, the sources pinned, and the term counted.",
    tagline: "submitted, not late",
    stack: T(["Python", 43], ["R", 24], ["LaTeX", 20], ["SQL", 13]),
    projects: [
      ["reading-list", "An annotated bibliography that builds itself.", "Python"],
      ["replication", "Every figure in the paper, re-runnable in one command.", "R"],
      ["typeset", "A thesis class with the margins already wrong-proof.", "LaTeX"],
      ["survey-data", "Field data with the cleaning steps checked in.", "SQL"],
    ],
  },

  recruiter: {
    category: "recruiter",
    theme: "github-dark",
    paper: "#0c0f13",
    motif: "sheet",
    heroLayout: "left",
    side: "right",
    skillsLayout: "bars",
    activityLayout: "bars",
    panels: { hero: "headline", about: "brief", skills: "strengths", activity: "record" },
    noun: "role",
    animated: true,
    motion: { hero: "sweep", skills: null, activity: "march" },
    kicker: "open to work",
    caption: "A hiring sheet, not a landing page: the short version first, then the evidence.",
    tagline: "read in ninety seconds",
    stack: T(["TypeScript", 42], ["React", 28], ["Node", 18], ["SQL", 12]),
    projects: [
      ["platform", "The internal tool three teams ship on every day.", "TypeScript"],
      ["design-system", "Components with the accessibility tests in the same repo.", "React"],
      ["billing", "A billing service that reconciles itself nightly.", "Node"],
      ["reporting", "Queries that answer the question before the meeting.", "SQL"],
    ],
  },

  commons: {
    category: "open-source",
    theme: "github-dark",
    paper: "#0b0f12",
    motif: "hub",
    heroLayout: "band",
    side: "left",
    skillsLayout: "chips",
    activityLayout: "grid",
    panels: { hero: "door", about: "charter", skills: "spokes", activity: "uptime" },
    noun: "module",
    animated: true,
    motion: { hero: "orbit", skills: "fade", activity: null },
    kicker: "one doorway",
    caption: "Everything one hop from the hub: the work, the stack, the activity and the way in.",
    tagline: "six spokes, one profile",
    stack: T(["TypeScript", 39], ["Go", 25], ["Markdown", 21], ["Shell", 15]),
    projects: [
      ["core", "The shared package every other repo depends on.", "TypeScript"],
      ["cli", "A command line that stays out of the way.", "Go"],
      ["handbook", "How the project is run, written down.", "Markdown"],
      ["release", "One script from changelog to published tag.", "Shell"],
    ],
  },

  data: {
    category: "technical",
    theme: "github-dark",
    paper: "#0a0f12",
    motif: "scatter",
    heroLayout: "band",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "curve",
    panels: { hero: "plot", about: "notes", skills: "features", activity: "fits" },
    noun: "sample",
    animated: true,
    motion: { hero: "drift", skills: null, activity: "march" },
    kicker: "measuring things",
    caption: "Points, axes and a fitted line: the profile treated as a small study with real numbers.",
    tagline: "measured, then plotted",
    stack: T(["Python", 46], ["SQL", 24], ["R", 17], ["Julia", 13]),
    projects: [
      ["pipeline", "Ingest, clean and publish without a notebook in sight.", "Python"],
      ["warehouse", "A schema that documents itself from the queries.", "SQL"],
      ["notebooks", "Analyses with the outputs committed and checked.", "R"],
      ["benchmarks", "Timings that fail the build when they regress.", "Julia"],
    ],
  },

  brutalist: {
    category: "open-source",
    theme: "minimal",
    paper: "#f4f2ed",
    motif: "tiles",
    heroLayout: "band",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "grid",
    panels: { hero: "block", about: "spec", skills: "units", activity: "ledger" },
    noun: "block",
    animated: false,
    motion: { hero: null, skills: null, activity: null },
    kicker: "nothing decorative",
    caption: "A block plan with no ornament: a spec, the units, and a ledger that adds up.",
    tagline: "structure, nothing else",
    stack: T(["TypeScript", 41], ["CSS", 26], ["HTML", 20], ["SQL", 13]),
    projects: [
      ["layout-engine", "A grid that refuses to guess.", "TypeScript"],
      ["spec-sheets", "Every component decision, written down once.", "HTML"],
      ["tokens", "Colour and spacing as data, not vibes.", "CSS"],
      ["ledger", "An append-only record of what shipped.", "SQL"],
    ],
  },

  cottage: {
    category: "creative",
    theme: "autumn",
    paper: "#f8f3ea",
    motif: "notebook",
    heroLayout: "left",
    side: "right",
    skillsLayout: "chips",
    activityLayout: "curve",
    panels: { hero: "door", about: "pantry", skills: "preserves", activity: "seasons" },
    noun: "batch",
    animated: true,
    motion: { hero: "pulse", skills: "fade", activity: null },
    kicker: "made by hand",
    caption: "A cottage shelf: preserves are small tools, and the season is the year's real output.",
    tagline: "small batches, kept well",
    stack: T(["JavaScript", 37], ["Python", 28], ["Markdown", 20], ["Shell", 15]),
    projects: [
      ["pantry", "A static site that survives being moved between hosts.", "JavaScript"],
      ["preserves", "Tiny scripts kept working for years.", "Shell"],
      ["recipe-box", "Notes that render as a page and as a card.", "Markdown"],
      ["garden-log", "Seasons of data, one file per year.", "Python"],
    ],
  },

  sports: {
    category: "recruiter",
    theme: "sunset",
    paper: "#140d0a",
    motif: "route",
    heroLayout: "band",
    side: "left",
    skillsLayout: "bars",
    activityLayout: "bars",
    panels: { hero: "lap", about: "splits", skills: "gear", activity: "season" },
    noun: "lap",
    animated: true,
    motion: { hero: "sweep", skills: null, activity: "march" },
    kicker: "on the clock",
    caption: "A lap board: one bar per week, one entrant per repository, every split timed from real counts.",
    tagline: "all laps, no estimates",
    stack: T(["TypeScript", 38], ["Go", 27], ["Rust", 21], ["SQL", 14]),
    projects: [
      ["timing", "A race clock that never corrects itself after the fact.", "Go"],
      ["split-board", "Live splits with a print view that still works.", "TypeScript"],
      ["telemetry", "Sensor data from the track, cleaned and charted.", "Rust"],
      ["season", "A year of results in one queryable table.", "SQL"],
    ],
  },
};

export default GENRES;
