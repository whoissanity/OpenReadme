// Canonical list of all template README previews shown on the
// OpenReadme landing-page gallery. Derived from
// public/template-previews/* so every src is guaranteed to exist.
// A title is derived from the path for captions.

export interface PreviewItem {
  src: string;
  title: string;
  collection: boolean;
}

const RAW = [
  "/template-previews/aquarium.webp",
  "/template-previews/arcade.webp",
  "/template-previews/aura.webp",
  "/template-previews/backend.webp",
  "/template-previews/bar-chart-race.webp",
  "/template-previews/case-file.webp",
  "/template-previews/character-sheet.webp",
  "/template-previews/cinematic.webp",
  "/template-previews/code-pet.webp",
  "/template-previews/commit-metro.webp",
  "/template-previews/community-abhishek-s-a7r4.webp",
  "/template-previews/community-akshay-kumar-k-887g.webp",
  "/template-previews/community-ashish-singh-chauhan-vfvk.webp",
  "/template-previews/community-builder-s-workbench-city-edition-9udn.webp",
  "/template-previews/community-cat-fullstack-read-me-4a6c.webp",
  "/template-previews/community-creative-dev-rt3x.webp",
  "/template-previews/community-data-forge-fg9f.webp",
  "/template-previews/community-data-lab-remix-1yji.webp",
  "/template-previews/community-devops-remix-s4kg.webp",
  "/template-previews/community-jose-guilherme-paes-rodrigues-9v2b.webp",
  "/template-previews/community-light-one-vkwm.webp",
  "/template-previews/community-mani-developer-portfolio-pz5g.webp",
  "/template-previews/community-marzzzsiam-hashtag-001-3slh.webp",
  "/template-previews/community-mohit-bajiya-u3wt.webp",
  "/template-previews/community-night-shift-zckz.webp",
  "/template-previews/community-not-your-average-readme-40hi.webp",
  "/template-previews/community-quietly-technical-3w63.webp",
  "/template-previews/community-recruiter-ready-danv.webp",
  "/template-previews/community-recruiter-ready-remix-ck3z.webp",
  "/template-previews/community-recruiter-ready-remix-dl0a.webp",
  "/template-previews/community-sachit-9ki0.webp",
  "/template-previews/community-sri-charan-machabhakthuni-eeip.webp",
  "/template-previews/community-student-remix-xzws.webp",
  "/template-previews/community-yashzz-tcfw.webp",
  "/template-previews/contribution-city.webp",
  "/template-previews/creative-portfolio.webp",
  "/template-previews/data-lab.webp",
  "/template-previews/data-story.webp",
  "/template-previews/designed-page.webp",
  "/template-previews/devops.webp",
  "/template-previews/everything-hub.webp",
  "/template-previews/founder.webp",
  "/template-previews/front-page.webp",
  "/template-previews/frontend.webp",
  "/template-previews/holo-card.webp",
  "/template-previews/indie-hacker.webp",
  "/template-previews/living-scene.webp",
  "/template-previews/magazine.webp",
  "/template-previews/mixtape.webp",
  "/template-previews/neofetch.webp",
  "/template-previews/neon-circuit.webp",
  "/template-previews/neon-skyline.webp",
  "/template-previews/open-source-v3.webp",
  "/template-previews/oss.webp",
  "/template-previews/pixel-studio.webp",
  "/template-previews/plain-terminal.webp",
  "/template-previews/project-map.webp",
  "/template-previews/recruiter-ready-v2.webp",
  "/template-previews/recruiter.webp",
  "/template-previews/repo-galaxy.webp",
  "/template-previews/retro-tv.webp",
  "/template-previews/role-backend.webp",
  "/template-previews/role-data-lab.webp",
  "/template-previews/role-devops.webp",
  "/template-previews/role-frontend.webp",
  "/template-previews/role-indie-hacker.webp",
  "/template-previews/role-student.webp",
  "/template-previews/showcase-arcade-trail.webp",
  "/template-previews/showcase-aurora-signal.webp",
  "/template-previews/showcase-gaearon.webp",
  "/template-previews/showcase-game-night.webp",
  "/template-previews/showcase-kentcdodds.webp",
  "/template-previews/showcase-marcizhu.webp",
  "/template-previews/showcase-mdfarid01.webp",
  "/template-previews/showcase-sindresorhus.webp",
  "/template-previews/showcase-torvalds.webp",
  "/template-previews/showcase.webp",
  "/template-previews/signal-run.webp",
  "/template-previews/signature-cap-tip.webp",
  "/template-previews/signature-profile.webp",
  "/template-previews/solar-system.webp",
  "/template-previews/space-shooter.webp",
  "/template-previews/stock-ticker.webp",
  "/template-previews/student.webp",
  "/template-previews/terminal-v2.webp",
  "/template-previews/terminal.webp",
  "/template-previews/title-sequence.webp",
  "/template-previews/wow-profile.webp",
  "/template-previews/wow.webp",
  "/template-previews/year-in-slides.webp",
  "/template-previews/collections/A-draft-table.webp",
  "/template-previews/collections/A-open-ledger.webp",
  "/template-previews/collections/A-spec-sheet.webp",
  "/template-previews/collections/A-sprint-board.webp",
  "/template-previews/collections/A-thermal.webp",
  "/template-previews/collections/B-lab-report.webp",
  "/template-previews/collections/B-patent-drawing.webp",
  "/template-previews/collections/B-radiograph.webp",
  "/template-previews/collections/B-seismograph.webp",
  "/template-previews/collections/B-spectrogram.webp",
  "/template-previews/collections/C-chart-room.webp",
  "/template-previews/collections/C-departures.webp",
  "/template-previews/collections/C-expedition-log.webp",
  "/template-previews/collections/C-passport.webp",
  "/template-previews/collections/C-trail.webp",
  "/template-previews/collections/D-branching.webp",
  "/template-previews/collections/D-postmortem.webp",
  "/template-previews/collections/D-pull-request.webp",
  "/template-previews/collections/D-runbook.webp",
  "/template-previews/collections/D-schema.webp",
  "/template-previews/collections/E-arcana.webp",
  "/template-previews/collections/E-card-catalog.webp",
  "/template-previews/collections/E-seed-catalog.webp",
  "/template-previews/collections/E-specimen-sheet.webp",
  "/template-previews/collections/E-wall-label.webp",
  "/template-previews/collections/F-campaign.webp",
  "/template-previews/collections/F-scoreboard.webp",
  "/template-previews/collections/F-speedrun.webp",
  "/template-previews/collections/F-tasting-menu.webp",
  "/template-previews/collections/F-viewport.webp",
];

function titleFor(src: string): string {
  const base = src
    .replace(/^\/template-previews\/collections\//, "")
    .replace(/^\/template-previews\//, "")
    .replace(/\.webp$/, "");
  const cleaned = base
    .replace(/^coll\.|^collection-/i, "")
    .replace(/-[a-z0-9]{4,6}$/i, "") // strip hash suffixes e.g. -a7r4
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return cleaned || "World";
}

export function previewList(): PreviewItem[] {
  return RAW.map((src) => ({
    src,
    title: titleFor(src),
    collection: src.includes("/collections/"),
  }));
}