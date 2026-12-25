/**
 * The one README markdown shape every redrawn world uses: `<picture>` dark/light
 * pairs, the 100%/49% width ladder, one caption under the hero and one
 * signature line.
 *
 * `src/data/readmeBuilder.ts` builds the same shape for the site from the
 * manifest row. The press writes it into a draft and the preview lays the real
 * panels out in it, so all three can only agree.
 */
import { escapeXml } from "../collections/_scene.mjs";

export function readmeMarkdown(spec, profile) {
  const picture = (name, alt, width = "100") =>
    `<picture>\n  <source media="(prefers-color-scheme: light)" srcset="/sections/${spec.id}/${name}-light.svg?v=1" />\n  <img src="/sections/${spec.id}/${name}-dark.svg?v=1" width="${width}%" alt="${escapeXml(alt)}" />\n</picture>`;
  const repos = profile.pinnedRepos || [];
  const langs = (profile.languages || []).slice(0, 4).map((lang, _, all) => {
    const total = all.reduce((sum, entry) => sum + Number(entry.percentage || 0), 0) || 1;
    return `${lang.name} ${Math.round((Number(lang.percentage || 0) / total) * 100)}%`;
  });
  const hero = `${profile.name}: ${spec.label} — ${profile.totalRepos} repositories, ${profile.totalStars} stars, ${profile.contributions} contributions this year, ${(profile.languages || []).length} languages, ${profile.followers} followers`;
  const about = `${spec.label} briefing: ${profile.bio || "no bio"}, ${profile.location || "unlisted"}, ${profile.followers} followers, lead ${repos[0]?.name || "none pinned"}`;
  const skills = `${spec.label} stack: ${langs.join(", ") || "no languages"}, ${profile.contributions} contributions this year`;
  const activity = `${spec.label} year: 26 weeks, ${profile.streak} day current streak, ${profile.bestStreak} day best, ${profile.contributions} contributions`;
  const cards = repos.slice(0, 4).map((repo, i) =>
    picture(`card-0${i + 1}`, `${repo.name}: ${repo.description || "no description"}, ${repo.language || "mixed"}, ${repo.stars} stars, ${repo.forks} forks`, "49"));
  const connect = `${spec.label} connect: @${profile.handle}, github.com/${profile.handle}, ${profile.followers} followers, ${profile.following} following, ${repos.length} pinned repositories`;

  return [
    picture(spec.panels.hero, hero),
    `<sub>${spec.caption}</sub>`,
    picture(spec.panels.about, about),
    cards.join(" "),
    picture(spec.panels.skills, skills),
    picture(spec.panels.activity, activity),
    // Optional fifth panel: a world that names one closes on it.
    ...(spec.panels.connect ? [picture(spec.panels.connect, connect)] : []),
    `<sub>${spec.label} · ${spec.tagline} · made with <a href="/readme-builder">ReadmeSkins</a></sub>`,
  ].join("\n\n");
}
