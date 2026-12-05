/**
 * The profile the shipped sample SVGs are drawn with.
 *
 * Deliberately nobody: the gallery thumbnails used to be rendered with a real
 * person's captured profile (name, avatar, repos, calendar), which then shipped
 * in `public/sections/`. Every value here is invented and generic, so a sample
 * panel is a picture of the world, not of a person.
 */

const REPOS = ["project-one", "project-two", "project-three", "project-four"];

/** 26 weeks, Sunday first, GitHub's own 0-4 levels — a plausible quiet year. */
const WEEKS = [
  "0121000", "0010000", "0112000", "0001010", "0121000", "0010001", "0112110",
  "0021000", "0100100", "0012000", "0120010", "0001000", "0112100", "0010021",
  "0101000", "0021100", "0010010", "0112000", "0001001", "0120000", "0011000",
  "0102100", "0010010", "0112000", "0010100", "0121100",
];

export const PLACEHOLDER = {
  handle: "your-handle",
  name: "Your Name",
  bio: "One line about what you build, and who it is for.",
  avatarUrl: "",
  location: "Somewhere",
  company: "Independent",
  followers: 24,
  following: 18,
  totalRepos: 12,
  totalStars: 184,
  totalContributions: 412,
  contributions: 412,
  streak: 3,
  bestStreak: 11,
  weeks: WEEKS,
  languages: [
    { name: "TypeScript", color: "#3178c6", percentage: 38 },
    { name: "JavaScript", color: "#f1e05a", percentage: 27 },
    { name: "HTML", color: "#e34c26", percentage: 18 },
    { name: "CSS", color: "#663399", percentage: 11 },
    { name: "Shell", color: "#89e051", percentage: 6 },
  ],
  pinnedRepos: REPOS.map((name, index) => ({
    name,
    description: "A small tool that does one thing well.",
    stars: 42 - index * 9,
    forks: 6 + index,
    language: index > 1 ? "JavaScript" : "TypeScript",
    url: `https://github.com/your-handle/${name}`,
    languageColor: index > 1 ? "#f1e05a" : "#3178c6",
    homepage: null,
    pushedAt: "2026-01-04T00:00:00Z",
  })),
};
